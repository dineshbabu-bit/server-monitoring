# Cloud-Based Server Monitoring and Alert System
## Full-stack local-first edition

This project is a three-tier web application for monitoring the Windows machine on which the backend runs. It uses React, Node.js/Express and MySQL. It does not use AI/ML, paid APIs or external API keys.

**AWS deployment is intentionally not included in this phase.**

## 1. Requirements
- Windows 10/11
- Node.js LTS (install from https://nodejs.org/)
- MySQL Server 8.x and MySQL Workbench (or another MySQL client)
- VS Code or Antigravity (optional)

## 2. Create the database
1. Start the MySQL server.
2. Open MySQL Workbench and connect to your local server.
3. Open `backend/database/schema.sql`.
4. Execute the whole script. It creates the `server_monitoring` database and required tables.

## 3. Configure the backend
1. Open the project folder in VS Code.
2. Open `backend`.
3. Copy `.env.example` and rename the copy to `.env`.
4. Edit `DB_USER` and `DB_PASSWORD` to match your local MySQL credentials. If your MySQL root account has no password, leave `DB_PASSWORD=` blank.
5. Do not share your `.env` file or commit it to GitHub.

Example:
```
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_actual_mysql_password
DB_NAME=server_monitoring
```

## 4. Install dependencies
Open PowerShell in the main project folder:
```powershell
npm install
npm run install:all
```

## 5. Start the application
From the main project folder:
```powershell
npm run dev
```
Open the frontend at **http://localhost:5173**. The backend API runs at **http://localhost:5000**.

If you prefer separate terminals:
```powershell
# Terminal 1
cd backend
npm install
npm run dev
```
```powershell
# Terminal 2
cd frontend
npm install
npm run dev
```

## 6. Verify the backend
Open http://localhost:5000/api/health. Expected response:
```json
{"status":"ok","service":"server-monitoring-api"}
```
The dashboard samples CPU, memory and disk every 10 seconds and stores results in MySQL.

## 7. Configure alert thresholds
Edit `backend/.env`:
```
CPU_THRESHOLD=80
MEMORY_THRESHOLD=80
DISK_THRESHOLD=85
MONITOR_INTERVAL_SECONDS=10
```
Restart the backend after changing these settings. Threshold alerts are created when a metric crosses its configured limit. An active alert is updated rather than repeatedly duplicated; it is automatically marked resolved when usage falls below its threshold.

## 8. Notes and limitations
- This local-first version monitors the computer running the Node.js backend. On Windows it reads local machine CPU, memory and disk metrics.
- Disk utilization is taken from the primary/root filesystem returned by the system information library.
- The frontend refreshes every 10 seconds.
- MySQL must be running before the backend starts.
- This is a student project starter, not a hardened production monitoring product. It currently has no login/authentication. Keep it on your trusted local network.
- Google Fonts is referenced by the stylesheet; if offline, the browser uses its fallback font.
- AWS deployment, remote multi-server agents, email notifications and authentication are future enhancements, not part of this local phase.

## Folder structure
```
server-monitoring-fullstack/
  backend/
    database/schema.sql
    src/config/
    src/routes/
    src/services/
    .env.example
    package.json
  frontend/
    src/App.jsx
    src/api.js
    src/main.jsx
    src/styles.css
    package.json
  package.json
  README.md
```
