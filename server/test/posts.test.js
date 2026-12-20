const { test, before, after, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const request = require("supertest");
const { MongoMemoryServer } = require("mongodb-memory-server");
const app = require("../app");
const Post = require("../models/post");

let mongod;

before(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
});

after(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

beforeEach(async () => {
  await Post.deleteMany({});
});

test("GET /api/posts returns an empty list when nothing is stored", async () => {
  const res = await request(app).get("/api/posts");
  assert.equal(res.status, 200);
  assert.deepEqual(res.body, []);
});

test("POST /api/posts stores a post and GET returns it", async () => {
  const created = await request(app).post("/api/posts").send({ content: "  first post  " });
  assert.equal(created.status, 201);
  assert.equal(created.body.content, "first post");
  assert.ok(created.body._id);
  assert.ok(created.body.createdAt);

  const list = await request(app).get("/api/posts");
  assert.equal(list.status, 200);
  assert.equal(list.body.length, 1);
  assert.equal(list.body[0]._id, created.body._id);
});

test("GET /api/posts returns posts oldest first", async () => {
  await request(app).post("/api/posts").send({ content: "one" });
  await request(app).post("/api/posts").send({ content: "two" });
  const res = await request(app).get("/api/posts");
  assert.deepEqual(
    res.body.map((post) => post.content),
    ["one", "two"]
  );
});

test("POST /api/posts rejects missing or blank content", async () => {
  for (const body of [{}, { content: "" }, { content: "   " }]) {
    const res = await request(app).post("/api/posts").send(body);
    assert.equal(res.status, 400);
  }
  assert.equal(await Post.countDocuments(), 0);
});

test("POST /api/posts rejects content longer than 2000 characters", async () => {
  const res = await request(app).post("/api/posts").send({ content: "x".repeat(2001) });
  assert.equal(res.status, 400);
});

test("POST /api/posts rejects malformed JSON", async () => {
  const res = await request(app)
    .post("/api/posts")
    .set("Content-Type", "application/json")
    .send("{not json");
  assert.equal(res.status, 400);
});

test("GET /health reports ok while the database is connected", async () => {
  const res = await request(app).get("/health");
  assert.equal(res.status, 200);
  assert.deepEqual(res.body, { status: "ok" });
});

test("unknown routes return 404", async () => {
  const res = await request(app).get("/nope");
  assert.equal(res.status, 404);
});
