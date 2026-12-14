import { createHash } from "node:crypto";
import Article from "../../DB/models/Article.model.js";
import Video from "../../DB/models/Video.model.js";
import Faq from "../../DB/models/Faq.model.js";
import ContactMessage from "../../DB/models/ContactMessage.model.js";
import Activity from "../../DB/models/Activity.model.js";
import User from "../../DB/models/user.model.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { schemas } from "./Admin.Schema.js";

const crudModels = {
  articles: [Article, "مقال"],
  videos: [Video, "فيديو"],
  faq: [Faq, "سؤال"],
};

const notFound = (res) => res.status(404).json({ success: false, message: "Not found" });
const log = (text) => Activity.create({ text }).catch(() => {});
const pick = (obj, keys) => Object.fromEntries(keys.filter((k) => k in obj).map((k) => [k, obj[k]]));
const monthStart = () => {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), 1);
};

// ---- articles / videos / faq ----
export const crud = (name) => {
  const [Model, label] = crudModels[name];
  const fields = schemas[name].fields;
  return {
    list: asyncHandler(async (req, res) => res.json(await Model.find().sort({ createdAt: -1 }).lean())),
    get: asyncHandler(async (req, res) => {
      const item = await Model.findById(req.params.id).lean();
      return item ? res.json(item) : notFound(res);
    }),
    create: asyncHandler(async (req, res) => {
      const item = await Model.create(pick(req.body, fields));
      log(`تمت إضافة ${label} جديد`);
      return res.status(201).json(item);
    }),
    update: asyncHandler(async (req, res) => {
      const item = await Model.findByIdAndUpdate(req.params.id, pick(req.body, fields), {
        new: true,
        runValidators: true,
      });
      if (!item) return notFound(res);
      log(`تم تعديل ${label}`);
      return res.json(item);
    }),
    remove: asyncHandler(async (req, res) => {
      const item = await Model.findByIdAndDelete(req.params.id);
      if (!item) return notFound(res);
      log(`تم حذف ${label}`);
      return res.json({ success: true, message: "Deleted" });
    }),
  };
};

// ---- users ----
const toUser = (u) => ({
  _id: u._id,
  firstName: u.firstName,
  lastName: u.lastName,
  email: u.email,
  role: u.role,
  status: u.isSuspended ? "suspended" : "active",
  createdAt: u.created_at,
});
const USER_FIELDS = "firstName lastName email role isSuspended created_at";

export const listUsers = asyncHandler(async (req, res) => {
  const users = await User.find().select(USER_FIELDS).sort({ created_at: -1 }).lean();
  return res.json(users.map(toUser));
});

export const getUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select(USER_FIELDS).lean();
  return user ? res.json(toUser(user)) : notFound(res);
});

export const updateUser = asyncHandler(async (req, res) => {
  const { role, status } = req.body;
  if (String(req.user._id) === req.params.id && (role === "user" || status === "suspended")) {
    return res.status(400).json({ success: false, message: "لا يمكنك تعديل صلاحيات حسابك أو إيقافه" });
  }
  const update = {};
  if (role) update.role = role;
  if (status) update.isSuspended = status === "suspended";
  const user = await User.findByIdAndUpdate(req.params.id, update, { new: true }).select(USER_FIELDS).lean();
  if (!user) return notFound(res);
  log(`تم تعديل المستخدم ${user.firstName} ${user.lastName}`);
  return res.json(toUser(user));
});

export const removeUser = asyncHandler(async (req, res) => {
  if (String(req.user._id) === req.params.id) {
    return res.status(400).json({ success: false, message: "لا يمكنك حذف حسابك" });
  }
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) return notFound(res);
  log(`تم حذف المستخدم ${user.firstName} ${user.lastName}`);
  return res.json({ success: true, message: "Deleted" });
});

// ---- messages ----
export const listMessages = asyncHandler(async (req, res) =>
  res.json(await ContactMessage.find().sort({ createdAt: -1 }).lean()),
);

export const getMessage = asyncHandler(async (req, res) => {
  const item = await ContactMessage.findById(req.params.id).lean();
  return item ? res.json(item) : notFound(res);
});

export const updateMessage = asyncHandler(async (req, res) => {
  const item = await ContactMessage.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
  return item ? res.json(item) : notFound(res);
});

export const readAllMessages = asyncHandler(async (req, res) => {
  await ContactMessage.updateMany({ status: "new" }, { status: "read" });
  return res.json({ success: true, message: "Updated" });
});

export const removeMessage = asyncHandler(async (req, res) => {
  const item = await ContactMessage.findByIdAndDelete(req.params.id);
  return item ? res.json({ success: true, message: "Deleted" }) : notFound(res);
});

// ---- stats / activity ----
export const stats = asyncHandler(async (req, res) => {
  const since = { createdAt: { $gte: monthStart() } };
  const [articles, drafts, videos, videosNew, users, usersNew, messages, pending, faq] = await Promise.all([
    Article.countDocuments(),
    Article.countDocuments({ status: "draft" }),
    Video.countDocuments(),
    Video.countDocuments(since),
    User.countDocuments(),
    User.countDocuments({ created_at: since.createdAt }),
    ContactMessage.countDocuments(),
    ContactMessage.countDocuments({ status: "new" }),
    Faq.countDocuments(),
  ]);
  return res.json({
    articles: { total: articles, drafts },
    videos: { total: videos, thisMonth: videosNew },
    users: { total: users, thisMonth: usersNew },
    messages: { total: messages, pending },
    faq: { total: faq },
  });
});

export const activity = asyncHandler(async (req, res) =>
  res.json(await Activity.find().sort({ createdAt: -1 }).limit(10).lean()),
);

// ---- image upload (Cloudinary, signed REST call: no SDK needed) ----
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

// Cloudinary signature: sha1 of sorted "k=v&k=v" params + api secret.
export const signParams = (params, secret) =>
  createHash("sha1")
    .update(
      Object.entries(params)
        .sort(([a], [b]) => (a < b ? -1 : 1))
        .map(([k, v]) => `${k}=${v}`)
        .join("&") + secret,
    )
    .digest("hex");

export const uploadImage = asyncHandler(async (req, res) => {
  if (!IMAGE_TYPES.includes(req.file?.mimetype)) {
    return res.status(400).json({ success: false, message: "الصورة مطلوبة (jpeg أو png أو webp)" });
  }
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;
  const params = { folder: "miora/articles", timestamp: Math.floor(Date.now() / 1000) };
  const form = new FormData();
  form.append("file", new Blob([req.file.buffer], { type: req.file.mimetype }));
  form.append("api_key", CLOUDINARY_API_KEY);
  form.append("signature", signParams(params, CLOUDINARY_API_SECRET));
  for (const [k, v] of Object.entries(params)) form.append(k, v);

  const response = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`, {
    method: "POST",
    body: form,
  });
  const data = await response.json();
  if (!response.ok) {
    return res.status(502).json({ success: false, message: data.error?.message || "Image upload failed" });
  }
  return res.status(201).json({ url: data.secure_url });
});
