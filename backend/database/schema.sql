CREATE DATABASE IF NOT EXISTS server_monitoring;
USE server_monitoring;

CREATE TABLE IF NOT EXISTS metrics (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  cpu_usage DECIMAL(6,2) NOT NULL,
  memory_usage DECIMAL(6,2) NOT NULL,
  disk_usage DECIMAL(6,2) NOT NULL,
  memory_used_gb DECIMAL(10,2) NOT NULL,
  memory_total_gb DECIMAL(10,2) NOT NULL,
  disk_used_gb DECIMAL(10,2) NOT NULL,
  disk_total_gb DECIMAL(10,2) NOT NULL,
  hostname VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_metrics_created_at (created_at)
);

CREATE TABLE IF NOT EXISTS alerts (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  metric_name VARCHAR(30) NOT NULL,
  metric_value DECIMAL(6,2) NOT NULL,
  threshold_value DECIMAL(6,2) NOT NULL,
  message VARCHAR(500) NOT NULL,
  resolved BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_alerts_resolved (resolved)
);
