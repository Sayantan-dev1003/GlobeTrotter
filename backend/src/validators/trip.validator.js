// src/validators/trip.validator.js

const { z } = require("zod");
const AppError = require("../utils/AppError");

const dateString = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format")
  .refine((value) => {
    const date = new Date(value + "T00:00:00.000Z");
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }, "Date must be a real calendar date");

const createTripSchema = z
  .object({
    name: z.string().min(1).max(200),
    description: z.string().optional(),
    startDate: dateString,
    endDate: dateString,
    coverPhotoUrl: z.string().url().optional().or(z.literal("")),
    budgetLimit: z.number().positive().optional(),
    budgetCurrency: z.string().length(3).optional(),
  })
  .refine((data) => new Date(data.startDate) <= new Date(data.endDate), {
    message: "startDate must be on or before endDate",
    path: ["startDate"],
  });

const updateTripSchema = z
  .object({
    name: z.string().min(1).max(200).optional(),
    description: z.string().optional(),
    startDate: dateString.optional(),
    endDate: dateString.optional(),
    coverPhotoUrl: z.string().url().optional().or(z.literal("")),
    budgetLimit: z.number().positive().optional(),
    budgetCurrency: z.string().length(3).optional(),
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

const cloneTripSchema = z.object({
  newStartDate: dateString,
});

const updateBudgetSchema = z.object({
  budgetLimit: z.number().positive(),
  budgetCurrency: z.string().length(3),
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
  validateCreateTrip: validate(createTripSchema),
  validateUpdateTrip: validate(updateTripSchema),
  validateCloneTrip: validate(cloneTripSchema),
  validateUpdateBudget: validate(updateBudgetSchema),
};
