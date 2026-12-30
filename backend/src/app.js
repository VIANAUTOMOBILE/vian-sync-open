const express = require('express');
const helmet = require('helmet');

/** Crea la aplicación sobre una base de datos ya abierta. No escucha en ningún puerto. */
function createApp(db) {
  const app = express();
  app.use(helmet());
  app.use((req, res, next) => {
    res.set('Cache-Control', 'no-store'); // las respuestas llevan datos de clientes
    // Un formulario de otra web no puede enviar JSON sin permiso: protege la cookie de sesión.
    const soloLectura = req.method === 'GET' || req.method === 'HEAD';
    if (soloLectura || /^application\/json\b/i.test(req.headers['content-type'] || '')) return next();
    res.status(415).json({ error: 'La petición debe ser JSON' });
  });
  app.use(express.json());

  app.use('/api/v1/sesion', require('./routes/sesion')(db));
  app.use('/api/v1/expedientes', require('./routes/expedientes')(db));
  app.use('/api/v1/usuarios', require('./routes/usuarios')(db));

  app.use((req, res) => res.status(404).json({ error: 'Ruta no encontrada' }));
  app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    if (err.status && err.status < 500) return res.status(err.status).json({ error: 'Petición no válida' });
    console.error(err);
    res.status(500).json({ error: 'Error interno' });
  });
  return app;
}

module.exports = { createApp };
