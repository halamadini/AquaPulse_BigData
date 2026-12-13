# 💧 AquaPulse

### Smart Water Availability Monitoring System

**Big Data Engineering — Course 10672333 | Fall 2026**

**An-Najah National University | Dr. Hamed Abdelhaq**

---

## 🌊 Project Overview

AquaPulse is a big data platform designed to monitor water availability and water-related issues across different Palestinian areas.

The system processes simulated water reports to identify:

- Water outages.
- Low water pressure.
- Water leaks.
- Affected areas.
- Water-related alerts and statistics.

The main goal is to support monitoring and decision-making through an integrated big data pipeline and an interactive dashboard.

The project uses synthetic data for demonstration purposes and does not represent verified real-world water conditions.

---

## 🏗️ System Architecture

AquaPulse follows an end-to-end big data pipeline consisting of the following stages:

1. **Data Generation:** Generates synthetic water reports containing a unique report ID, area, issue type, description, and timestamp.
2. **Apache Kafka:** Receives JSON events through the `water-reports` topic.
3. **Spark Structured Streaming:** Consumes incoming reports in micro-batches.
4. **Data Cleaning and Validation:** Parses JSON into DataFrames, handles missing values, and filters invalid reports.
5. **Bloom Filter:** Supports efficient duplicate report detection and removal.
6. **Spark SQL Analytics:** Calculates statistics, area rankings, and alerts.
7. **Backend REST API:** Receives processed reports and analytical results from Spark through HTTP requests.
8. **MongoDB Atlas:** Stores reports, area statistics, and alerts.
9. **React Dashboard:** Retrieves stored data through REST APIs and displays statistics, charts, maps, and alerts.

---

## 🛠️ Technologies Used

| Component | Technology |
|---|---|
| Data Generation | Scala and synthetic JSON data |
| Message Broker | Apache Kafka 3.9.1 (KRaft) |
| Data Processing | Apache Spark 4.2.0 |
| Stream Processing | Spark Structured Streaming |
| Data Analytics | Spark SQL and DataFrames |
| Duplicate Detection | Bloom Filter |
| Database | MongoDB Atlas |
| Backend | Node.js and Express.js |
| Communication | REST APIs and HTTP |
| Frontend | React and Vite |
| Build Tools | sbt and npm |
| Version Control | Git and GitHub |

---

## 📁 Repository Structure

```text
AquaPulse_BigData/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── models/
│   │   ├── routes/
│   │   └── server.js
│   ├── .env.example
│   └── README.md
├── bigdata/
│   ├── kafka/
│   │   ├── producer/
│   │   └── README.md
│   ├── spark/
│   ├── bloom-filter/
│   └── README.md
├── data/
├── docs/
├── frontend/
│   ├── src/
│   ├── public/
│   ├── .env.example
│   └── README.md
└── README.md
```

---

## 📋 Data Model

Each water report contains the following fields:

| Field | Description |
|---|---|
| `reportId` | Unique identifier for each report |
| `area` | Geographical area |
| `issueType` | Type of water issue |
| `description` | Description of the reported problem |
| `reportedAt` | Date and time of the report |

### Supported Water Issues

- `WATER_OUTAGE`
- `LOW_WATER_PRESSURE`
- `WATER_LEAK`

Sample data is provided in the `data/` directory. Additional synthetic reports can be generated using the Kafka producer.

---

## 📨 Apache Kafka

Apache Kafka acts as the message broker between the data generator and Spark.

### Main Features

- Synthetic water report generation.
- Unique report identifiers.
- JSON serialization.
- Timestamped events.
- Publishing reports to Kafka.
- Integration with Spark Structured Streaming.

### Kafka Configuration

| Property | Value |
|---|---|
| Bootstrap Server | `localhost:9092` |
| Topic | `water-reports` |
| Message Format | JSON |
| Kafka Mode | KRaft |

---

## ⚡ Spark Structured Streaming

Spark Structured Streaming receives incoming water reports from Kafka and processes them using micro-batches.

### Main Features

- Kafka stream consumption.
- JSON parsing.
- DataFrame transformation.
- Data cleaning and validation.
- Integration with the report processing pipeline.
- Sending processed results to the backend.
- Checkpoint-based streaming execution.

Stateful event-time windowing and watermarking require completion or further verification in the current streaming implementation.

---

## 🧹 Data Cleaning and Validation

Incoming water reports are cleaned and validated before further processing.

The cleaning process includes:

- Handling missing values.
- Removing unnecessary whitespace.
- Standardizing area names.
- Validating required fields.
- Validating supported water issue types.
- Validating report timestamps.
- Filtering invalid reports.
- Preparing clean data for duplicate detection and analytics.

---

## 🔍 Bloom Filter

A Bloom Filter is used as a probabilistic data structure to support efficient duplicate report detection.

