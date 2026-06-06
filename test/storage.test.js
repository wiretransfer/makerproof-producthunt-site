import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { createJsonFileStore, createMemoryStore } from "../src/storage/jsonStore.js";

const products = [{ name: "StorageLaunch", target_user: "makers" }];
const prompts = [{ title: "Prompt", template: "Launch {{name}}" }];

test("memory store normalizes, clones, and saves products", async () => {
  const store = createMemoryStore(products, prompts);
  const product = await store.getProduct("storagelaunch");
  product.name = "Mutated";
  assert.equal((await store.getProduct("storagelaunch")).name, "StorageLaunch");
  await store.saveProduct({ name: "SecondLaunch", target_user: "founders" });
  assert.equal((await store.listProducts()).length, 2);
  assert.equal((await store.listPrompts()).length, 1);
});

test("json file store seeds products and prompt library", async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "upvotekit-"));
  const dataFile = path.join(directory, "products.json");
  const promptFile = path.join(directory, "prompts.json");
  try {
    const store = createJsonFileStore(dataFile, promptFile, products, prompts);
    assert.equal((await store.listProducts()).length, 1);
    assert.equal((await store.listPrompts()).length, 1);
    await store.saveProduct({ name: "PersistedLaunch", target_user: "makers" });
    const raw = JSON.parse(await readFile(dataFile, "utf8"));
    assert.equal(raw.length, 2);
    assert.equal(raw[1].id, "persistedlaunch");
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
