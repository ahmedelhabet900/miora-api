import joi from "joi";

// .unknown(true): the dashboard sends back _id/createdAt/... on edit; the service whitelists fields.
const idRule = joi.string().hex().length(24).required();
const status = joi.string().valid("draft", "published");

const articleFields = {
  title: joi.string().trim().min(1).max(200),
  description: joi.string().trim().allow("").max(1000),
  category: joi.string().trim().allow("").max(100),
  readTime: joi.number().integer().min(1).max(120),
  image: joi.string().trim().allow("").pattern(/^(https:\/\/|\/images\/)/).max(500), // uploaded URL or a bundled /images path
  status,
  content: joi.array().max(100).items(
    joi
      .object({
        heading: joi.string().trim().allow("").max(300),
        paragraphs: joi.array().max(100).items(joi.string().trim().allow("").max(5000)),
      })
      .unknown(true),
  ),
};

const videoFields = {
  title: joi.string().trim().min(1).max(200),
  source: joi.string().trim().allow("").max(100),
  videoId: joi.string().trim().pattern(/^[\w-]{6,20}$/),
  topic: joi.string().trim().allow("").max(100),
  description: joi.string().trim().allow("").max(1000),
  details: joi.string().trim().allow("").max(5000),
  library: joi.string().valid("videos", "addiction"),
  status,
};

const faqFields = {
  q: joi.string().trim().min(1).max(300),
  a: joi.string().trim().min(1).max(5000),
};

const required = (fields, keys) =>
  Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, keys.includes(k) ? v.required() : v]));

const make = (fields, requiredKeys) => ({
  create: joi.object(required(fields, requiredKeys)).unknown(true).required(),
  update: joi.object({ id: idRule, ...fields }).unknown(true).required(),
  fields: Object.keys(fields),
});

export const schemas = {
  articles: make(articleFields, ["title"]),
  videos: make(videoFields, ["title", "videoId"]),
  faq: make(faqFields, ["q", "a"]),
};

export const idSchema = joi.object({ id: idRule }).required();

export const updateUserSchema = joi
  .object({
    id: idRule,
    role: joi.string().valid("user", "admin"),
    status: joi.string().valid("active", "suspended"),
  })
  .unknown(true)
  .required();

export const updateMessageSchema = joi
  .object({ id: idRule, status: joi.string().valid("new", "read", "replied").required() })
  .unknown(true)
  .required();
