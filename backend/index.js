const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const config = require("./config");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Import routes
const authRoutes = require("./routes/auth");
const clothingRoutes = require("./routes/clothing");
const weatherRoutes = require("./routes/weather");

// Connect to MongoDB
mongoose.connect(config.MONGO_URI, {
  serverSelectionTimeoutMS: 5000 // 5 second timeout
})
  .then(() => console.log("✅ MongoDB connected successfully"))
  .catch((err) => {
    console.error("❌ MongoDB connection error:", err.message);
    process.exit(1); // Exit if DB connection fails to avoid hanging
  });

// Serving static files from uploads directory
const path = require('path');
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/clothing", clothingRoutes);
app.use("/api/weather", weatherRoutes);
app.use("/api/get-style", require("./routes/getStyle"));

// Basic route
app.get("/", (req, res) => {
  res.json({ message: "Wardrobe Wizardry Backend API" });
});

const PORT = config.PORT;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
