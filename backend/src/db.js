const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

/** Abre (y crea si hace falta) la base de datos. Usa ':memory:' en los tests. */
function openDatabase(file) {
  if (file !== ':memory:') fs.mkdirSync(path.dirname(path.resolve(file)), { recursive: true });
  const db = new Database(file);
  db.pragma('foreign_keys = ON');
  db.exec(fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8'));
  return db;
}

module.exports = { openDatabase };
