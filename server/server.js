const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();
const authRoutes = require("./routes/authRoutes");
const app = express();
const emailSettingsRoutes = require("./routes/emailSettingsRoutes");
app.use(cors());
app.use(express.json());
app.use("/api/email-settings", emailSettingsRoutes);
app.use("/api/issues", require("./routes/issueRoutes"));
app.use("/api/auth", authRoutes);
app.get("/", (req, res) => {
  res.send("Issue Reporting API Running");
});
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected");
  })
  .catch((err) => {
    console.log(err);
  });
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});