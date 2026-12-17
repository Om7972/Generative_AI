const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const mongoose = require("mongoose");

require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

// Use an isolated local test database by default so tests never touch production/Atlas data.
process.env.MONGODB_URI = process.env.TEST_MONGODB_URI || "mongodb://127.0.0.1:27017/mediguide_test";
process.env.JWT_SECRET = process.env.JWT_SECRET || "test-jwt-secret-key-for-ci";

const app = require("../server");
const User = require("../models/User");
const Medication = require("../models/Medication");
const HealthProfile = require("../models/HealthProfile");
const Adherence = require("../models/Adherence");

let server;
let baseUrl;
let token;
let userId;
let createdMedId;

const testUsername = `apitest_${Date.now()}`;
const testPassword = "TestPassword123!";

async function ensureConnected() {
  if (mongoose.connection.readyState === 1) return;
  if (mongoose.connection.readyState === 2) {
    await new Promise((resolve, reject) => {
      mongoose.connection.once("connected", resolve);
      mongoose.connection.once("error", reject);
    });
    return;
  }
  await mongoose.connect(process.env.MONGODB_URI);
}

test.before(async () => {
  await ensureConnected();
  await new Promise((resolve) => {
    server = app.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

test.after(async () => {
  if (userId) {
    await Medication.deleteMany({ user: userId });
    await HealthProfile.deleteMany({ user: userId });
    await Adherence.deleteMany({ userId });
    await User.deleteOne({ _id: userId });
  }
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
  }
});

test("GET /api/health returns connected status", async () => {
  const res = await fetch(`${baseUrl}/api/health`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.status, "ok");
  assert.equal(body.db, "connected");
});

test("POST /api/auth/register validates input and registers user", async () => {
  const badRes = await fetch(`${baseUrl}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: testUsername, password: "123" }),
  });
  assert.equal(badRes.status, 400);

  const okRes = await fetch(`${baseUrl}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: testUsername, password: testPassword }),
  });
  assert.equal(okRes.status, 201);
  const body = await okRes.json();
  assert.ok(body.token);
  assert.equal(body.username, testUsername);
  token = body.token;
  userId = body._id;
});

test("POST /api/auth/login rejects invalid credentials and accepts valid credentials", async () => {
  const badRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: testUsername, password: "wrongpassword" }),
  });
  assert.equal(badRes.status, 401);

  const okRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: testUsername, password: testPassword }),
  });
  assert.equal(okRes.status, 200);
  const body = await okRes.json();
  assert.ok(body.token);
  token = body.token;
});

test("Protected route rejects unauthenticated access and returns user with valid JWT", async () => {
  const unauthRes = await fetch(`${baseUrl}/api/auth/me`);
  assert.equal(unauthRes.status, 401);

  const authRes = await fetch(`${baseUrl}/api/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  assert.equal(authRes.status, 200);
  const user = await authRes.json();
  assert.equal(user.username, testUsername);
  assert.equal(user.password, undefined);
});

test("Medications CRUD workflow validates duplicates, updates, and deletion", async () => {
  const missingRes = await fetch(`${baseUrl}/api/medications`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ name: "Metformin" }),
  });
  assert.equal(missingRes.status, 400);

  const createRes = await fetch(`${baseUrl}/api/medications`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      name: "Atorvastatin (Lipitor)",
      dosage: "20mg",
      frequency: "daily",
      timeOfIntake: "21:00",
    }),
  });
  assert.equal(createRes.status, 201);
  const created = await createRes.json();
  createdMedId = created._id;
  assert.equal(created.name, "Atorvastatin (Lipitor)");

  const dupRes = await fetch(`${baseUrl}/api/medications`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      name: "atorvastatin (lipitor)",
      dosage: "20mg",
      frequency: "daily",
      timeOfIntake: "21:00",
    }),
  });
  assert.equal(dupRes.status, 409);

  const emptyUpdateRes = await fetch(`${baseUrl}/api/medications/${createdMedId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({}),
  });
  assert.equal(emptyUpdateRes.status, 400);

  const updateRes = await fetch(`${baseUrl}/api/medications/${createdMedId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ dosage: "40mg", active: true }),
  });
  assert.equal(updateRes.status, 200);
  const updated = await updateRes.json();
  assert.equal(updated.dosage, "40mg");

  const listRes = await fetch(`${baseUrl}/api/medications`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  assert.equal(listRes.status, 200);
  const meds = await listRes.json();
  assert.equal(meds.length, 1);
});

test("POST /api/ai/mark-taken records dose adherence and updates streak", async () => {
  const res = await fetch(`${baseUrl}/api/ai/mark-taken`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ medicationId: createdMedId }),
  });
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.medication.takenToday, true);
  assert.ok(body.streak >= 1);
});

test("PUT /api/profile/health persists health metrics and computes BMI", async () => {
  const res = await fetch(`${baseUrl}/api/profile/health`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      age: 42,
      weight: 75,
      height: 175,
      gender: "male",
      conditions: ["Hypertension"],
      allergies: ["Sulfa"],
    }),
  });
  assert.equal(res.status, 200);
  const profile = await res.json();
  assert.equal(profile.bmi, 24.49);
  assert.deepEqual(profile.conditions, ["Hypertension"]);
});

test("DELETE /api/medications/:id removes medication and handles missing ID", async () => {
  const delRes = await fetch(`${baseUrl}/api/medications/${createdMedId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  assert.equal(delRes.status, 200);

  const missingRes = await fetch(`${baseUrl}/api/medications/${createdMedId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  assert.equal(missingRes.status, 404);
});
