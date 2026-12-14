import mongoose from "mongoose";

const FaqSchema = new mongoose.Schema(
  {
    q: { type: String, required: true, trim: true, maxlength: 300 },
    a: { type: String, required: true, trim: true, maxlength: 5000 },
  },
  { timestamps: true },
);

export default mongoose.model("Faq", FaqSchema);
