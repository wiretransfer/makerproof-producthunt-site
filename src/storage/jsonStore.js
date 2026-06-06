import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { normalizeProduct } from "../domain/product.js";
import { normalizePrompt } from "../domain/prompts.js";

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function normalizeProducts(products) {
  return products.map((product) => normalizeProduct(product));
}

export function createMemoryStore(seedProducts = [], seedPrompts = []) {
  let products = normalizeProducts(clone(seedProducts));
  let prompts = seedPrompts.map(normalizePrompt);

  return {
    async listProducts() {
      return clone(products);
    },
    async getProduct(id) {
      return clone(products.find((product) => product.id === id) ?? null);
    },
    async saveProduct(product) {
      const normalized = normalizeProduct(product);
      const index = products.findIndex((item) => item.id === normalized.id);
      if (index === -1) products.push(clone(normalized));
      else products[index] = clone(normalized);
      return clone(normalized);
    },
    async replaceProducts(nextProducts) {
      products = normalizeProducts(clone(nextProducts));
      return clone(products);
    },
    async listPrompts() {
      return clone(prompts);
    },
    async replacePrompts(nextPrompts) {
      prompts = nextPrompts.map(normalizePrompt);
      return clone(prompts);
    }
  };
}

export function createJsonFileStore(dataFile, promptLibraryFile, seedProducts = [], seedPrompts = []) {
  const memory = createMemoryStore(seedProducts, seedPrompts);
  let loadedProducts = false;
  let loadedPrompts = false;

  async function ensureProductsLoaded() {
    if (loadedProducts) return;
    try {
      await memory.replaceProducts(JSON.parse(await readFile(dataFile, "utf8")));
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
      await mkdir(path.dirname(dataFile), { recursive: true });
      await writeFile(dataFile, JSON.stringify(seedProducts, null, 2), "utf8");
    }
    loadedProducts = true;
  }

  async function ensurePromptsLoaded() {
    if (loadedPrompts) return;
    try {
      await memory.replacePrompts(JSON.parse(await readFile(promptLibraryFile, "utf8")));
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
      await mkdir(path.dirname(promptLibraryFile), { recursive: true });
      await writeFile(promptLibraryFile, JSON.stringify(seedPrompts, null, 2), "utf8");
    }
    loadedPrompts = true;
  }

  async function persistProducts() {
    await mkdir(path.dirname(dataFile), { recursive: true });
    await writeFile(dataFile, JSON.stringify(await memory.listProducts(), null, 2), "utf8");
  }

  return {
    async listProducts() {
      await ensureProductsLoaded();
      return memory.listProducts();
    },
    async getProduct(id) {
      await ensureProductsLoaded();
      return memory.getProduct(id);
    },
    async saveProduct(product) {
      await ensureProductsLoaded();
      const saved = await memory.saveProduct(product);
      await persistProducts();
      return saved;
    },
    async replaceProducts(products) {
      await ensureProductsLoaded();
      const saved = await memory.replaceProducts(products);
      await persistProducts();
      return saved;
    },
    async listPrompts() {
      await ensurePromptsLoaded();
      return memory.listPrompts();
    }
  };
}
