import assert from "node:assert/strict";
import { test } from "node:test";
import mongoose from "mongoose";
import { createGame, getAllGames, getGameById, updateGame } from "../controllers/gameController.js";
import Game from "../models/gamesModel.js";
import User from "../models/userModel.js";

const creator = { _id: new mongoose.Types.ObjectId(), role: ["servant"] };
const gameId = new mongoose.Types.ObjectId();
const gameFields = { name: "Ball relay", materials: "A ball", explanation: "Pass the ball in a circle." };

async function request(controller, { query = {}, body } = {}) {
  const res = {
    statusCode: 200,
    status(code) { this.statusCode = code; return this; },
    json(data) { this.body = JSON.parse(JSON.stringify(data)); return this; },
  };
  await controller({ userId: String(creator._id), params: { id: String(gameId) }, query, body }, res);
  return res;
}

test("game category and keyword filters apply together to counts and paginated results", async (t) => {
  const count = t.mock.method(Game.collection, "countDocuments", async () => 1);
  const find = t.mock.method(Game.collection, "find", (filter) => ({
    toArray: async () => [{
      _id: gameId,
      name: gameFields.name,
      ...(filter.category === "Mini-game" ? { category: "Mini-game" } : {}),
    }],
  }));

  const legacy = await request(getAllGames, { query: { search: "  [ball]  ", category: "Game", page: "1" } });
  assert.equal(legacy.statusCode, 200);
  assert.deepEqual(legacy.body.games, [{ _id: String(gameId), name: gameFields.name, category: "Game" }]);
  assert.deepEqual(legacy.body.pagination, { page: 1, pageSize: 6, totalItems: 1, totalPages: 1 });
  for (const method of [count, find]) {
    const [filter] = method.mock.calls[0].arguments;
    assert.deepEqual(filter.category.$in, ["Game", null]);
    assert.deepEqual(filter.$or.map((part) => Object.keys(part)[0]), ["name", "materials", "explanation"]);
    for (const part of filter.$or) {
      const [condition] = Object.values(part);
      assert.equal(condition.$regex, "\\[ball\\]");
      assert.equal(condition.$options, "i");
    }
  }

  const miniGame = await request(getAllGames, { query: { category: "Mini-game", page: "1" } });
  assert.equal(miniGame.statusCode, 200);
  assert.equal(miniGame.body.games[0].category, "Mini-game");
  for (const method of [count, find]) {
    assert.deepEqual(method.mock.calls[1].arguments[0], { category: "Mini-game" });
  }

  const allGames = await request(getAllGames, { query: { category: "" } });
  assert.equal(allGames.statusCode, 200);
  assert.deepEqual(find.mock.calls[2].arguments[0], {});

  const invalid = await request(getAllGames, { query: { category: ["Game", "Mini-game"] } });
  assert.equal(invalid.statusCode, 400);
  assert.equal(find.mock.callCount(), 3);
});

test("new games store the selected category or default to Game", async (t) => {
  t.mock.method(User.collection, "findOne", async () => creator);
  const insert = t.mock.method(Game.collection, "insertOne", async (game) => ({ insertedId: game._id }));

  const miniGame = await request(createGame, { body: { ...gameFields, category: "Mini-game" } });
  const defaultGame = await request(createGame, { body: gameFields });
  assert.equal(miniGame.statusCode, 201);
  assert.equal(defaultGame.statusCode, 201);
  assert.deepEqual(insert.mock.calls.map(({ arguments: [game] }) => game.category), ["Mini-game", "Game"]);

  const invalid = await request(createGame, { body: { ...gameFields, category: "Activity" } });
  assert.equal(invalid.statusCode, 400);
  assert.equal(insert.mock.callCount(), 2);
});

test("editing an existing game preserves its ID and content when changing its category", async (t) => {
  const record = { _id: gameId, ...gameFields, createdBy: creator._id, image: "/uploads/relay.webp", video: "https://example.com/relay.mp4" };
  t.mock.method(User.collection, "findOne", async () => creator);
  t.mock.method(User.collection, "find", () => ({ toArray: async () => [creator] }));
  t.mock.method(Game.collection, "findOne", async () => ({ ...record }));
  const update = t.mock.method(Game.collection, "updateOne", async (filter, { $set }) => {
    assert.equal(String(filter._id), String(gameId));
    Object.assign(record, $set);
    return { matchedCount: 1, modifiedCount: 1 };
  });

  const legacy = await request(getGameById);
  assert.equal(legacy.body.game.category, "Game");
  const rename = await request(updateGame, { body: { name: "Team ball relay" } });
  assert.equal(rename.statusCode, 200);
  assert.equal(rename.body.game.category, "Game");
  assert.equal(Object.hasOwn(record, "category"), false);

  const recategorized = await request(updateGame, { body: { category: "Mini-game" } });
  assert.equal(recategorized.statusCode, 200);
  assert.deepEqual(recategorized.body.game, { ...rename.body.game, category: "Mini-game", updatedAt: recategorized.body.game.updatedAt });

  const contentEdit = await request(updateGame, { body: { materials: "A ball and cones" } });
  assert.equal(contentEdit.statusCode, 200);
  assert.equal(contentEdit.body.game.category, "Mini-game");

  const invalid = await request(updateGame, { body: { category: null } });
  assert.equal(invalid.statusCode, 400);
  assert.equal(update.mock.callCount(), 3);
});
