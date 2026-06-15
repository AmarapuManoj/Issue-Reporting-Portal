const express = require("express");
const router = express.Router();
const Issue = require("../models/Issue");
const User = require("../models/User");
const authMiddleware = require("../middleware/authMiddleware");
const emailService = require("../services/emailService");


router.post("/", async (req, res) => {
  try {
    const issue = await Issue.create({
      ...req.body,

      history: [
        {
          action: "Issue Created",
        },
      ],
    });
    if (issue.raisedBy) {
      User.findById(issue.raisedBy).then((user) => {
        if (user) {
          emailService.sendIssueCreatedEmail(issue, user);
        }
      }).catch((err) => console.error("Error retrieving user for creation email:", err));
    }
    res.status(201).json(issue);
  }
  catch (err) {
    res.status(500).json(err);
  }
});

router.get("/", async (req, res) => {
  try {
    const issues = await Issue.find()
      .populate("raisedBy", "name email")
      .populate("assignedTo", "name email")
      .sort({
        createdAt: -1,
      });
    res.json(issues);
  }
  catch (err) {
    res.status(500).json(err);
  }
});

router.get("/:id", async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id)
      .populate("raisedBy", "name email")
      .populate("assignedTo", "name email");
    res.json(issue);
  }
  catch (err) {
    res.status(500).json(err);
  }
});

router.put("/:id", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message:
          "Only admins can update issue status",
      });
    }
    const issue = await Issue.findById(
      req.params.id
    );
    issue.status = req.body.status;
    issue.history.push({
      action: `Status changed to ${req.body.status}`,
    });
    await issue.save();

    const populatedIssue = await Issue.findById(issue._id)
      .populate("raisedBy", "name email")
      .populate("assignedTo", "name email");

    if (populatedIssue.raisedBy) {
      if (req.body.status === "Resolved") {
        emailService.sendIssueResolvedEmail(populatedIssue, populatedIssue.raisedBy);
      } else {
        emailService.sendStatusUpdatedEmail(populatedIssue, populatedIssue.raisedBy);
      }
    }

    res.json(populatedIssue);
  }
  catch (err) {
    res.status(500).json(err);
  }
});

router.post("/:id/comment", async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id);
    issue.comments.push({
      text: req.body.text,
    });
    issue.history.push({
      action: "Comment Added",
    });
    await issue.save();
    res.json(issue);
  }
  catch (err) {
    res.status(500).json(err);
  }
});

router.put("/:id/assign", async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id);
    issue.assignedTo = req.body.assignedTo;
    const assignedUser =
      await User.findById(
        req.body.assignedTo
      );
    issue.history.push({
      action: `Assigned to ${assignedUser.name}`,
    });
    await issue.save();

    const populatedIssue = await Issue.findById(issue._id)
      .populate("raisedBy", "name email")
      .populate("assignedTo", "name email");

    if (assignedUser) {
      emailService.sendIssueAssignedEmail(populatedIssue, assignedUser);
    }

    res.json(populatedIssue);
  } catch (error) {
    res.status(500).json(error);
  }
});

router.delete("/:id", async (req, res) => {
  try {
    await Issue.findByIdAndDelete(req.params.id);
    res.json({
      message: "Issue Deleted Successfully",
    });
  } catch (error) {
    res.status(500).json(error);
  }
});

module.exports = router;