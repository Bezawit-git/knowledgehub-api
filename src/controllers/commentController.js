
import prisma from "../config/prisma.js";
import { createCommentSchema, updateCommentSchema } from "../validators/commentValidator.js";

// Create a comment on a question or answer
export const createComment = async (req, res) => {
  try {
    const result = createCommentSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: result.error.issues[0].message,
      });
    }

    const { questionId, answerId } = req.body;

    if ((!questionId && !answerId) || (questionId && answerId)) {
      return res.status(400).json({
        success: false,
        message: "Provide either questionId or answerId",
      });
    }

    if (questionId) {
      const question = await prisma.question.findUnique({
        where: { id: Number(questionId) },
      });
      if (!question) {
        return res.status(404).json({ success: false, message: "Question not found" });
      }
    }

    if (answerId) {
      const answer = await prisma.answer.findUnique({
        where: { id: Number(answerId) },
      });
      if (!answer) {
        return res.status(404).json({ success: false, message: "Answer not found" });
      }
    }

    const comment = await prisma.comment.create({
      data: {
  content: result.data.content,
  authorId: req.user.id,
  questionId: questionId ? Number(questionId) : null,
  answerId: answerId ? Number(answerId) : null,
  targetType: questionId ? "QUESTION" : "ANSWER",
},
      include: {
        author: { select: { id: true, name: true } },
      },
    });

    return res.status(201).json({
      success: true,
      message: "Comment created successfully",
      data: comment,
    });
  } catch (error) {
    console.error("Create comment error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// Get comments for a question or answer
export const getComments = async (req, res) => {
  try {
    const questionId = req.query.questionId;
    const answerId = req.query.answerId;

    if ((!questionId && !answerId) || (questionId && answerId)) {
      return res.status(400).json({
        success: false,
        message: "Provide either questionId or answerId",
      });
    }

    const where = questionId
      ? { questionId: Number(questionId) }
      : { answerId: Number(answerId) };

    const comments = await prisma.comment.findMany({
      where,
      include: {
        author: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: "asc" },
    });

    return res.status(200).json({
      success: true,
      count: comments.length,
      data: comments,
    });
  } catch (error) {
    console.error("Get comments error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// Update your own comment
export const updateComment = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const result = updateCommentSchema.safeParse(req.body);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ success: false, message: "Invalid comment ID" });
    }

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: result.error.issues[0].message,
      });
    }

    const comment = await prisma.comment.findUnique({ where: { id } });

    if (!comment) {
      return res.status(404).json({ success: false, message: "Comment not found" });
    }

    if (comment.authorId !== req.user.id) {
      return res.status(403).json({ success: false, message: "You can only update your own comments" });
    }

    const updatedComment = await prisma.comment.update({
      where: { id },
      data: { content: result.data.content },
    });

    return res.status(200).json({
      success: true,
      message: "Comment updated successfully",
      data: updatedComment,
    });
  } catch (error) {
    console.error("Update comment error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// Delete your own comment (or admin)
export const deleteComment = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ success: false, message: "Invalid comment ID" });
    }

    const comment = await prisma.comment.findUnique({ where: { id } });

    if (!comment) {
      return res.status(404).json({ success: false, message: "Comment not found" });
    }

    if (comment.authorId !== req.user.id && req.user.role !== "ADMIN") {
      return res.status(403).json({ success: false, message: "You can only delete your own comments" });
    }

    await prisma.comment.delete({ where: { id } });

    return res.status(200).json({
      success: true,
      message: "Comment deleted successfully",
    });
  } catch (error) {
    console.error("Delete comment error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};
