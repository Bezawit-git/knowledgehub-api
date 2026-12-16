
import prisma from "../config/prisma.js";
import {
  createQuestionSchema,
  updateQuestionSchema,
} from "../validators/questionValidator.js";

// CREATE QUESTION
export const createQuestion = async (req, res) => {
  try {
    const validation = createQuestionSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.issues,
      });
    }

    const { title, description, tags } = validation.data;

    const question = await prisma.question.create({
      data: {
        title,
        description,
        authorId: req.user.id,
        tags: {
          create: [...new Set(tags.map((tag) => tag.toLowerCase()))].map(
            (name) => ({
              tag: {
                connectOrCreate: {
                  where: { name },
                  create: { name },
                },
              },
            })
          ),
        },
      },
      include: {
        author: {
          select: { id: true, name: true, reputation: true },
        },
        tags: {
          include: { tag: true },
        },
      },
    });

    return res.status(201).json({
      success: true,
      message: "Question created successfully",
      data: { question },
    });
  } catch (error) {
    console.error("Create question error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// GET ALL QUESTIONS
export const getQuestions = async (req, res) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
      50,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 10)
    );
    const skip = (page - 1) * limit;

    const search = String(req.query.search || "").trim();
    const sort = req.query.sort || "newest";
    const tag = String(req.query.tag || "").trim().toLowerCase();

    const where = {
      ...(search
        ? {
            OR: [
              { title: { contains: search, mode: "insensitive" } },
              { description: { contains: search, mode: "insensitive" } },
            ],
          }
        : {}),
      ...(tag
        ? {
            tags: {
              some: {
                tag: { name: tag },
              },
            },
          }
        : {}),
    };

    let orderBy = { createdAt: "desc" };

    if (sort === "popular") {
      orderBy = { votes: { _count: "desc" } };
    } else if (sort === "unanswered") {
      where.answers = { none: {} };
    } else if (sort !== "newest") {
      return res.status(400).json({
        success: false,
        message: "Sort must be newest, popular, or unanswered",
      });
    }

    const [questions, total] = await prisma.$transaction([
      prisma.question.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        include: {
          author: {
            select: { id: true, name: true, reputation: true },
          },
          tags: { include: { tag: true } },
          _count: {
            select: { answers: true, votes: true },
          },
        },
      }),
      prisma.question.count({ where }),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        questions,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    console.error("Get questions error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// GET SINGLE QUESTION
export const getQuestionById = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid question ID",
      });
    }

    const question = await prisma.question.findUnique({
      where: { id },
      include: {
        author: {
          select: { id: true, name: true, reputation: true },
        },
        tags: { include: { tag: true } },
        answers: {
          include: {
            author: {
              select: { id: true, name: true, reputation: true },
            },
            _count: { select: { votes: true, comments: true } },
          },
          orderBy: { createdAt: "asc" },
        },
        _count: { select: { votes: true, comments: true } },
      },
    });

    if (!question) {
      return res.status(404).json({
        success: false,
        message: "Question not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: { question },
    });
  } catch (error) {
    console.error("Get question error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// UPDATE QUESTION
export const updateQuestion = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid question ID",
      });
    }

    const validation = updateQuestionSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.issues,
      });
    }

    const existing = await prisma.question.findUnique({
      where: { id },
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Question not found",
      });
    }

    if (existing.authorId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You can only update your own questions",
      });
    }

    const { title, description, tags } = validation.data;

    const question = await prisma.question.update({
      where: { id },
      data: {
        ...(title !== undefined ? { title } : {}),
        ...(description !== undefined ? { description } : {}),
        ...(tags !== undefined
          ? {
              tags: {
                deleteMany: {},
                create: [...new Set(tags.map((tag) => tag.toLowerCase()))].map(
                  (name) => ({
                    tag: {
                      connectOrCreate: {
                        where: { name },
                        create: { name },
                      },
                    },
                  })
                ),
              },
            }
          : {}),
      },
      include: {
        author: {
          select: { id: true, name: true },
        },
        tags: { include: { tag: true } },
      },
    });

    return res.status(200).json({
      success: true,
      message: "Question updated successfully",
      data: { question },
    });
  } catch (error) {
    console.error("Update question error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// DELETE QUESTION
export const deleteQuestion = async (req, res) => {
  try {
    const id = Number(req.params.id);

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

    if (
      question.authorId !== req.user.id &&
      req.user.role !== "ADMIN"
    ) {
      return res.status(403).json({
        success: false,
        message: "You cannot delete this question",
      });
    }

    await prisma.question.delete({
      where: { id },
    });

    return res.status(200).json({
      success: true,
      message: "Question deleted successfully",
    });
  } catch (error) {
    console.error("Delete question error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
