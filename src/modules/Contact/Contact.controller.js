import { Router } from "express";

import * as contactservice from "./Contact.service.js";
import { validate } from "../../middleware/validation.middleware.js";
import { contactSchema } from "./Contact.Schema.js";

const contactRouter = Router();

contactRouter.post("/", validate(contactSchema), contactservice.sendMessage);

export default contactRouter;
