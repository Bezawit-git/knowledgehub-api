
import express from "express";

import {
  castVote,
  getVoteCounts,
} from "../controllers/voteController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Votes
 *   description: Voting on questions and answers
 */

/**
 * @swagger
 * /api/votes/counts:
 *   get:
 *     summary: Get vote counts for a question or answer
 *     tags: [Votes]
 *     parameters:
 *       - in: query
 *         name: questionId
 *         schema:
 *           type: integer
 *         description: ID of the question
 *       - in: query
 *         name: answerId
 *         schema:
 *           type: integer
 *         description: ID of the answer
 *     responses:
 *       200:
 *         description: Vote counts retrieved successfully
 *       400:
 *         description: Provide a questionId or answerId
 *       404:
 *         description: Question or answer not found
 */
router.get("/counts", getVoteCounts);

/**
 * @swagger
 * /api/votes:
 *   post:
 *     summary: Cast, change, or remove a vote
 *     description: Submitting the same vote again removes it. Submitting the opposite vote changes it.
 *     tags: [Votes]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - type
 *             properties:
 *               type:
 *                 type: string
 *                 enum: [UPVOTE, DOWNVOTE]
 *                 example: UPVOTE
 *               questionId:
 *                 type: integer
 *                 example: 2
 *               answerId:
 *                 type: integer
 *                 example: null
 *     responses:
 *       200:
 *         description: Vote successfully created, changed, or removed
 *       400:
 *         description: Invalid vote data
 *       401:
 *         description: Authentication required
 *       404:
 *         description: Question or answer not found
 */
router.post("/", protect, castVote);

export default router;
