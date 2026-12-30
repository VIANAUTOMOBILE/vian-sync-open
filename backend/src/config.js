const { existsSync } = require('fs');
const path = require('path');

const ficheroEnv = path.join(__dirname, '../.env');
if (existsSync(ficheroEnv)) process.loadEnvFile(ficheroEnv);

module.exports = {
  enProduccion: process.env.NODE_ENV === 'production',
  host: process.env.API_HOST || '127.0.0.1', // solo este equipo: los usuarios de demostración son públicos
  port: Number(process.env.PORT) || 3000,
  databasePath: process.env.DATABASE_PATH || path.join(__dirname, '../data/demo.db'),
};
