import mongoose from "mongoose";

const noteSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    body: {
      type: String,
      required: true,
    },
    expireAt: {
      type: Date,
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

noteSchema.index({ userId: 1, createdAt: -1 });
noteSchema.index({ expireAt: 1 }, { expireAfterSeconds: 0 });

const Note = mongoose.model("Note", noteSchema);
export default Note;