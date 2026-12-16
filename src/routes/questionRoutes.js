
import express from "express";

import {
  createQuestion,
  getQuestions,
  getQuestionById,
  updateQuestion,
  deleteQuestion,
} from "../controllers/questionController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Questions
 *   description: Question management and discovery
 */

/**
 * @swagger
 * /api/questions:
 *   get:
 *     summary: Get all questions
 *     tags: [Questions]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *           maximum: 50
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search question titles and descriptions
 *       - in: query
 *         name: tag
 *         schema:
 *           type: string
 *         description: Filter questions by tag
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *           enum: [newest, popular, unanswered]
 *           default: newest
 *     responses:
 *       200:
 *         description: Questions retrieved successfully
 *       400:
 *         description: Invalid sorting option
 */
router.get("/", getQuestions);

/**
 * @swagger
 * /api/questions/{id}:
 *   get:
 *     summary: Get a question by ID
 *     tags: [Questions]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Question ID
 *     responses:
 *       200:
 *         description: Question retrieved successfully
 *       404:
 *         description: Question not found
 */
router.get("/:id", getQuestionById);

/**
 * @swagger
 * /api/questions:
 *   post:
 *     summary: Create a new question
 *     tags: [Questions]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - description
 *             properties:
 *               title:
 *                 type: string
 *                 example: What is Node.js?
 *               description:
 *                 type: string
 *                 example: I want to understand how Node.js works.
 *               tags:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: [nodejs, backend]
 *     responses:
 *       201:
 *         description: Question created successfully
 *       400:
 *         description: Invalid question data
 *       401:
 *         description: Authentication required
 */
router.post("/", protect, createQuestion);

/**
 * @swagger
 * /api/questions/{id}:
 *   patch:
 *     summary: Update a question
 *     tags: [Questions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               tags:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       200:
 *         description: Question updated successfully
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Not authorized to update this question
 *       404:
 *         description: Question not found
 */
router.patch("/:id", protect, updateQuestion);

/**
 * @swagger
 * /api/questions/{id}:
 *   delete:
 *     summary: Delete a question
 *     tags: [Questions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Question deleted successfully
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Not authorized to delete this question
 *       404:
 *         description: Question not found
 */
router.delete("/:id", protect, deleteQuestion);

export default router;
