const request = require('supertest');
const { app, pool } = require('./app');

// Create the users table before running tests
beforeAll(async () => {
  await pool.query(
    'CREATE TABLE IF NOT EXISTS users (id SERIAL PRIMARY KEY, name TEXT, email TEXT)'
  );
});

// Clean up test data and close DB connection after tests finish
afterAll(async () => {
  await pool.query('DELETE FROM users WHERE email = $1', ['ahmed.raza@test.com']);
  await pool.end();
});

test('POST /users creates a user in PostgreSQL', async () => {
  const res = await request(app)
    .post('/users')
    .send({ name: 'Ahmed Raza', email: 'ahmed.raza@test.com' });

  expect(res.statusCode).toBe(201);
  expect(res.body.name).toBe('Ahmed Raza');
  expect(res.body.email).toBe('ahmed.raza@test.com');

  // Query the database directly to confirm the user was saved
  const dbResult = await pool.query('SELECT * FROM users WHERE email = $1', [
    'ahmed.raza@test.com',
  ]);
  expect(dbResult.rows.length).toBe(1);
  expect(dbResult.rows[0].name).toBe('Ahmed Raza');
});
