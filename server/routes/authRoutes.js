const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const emailService = require("../services/emailService");
const router = express.Router();
module.exports = router;

router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        message: "Email already exists",
      });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: "user",
    });
    res.status(201).json({
      message: "User registered successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

router.post("/login", async (req, res) => {
  console.log("LOGIN DATA:", req.body);
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({
        message: "User not found",
      });
    }
    const isMatch = await bcrypt.compare(
      password,
      user.password
    );
    if (!isMatch) {
      return res.status(400).json({
        message: "Invalid credentials",
      });
    }

    if (user.role === "admin" && user.adminTwoFactorEnabled) {
      return res.json({
        twoFactorRequired: true,
        email: user.email,
      });
    }

    const token = jwt.sign(
      {
        userId: user._id,
        role: user.role,
      },
      "secretkey",
      {
        expiresIn: "1d",
      }
    );
    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

router.post("/send-otp", async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user || user.role !== "admin") {
      return res.status(400).json({
        message: "User not found",
      });
    }
    if (!user.adminTwoFactorEnabled) {
      return res.status(400).json({
        message: "2FA is not enabled for this user",
      });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.otp = otp;
    user.otpExpiry = new Date(Date.now() + 5 * 60 * 1000);
    await user.save();

    await emailService.sendAdminOtpEmail(user, otp);

    res.json({
      message: "Verification code sent successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

router.post("/verify-otp", async (req, res) => {
  try {
    const { email, otp } = req.body;
    const user = await User.findOne({ email });
    if (!user || user.role !== "admin") {
      return res.status(400).json({
        message: "Invalid credentials",
      });
    }
    if (!user.adminTwoFactorEnabled) {
      return res.status(400).json({
        message: "2FA is not enabled for this user",
      });
    }
    if (!user.otp || user.otp !== otp) {
      return res.status(400).json({
        message: "Invalid verification code",
      });
    }
    if (!user.otpExpiry || new Date(user.otpExpiry) < new Date()) {
      return res.status(400).json({
        message: "Verification code has expired",
      });
    }

    user.otp = null;
    user.otpExpiry = null;
    await user.save();

    const token = jwt.sign(
      {
        userId: user._id,
        role: user.role,
      },
      "secretkey",
      {
        expiresIn: "1d",
      }
    );

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

router.post("/resend-otp", async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user || user.role !== "admin") {
      return res.status(400).json({
        message: "User not found",
      });
    }
    if (!user.adminTwoFactorEnabled) {
      return res.status(400).json({
        message: "2FA is not enabled for this user",
      });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.otp = otp;
    user.otpExpiry = new Date(Date.now() + 5 * 60 * 1000);
    await user.save();

    await emailService.sendAdminOtpEmail(user, otp);

    res.json({
      message: "Verification code resent successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

router.get("/profile/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");
    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

router.put("/profile/:id", async (req, res) => {
  try {
    const { name, email, adminTwoFactorEnabled } = req.body;
    const updateFields = {};
    if (name !== undefined) updateFields.name = name;
    if (email !== undefined) updateFields.email = email;
    if (adminTwoFactorEnabled !== undefined) {
      updateFields.adminTwoFactorEnabled = adminTwoFactorEnabled;
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      updateFields,
      { new: true }
    );

    res.json({
      id: user._id,
      name: user.name,
      email: user.email,
      adminTwoFactorEnabled: user.adminTwoFactorEnabled,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

router.put(
  "/change-password/:id",
  async (req, res) => {
    try {
      const {
        currentPassword,
        newPassword,
      } = req.body;

      const user = await User.findById(
        req.params.id
      );

      const isMatch =
        await bcrypt.compare(
          currentPassword,
          user.password
        );

      if (!isMatch) {
        return res.status(400).json({
          message:
            "Current password is incorrect",
        });
      }

      const hashedPassword =
        await bcrypt.hash(newPassword, 10);

      user.password = hashedPassword;

      await user.save();

      res.json({
        message:
          "Password updated successfully",
      });
    } catch (error) {
      res.status(500).json({
        message: error.message,
      });
    }
  }
);

router.get("/users", async (req, res) => {
  try {
    const users = await User.find().select(
      "_id name email"
    );

    res.json(users);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

router.get("/employees", async (req, res) => {
  try {
    const users = await User.find({
      role: "user",
    }).select("_id name email role");
    res.json(users);
  } catch (error) {
    res.status(500).json(error);
  }
});

router.put("/employee/:id", async (req, res) => {
  try {
    const { name, email, role } =
      req.body;
    const user =
      await User.findByIdAndUpdate(
        req.params.id,
        {
          name,
          email,
          role,
        },
        { new: true }
      );
    res.json(user);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

router.delete("/employee/:id", async (req, res) => {
  try {
    await User.findByIdAndDelete(
      req.params.id
    );
    res.json({
      message:
        "Employee deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

module.exports = router;