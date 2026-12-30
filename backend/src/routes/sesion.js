const { randomBytes } = require('crypto');
const express = require('express');
const bcrypt = require('bcryptjs');
const { rateLimit } = require('express-rate-limit');
const { abrirSesion, cerrarSesion, conSesion } = require('../middleware/sesion');

// Se compara siempre con alguna huella: así no se nota, por el tiempo, si un correo existe.
const HUELLA_FICTICIA = bcrypt.hashSync(randomBytes(16).toString('hex'), 10);

const presentar = ({ id, nombre, email, rol }) => ({ id, nombre, email, rol });
const texto = (valor) => (typeof valor === 'string' ? valor : '');

module.exports = (db) => {
  const router = express.Router();
  const limite = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    skipSuccessfulRequests: true,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { error: 'Demasiados intentos. Prueba dentro de 15 minutos.' },
  });

  router.post('/', limite, async (req, res, next) => {
    try {
      const email = texto(req.body.email).trim().toLowerCase();
      const usuario = db.prepare('SELECT * FROM usuarios WHERE email = ?').get(email);
      const coincide = await bcrypt.compare(texto(req.body.clave), usuario?.clave_hash || HUELLA_FICTICIA);
      if (!usuario || !coincide) return res.status(401).json({ error: 'Email o contraseña incorrectos' });

      abrirSesion(db, res, usuario.id);
      res.status(201).json(presentar(usuario));
    } catch (error) {
      next(error);
    }
  });

  router.get('/', conSesion(db), (req, res) => res.json(presentar(req.usuario)));

  router.delete('/', (req, res) => {
    cerrarSesion(db, req, res);
    res.status(204).end();
  });

  return router;
};
