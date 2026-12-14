import mongoose from "mongoose";

const ActivitySchema = new mongoose.Schema(
  { text: { type: String, required: true, maxlength: 300 } },
  { timestamps: { createdAt: true, updatedAt: false } },
);

export default mongoose.model("Activity", ActivitySchema);
