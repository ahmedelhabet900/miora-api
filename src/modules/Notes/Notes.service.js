import Note from "../../DB/models/Notes.model.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { encryptText, decryptText } from "../../utils/encryption.js";

const MAX_NOTES = 200;
const NOTE_LIFETIME_DAYS = 365;

const getExpireAt = () =>
  new Date(Date.now() + NOTE_LIFETIME_DAYS * 24 * 60 * 60 * 1000);

const toListItem = (note) => ({
  id: note._id,
  title: decryptText(note.title),
  createdAt: note.createdAt,
  updatedAt: note.updatedAt,
});

const toFullNote = (note) => ({
  ...toListItem(note),
  body: decryptText(note.body),
  expireAt: note.expireAt,
});

const notFound = (res) =>
  res.status(404).json({ success: false, message: "Note not found" });

export const addNote = asyncHandler(async (req, res, next) => {
  const { title, body } = req.body;

  const total = await Note.countDocuments({ userId: req.user._id });
  if (total >= MAX_NOTES) {
    return res.status(403).json({
      success: false,
      message: `You can keep up to ${MAX_NOTES} notes`,
    });
  }

  const note = await Note.create({
    userId: req.user._id,
    title: encryptText(title.trim()),
    body: encryptText(body.trim()),
    expireAt: getExpireAt(),
  });

  return res
    .status(201)
    .json({ success: true, message: "Note saved", note: toFullNote(note) });
});

export const getNotes = asyncHandler(async (req, res, next) => {
  const page = Number(req.query.page) || 1;
  const limit = Math.min(Number(req.query.limit) || 20, 50);

  const [notes, total] = await Promise.all([
    Note.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .select("title createdAt updatedAt")
      .lean(),
    Note.countDocuments({ userId: req.user._id }),
  ]);

  return res
    .status(200)
    .json({ success: true, page, total, notes: notes.map(toListItem) });
});

export const getNote = asyncHandler(async (req, res, next) => {
  const note = await Note.findOne({
    _id: req.params.id,
    userId: req.user._id,
  }).lean();
  if (!note) return notFound(res);

  return res.status(200).json({ success: true, note: toFullNote(note) });
});

export const updateNote = asyncHandler(async (req, res, next) => {
  const { title, body } = req.body;

  const changes = { expireAt: getExpireAt() };
  if (title !== undefined) changes.title = encryptText(title.trim());
  if (body !== undefined) changes.body = encryptText(body.trim());

  const note = await Note.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id },
    changes,
    { new: true },
  );
  if (!note) return notFound(res);

  return res
    .status(200)
    .json({ success: true, message: "Note updated", note: toFullNote(note) });
});

export const deleteNote = asyncHandler(async (req, res, next) => {
  const note = await Note.findOneAndDelete({
    _id: req.params.id,
    userId: req.user._id,
  });
  if (!note) return notFound(res);

  return res.status(200).json({ success: true, message: "Note deleted" });
});