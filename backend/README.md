# AquaPulse Backend – MongoDB & Dashboard Integration

## 1. Overview

The AquaPulse Backend is responsible for managing water reports, storing data in MongoDB, retrieving analytical results, and providing information to the frontend dashboard.

It provides REST API endpoints that connect the backend with the database and frontend application.

## 2. Technologies Used

- Node.js
- Express.js
- MongoDB
- JavaScript
- REST API
## MongoDB Atlas Configuration

AquaPulse uses MongoDB Atlas as its cloud database service.

The database is named `AquaPulse` and contains the following collections:

- `reports`
- `areaStatistics`
- `alerts`

The backend connects to MongoDB Atlas using a MongoDB connection URI stored in an environment variable.

For security reasons, database credentials are not included in the GitHub repository.

Each team member must configure their own local `.env` file before running the backend.
## 3. Main Responsibilities

- Configure and manage the MongoDB connection.
- Store incoming water reports.
- Validate report data before storage.
- Retrieve all stored reports.
- Retrieve reports by area.
- Store Spark SQL area statistics.
- Retrieve dashboard analytics.
- Retrieve alert information.
- Provide data to the frontend dashboard.

## 4. Database Structure

Database: `AquaPulse`

Collections:

- `reports`: Stores water reports.
- `areaStatistics`: Stores aggregated statistics for each area.
- `alerts`: Stores generated alerts and their severity levels.

## 5. API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/reports` | Retrieve all reports. |
| POST | `/api/reports` | Save multiple reports. |
| GET | `/api/analytics/summary` | Retrieve dashboard summary. |
| GET | `/api/analytics/statistics` | Retrieve area statistics. |
| GET | `/api/health` | Check backend availability. |

## 6. Data Validation and Storage

The backend validates incoming reports and analytical statistics before saving them.

MongoDB bulk operations are used to process multiple reports efficiently.

Unique indexes are used to prevent duplicate report IDs and duplicate area statistics.

## 7. Dashboard Integration

The backend provides the frontend with information needed to display:

- Total Reports.
- Affected Areas.
- Water Outages.
- Low Water Pressure.
- Water Leaks.
- Active Alerts.
- Area Statistics.

## 8. Testing

The backend was tested using PowerShell REST API requests.

Testing included:

- Retrieving stored reports.
- Counting reports by area.
- Retrieving area statistics.
- Retrieving dashboard summaries.
- Checking stored reports and alert information.

## 9. Running Locally

Install dependencies:

```bash
npm install
```

Configure the environment variables using `.env.example`.

Start the backend:

```bash
npm run dev
```

The backend uses the configured MongoDB connection and API port.

## 10. Project Integration

The backend is part of the AquaPulse data processing pipeline.

It works with the Big Data components to make processed reports, analytical statistics, and alerts available for storage and dashboard visualization.
