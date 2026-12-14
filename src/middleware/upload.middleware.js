import multer from "multer";

// Single image field named "image", kept in memory, max 5MB.
export const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
}).single("image");
