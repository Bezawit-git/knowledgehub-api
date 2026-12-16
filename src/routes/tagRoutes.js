
import express from "express";

import {
  getTags,
  getPopularTags,
  getTagById,
} from "../controllers/tagController.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Tags
 *   description: Question tags and categories
 */

/**
 * @swagger
 * /api/tags:
 *   get:
 *     summary: Get all tags
 *     tags: [Tags]
 *     responses:
 *       200:
 *         description: Tags retrieved successfully
 */
router.get("/", getTags);

/**
 * @swagger
 * /api/tags/popular:
 *   get:
 *     summary: Get the 10 most popular tags
 *     tags: [Tags]
 *     responses:
 *       200:
 *         description: Popular tags retrieved successfully
 */
router.get("/popular", getPopularTags);

/**
 * @swagger
 * /api/tags/{id}:
 *   get:
 *     summary: Get a tag by ID with its questions
 *     tags: [Tags]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Tag ID
 *     responses:
 *       200:
 *         description: Tag retrieved successfully
 *       400:
 *         description: Invalid tag ID
 *       404:
 *         description: Tag not found
 */
router.get("/:id", getTagById);

export default router;
