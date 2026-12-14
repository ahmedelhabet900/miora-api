import joi from "joi";

export const contactSchema = joi
  .object({
    name: joi.string().trim().min(2).max(100).required(),
    email: joi.string().trim().email().max(200).required(),
    subject: joi.string().trim().min(2).max(200).required(),
    message: joi.string().trim().min(5).max(5000).required(),
  })
  .required();