It checks whether a report identifier may have been processed previously, reducing the memory requirements associated with maintaining large sets of identifiers.

### Benchmark

The project includes a benchmark implementation that compares the Bloom Filter with an exact set-based approach.

The comparison considers:

- False positive rate and observed error.
- Memory usage or estimated memory requirements.
- Execution time.
- Exact versus approximate results.
- Bloom Filter configuration parameters.

Benchmark results and parameter justification should be documented after running the evaluation.

---

## 📊 Spark SQL Analytics

The project implements 11 analytical queries using Spark SQL and DataFrames.

| Query | Description |
|---|---|
| 1 | Total Reports |
| 2 | Reports by Area |
| 3 | Reports by Issue Type |
| 4 | Unique Reports |
| 5 | Duplicate Reports |
| 6 | Reports by Area and Issue |
| 7 | Unique Reports by Area |
| 8 | Water Outage Percentage |
| 9 | Area Ranking |
| 10 | Area Statistics |
| 11 | Alert Generation |

These queries help identify affected areas, analyze water-related issues, and generate useful monitoring results.

---

## 🗄️ MongoDB Atlas

MongoDB Atlas is used to store processed data and analytical results.

### Storage Components

| Component | Purpose |
|---|---|
| Reports | Stores cleaned water reports |
| Area Statistics | Stores analytical results for each area |
| Alerts | Stores generated water-related alerts |

The backend communicates with MongoDB Atlas to insert, update, and retrieve processed data.

MongoDB Atlas is a cloud-based database service, so a local MongoDB server is not required.

---

## 🔗 Backend REST API

The backend is implemented using Node.js and Express.js.

### Main Responsibilities

- Connecting to MongoDB Atlas.
- Receiving processed reports from Spark.
- Receiving analytical results and alerts.
- Validating incoming data.
- Performing database operations.
- Providing data to the frontend dashboard.

### Verified Integration Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/reports` | Store processed water reports |
| POST | `/api/analytics` | Store area statistics and alerts |

The backend also provides data retrieval endpoints for dashboard access. Refer to the backend documentation and route files for the complete API reference.

---

## 🖥️ Frontend Dashboard

The AquaPulse dashboard is developed using React and Vite.

### Dashboard Features

- Total water reports.
- Affected areas.
- Water outage statistics.
- Active and stored alerts.
- Interactive area maps.
- Charts and visualizations.
- Live monitoring interface.
- Analytical statistics.
- Authorities dashboard.
- Arabic and English language support.

The frontend retrieves stored information from the backend REST APIs.

---

## 📦 Prerequisites

Before running the project, make sure the following are installed or configured:

- Git.
- Java 21.
- sbt.
- Apache Kafka 3.9.1.
- Node.js and npm.
- MongoDB Atlas account.
- Internet access for dependencies and database connectivity.

---

## 🚀 Running the Project Locally

The following instructions describe the tested Windows PowerShell setup without Docker.

Use a separate terminal for each long-running service.

### Step 1 — Clone the Repository

```powershell
git clone https://github.com/halamadini/AquaPulse_BigData.git
cd AquaPulse_BigData
```

### Step 2 — Start Apache Kafka

Open a new terminal:

```powershell
cd C:\kafka\kafka_2.13-3.9.1
```

Configure the Kafka heap:

```powershell
$env:KAFKA_HEAP_OPTS="-Xms1G -Xmx1G"
```

Start Kafka:

```powershell
.\bin\windows\kafka-server-start.bat .\config\kraft\server.properties
```

This assumes Kafka KRaft storage has already been initialized. For a new installation, configure and initialize storage before starting Kafka. Do not reformat existing storage.

Verify the Kafka topic:

```powershell
.\bin\windows\kafka-topics.bat --list --bootstrap-server localhost:9092
```

Create the topic if it does not exist:

```powershell
.\bin\windows\kafka-topics.bat --create --if-not-exists --topic water-reports --bootstrap-server localhost:9092 --partitions 1 --replication-factor 1
```

Keep the Kafka server running.

---

### Step 3 — Configure MongoDB and Start the Backend

Open a new terminal from the project root:

```powershell
cd backend
```

Create the environment file if needed:

```powershell
if (!(Test-Path .env)) { Copy-Item .env.example .env }
```

Configure `backend/.env` using your own MongoDB Atlas credentials:

```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-host>/
MONGODB_DATABASE=aquapulse
KAFKA_BROKERS=localhost:9092
KAFKA_REPORTS_TOPIC=water-reports
```

Make sure your IP address is authorized in MongoDB Atlas Network Access.

Install dependencies:

```powershell
npm install
```

Start the backend:

```powershell
npm start
```

Expected output:

```text
MongoDB connected successfully: aquapulse
AquaPulse backend listening on http://localhost:5000
```

Backend URL: http://localhost:5000

Keep the backend running.

---

