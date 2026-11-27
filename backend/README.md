# Backend — Node.js + Express

## Run locally

1. Copy `.env.example` to `.env`.
2. Install dependencies: `npm install`.
3. Start development server: `npm run dev`.

On Windows PowerShell, copy the environment file with:

```powershell
Copy-Item .env.example .env
```

Health-check endpoint:

`GET http://localhost:5000/api/health`

Kafka and MongoDB packages are included as planned dependencies, but their connections and report API routes have not yet been implemented.
