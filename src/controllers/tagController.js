
import prisma from "../config/prisma.js";

// Get all tags
export const getTags = async (req, res) => {
  try {
    const tags = await prisma.tag.findMany({
      include: {
        _count: {
          select: { questions: true },
        },
      },
      orderBy: { name: "asc" },
    });

    return res.status(200).json({
      success: true,
      count: tags.length,
      data: tags,
    });
  } catch (error) {
    console.error("Get tags error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Get popular tags
export const getPopularTags = async (req, res) => {
  try {
    const tags = await prisma.tag.findMany({
      include: {
        _count: {
          select: { questions: true },
        },
      },
      orderBy: {
        questions: { _count: "desc" },
      },
      take: 10,
    });

    return res.status(200).json({
      success: true,
      count: tags.length,
      data: tags,
    });
  } catch (error) {
    console.error("Get popular tags error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Get one tag and its questions
export const getTagById = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid tag ID",
      });
    }

    const tag = await prisma.tag.findUnique({
      where: { id },
      include: {
        questions: {
          include: {
            question: {
              include: {
                author: {
                  select: { id: true, name: true },
                },
                _count: {
                  select: { answers: true, votes: true },
                },
              },
            },
          },
        },
      },
    });

    if (!tag) {
      return res.status(404).json({
        success: false,
        message: "Tag not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: tag,
    });
  } catch (error) {
    console.error("Get tag error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