### Step 4 — Start Spark Structured Streaming

Open a new terminal from the project root:

```powershell
cd bigdata/spark
```

Start the interactive sbt shell:

```powershell
sbt
```

Run the following commands individually inside sbt:

```scala
set libraryDependencies := libraryDependencies.value.map(_.withConfigurations(None))
```

```scala
set ThisBuild / scalaVersion := "2.13.18"
```

```scala
runMain com.aquapulse.WaterReportsStreaming
```

These temporary settings resolve the dependency scope and Scala version issues encountered during local execution.

They do not modify the tracked `build.sbt` file. Reapply them after restarting sbt unless the build configuration has been updated.

Spark UI: http://localhost:4040

Keep Spark running.

---

### Step 5 — Run Kafka Producer

Open another terminal from the project root:

```powershell
cd bigdata/kafka/producer
```

Run the producer:

```powershell
sbt "runMain aquapulse.WaterKafkaProducer"
```

Expected output:

```text
100 water reports sent successfully!
```

The producer generates synthetic water reports and publishes them to the Kafka topic.

Spark receives and processes the incoming reports, then sends the results to the backend for storage.

---

### Step 6 — Start the Frontend Dashboard

Open another terminal from the project root:

```powershell
cd frontend
```

Install dependencies:

```powershell
npm install
```

Start the frontend:

```powershell
npm run dev
```

Open the URL provided by Vite:

http://localhost:5173

Use the frontend environment configuration if a different backend URL is required.

---

## ✅ Verified Integration Results

An end-to-end integration test was successfully performed on December 13, 2026.

The Kafka producer generated and published 100 new water reports.

Spark received the reports in two micro-batches, processed the data, executed the analytical queries, and successfully sent the results to the backend.

### Processing Results

| Metric | Batch 1 | Batch 2 | Total |
|---|---:|---:|---:|
| Received Reports | 1 | 99 | 100 |
| Accepted Reports | 1 | 99 | 100 |
| Inserted Reports | 1 | 99 | 100 |
| Inserted Alerts | 1 | 99 | 100 |

### Water Issue Distribution

| Issue Type | Number of New Reports |
|---|---:|
| Water Leaks | 44 |
| Low Water Pressure | 32 |
| Water Outages | 24 |
| **Total** | **100** |

### Dashboard Results

After the integration test, the dashboard displayed:

| Metric | Result |
|---|---:|
| Total Stored Reports | 216 |
| Affected Areas | 8 |
| Water Outages | 34 |
| Stored Alerts | 216 |

These dashboard totals include previously stored data in addition to the new reports.

### Verified Components

- Kafka server and producer.
- Spark compilation and streaming execution.
- Micro-batch data processing.
- Spark SQL analytical queries.
- Spark HTTP integration.
- Backend REST API integration.
- MongoDB Atlas connectivity and data storage.
- Frontend dashboard execution.
- End-to-end system integration.

---

## 👥 Team Contributions

| Team Member | Main Responsibilities |
|---|---|
| **Yaqeen** | Kafka configuration, data generation, Kafka producer, and Kafka documentation |
| **Hala** | Spark Structured Streaming, Kafka consumption, data cleaning, and data validation |
| **Manwa** | Bloom Filter, duplicate detection, Spark SQL analytics, and benchmark implementation |
| **Tabarak** | MongoDB integration, backend development, REST APIs, Spark HTTP integration, and frontend dashboard |

---

## ⚠️ Limitations and Further Verification

- The project uses synthetic data rather than verified real-world water reports.
- Stateful event-time windowing and watermarking require completion or further verification.
- Additional tests are needed to demonstrate invalid report rejection and duplicate detection.
- Spark batch analysis over stored data requires further verification.
- Bloom Filter benchmark results require final evaluation and documentation.
- Long-running streaming stability requires additional testing.
- Backend dependency security warnings should be reviewed before production deployment.
- Local Spark execution currently requires temporary sbt configuration adjustments.

---

## 🔐 Security

- Never commit actual database credentials.
- Keep `.env` files private.
- Use `.env.example` for configuration templates.
- Do not expose MongoDB connection strings in screenshots or demonstration videos.
- Avoid committing `node_modules`, generated build files, or sensitive information.

---

## 📚 Additional Documentation

Detailed component documentation is available in the following files:

- [Kafka Documentation](bigdata/kafka/README.md)
- [Big Data Documentation](bigdata/README.md)
- [Backend Documentation](backend/README.md)
- [Frontend Documentation](frontend/README.md)

---

## 🎓 Academic Project

This project was developed as part of the Big Data Engineering course at An-Najah National University.

AquaPulse demonstrates the integration of event generation, distributed data processing, probabilistic data structures, cloud database storage, backend services, and interactive data visualization within a unified big data system.

---

**AquaPulse — Smart Water Monitoring Through Big Data. 💧**



