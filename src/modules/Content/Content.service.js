import Article from "../../DB/models/Article.model.js";
import Video from "../../DB/models/Video.model.js";
import Faq from "../../DB/models/Faq.model.js";
import { asyncHandler } from "../../utils/asyncHandler.js";

// Public id: the old slug for seeded content (keeps URLs and bookmarks working), else the Mongo id.
const withId = (item) => {
  const { _id, slug, __v, updatedAt, ...rest } = item;
  return { id: slug || String(_id), ...rest };
};

const published = { status: "published" };

export const listArticles = asyncHandler(async (req, res) => {
  const items = await Article.find(published).sort({ createdAt: -1, _id: 1 }).lean();
  return res.json(items.map(withId));
});

export const listVideos = asyncHandler(async (req, res) => {
  const items = await Video.find(published).sort({ createdAt: -1, _id: 1 }).lean();
  return res.json(items.map((item) => ({ ...withId(item), kind: "video" })));
});

export const listFaq = asyncHandler(async (req, res) => {
  const items = await Faq.find().sort({ createdAt: 1, _id: 1 }).lean();
  return res.json(items.map(({ q, a }) => ({ q, a })));
});
