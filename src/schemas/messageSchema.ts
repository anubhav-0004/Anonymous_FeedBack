import { z } from "zod";

export const messageSchema = z.object({
  content: z
    .string()
    .min(4, "Message must be at least 4 characters long")
    .max(200, "Message must be at most 200 characters long"),
});
