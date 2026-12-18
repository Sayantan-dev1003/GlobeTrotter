// src/validators/stop.validator.js

const { z } = require("zod");
const AppError = require("../utils/AppError");

const dateString = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format")
  .refine((value) => {
    const date = new Date(value + "T00:00:00.000Z");
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }, "Date must be a real calendar date");

const addStopSchema = z
  .object({
    cityId: z.string().uuid("Invalid city ID"),
    startDate: dateString,
    endDate: dateString,
    order: z.number().int().min(1),
    notes: z.string().optional(),
  })
  .refine((data) => new Date(data.startDate) <= new Date(data.endDate), {
    message: "startDate must be on or before endDate",
    path: ["startDate"],
  });

const updateStopSchema = z
  .object({
    startDate: dateString.optional(),
    endDate: dateString.optional(),
    notes: z.string().optional(),
  })
  .refine(
    (data) => {
      if (data.startDate && data.endDate) {
        return new Date(data.startDate) <= new Date(data.endDate);
      }
      return true;
    },
    {
      message: "startDate must be on or before endDate",
      path: ["startDate"],
    }
  );

const reorderStopsSchema = z.object({
  stops: z
    .array(
      z.object({
        stopId: z.string().uuid(),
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
  validateAddStop: validate(addStopSchema),
  validateUpdateStop: validate(updateStopSchema),
  validateReorderStops: validate(reorderStopsSchema),
};
