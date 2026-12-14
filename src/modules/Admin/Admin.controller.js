import { Router } from "express";
import multer from "multer";

import * as admin from "./Admin.service.js";
import { authMiddleware } from "../../middleware/auth.middleware.js";
import isAuthorized from "../../middleware/authorization.middleware.js";
import { validate } from "../../middleware/validation.middleware.js";
import { userRole } from "../../utils/roles.js";
import { idSchema, schemas, updateMessageSchema, updateUserSchema } from "./Admin.Schema.js";

const adminRouter = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024, files: 1 } });

adminRouter.use(authMiddleware, isAuthorized(userRole.admin));

for (const name of ["articles", "videos", "faq"]) {
  const h = admin.crud(name);
  adminRouter.get(`/${name}`, h.list);
  adminRouter.post(`/${name}`, validate(schemas[name].create), h.create);
  adminRouter.get(`/${name}/:id`, validate(idSchema), h.get);
  adminRouter.put(`/${name}/:id`, validate(schemas[name].update), h.update);
  adminRouter.delete(`/${name}/:id`, validate(idSchema), h.remove);
}

adminRouter.get("/users", admin.listUsers);
adminRouter.get("/users/:id", validate(idSchema), admin.getUser);
adminRouter.put("/users/:id", validate(updateUserSchema), admin.updateUser);
adminRouter.delete("/users/:id", validate(idSchema), admin.removeUser);

adminRouter.get("/messages", admin.listMessages);
adminRouter.put("/messages/read-all", admin.readAllMessages); // before /:id
adminRouter.get("/messages/:id", validate(idSchema), admin.getMessage);
adminRouter.put("/messages/:id", validate(updateMessageSchema), admin.updateMessage);
adminRouter.delete("/messages/:id", validate(idSchema), admin.removeMessage);

adminRouter.get("/stats", admin.stats);
adminRouter.get("/activity", admin.activity);
adminRouter.post("/upload", upload.single("image"), admin.uploadImage);

export default adminRouter;
