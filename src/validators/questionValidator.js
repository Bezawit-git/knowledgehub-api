
import { z } from "zod";

export const createQuestionSchema = z.object({
  title: z
    .string()
    .trim()
    .min(10, "Question title must contain at least 10 characters")
    .max(200, "Question title cannot exceed 200 characters"),

  description: z
    .string()
    .trim()
    .min(20, "Question description must contain at least 20 characters")
    .max(10000, "Question description cannot exceed 10000 characters"),

  tags: z
    .array(
      z.string().trim().min(2).max(30)
    )
    .max(5, "You can add a maximum of 5 tags")
    .optional()
    .default([]),
});

export const updateQuestionSchema = z.object({
  title: z
    .string()
    .trim()
    .min(10)
    .max(200)
    .optional(),

  description: z
    .string()
    .trim()
    .min(20)
    .max(10000)
    .optional(),

  tags: z
    .array(z.string().trim().min(2).max(30))
    .max(5)
    .optional(),
}).refine(
  (data) => Object.keys(data).length > 0,
  { message: "Provide at least one field to update" }
);
