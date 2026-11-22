import joi from "joi";

const idRule = joi.string().hex().length(24).required();
const titleRule = joi.string().trim().min(1).max(100);
const bodyRule = joi.string().trim().min(1).max(10000);

export const addNoteSchema = joi
  .object({
    title: titleRule.required(),
    body: bodyRule.required(),
  })
  .required();

export const listNotesSchema = joi
  .object({
    page: joi.number().integer().min(1),
    limit: joi.number().integer().min(1).max(50),
  })
  .required();

export const noteIdSchema = joi
  .object({
    id: idRule,
  })
  .required();

export const updateNoteSchema = joi
  .object({
    id: idRule,
    title: titleRule,
    body: bodyRule,
  })
  .or("title", "body")
  .required();