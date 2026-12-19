// src/validators/expense.validator.js

const { z } = require("zod");
const AppError = require("../utils/AppError");

const VALID_CATEGORIES = ["TRANSPORT", "STAY", "ACTIVITY", "MEAL", "OTHER"];

const createExpenseSchema = z.object({
  stopId: z.string().uuid().optional(),
  expenseDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format")
    .refine((value) => {
      const date = new Date(value + "T00:00:00.000Z");
      return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
    }, "Date must be a real calendar date")
    .optional(),
  category: z.enum(VALID_CATEGORIES, {
    errorMap: () => ({
      message: `Category must be one of: ${VALID_CATEGORIES.join(", ")}`,
    }),
  }),
  description: z.string().max(255).optional(),
  amount: z.number().min(0, "Amount must be non-negative"),
  currencyCode: z.string().length(3),
  source: z.string().max(30).optional(),
});

const updateExpenseSchema = z.object({
  expenseDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  category: z.enum(VALID_CATEGORIES).optional(),
  description: z.string().max(255).optional(),
  amount: z.number().min(0).optional(),
  currencyCode: z.string().length(3).optional(),
  source: z.string().max(30).optional(),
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
  validateCreateExpense: validate(createExpenseSchema),
  validateUpdateExpense: validate(updateExpenseSchema),
};
