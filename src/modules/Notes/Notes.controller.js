import { Router } from "express";

import * as notesservice from "./Notes.service.js";
import { authMiddleware } from "../../middleware/auth.middleware.js";
import { validate } from "../../middleware/validation.middleware.js";
import {
  addNoteSchema,
  listNotesSchema,
  noteIdSchema,
  updateNoteSchema,
} from "./Notes.Schema.js";

const notesRouter = Router();

notesRouter.use(authMiddleware);

notesRouter.post("/", validate(addNoteSchema), notesservice.addNote);
notesRouter.get("/", validate(listNotesSchema), notesservice.getNotes);
notesRouter.get("/:id", validate(noteIdSchema), notesservice.getNote);
notesRouter.patch("/:id", validate(updateNoteSchema), notesservice.updateNote);
notesRouter.delete("/:id", validate(noteIdSchema), notesservice.deleteNote);

export default notesRouter;