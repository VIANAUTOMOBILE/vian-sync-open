const { createHash, randomBytes } = require('crypto');
const { enProduccion } = require('../config');

const COOKIE = 'sync_open_sesion';
const DURACION_MS = 8 * 60 * 60 * 1000;
const OPCIONES = { httpOnly: true, sameSite: 'strict', secure: enProduccion, path: '/api' };

const huella = (token) => createHash('sha256').update(token).digest('hex');

const leerToken = (req) =>
  (req.headers.cookie || '')
    .split(';')
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${COOKIE}=`))
    ?.slice(COOKIE.length + 1) || '';

/** Abre una sesión y deja su token en una cookie que el código de la página no puede leer. */
function abrirSesion(db, res, usuarioId) {
  const token = randomBytes(32).toString('hex');
  db.prepare('DELETE FROM sesiones WHERE caduca_ms <= ?').run(Date.now());
  db.prepare('INSERT INTO sesiones (token_hash, usuario_id, caduca_ms) VALUES (?, ?, ?)')
    .run(huella(token), usuarioId, Date.now() + DURACION_MS);
  res.cookie(COOKIE, token, { ...OPCIONES, maxAge: DURACION_MS });
}

/** Cierra la sesión también en el servidor: el token deja de valer aunque alguien lo copiara. */
function cerrarSesion(db, req, res) {
  db.prepare('DELETE FROM sesiones WHERE token_hash = ?').run(huella(leerToken(req)));
  res.clearCookie(COOKIE, OPCIONES);
}

/** Exige sesión y carga el usuario desde la base de datos en req.usuario. */
const conSesion = (db) => (req, res, next) => {
  const usuario = db
    .prepare(
      `SELECT u.id, u.email, u.nombre, u.rol, u.responsable_id
       FROM sesiones s JOIN usuarios u ON u.id = s.usuario_id
       WHERE s.token_hash = ? AND s.caduca_ms > ?`
    )
    .get(huella(leerToken(req)), Date.now());
  if (!usuario) return res.status(401).json({ error: 'Inicia sesión para continuar' });
  req.usuario = usuario;
  next();
};

const conRol = (...roles) => (req, res, next) =>
  roles.includes(req.usuario.rol) ? next() : res.status(403).json({ error: 'Tu rol no puede hacer esto' });

module.exports = { abrirSesion, cerrarSesion, conSesion, conRol };
