const { host, port, databasePath } = require('./config');
const { openDatabase } = require('./db');
const { createApp } = require('./app');

createApp(openDatabase(databasePath)).listen(port, host, () => {
  console.log(`API en http://${host}:${port}/api/v1`);
});
