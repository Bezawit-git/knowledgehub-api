
import prisma from "../config/prisma.js";
import {
  createAnswerSchema,
  updateAnswerSchema,
} from "../validators/answerValidator.js";

// Create an answer
export const createAnswer = async (req, res) => {
  try {
    const { questionId } = req.params;

    const parsed = createAnswerSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: parsed.error.issues,
      });
    }

    const id = Number(questionId);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid question ID",
      });
    }

    const question = await prisma.question.findUnique({
      where: { id },
    });

    if (!question) {
      return res.status(404).json({
        success: false,
        message: "Question not found",
      });
    }

    const answer = await prisma.answer.create({
      data: {
        content: parsed.data.content,
        questionId: id,
        authorId: req.user.id,
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            reputation: true,
          },
        },
      },
    });

    return res.status(201).json({
      success: true,
      message: "Answer created successfully",
      data: { answer },
    });
  } catch (error) {
    console.error("Create answer error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Get answers for a question
export const getAnswersByQuestion = async (req, res) => {
  try {
    const id = Number(req.params.questionId);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid question ID",
      });
    }

    const question = await prisma.question.findUnique({
      where: { id },
    });

    if (!question) {
      return res.status(404).json({
        success: false,
        message: "Question not found",
      });
    }

    const answers = await prisma.answer.findMany({
      where: { questionId: id },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            reputation: true,
          },
        },
        _count: {
          select: { votes: true, comments: true },
        },
      },
      orderBy: { createdAt: "asc" },
    });

    return res.status(200).json({
      success: true,
      data: { answers },
    });
  } catch (error) {
    console.error("Get answers error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Update an answer
export const updateAnswer = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid answer ID",
      });
    }

    const parsed = updateAnswerSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: parsed.error.issues,
      });
    }

    const answer = await prisma.answer.findUnique({
      where: { id },
    });

    if (!answer) {
      return res.status(404).json({
        success: false,
        message: "Answer not found",
      });
    }

    if (answer.authorId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You can only update your own answers",
      });
    }

    const updatedAnswer = await prisma.answer.update({
      where: { id },
      data: { content: parsed.data.content },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            reputation: true,
          },
        },
      },
    });

    return res.status(200).json({
      success: true,
      message: "Answer updated successfully",
      data: { answer: updatedAnswer },
    });
  } catch (error) {
    console.error("Update answer error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Delete an answer
export const deleteAnswer = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid answer ID",
      });
    }

    const answer = await prisma.answer.findUnique({
      where: { id },
    });

    if (!answer) {
      return res.status(404).json({
        success: false,
        message: "Answer not found",
      });
    }

    if (answer.authorId !== req.user.id && req.user.role !== "ADMIN") {
      return res.status(403).json({
        success: false,
        message: "You cannot delete this answer",
      });
    }

    await prisma.answer.delete({
      where: { id },
    });

    return res.status(200).json({
      success: true,
      message: "Answer deleted successfully",
    });
  } catch (error) {
    console.error("Delete answer error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};



// Accept an answer
export const acceptAnswer = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid answer ID",
      });
    }

    const answer = await prisma.answer.findUnique({
      where: { id },
      include: { question: true },
    });

    if (!answer) {
      return res.status(404).json({
        success: false,
        message: "Answer not found",
      });
    }

    if (answer.question.authorId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Only the question owner can accept an answer",
      });
    }

    await prisma.$transaction([
      prisma.answer.updateMany({
        where: { questionId: answer.questionId },
        data: { isAccepted: false },
      }),
      prisma.answer.update({
        where: { id },
        data: { isAccepted: true },
      }),
      prisma.question.update({
        where: { id: answer.questionId },
        data: { acceptedAnswerId: id },
      }),
    ]);

    return res.status(200).json({
      success: true,
      message: "Answer accepted successfully",
    });
  } catch (error) {
    console.error("Accept answer error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
