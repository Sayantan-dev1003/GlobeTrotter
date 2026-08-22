// src/validators/activity.validator.js

const { z } = require("zod");
const AppError = require("../utils/AppError");

const timeString = z
  .string()
  .regex(/^\d{2}:\d{2}(:\d{2})?$/, "Time must be in HH:MM or HH:MM:SS format")
  .optional();

const dateString = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format");

const addTripActivitySchema = z.object({
  activityId: z.string().uuid("Invalid activity ID").optional(),
  name: z.string().min(1).optional(),
  category: z.enum(["TRANSPORT", "STAY", "ACTIVITY", "MEAL", "OTHER"]).optional(),
  activityDate: dateString,
  startTime: timeString,
  endTime: timeString,
  order: z.number().int().min(1),
  estimatedCost: z.number().min(0).optional(),
  currencyCode: z.string().length(3).optional(),
  notes: z.string().optional(),
});

const updateTripActivitySchema = z.object({
  category: z.enum(["TRANSPORT", "STAY", "ACTIVITY", "MEAL", "OTHER"]).optional(),
  activityDate: dateString.optional(),
  startTime: timeString,
  endTime: timeString,
  order: z.number().int().min(1).optional(),
  estimatedCost: z.number().min(0).optional(),
  currencyCode: z.string().length(3).optional(),
  notes: z.string().optional(),
});

const reorderActivitiesSchema = z.object({
  activities: z
    .array(
      z.object({
        tripActivityId: z.string().uuid(),
        order: z.number().int().min(1),
      })
    )
    .min(1),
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
  validateAddTripActivity: validate(addTripActivitySchema),
  validateUpdateTripActivity: validate(updateTripActivitySchema),
  validateReorderActivities: validate(reorderActivitiesSchema),
};
