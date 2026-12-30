const { test, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const { openDatabase } = require('../src/db');
const { createApp } = require('../src/app');
const { seed, CLAVE } = require('../src/seed');

const API = '/api/v1';
let app;
let db;
const cookies = {};

const NUEVO = {
  nombre_cliente: 'Cliente Prueba',
  documento_cliente: '00000000T',
  marca: 'Marca Demo',
  modelo: 'Modelo Demo',
  precio: 20000,
};

const entrar = (email, clave = CLAVE) => request(app).post(`${API}/sesion`).send({ email, clave });
const como = (usuario, metodo, ruta, body) => {
  const peticion = request(app)[metodo](API + ruta).set('Cookie', cookies[usuario] || '');
  return metodo === 'get' ? peticion : peticion.send(body ?? {});
};
const accion = (usuario, id, nombre, body) => como(usuario, 'post', `/expedientes/${id}/acciones/${nombre}`, body);
const ficha = async (usuario, id) => (await como(usuario, 'get', `/expedientes/${id}`)).body;
const estados = async (usuario) =>
  [...new Set((await como(usuario, 'get', '/expedientes')).body.map((e) => e.estado))].sort();

beforeEach(async () => {
  db = openDatabase(':memory:');
  seed(db);
  app = createApp(db);
  for (const u of ['admin', 'jefe', 'jefe2', 'comercial', 'comercial2', 'administracion', 'gestoria']) {
    const res = await entrar(`${u}@example.com`);
    cookies[u] = res.headers['set-cookie'][0].split(';')[0];
  }
});

test('la sesión va en una cookie que la página no puede leer', async () => {
  const res = await entrar('Admin@Example.com ');
  assert.equal(res.status, 201);
  assert.deepEqual(res.body, { id: 'admin', nombre: 'Admin Demo', email: 'admin@example.com', rol: 'admin' });
  const [cookie] = res.headers['set-cookie'];
  assert.match(cookie, /HttpOnly/);
  assert.match(cookie, /SameSite=Strict/);
  const token = cookie.split(';')[0].split('=')[1];
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM sesiones WHERE token_hash = ?').get(token).n, 0);
});

test('sin sesión válida no se entra', async () => {
  const mala = await entrar('admin@example.com', 'mala');
  const inexistente = await entrar('nadie@example.com');
  assert.equal(mala.status, 401);
  assert.deepEqual(inexistente.body, mala.body);
  assert.equal((await entrar({ $ne: '' }, ['x'])).status, 401);

  cookies.intruso = 'sync_open_sesion=inventada';
  for (const ruta of ['/sesion', '/expedientes', '/expedientes/demo-0001', '/usuarios']) {
    assert.equal((await request(app).get(API + ruta)).status, 401);
    assert.equal((await como('intruso', 'get', ruta)).status, 401);
  }
});

test('la sesión deja de valer al salir y al caducar', async () => {
  assert.equal((await como('jefe', 'delete', '/sesion')).status, 204);
  assert.equal((await como('jefe', 'get', '/sesion')).status, 401);
  assert.equal((await como('admin', 'get', '/sesion')).status, 200);
  db.prepare('UPDATE sesiones SET caduca_ms = 0').run();
  assert.equal((await como('admin', 'get', '/sesion')).status, 401);
});

test('frena los intentos repetidos de entrar', async () => {
  for (let i = 0; i < 10; i += 1) assert.equal((await entrar('admin@example.com', 'mala')).status, 401);
  assert.equal((await entrar('admin@example.com')).status, 429);
});

test('rechaza cambios que no llegan como JSON', async () => {
  const res = await request(app)
    .post(`${API}/expedientes/demo-0002/acciones/aprobar`)
    .set('Cookie', cookies.jefe)
    .type('form')
    .send({ a: 1 });
  assert.equal(res.status, 415);
  const roto = await request(app).post(`${API}/sesion`).type('json').send('{');
  assert.equal(roto.status, 400);
  assert.deepEqual(roto.body, { error: 'Petición no válida' });
});

test('un expediente recorre el flujo completo y queda registrado', async () => {
  const creado = await como('comercial', 'post', '/expedientes', NUEVO);
  assert.equal(creado.status, 201);
  const { id } = creado.body;
  assert.match((await ficha('comercial', id)).numero, /^SO-\d{4}-0007$/);

  assert.equal((await accion('comercial', id, 'enviar')).body.estado, 'en_revision');
  assert.equal((await accion('jefe', id, 'aprobar')).body.estado, 'en_facturacion');
  assert.equal((await accion('administracion', id, 'facturar', { numero_factura: 'F-1' })).body.estado, 'en_matriculacion');
  assert.equal((await accion('gestoria', id, 'matricular', { matricula: '1234 bbb' })).body.estado, 'completado');

  const final = await ficha('comercial', id);
  assert.equal(final.matricula, '1234BBB');
  assert.equal(final.movimientos.length, 5);
  assert.equal(final.movimientos[0].descripcion, 'Matricular: 1234BBB');
  assert.deepEqual(final.acciones, []);
});

test('una devolución exige motivo y permite corregir y reenviar', async () => {
  const id = 'demo-0002';
  assert.equal((await accion('jefe', id, 'devolver')).status, 400);
  assert.equal((await accion('jefe', id, 'devolver', { motivo_devolucion: 'Falta un dato' })).status, 200);
  assert.equal((await como('comercial', 'put', `/expedientes/${id}`, NUEVO)).status, 200);
  assert.equal((await accion('comercial', id, 'enviar')).body.estado, 'en_revision');
  const { movimientos } = await ficha('jefe', id);
  assert.ok(movimientos.some((m) => m.descripcion === 'Devolver: Falta un dato'));
});

test('cada rol ve solo sus expedientes', async () => {
  assert.equal((await como('admin', 'get', '/expedientes')).body.length, 6);
  assert.equal((await como('comercial', 'get', '/expedientes')).body.length, 6);
  assert.equal((await como('comercial2', 'get', '/expedientes')).body.length, 0);
  assert.equal((await como('jefe2', 'get', '/expedientes')).body.length, 0);
  assert.ok(!(await estados('jefe')).includes('borrador'));
  assert.deepEqual(await estados('administracion'), ['completado', 'en_facturacion', 'en_matriculacion']);
  assert.deepEqual(await estados('gestoria'), ['completado', 'en_matriculacion']);
});

test('un expediente ajeno responde igual que uno que no existe', async () => {
  const noExiste = await como('comercial2', 'get', '/expedientes/no-existe');
  assert.equal(noExiste.status, 404);
  for (const [metodo, ruta, body] of [
    ['get', '/expedientes/demo-0001'],
    ['put', '/expedientes/demo-0001', NUEVO],
    ['post', '/expedientes/demo-0001/acciones/enviar'],
  ]) {
    const res = await como('comercial2', metodo, ruta, body);
    assert.equal(res.status, 404);
    assert.deepEqual(res.body, noExiste.body);
  }
});

test('la lista no lleva datos personales que no se ven en ella', async () => {
  const [primero] = (await como('admin', 'get', '/expedientes')).body;
  assert.deepEqual(
    Object.keys(primero).sort(),
    ['acciones', 'estado', 'id', 'marca', 'modelo', 'nombre_cliente', 'numero', 'precio']
  );
});

test('nadie ejecuta acciones de otro rol ni fuera de su estado', async () => {
  assert.equal((await accion('comercial', 'demo-0002', 'aprobar')).status, 409);
  assert.equal((await accion('jefe2', 'demo-0002', 'aprobar')).status, 404);
  assert.equal((await accion('gestoria', 'demo-0006', 'matricular', { matricula: '1234BBB' })).status, 409);
  assert.equal((await accion('comercial', 'demo-0006', 'enviar')).status, 409);
  assert.equal((await accion('admin', 'demo-0002', 'constructor')).status, 409);
  assert.equal((await como('comercial', 'put', '/expedientes/demo-0004', NUEVO)).status, 409);
  assert.equal((await como('gestoria', 'post', '/expedientes', NUEVO)).status, 403);
});

test('solo se guardan los campos del formulario', async () => {
  const res = await como('comercial', 'put', '/expedientes/demo-0001', {
    ...NUEVO, estado: 'completado', vendedor_id: 'vendedor2', numero: 'X', matricula: '1234BBB',
  });
  assert.equal(res.status, 200);
  const guardado = await ficha('comercial', 'demo-0001');
  assert.equal(guardado.nombre_cliente, NUEVO.nombre_cliente);
  assert.equal(guardado.estado, 'borrador');
  assert.equal(guardado.vendedor_id, 'vendedor');
  assert.equal(guardado.matricula, null);
  assert.notEqual(guardado.numero, 'X');
});

test('valida los datos de entrada', async () => {
  const cambios = [
    { nombre_cliente: ' ' }, { nombre_cliente: 'x'.repeat(121) }, { nombre_cliente: { a: 1 } }, { marca: true },
    { precio: 0 }, { precio: -1 }, { precio: '0x10' }, { precio: 1.234 }, { precio: '' },
    { bastidor: 'CORTO' }, { bastidor: 'I'.repeat(17) }, { email_cliente: 'sin-arroba' }, { telefono_cliente: 'abc' },
  ];
  for (const cambio of cambios) {
    const res = await como('comercial', 'post', '/expedientes', { ...NUEVO, ...cambio });
    assert.equal(res.status, 400, JSON.stringify(cambio));
  }
  const bueno = { ...NUEVO, bastidor: 'wdb 12345678901234', precio: '19999.95', telefono_cliente: '+34 600 000 000' };
  const res = await como('comercial', 'post', '/expedientes', bueno);
  const guardado = await ficha('comercial', res.body.id);
  assert.equal(guardado.bastidor, 'WDB12345678901234');
  assert.equal(guardado.precio, 19999.95);
  for (const matricula of ['ABC', '1234AEI', ['1234BBB']]) {
    assert.equal((await accion('gestoria', 'demo-0005', 'matricular', { matricula })).status, 400);
  }
});

test('solo admin lista usuarios y nunca se devuelve la contraseña', async () => {
  assert.equal((await como('comercial', 'get', '/usuarios')).status, 403);
  const res = await como('admin', 'get', '/usuarios');
  assert.equal(res.status, 200);
  assert.ok(!/clave|hash|\$2[aby]\$/.test(JSON.stringify(res.body)));
});
