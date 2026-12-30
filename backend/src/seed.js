/** Datos de demostración. Todo es inventado. `npm run seed` borra y vuelve a crear los datos. */
const bcrypt = require('bcryptjs');
const { databasePath, enProduccion } = require('./config');
const { openDatabase } = require('./db');

const CLAVE = 'demo1234';

const USUARIOS = [
  ['admin', 'admin@example.com', 'Admin Demo', 'admin', null],
  ['responsable', 'jefe@example.com', 'Jefatura Demo', 'responsable', null],
  ['responsable2', 'jefe2@example.com', 'Jefatura Demo 2', 'responsable', null],
  ['vendedor', 'comercial@example.com', 'Comercial Demo', 'vendedor', 'responsable'],
  ['vendedor2', 'comercial2@example.com', 'Comercial Demo 2', 'vendedor', 'responsable2'],
  ['facturacion', 'administracion@example.com', 'Administración Demo', 'facturacion', null],
  ['gestoria', 'gestoria@example.com', 'Gestoría Demo', 'gestoria', null],
];

const EXPEDIENTES = [
  { estado: 'borrador', cliente: 'Cliente Ejemplo Uno', modelo: 'Compacto', precio: 18900 },
  { estado: 'en_revision', cliente: 'Cliente Ejemplo Dos', modelo: 'Familiar', precio: 24500 },
  { estado: 'por_corregir', cliente: 'Cliente Ejemplo Tres', modelo: 'Urbano', precio: 14200, motivo: 'Falta revisar el precio' },
  { estado: 'en_facturacion', cliente: 'Cliente Ejemplo Cuatro', modelo: 'SUV', precio: 31900 },
  { estado: 'en_matriculacion', cliente: 'Cliente Ejemplo Cinco', modelo: 'Berlina', precio: 28750, factura: 'DEMO-0001' },
  { estado: 'completado', cliente: 'Cliente Ejemplo Seis', modelo: 'Compacto', precio: 19900, factura: 'DEMO-0002', matricula: '0000BBB' },
];

function seed(db) {
  const hash = bcrypt.hashSync(CLAVE, 10);
  db.transaction(() => {
    db.exec(`
      DELETE FROM expedientes;
      DELETE FROM usuarios WHERE responsable_id IS NOT NULL;
      DELETE FROM usuarios;`);
    const usuario = db.prepare(
      'INSERT INTO usuarios (id, email, nombre, rol, responsable_id, clave_hash) VALUES (?, ?, ?, ?, ?, ?)'
    );
    USUARIOS.forEach((u) => usuario.run(...u, hash));

    const expediente = db.prepare(
      `INSERT INTO expedientes (id, numero, estado, nombre_cliente, documento_cliente, email_cliente, marca, modelo,
         precio, numero_factura, matricula, motivo_devolucion, vendedor_id, responsable_id)
       VALUES (?, ?, ?, ?, '00000000T', 'cliente@example.com', 'Marca Demo', ?, ?, ?, ?, ?, 'vendedor', 'responsable')`
    );
    const movimiento = db.prepare(
      `INSERT INTO movimientos (expediente_id, descripcion, autor, rol, estado_nuevo)
       VALUES (?, 'Dato de demostración', 'Sistema', 'admin', ?)`
    );
    EXPEDIENTES.forEach((e, i) => {
      const n = String(i + 1).padStart(4, '0');
      const id = `demo-${n}`;
      expediente.run(id, `SO-${new Date().getFullYear()}-${n}`, e.estado, e.cliente, e.modelo, e.precio,
        e.factura || null, e.matricula || null, e.motivo || null);
      movimiento.run(id, e.estado);
    });
  })();
}

if (require.main === module) {
  if (enProduccion) throw new Error('El seed borra todos los datos: no se ejecuta con NODE_ENV=production');
  seed(openDatabase(databasePath));
  console.log(`Datos de demostración creados. Contraseña de todos los usuarios: ${CLAVE}`);
  USUARIOS.forEach(([, email, , rol]) => console.log(`  ${rol.padEnd(12)} ${email}`));
}

module.exports = { seed, CLAVE };
