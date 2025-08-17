import { z } from "zod";

export const userNameValidation = z
  .string()
  .min(2, "Username must be at least 2 characters long.")
  .max(100, "Username must be at most 100 characters long.")
  .trim()
  .regex(
    /^[a-zA-Z0-9_]+$/,
    "Username can only contain letters, numbers, and underscores."
  );

export const signUpSchema = z.object({
  username: userNameValidation,

  email: z.string().email("Invalid email address."),

  password: z
    .string()
    .min(6, "Password must be at least 6 characters long.")
    .trim(),
});
