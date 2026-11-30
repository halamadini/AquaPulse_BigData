# AquaPulse 💧
### Smart Water Availability Monitoring System

AquaPulse is a system for monitoring water availability across different areas. Users can submit reports about water outages or low water pressure. The system collects and analyzes reports to identify possible local water-supply issues and generate alerts when report activity meets configured conditions.

## Repository components

| Folder | Purpose | Planned technology |
|---|---|---|
| `frontend/` | User interface | React + Vite |
| `backend/` | API, report validation, event publishing | Node.js + Express |
| `bigdata/` | Streaming and analysis | Kafka + Spark (Scala) + Bloom Filter |
| `data/` | Small simulated datasets | JSON |
| `docs/` | Architecture and project documentation | Markdown / diagrams |


## Requirements

- Git
- Node.js (LTS) and npm
- JDK 17 or a JDK version supported by the selected Spark release
- sbt (for the Scala/Spark module)


## Start the frontend

```bash
cd frontend
npm install
npm run dev
```

Vite will print the local development URL in the terminal.

## Start the backend

In a second terminal:

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

On Windows PowerShell, if `cp` is unavailable, use:

```powershell
Copy-Item .env.example .env
```

The backend starter exposes `GET /api/health`. The report endpoint and Kafka publishing will be implemented in the next development step.

## Build the Spark module

```bash
cd bigdata/spark
sbt compile
```

The Spark application is a starter scaffold. Kafka consumption, Bloom Filter integration, aggregation rules, and MongoDB persistence still need to be implemented and tested by the team.

## Simulated data

A small sample dataset is available at `data/sample-reports.json`. It is only test data, not real water-service information.

## Team workflow

Before editing, run `git pull`. Work on a separate branch for each feature where possible, then open a Pull Request for review. Avoid committing `.env`, `node_modules/`, build output, or real personal data.

## Project status

🚧 Initial development scaffold. This repository contains development configuration and starter files, not a completed application.
