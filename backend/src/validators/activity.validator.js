// src/validators/activity.validator.js

const { z } = require("zod");
const AppError = require("../utils/AppError");

const isRealDate = (value) => {
  if (!/^\\d{4}-\\d{2}-\\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
};

const dateString = z
  .string()
  .refine(isRealDate, "Date must be a real calendar date in YYYY-MM-DD format");

const timeString = z
  .string()
  .regex(/^\\d{2}:\\d{2}(:\\d{2})?$/, "Time must be in HH:MM or HH:MM:SS format")
  .refine((value) => {
    const [hours, minutes, seconds = "0"] = value.split(":").map(Number);
    return hours <= 23 && minutes <= 59 && seconds <= 59;
  }, "Time must be within a 24-hour day");

const validateTimeRange = (data, ctx) => {
  const hasStart = data.startTime !== undefined;
  const hasEnd = data.endTime !== undefined;
  if (hasStart !== hasEnd) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "startTime and endTime must be supplied together",
      path: [hasStart ? "endTime" : "startTime"],
    });
    return;
  }
  if (hasStart && hasEnd) {
    const seconds = (value) => {
      const [hours, minutes, secs = 0] = value.split(":").map(Number);
      return hours * 3600 + minutes * 60 + secs;
    };
    if (seconds(data.endTime) <= seconds(data.startTime)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "endTime must be later than startTime",
        path: ["endTime"],
      });
    }
  }
};

const addTripActivitySchema = z.object({
  activityId: z.string().uuid("Invalid activity ID").optional(),
  name: z.string().min(1).max(200).optional(),
  category: z.enum(["TRANSPORT", "STAY", "ACTIVITY", "MEAL", "OTHER"]).optional(),
  activityDate: dateString,
  startTime: timeString.optional(),
  endTime: timeString.optional(),
  order: z.number().int().min(1),
  estimatedCost: z.number().min(0).optional(),
  currencyCode: z.string().length(3).optional(),
  notes: z.string().max(2000).optional(),
}).superRefine(validateTimeRange);

const updateTripActivitySchema = z.object({
  category: z.enum(["TRANSPORT", "STAY", "ACTIVITY", "MEAL", "OTHER"]).optional(),
  activityDate: dateString.optional(),
  startTime: timeString.optional(),
  endTime: timeString.optional(),
  order: z.number().int().min(1).optional(),
  estimatedCost: z.number().min(0).optional(),
  currencyCode: z.string().length(3).optional(),
  notes: z.string().max(2000).optional(),
}).superRefine((data, ctx) => {
  if (data.startTime !== undefined && data.endTime !== undefined) {
    validateTimeRange(data, ctx);
  }
});

const reorderActivitiesSchema = z.object({
  activities: z.array(z.object({
    tripActivityId: z.string().uuid(),
    order: z.number().int().min(1),
  })).min(1).superRefine((items, ctx) => {
    const ids = new Set();
    const orders = new Set();
    items.forEach((item, index) => {
      if (ids.has(item.tripActivityId)) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Activity IDs must be unique", path: [index, "tripActivityId"] });
      }
      if (orders.has(item.order)) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Activity order values must be unique", path: [index, "order"] });
      }
      ids.add(item.tripActivityId);
      orders.add(item.order);
    });
  }),
});

const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    const details = result.error.issues.map((e) => ({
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