require("dotenv").config();
const express = require("express");
const cors = require("cors");
const pool = require("./config/database");
const dashboardRoutes = require("./routes/dashboard");
const alertRoutes = require("./routes/alerts");
const { recordSnapshot } = require("./services/monitorService");

const app = express();
app.use(cors({ origin: process.env.FRONTEND_ORIGIN || "http://localhost:5173" }));
app.use(express.json());
app.get("/api/health", (req, res) => res.json({ status: "ok", service: "server-monitoring-api" }));
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/alerts", alertRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: "Server error. Check backend terminal and database settings." });
});

const port = Number(process.env.PORT || 5000);
async function start() {
  await pool.query("SELECT 1");
  console.log("MySQL connection successful.");
  app.listen(port, () => console.log(`Backend running at http://localhost:${port}`));
  const interval = Math.max(5, Number(process.env.MONITOR_INTERVAL_SECONDS || 10)) * 1000;
  const sample = async () => {
    try { await recordSnapshot(); }
    catch (e) { console.error("Monitoring sample failed:", e.message); }
  };
  await sample();
  setInterval(sample, interval);
}
start().catch(e => {
  console.error("Could not start backend. Check MySQL is running and .env values are correct.");
  console.error(e.message);
  process.exit(1);
});
