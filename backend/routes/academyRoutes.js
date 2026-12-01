const express = require("express");
const router = express.Router();
const Academy = require("../models/Academy");

const ALLOWED_SORT_FIELDS = ["createdAt", "academyName", "fees", "sport"];
let statsCache = { value: null, expiresAt: 0 };

// Simple request validation helper
function validateAcademyInput(payload, { partial = false } = {}) {
  const errors = [];
  if (!partial || (partial && payload.hasOwnProperty('academyName'))) {
    if (!payload.academyName || String(payload.academyName).trim().length === 0) {
      errors.push('academyName is required');
    }
  }
  if (!partial || (partial && payload.hasOwnProperty('sport'))) {
    if (!payload.sport || String(payload.sport).trim().length === 0) {
      errors.push('sport is required');
    }
  }
  if (!partial || (partial && payload.hasOwnProperty('fees'))) {
    if (payload.fees === undefined || payload.fees === null || isNaN(Number(payload.fees))) {
      errors.push('fees must be a number');
    } else if (Number(payload.fees) < 0) {
      errors.push('fees must be >= 0');
    }
  }

  if (payload.contact && String(payload.contact).trim().length > 0) {
    const cleaned = String(payload.contact).replace(/\D/g, '');
    if (cleaned.length < 7) errors.push('contact seems too short');
  }

  return errors;
}

router.post("/add", async (req, res) => {
  try {
    const errors = validateAcademyInput(req.body, { partial: false });
    if (errors.length) return res.status(400).json({ error: errors.join('; ') });

    const academy = new Academy(req.body);
    await academy.save();
    res.status(201).json({ message: "Academy added successfully", academy });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.get("/", async (req, res) => {
  try {
    const {
      q = "",
      sport = "",
      sortBy = "createdAt",
      order = "desc",
      page = 1,
      limit = 12,
    } = req.query;

    const filter = {};

    if (q) {
      // Use text search when available and q is not trivial
      filter.$text = { $search: q };
    }

    if (sport) {
      filter.sport = sport;
    }

    const sortField = ALLOWED_SORT_FIELDS.includes(sortBy) ? sortBy : "createdAt";
    const sortOrder = order.toLowerCase() === "asc" ? 1 : -1;
    const pageNum = Math.max(parseInt(page, 10) || 1, 1);
    const perPage = Math.min(Math.max(parseInt(limit, 10) || 12, 1), 100);

    const [total, data] = await Promise.all([
      Academy.countDocuments(filter),
      Academy.find(filter)
        .select("academyName sport fees ageGroup address contact image createdAt")
        .sort({ [sortField]: sortOrder })
        .skip((pageNum - 1) * perPage)
        .limit(perPage)
        .lean(),
    ]);

    res.json({ data, total, page: pageNum, limit: perPage, pages: Math.ceil(total / perPage) });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/stats", async (req, res) => {
  try {
    const now = Date.now();
    if (!statsCache.value || now > statsCache.expiresAt) {
      const stats = await Academy.aggregate([
        {
          $group: {
            _id: "$sport",
            count: { $sum: 1 },
          },
        },
        {
          $project: {
            sport: "$_id",
            count: 1,
            _id: 0,
          },
        },
      ]);
      statsCache = {
        value: stats,
        expiresAt: now + 30 * 1000, // cache 30 seconds
      };
    }
    res.json(statsCache.value);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const academy = await Academy.findById(req.params.id);
    if (!academy) {
      return res.status(404).json({ error: "Academy not found" });
    }
    res.json(academy);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const deleted = await Academy.findByIdAndDelete(req.params.id).lean();
    if (!deleted) return res.status(404).json({ error: "Academy not found" });
    res.json({ message: "Deleted successfully", academy: deleted });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const errors = validateAcademyInput(req.body, { partial: true });
    if (errors.length) return res.status(400).json({ error: errors.join('; ') });

    const updatedAcademy = await Academy.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!updatedAcademy) {
      return res.status(404).json({ error: "Academy not found" });
    }
    res.json({ message: "Academy updated successfully", academy: updatedAcademy });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;