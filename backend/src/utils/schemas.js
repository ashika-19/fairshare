const { z } = require("zod");

const MAX_PAISE = 1_000_000_000; // ₹1 crore

const id = z.number("Select a valid person").int().positive();

const amountPaise = z
  .number("Enter an amount")
  .int("Amount must be in whole paise")
  .positive("Amount must be greater than zero")
  .max(MAX_PAISE, "Amount cannot be more than ₹1 crore");

const email = z
  .string("Enter your email")
  .trim()
  .toLowerCase()
  .pipe(z.email("Enter a valid email address").max(191));

const upiId = z
  .string()
  .trim()
  .max(100)
  .regex(/^$|^[\w.-]{2,}@[a-zA-Z]{2,}$/, "UPI ID should look like name@bank")
  .optional();

const registerSchema = z.object({
  name: z
    .string("Enter your name")
    .trim()
    .min(2, "Name needs at least 2 characters")
    .max(60),
  email,
  password: z
    .string("Enter a password")
    .min(6, "Password needs at least 6 characters")
    .max(72, "Password is too long"),
  upiId,
});

const loginSchema = z.object({
  email,
  password: z.string("Enter your password").min(1, "Enter your password"),
});

const updateProfileSchema = z.object({ upiId });

const createGroupSchema = z.object({
  name: z
    .string("Enter a group name")
    .trim()
    .min(2, "Group name is too short")
    .max(60),
  type: z.enum(["TRIP", "FLAT", "FRIENDS"], "Choose a group type"),
});

const joinGroupSchema = z.object({
  joinCode: z
    .string("Enter the join code")
    .trim()
    .toUpperCase()
    .length(6, "Join code has 6 characters"),
});

const expenseSchema = z.object({
  description: z
    .string("Enter a description")
    .trim()
    .min(1, "Enter a description")
    .max(120),
  amountPaise,
  category: z.enum(
    [
      "FOOD",
      "TRAVEL",
      "STAY",
      "RENT",
      "UTILITIES",
      "SHOPPING",
      "ENTERTAINMENT",
      "OTHER",
    ],
    "Choose a category",
  ),
  splitType: z.enum(
    ["EQUAL", "EXACT", "PERCENTAGE", "SHARES"],
    "Choose a split type",
  ),
  paidById: id,
  date: z.coerce.date("Enter a valid date").optional(),
  participants: z
    .array(
      z.object({
        userId: id,
        value: z.number().int().min(0).max(MAX_PAISE).default(0),
      }),
    )
    .min(1, "Select at least one participant"),
});

const settlementSchema = z.object({
  fromUserId: id,
  toUserId: id,
  amountPaise,
  method: z.enum(["UPI", "CASH"]).default("UPI"),
});

module.exports = {
  registerSchema,
  loginSchema,
  updateProfileSchema,
  createGroupSchema,
  joinGroupSchema,
  expenseSchema,
  settlementSchema,
};
