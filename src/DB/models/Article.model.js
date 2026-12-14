import mongoose from "mongoose";

const ArticleSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    slug: { type: String, trim: true, unique: true, sparse: true }, // keeps the old public URLs of seeded content
    description: { type: String, trim: true, maxlength: 1000, default: "" },
    category: { type: String, trim: true, maxlength: 100, default: "" },
    readTime: { type: Number, min: 1, max: 120, default: 4 },
    image: { type: String, default: "" },
    status: { type: String, enum: ["draft", "published"], default: "draft" },
    content: [
      {
        _id: false,
        heading: { type: String, trim: true, default: "" },
        paragraphs: [String],
      },
    ],
  },
  { timestamps: true },
);

export default mongoose.model("Article", ArticleSchema);
