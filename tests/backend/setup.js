import express from "express";
import argon2 from "argon2";
import { resolve } from "node:path";
import { afterAll, beforeAll, beforeEach } from "vitest";

// Set environment before loading Database.js, which syncs models at import time.
// All route tests use this dedicated file, never the application's database.sqlite.
const testDatabasePath = resolve(process.cwd(), "tests", "database.test.sqlite");
process.env.DB_CONNECTION_URI = `sqlite:${testDatabasePath}`;
process.env.DIALECT = "sqlite";
process.env.TOKEN_SECRET = "route-test-secret";
process.env.PORT = "0";

const originalConsoleLog = console.log;
console.log = () => {};
const [{ authenticationRouter }, { updateInfoRouter }, { adminRouter }, { userRouter }, databaseModule, authModule] =
  await Promise.all([
    import("../../techweb/backend/routes/authenticationRouter.js"),
    import("../../techweb/backend/routes/updateInfoRouter.js"),
    import("../../techweb/backend/routes/adminRoutes.js"),
    import("../../techweb/backend/routes/userRouter.js"),
    import("../../techweb/backend/models/Database.js"),
    import("../../techweb/backend/controllers/AuthenticationController.js")
  ]);
console.log = originalConsoleLog;

export const { database, Utente } = databaseModule;
const { AuthenticationController } = authModule;

const app = express();
app.use(express.json());
app.use(authenticationRouter);
app.use(updateInfoRouter);
app.use(adminRouter);
app.use(userRouter);
app.use((err, req, res, next) => {
  res.status(err.status || 500).json({
    code: err.status || 500,
    description: err.message || "Si è verificato un errore, riprova."
  });
});

let server;
let baseUrl;

beforeAll(async () => {
  await new Promise((resolve, reject) => {
    server = app.listen(0, "127.0.0.1");
    server.once("listening", resolve);
    server.once("error", reject);
  });
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

beforeEach(async () => {
  await Utente.destroy({ where: {} });
});

afterAll(async () => {
  if (server) {
    await new Promise((resolve, reject) => {
      server.close((err) => err ? reject(err) : resolve());
    });
  }
  await Utente.destroy({ where: {} });
  await database.close();
});

export async function send(path, { method = "GET", body, token } = {}) {
  const headers = {};
  if (body !== undefined) headers["content-type"] = "application/json";
  if (token) headers.authorization = `Bearer ${token}`;

  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  return { status: response.status, data: await response.json() };
}

export async function createUser({
  username = "utente1",
  password = "password123",
  email = `${username}@example.com`,
  is_admin = false
} = {}) {
  const passwordHash = await argon2.hash(password);
  return Utente.create({
    username,
    password: passwordHash,
    email,
    nome: "Nome",
    cognome: "Cognome",
    bio: "Bio iniziale",
    avatar: "base_user.png",
    punti: 0,
    is_admin,
    is_banned: false
  });
}

export function tokenFor(username) {
  return AuthenticationController.issueToken(username);
}

export const signupBody = (overrides = {}) => ({
  username: "nuovo",
  password: "password123",
  email: "nuovo@example.com",
  nome: "Nome",
  cognome: "Cognome",
  bio: "Bio",
  ...overrides
});
