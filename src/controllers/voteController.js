
import prisma from "../config/prisma.js";
import { voteSchema } from "../validators/voteValidator.js";

// Create or change a vote
export const castVote = async (req, res) => {
  try {
    const result = voteSchema.safeParse(req.body);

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
        return res.status(404).json({
          success: false,
          message: "Question not found",
        });
      }
    }

    if (answerId) {
      const answer = await prisma.answer.findUnique({
        where: { id: Number(answerId) },
      });

      if (!answer) {
        return res.status(404).json({
          success: false,
          message: "Answer not found",
        });
      }
    }

    const where = questionId
      ? { userId: req.user.id, questionId: Number(questionId) }
      : { userId: req.user.id, answerId: Number(answerId) };

    const existingVote = await prisma.vote.findFirst({ where });

    let vote;

    if (existingVote) {
      if (existingVote.type === result.data.type) {
        await prisma.vote.delete({ where: { id: existingVote.id } });

        return res.status(200).json({
          success: true,
          message: "Vote removed successfully",
        });
      }

      vote = await prisma.vote.update({
        where: { id: existingVote.id },
        data: { type: result.data.type },
      });
    } else {
      vote = await prisma.vote.create({
        data: {
          type: result.data.type,
          userId: req.user.id,
          questionId: questionId ? Number(questionId) : null,
          answerId: answerId ? Number(answerId) : null,
        },
      });
    }

    return res.status(200).json({
      success: true,
      message: "Vote submitted successfully",
      data: vote,
    });
  } catch (error) {
    console.error("Cast vote error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Get vote counts
export const getVoteCounts = async (req, res) => {
  try {
    const { questionId, answerId } = req.query;

    if ((!questionId && !answerId) || (questionId && answerId)) {
      return res.status(400).json({
        success: false,
        message: "Provide either questionId or answerId",
      });
    }

    const where = questionId
      ? { questionId: Number(questionId) }
      : { answerId: Number(answerId) };

    const [upvotes, downvotes] = await Promise.all([
      prisma.vote.count({ where: { ...where, type: "UPVOTE" } }),
      prisma.vote.count({ where: { ...where, type: "DOWNVOTE" } }),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        upvotes,
        downvotes,
        score: upvotes - downvotes,
      },
    });
  } catch (error) {
    console.error("Get vote counts error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
