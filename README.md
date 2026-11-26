# AquaPulse 💧
### Smart Water Availability Monitoring System

AquaPulse is a system for monitoring water availability across different areas. Users can submit reports about water outages or low water pressure. The system collects and analyzes reports to identify possible local water-supply issues and generate alerts when report activity meets defined conditions.

## Project goals
- Allow users to submit water-related reports.
- Collect reports from different areas.
- Identify possible duplicate reports.
- Analyze incoming reports and detect unusual report activity by area.
- Store reports, analysis results, and alerts.

## Planned technology stack
| Component | Technology | Responsibility |
|---|---|---|
| Frontend | React | User interface and report submission |
| Backend | Node.js + Express | API and communication between components |
| Streaming | Apache Kafka | Receive and transport report events |
| Processing | Apache Spark (Scala) | Analyze incoming reports |
| Duplicate detection | Bloom Filter | Help identify likely duplicate reports |
| Database | MongoDB | Store reports and analysis results |

> The exact implementation and integration details may be adjusted by the team during development.

## System workflow (planned)
1. A user submits a water report through the frontend.
2. The backend validates the report and publishes an event to Kafka.
3. The data-processing pipeline checks for likely duplicates using a Bloom Filter.
4. Spark analyzes valid reports, for example by area and time window.
5. The system stores reports and analysis results in MongoDB.
6. The application displays alerts when configured thresholds indicate a possible issue.

## Data
The initial version is planned to use simulated reports. It does not require physical sensors or a live connection to water companies.

Example report:

```json
{
  "reportId": "sample-001",
  "area": "Nablus",
  "issueType": "WATER_OUTAGE",
  "description": "Water is currently unavailable",
  "reportedAt": "2026-11-26T09:30:00Z"
}
```

## Repository structure

```text
AquaPulse/
├── frontend/
├── backend/
├── bigdata/
│   ├── kafka/
│   ├── spark/
│   └── bloom-filter/
├── data/
├── docs/
├── .gitignore
└── README.md
```

## Getting started
This repository currently contains the initial project structure and documentation. Application code, dependencies, environment variables, and run instructions will be added as each component is implemented.

## Project status
🚧 In development.
