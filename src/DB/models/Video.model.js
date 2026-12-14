import mongoose from "mongoose";

const VideoSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    slug: { type: String, trim: true, unique: true, sparse: true }, // keeps the old public URLs of seeded content
    source: { type: String, trim: true, maxlength: 100, default: "" },
    videoId: { type: String, required: true, trim: true, maxlength: 20 },
    topic: { type: String, trim: true, maxlength: 100, default: "" },
    description: { type: String, trim: true, maxlength: 1000, default: "" },
    details: { type: String, trim: true, maxlength: 5000, default: "" },
    library: { type: String, enum: ["videos", "addiction"], default: "videos" },
    status: { type: String, enum: ["draft", "published"], default: "draft" },
  },
  { timestamps: true },
);

export default mongoose.model("Video", VideoSchema);
