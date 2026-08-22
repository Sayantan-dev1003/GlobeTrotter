// src/validators/user.validator.js

const { z } = require("zod");
const AppError = require("../utils/AppError");

const updateProfileSchema = z.object({
  first_name: z.string().min(1).max(60).optional(),
  last_name: z.string().min(1).max(60).optional(),
  email: z.string().email().optional(),
  phone_number: z.string().max(20).optional(),
  city: z.string().max(100).optional(),
  country: z.string().max(100).optional(),
  profile_photo_url: z.string().url().optional().or(z.literal("")),
});

const updatePreferencesSchema = z.object({
  languageCode: z.string().min(2).max(10),
});

const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    const details = result.error.errors.map((e) => ({
      field: e.path.join("."),
      message: e.message,
    }));
    return next(new AppError("Request validation failed.", 400, "VALIDATION_ERROR", details));
  }
  req.validatedBody = result.data;
  next();
};

module.exports = {
  validateUpdateProfile: validate(updateProfileSchema),
  validateUpdatePreferences: validate(updatePreferencesSchema),
};
