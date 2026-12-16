
import express from "express";

import {
  createAnswer,
  getAnswersByQuestion,
  updateAnswer,
  deleteAnswer,
  acceptAnswer,
} from "../controllers/answerController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Answers
 *   description: Answer management
 */

/**
 * @swagger
 * /api/answers/question/{questionId}:
 *   get:
 *     summary: Get all answers for a question
 *     tags: [Answers]
 *     parameters:
 *       - in: path
 *         name: questionId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Answers retrieved successfully
 *       404:
 *         description: Question not found
 */
router.get("/question/:questionId", getAnswersByQuestion);

/**
 * @swagger
 * /api/answers/question/{questionId}:
 *   post:
 *     summary: Create an answer for a question
 *     tags: [Answers]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: questionId
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - content
 *             properties:
 *               content:
 *                 type: string
 *                 example: Node.js runs JavaScript outside the browser using V8.
 *     responses:
 *       201:
 *         description: Answer created successfully
 *       400:
 *         description: Invalid answer content
 *       401:
 *         description: Authentication required
 *       404:
 *         description: Question not found
 */
router.post("/question/:questionId", protect, createAnswer);

/**
 * @swagger
 * /api/answers/{id}:
 *   patch:
 *     summary: Update an answer
 *     tags: [Answers]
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
 *             required:
 *               - content
 *             properties:
 *               content:
 *                 type: string
 *                 example: Updated explanation of Node.js.
 *     responses:
 *       200:
 *         description: Answer updated successfully
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Not authorized to update this answer
 *       404:
 *         description: Answer not found
 */
router.patch("/:id", protect, updateAnswer);

/**
 * @swagger
 * /api/answers/{id}:
 *   delete:
 *     summary: Delete an answer
 *     tags: [Answers]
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
 *         description: Answer deleted successfully
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Not authorized to delete this answer
 *       404:
 *         description: Answer not found
 */
router.delete("/:id", protect, deleteAnswer);

/**
 * @swagger
 * /api/answers/{id}/accept:
 *   patch:
 *     summary: Accept an answer
 *     description: Only the owner of the question can accept an answer.
 *     tags: [Answers]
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
 *         description: Answer accepted successfully
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Only the question owner can accept an answer
 *       404:
 *         description: Answer not found
 */
router.patch("/:id/accept", protect, acceptAnswer);

export default router;
