const express = require('express');
const { conSesion, conRol } = require('../middleware/sesion');

module.exports = (db) => {
  const router = express.Router();

  router.get('/', conSesion(db), conRol('admin'), (req, res) => {
    res.json(
      db
        .prepare(
          `SELECT u.id, u.nombre, u.email, u.rol, r.nombre AS responsable
           FROM usuarios u LEFT JOIN usuarios r ON r.id = u.responsable_id
           ORDER BY u.rol, u.nombre`
        )
        .all()
    );
  });

  return router;
};
