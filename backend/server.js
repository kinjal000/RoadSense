// backend/server.js
const path = require("path");
const fs = require("fs");

// Load .env file manually (for dotenv v17+ compatibility)
const envPath = path.join(__dirname, ".env");
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, "utf-8");
  envContent.split("\n").forEach((line) => {
    const [key, ...vals] = line.split("=");
    if (key && vals.length) process.env[key.trim()] = vals.join("=").trim();
  });
}

const express = require("express");
const http = require("http");
const cors = require("cors");

const { connectDB } = require("./config/db");
const Incident = require("./models/Incident");

// Routes
const roadRoutes = require("./routes/roadRoutes");
const incidentRoutes = require("./routes/incidentRoutes");
const authRoutes = require("./routes/authRoutes");

// Socket initializer (this already starts traffic simulator internally)
const initTrafficSocket = require("./sockets/trafficSocket");

const PORT = process.env.PORT || 4000;

const app = express();
app.use(cors());
app.use(express.json());

/**
 * Health check
 * Useful for testing backend availability
 */
app.get("/", (req, res) => {
  res.json({ status: "OK", message: "RoadSense backend running" });
});

// API routes
app.use("/api/roads", roadRoutes);
app.use("/api/incidents", incidentRoutes);
app.use("/api/auth", authRoutes);

// Create HTTP server
const server = http.createServer(app);

// --------------------
// START APPLICATION
// --------------------
(async function startServer() {
  try {
    // 1️⃣ Connect to MongoDB
    await connectDB();

    // 2️⃣ Initialize Socket.IO
    const io = initTrafficSocket(server);

    // 3️⃣ Attach io to app so controllers can emit events
    app.set("io", io);

    // 4️⃣ Incident reminder background job
    setInterval(async () => {
      try {
        const now = new Date();

        const dueIncidents = await Incident.find({
          reminderAt: { $lte: now },
          status: "OPEN"
        });

        for (const incident of dueIncidents) {
          io.emit("incidentReminder", incident);
          incident.reminderAt = null;
          await incident.save();
        }
      } catch (err) {
        console.error("Incident reminder job error:", err);
      }
    }, 60 * 1000); // every 1 minute

    // 5️⃣ Start HTTP server
    server.listen(PORT, () => {
      console.log(`🚦 RoadSense server running on port ${PORT}`);
    });

    // 6️⃣ Socket connection log (debug)
    io.on("connection", (socket) => {
      console.log("🔌 Client connected:", socket.id);
    });

  } catch (err) {
    console.error("❌ Server startup failed:", err);
    process.exit(1);
  }
})();
