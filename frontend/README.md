# AquaPulse Frontend — Dashboard First

The interface is focused on monitoring the real-time data pipeline. Citizen report submission pages have been removed from the main navigation and routes.

## Pages
- Dashboard overview
- Live Monitoring (incoming reports and periodic refresh)
- Area Map
- Analytics & Statistics
- Alerts (filter by severity)
- Authorities Dashboard

## Data flow
The frontend reads reports, latest area statistics, and alerts from the existing Express API:
- `GET /api/reports`
- `GET /api/analytics/statistics/latest`
- `GET /api/analytics/alerts`

The frontend refreshes dashboard data every 20 seconds. This displays data already stored by the backend; it does not itself prove the Kafka → Spark → MongoDB pipeline is running. Verify that pipeline separately during integration testing.

## Run
From this `frontend` folder:
1. `npm install`
2. `npm run dev`

Keep the backend running separately at `http://localhost:5000`. Set `VITE_API_URL` in `.env` if the API uses another address.
