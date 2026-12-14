import { createHash } from "node:crypto";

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

// Signed REST upload (no SDK). `file` is a multer memory file; returns { url, publicId }.
export const uploadImageFile = async (file, folder) => {
  if (!IMAGE_TYPES.includes(file?.mimetype)) {
    throw new Error("الصورة مطلوبة (jpeg أو png أو webp)", { cause: 400 });
  }
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;
  const params = { folder, timestamp: Math.floor(Date.now() / 1000) };
  const form = new FormData();
  form.append("file", new Blob([file.buffer], { type: file.mimetype }));
  form.append("api_key", CLOUDINARY_API_KEY);
  form.append("signature", signParams(params, CLOUDINARY_API_SECRET));
  for (const [k, v] of Object.entries(params)) form.append(k, v);

  const response = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`, {
    method: "POST",
    body: form,
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error?.message || "Image upload failed", { cause: 502 });
  }
  return { url: data.secure_url, publicId: data.public_id };
};

// Removes an uploaded image. Best effort: a failure is logged, it must not fail the request.
export const deleteImage = async (publicId) => {
  if (!publicId) return;
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;
  const params = { invalidate: "true", public_id: publicId, timestamp: Math.floor(Date.now() / 1000) };
  const form = new FormData();
  form.append("api_key", CLOUDINARY_API_KEY);
  form.append("signature", signParams(params, CLOUDINARY_API_SECRET));
  for (const [k, v] of Object.entries(params)) form.append(k, v);
  try {
    const response = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/destroy`, {
      method: "POST",
      body: form,
    });
    const data = await response.json();
    if (data.result !== "ok" && data.result !== "not found") {
      console.error("Cloudinary delete failed:", publicId, data.error?.message || data.result);
    }
  } catch (error) {
    console.error("Cloudinary delete failed:", publicId, error.message);
  }
};
