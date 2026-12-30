const express = require('express');
const { randomUUID } = require('crypto');
const { conSesion, conRol } = require('../middleware/sesion');
const { ACCIONES, accionesDisponibles, esEditable, filtroVisibilidad } = require('../workflow');
const { CAMPOS, validarCampo, validarExpediente } = require('../validacion');

module.exports = (db) => {
  const router = express.Router();
  router.use(conSesion(db));

  /** Devuelve el expediente solo si el usuario puede verlo. */
  const buscar = (id, usuario) => {
    const { where, params } = filtroVisibilidad(usuario);
    return db
      .prepare(
        `SELECT e.*, v.nombre AS vendedor
         FROM expedientes e JOIN usuarios v ON v.id = e.vendedor_id
         WHERE e.id = ? AND (${where})`
      )
      .get(id, ...params);
  };

  /** Guarda los campos indicados. Los nombres de campo salen del código, nunca de la petición. */
  const guardar = (id, cambios) =>
    db
      .prepare(
        `UPDATE expedientes SET ${Object.keys(cambios).map((c) => `${c} = @${c}`).join(', ')},
           actualizado_en = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
         WHERE id = @id`
      )
      .run({ ...cambios, id });

  const anotar = (expedienteId, usuario, descripcion, anterior = null, nuevo = null) =>
    db
      .prepare(
        `INSERT INTO movimientos (expediente_id, descripcion, autor, rol, estado_anterior, estado_nuevo)
         VALUES (?, ?, ?, ?, ?, ?)`
      )
      .run(expedienteId, descripcion, usuario.nombre, usuario.rol, anterior, nuevo);

  const siguienteNumero = () => {
    const prefijo = `SO-${new Date().getFullYear()}-`;
    const { ultimo } = db
      .prepare('SELECT MAX(CAST(substr(numero, ?) AS INTEGER)) AS ultimo FROM expedientes WHERE numero LIKE ?')
      .get(prefijo.length + 1, `${prefijo}%`);
    return prefijo + String((ultimo || 0) + 1).padStart(4, '0');
  };

  router.param('id', (req, res, next, id) => {
    req.expediente = buscar(id, req.usuario);
    if (!req.expediente) return res.status(404).json({ error: 'No existe ese expediente' });
    next();
  });

  // La lista lleva solo lo que se ve en ella; los datos de contacto y el documento, en la ficha.
  router.get('/', (req, res) => {
    const { where, params } = filtroVisibilidad(req.usuario);
    const expedientes = db
      .prepare(
        `SELECT e.id, e.numero, e.estado, e.nombre_cliente, e.marca, e.modelo, e.precio
         FROM expedientes e WHERE ${where} ORDER BY e.actualizado_en DESC, e.numero DESC`
      )
      .all(...params);
    res.json(expedientes.map((e) => ({ ...e, acciones: accionesDisponibles(e, req.usuario) })));
  });

  router.get('/:id', (req, res) => {
    const movimientos = db
      .prepare(
        `SELECT id, descripcion, autor, rol, fecha
         FROM movimientos WHERE expediente_id = ? ORDER BY id DESC`
      )
      .all(req.expediente.id);
    res.json({
      ...req.expediente,
      acciones: accionesDisponibles(req.expediente, req.usuario),
      editable: esEditable(req.expediente, req.usuario),
      movimientos,
    });
  });

  router.post('/', conRol('vendedor'), (req, res) => {
    const { datos, error } = validarExpediente(req.body);
    if (error) return res.status(400).json({ error });

    const id = randomUUID();
    db.transaction(() => {
      db.prepare(
        `INSERT INTO expedientes (id, numero, vendedor_id, responsable_id, ${CAMPOS.join(', ')})
         VALUES (@id, @numero, @vendedor_id, @responsable_id, ${CAMPOS.map((c) => `@${c}`).join(', ')})`
      ).run({
        ...datos,
        id,
        numero: siguienteNumero(),
        vendedor_id: req.usuario.id,
        responsable_id: req.usuario.responsable_id,
      });
      anotar(id, req.usuario, 'Expediente creado', null, 'borrador');
    })();
    res.status(201).json({ id });
  });

  router.put('/:id', (req, res) => {
    if (!esEditable(req.expediente, req.usuario)) {
      return res.status(409).json({ error: 'Este expediente ya no se puede editar' });
    }
    const { datos, error } = validarExpediente(req.body);
    if (error) return res.status(400).json({ error });

    db.transaction(() => {
      guardar(req.expediente.id, datos);
      anotar(req.expediente.id, req.usuario, 'Datos modificados');
    })();
    res.json({ id: req.expediente.id });
  });

  // Todos los cambios de estado pasan por aquí; las reglas están en workflow.js.
  router.post('/:id/acciones/:accion', (req, res) => {
    const { expediente, usuario } = req;
    const disponible = accionesDisponibles(expediente, usuario).some((a) => a.id === req.params.accion);
    if (!disponible) return res.status(409).json({ error: 'Esa acción no está disponible ahora' });

    const { label, hasta, campo } = ACCIONES[req.params.accion];
    const cambios = { estado: hasta };
    let descripcion = label;
    if (campo) {
      const { valor, error } = validarCampo({ ...campo, obligatorio: true }, req.body[campo.nombre]);
      if (error) return res.status(400).json({ error });
      cambios[campo.nombre] = valor;
      descripcion = `${label}: ${valor}`;
    }

    db.transaction(() => {
      guardar(expediente.id, cambios);
      anotar(expediente.id, usuario, descripcion, expediente.estado, hasta);
    })();
    // El expediente puede dejar de ser visible para quien ejecuta la acción.
    res.json({ id: expediente.id, estado: hasta });
  });

  return router;
};
