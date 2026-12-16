
import { z } from "zod";

export const createCommentSchema = z.object({
  content: z.string()
    .trim()
    .min(2, "Comment must contain at least 2 characters")
    .max(2000, "Comment cannot exceed 2000 characters"),
});

export const updateCommentSchema = z.object({
  content: z.string()
    .trim()
    .min(2, "Comment must contain at least 2 characters")
    .max(2000, "Comment cannot exceed 2000 characters"),
});
