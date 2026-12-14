import ContactMessage from "../../DB/models/ContactMessage.model.js";
import Activity from "../../DB/models/Activity.model.js";
import { asyncHandler } from "../../utils/asyncHandler.js";

export const sendMessage = asyncHandler(async (req, res) => {
  const { name, email, subject, message } = req.body;
  await ContactMessage.create({ name, email, subject, message });
  Activity.create({ text: `رسالة جديدة من ${name}` }).catch(() => {});
  return res.status(201).json({ success: true, message: "Message sent" });
});
