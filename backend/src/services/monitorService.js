const pool = require("../config/database");
const { collectMetrics } = require("./metricsService");

function thresholds() {
  return {
    cpu: Number(process.env.CPU_THRESHOLD || 80),
    memory: Number(process.env.MEMORY_THRESHOLD || 80),
    disk: Number(process.env.DISK_THRESHOLD || 85)
  };
}

async function recordSnapshot() {
  const m = await collectMetrics();
  await pool.execute(
    `INSERT INTO metrics (cpu_usage, memory_usage, disk_usage, memory_used_gb,
      memory_total_gb, disk_used_gb, disk_total_gb, hostname)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [m.cpuUsage, m.memoryUsage, m.diskUsage, m.memoryUsedGb,
      m.memoryTotalGb, m.diskUsedGb, m.diskTotalGb, m.hostname]
  );

  const limits = thresholds();
  for (const [key, value, limit] of [
    ["CPU", m.cpuUsage, limits.cpu],
    ["Memory", m.memoryUsage, limits.memory],
    ["Disk", m.diskUsage, limits.disk]
  ]) {
    if (value >= limit) {
      const [recent] = await pool.execute(
        "SELECT id, created_at FROM alerts WHERE metric_name=? AND resolved=0 ORDER BY id DESC LIMIT 1",
        [key]
      );
      // Avoid creating a duplicate active alert for every monitoring interval.
      if (!recent.length) {
        await pool.execute(
          "INSERT INTO alerts (metric_name, metric_value, threshold_value, message) VALUES (?, ?, ?, ?)",
          [key, value, limit, `${key} usage reached ${value}% (threshold: ${limit}%).`]
        );
      } else {
        await pool.execute("UPDATE alerts SET metric_value=? WHERE id=?", [value, recent[0].id]);
      }
    } else {
      await pool.execute(
        "UPDATE alerts SET resolved=1 WHERE metric_name=? AND resolved=0",
        [key]
      );
    }
  }
  return m;
}

module.exports = { recordSnapshot, thresholds };
