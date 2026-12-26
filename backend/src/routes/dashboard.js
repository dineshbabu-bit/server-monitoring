const express = require("express");
const pool = require("../config/database");
const { collectMetrics } = require("../services/metricsService");
const { thresholds } = require("../services/monitorService");
const router = express.Router();

const RANGE_MS = {
  "1h": 60 * 60 * 1000,
  "6h": 6 * 60 * 60 * 1000,
  "24h": 24 * 60 * 60 * 1000,
  "7d": 7 * 24 * 60 * 60 * 1000
};

router.get("/current", async (req, res, next) => {
  try {
    res.json({
      metrics: await collectMetrics(),
      thresholds: thresholds(),
      intervalSeconds: Math.max(5, Number(process.env.MONITOR_INTERVAL_SECONDS || 10))
    });
  } catch (e) { next(e); }
});

router.get("/history", async (req, res, next) => {
  try {
    const rangeKey = String(req.query.range || "").toLowerCase();
    const rawLimit = Number.parseInt(req.query.limit, 10);
    const maxLimit = Number.isFinite(rawLimit) ? Math.min(500, Math.max(10, rawLimit)) : 300;

    if (RANGE_MS[rangeKey]) {
      const since = new Date(Date.now() - RANGE_MS[rangeKey]);
      const [rows] = await pool.execute(
        `SELECT id, cpu_usage AS cpu, memory_usage AS memory, disk_usage AS disk,
                memory_used_gb AS memoryUsedGb, memory_total_gb AS memoryTotalGb,
                disk_used_gb AS diskUsedGb, disk_total_gb AS diskTotalGb,
                hostname, created_at AS timestamp
         FROM metrics
         WHERE created_at >= ?
         ORDER BY id DESC
         LIMIT ${maxLimit}`,
        [since]
      );
      return res.json(rows.reverse());
    }

    const defaultLimit = req.query.limit ? maxLimit : 30;
    const [rows] = await pool.execute(
      `SELECT id, cpu_usage AS cpu, memory_usage AS memory, disk_usage AS disk,
              memory_used_gb AS memoryUsedGb, memory_total_gb AS memoryTotalGb,
              disk_used_gb AS diskUsedGb, disk_total_gb AS diskTotalGb,
              hostname, created_at AS timestamp
       FROM metrics
       ORDER BY id DESC
       LIMIT ${defaultLimit}`
    );
    res.json(rows.reverse());
  } catch (e) { next(e); }
});

router.get("/alerts", async (req, res, next) => {
  try {
    const rawLimit = Number.parseInt(req.query.limit, 10);
    const limit = Number.isFinite(rawLimit) ? Math.min(200, Math.max(1, rawLimit)) : 50;
    const [rows] = await pool.execute(
      `SELECT id, metric_name AS metric, metric_value AS value, threshold_value AS threshold,
              message, resolved, created_at AS timestamp
       FROM alerts
       ORDER BY id DESC
       LIMIT ${limit}`
    );
    res.json(rows);
  } catch (e) { next(e); }
});

router.get("/summary", async (req, res, next) => {
  try {
    const [[total]] = await pool.execute("SELECT COUNT(*) AS samples FROM metrics");
    const [[active]] = await pool.execute("SELECT COUNT(*) AS activeAlerts FROM alerts WHERE resolved=0");
    const [[resolved]] = await pool.execute("SELECT COUNT(*) AS resolvedAlerts FROM alerts WHERE resolved=1");
    const [[latest]] = await pool.execute("SELECT created_at AS lastSample FROM metrics ORDER BY id DESC LIMIT 1");
    const [[earliest]] = await pool.execute("SELECT created_at AS firstSample FROM metrics ORDER BY id ASC LIMIT 1");
    res.json({
      samples: total.samples,
      activeAlerts: active.activeAlerts,
      resolvedAlerts: resolved.resolvedAlerts,
      totalAlerts: active.activeAlerts + resolved.resolvedAlerts,
      lastSample: latest?.lastSample || null,
      firstSample: earliest?.firstSample || null
    });
  } catch (e) { next(e); }
});

module.exports = router;
