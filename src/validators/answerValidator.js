
import { z } from "zod";

export const createAnswerSchema = z.object({
  content: z.string()
    .trim()
    .min(10, "Answer must contain at least 10 characters")
    .max(10000, "Answer cannot exceed 10000 characters"),
});

export const updateAnswerSchema = z.object({
  content: z.string()
    .trim()
    .min(10, "Answer must contain at least 10 characters")
    .max(10000, "Answer cannot exceed 10000 characters"),
});
