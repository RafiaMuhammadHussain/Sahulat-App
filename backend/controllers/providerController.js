const Provider = require("../models/Provider");
const User = require("../models/User");
const { CATEGORIES } = require("../config/constants");
const { createNotification } = require("./notificationController");

// Trust score out of 100: 70 points from rating, 30 points from completed jobs
function withTrustScore(provider) {
  const plain = provider.toObject();
  const ratingPart = (plain.ratingAverage / 5) * 70;
  const jobsPart = (Math.min(plain.completedJobs, 30) / 30) * 30;
  plain.trustScore = Math.round(ratingPart + jobsPart);
  return plain;
}

function escapeRegex(text) {
  return String(text).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function applyAsProvider(req, res) {
  const { category, serviceTitle, description, price, area } = req.body;

  if (!category || !serviceTitle || !price || !area) {
    return res.status(400).json({ message: "Category, service title, price and area are required" });
  }
  if (CATEGORIES.indexOf(category) === -1) {
    return res.status(400).json({ message: "Invalid category" });
  }
  if (Number(price) <= 0) {
    return res.status(400).json({ message: "Price must be more than 0" });
  }

  const documents = (req.files || []).map(function (file) {
    return "/uploads/" + file.filename;
  });
  if (documents.length === 0) {
    return res.status(400).json({ message: "Upload at least one document" });
  }

  Provider.findOne({ user: req.user._id })
    .then(function (existing) {
      // A rejected provider can apply again
      if (existing && existing.status !== "rejected") {
        return res.status(400).json({ message: "You have already applied" });
      }

      let saveStep;
      if (existing) {
        existing.category = category;
        existing.serviceTitle = serviceTitle;
        existing.description = description || "";
        existing.price = Number(price);
        existing.area = area;
        existing.documents = documents;
        existing.status = "pending";
        existing.rejectionReason = "";
        saveStep = existing.save();
      } else {
        saveStep = Provider.create({
          user: req.user._id,
          category: category,
          serviceTitle: serviceTitle,
          description: description || "",
          price: Number(price),
          area: area,
          documents: documents,
        });
      }

      return saveStep.then(function (provider) {
        // Tell every admin about the new application
        const io = req.app.get("io");
        User.find({ role: "admin" }).then(function (admins) {
          admins.forEach(function (admin) {
            createNotification(
              io,
              admin._id,
              "New provider application",
              req.user.name + " applied as " + serviceTitle,
              null
            );
          });
        });
        res.status(201).json({ provider: provider });
      });
    })
    .catch(function (error) {
      res.status(500).json({ message: error.message });
    });
}

function getMyProfile(req, res) {
  Provider.findOne({ user: req.user._id })
    .then(function (provider) {
      res.json({ provider: provider ? withTrustScore(provider) : null });
    })
    .catch(function (error) {
      res.status(500).json({ message: error.message });
    });
}

// Customers see only verified providers
function listProviders(req, res) {
  const filter = { status: "verified" };
  if (req.query.category) filter.category = String(req.query.category);
  if (req.query.area) filter.area = String(req.query.area);
  if (req.query.search) {
    filter.serviceTitle = new RegExp(escapeRegex(req.query.search), "i");
  }

  Provider.find(filter)
    .populate("user", "name")
    .sort({ ratingAverage: -1, completedJobs: -1 })
    .then(function (providers) {
      res.json({ providers: providers.map(withTrustScore) });
    })
    .catch(function (error) {
      res.status(500).json({ message: error.message });
    });
}

function getProvider(req, res) {
  Provider.findById(req.params.id)
    .populate("user", "name")
    .then(function (provider) {
      if (!provider || (provider.status !== "verified" && req.user.role !== "admin")) {
        return res.status(404).json({ message: "Provider not found" });
      }
      res.json({ provider: withTrustScore(provider) });
    })
    .catch(function (error) {
      res.status(500).json({ message: error.message });
    });
}

// Admin: all applications, optional ?status=pending
function adminList(req, res) {
  const filter = {};
  if (req.query.status) filter.status = String(req.query.status);

  Provider.find(filter)
    .populate("user", "name email phone")
    .sort({ createdAt: -1 })
    .then(function (providers) {
      res.json({ providers: providers });
    })
    .catch(function (error) {
      res.status(500).json({ message: error.message });
    });
}

function verifyProvider(req, res) {
  Provider.findById(req.params.id)
    .then(function (provider) {
      if (!provider) {
        return res.status(404).json({ message: "Provider not found" });
      }
      provider.status = "verified";
      provider.rejectionReason = "";
      return provider.save().then(function () {
        createNotification(
          req.app.get("io"),
          provider.user,
          "Application approved",
          "You are now a verified provider. Customers can book you.",
          null
        );
        res.json({ provider: provider });
      });
    })
    .catch(function (error) {
      res.status(500).json({ message: error.message });
    });
}

function rejectProvider(req, res) {
  const reason = req.body.reason || "Documents were not clear";

  Provider.findById(req.params.id)
    .then(function (provider) {
      if (!provider) {
        return res.status(404).json({ message: "Provider not found" });
      }
      provider.status = "rejected";
      provider.rejectionReason = reason;
      return provider.save().then(function () {
        createNotification(
          req.app.get("io"),
          provider.user,
          "Application rejected",
          "Reason: " + reason,
          null
        );
        res.json({ provider: provider });
      });
    })
    .catch(function (error) {
      res.status(500).json({ message: error.message });
    });
}

module.exports = {
  applyAsProvider,
  getMyProfile,
  listProviders,
  getProvider,
  adminList,
  verifyProvider,
  rejectProvider,
};
