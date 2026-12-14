// Copies the site's original content (articles, videos, FAQ) into MongoDB.
// Safe to re-run: a collection that already has documents is left untouched.
// Usage: npm run seed
import "dotenv/config";
import { readFileSync } from "node:fs";
import mongoose from "mongoose";
import Article from "../src/DB/models/Article.model.js";
import Video from "../src/DB/models/Video.model.js";
import Faq from "../src/DB/models/Faq.model.js";

const data = JSON.parse(readFileSync(new URL("./seed-data.json", import.meta.url)));

// Newest first on the site, so the first item gets the latest createdAt (keeps the original order).
const stamped = (items, direction = -1) =>
  items.map((item, i) => ({ ...item, createdAt: new Date(Date.now() + direction * i * 60_000) }));

await mongoose.connect(process.env.MONGO_URL);
for (const [name, Model, items, direction] of [
  ["articles", Article, data.articles, -1],
  ["videos", Video, data.videos, -1],
  ["faq", Faq, data.faq, 1], // the FAQ list is oldest first
]) {
  if (await Model.estimatedDocumentCount()) {
    console.log(`${name}: skipped (already has data)`);
    continue;
  }
  const docs = await Model.insertMany(stamped(items, direction));
  console.log(`${name}: inserted ${docs.length}`);
}
await mongoose.disconnect();
