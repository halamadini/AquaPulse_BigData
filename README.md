AquaPulse 💧
Smart Water Availability Monitoring System

Big Data Engineering — Course 10672333 | Fall 2026
An-Najah National University | Dr. Hamed Abdelhaq
Overview
AquaPulse is a big data platform that monitors water availability across different Palestinian areas. It processes simulated water reports to identify outages, low water pressure, and water leaks, and presents analytical results and alerts to support monitoring and decision-making.

The system demonstrates an integrated pipeline from event generation through Kafka, Spark processing, MongoDB storage, REST APIs, and an interactive dashboard. The dataset is synthetic and does not represent verified real-world water conditions.
System Architecture
AquaPulse follows an end-to-end big data pipeline:
1. Data Generation: Generates synthetic water reports with a report ID, area, issue type, description and timestamp.
2. Apache Kafka: Receives JSON events through the water-reports topic.
3. Spark Structured Streaming: Consumes incoming reports in micro-batches.
4. Data Cleaning and Validation: Parses JSON into DataFrames, handles missing values and filters invalid reports.
5. Bloom Filter: Supports efficient detection and removal of duplicate reports.
6. Spark SQL Analytics: Calculates report statistics, area rankings and alerts.
7. Backend REST API: Receives cleaned reports and analytical results from Spark via HTTP.
8. MongoDB Atlas: Stores reports, area statistics and alerts through the backend.
9. React Dashboard: Retrieves stored data through the backend APIs and presents statistics, charts, maps and alerts.
Technologies
Component	Technology
Event generation	Scala, synthetic JSON reports
Message broker	Apache Kafka 3.9.1 (KRaft)
Streaming and analytics	Apache Spark 4.2.0, Structured Streaming, Spark SQL, DataFrames
Duplicate detection	Bloom filter
Storage	MongoDB Atlas
Backend	Node.js, Express, REST APIs
Frontend	React, Vite
Build tools	sbt, npm
Version control	Git, GitHub


Repository structure
AquaPulse_BigData/
├── backend/                # API, MongoDB models and controllers
├── bigdata/
│   ├── kafka/              # Kafka documentation and Scala producer
│   ├── spark/              # Streaming, cleaning, SQL and integration
│   └── bloom-filter/       # Bloom filter related component
├── data/                   # Sample data
├── docs/                   # Project documentation
├── frontend/               # React dashboard
└── README.md
Data model
Each water report contains a unique reportId, area, issueType, description, and reportedAt timestamp. Supported issue types include WATER_OUTAGE, LOW_WATER_PRESSURE, and WATER_LEAK.

A sample dataset is available in data/sample-reports.json. The Kafka producer generates additional synthetic reports for demonstrations.
Processing pipeline
- Kafka receives timestamped JSON events through the water-reports topic.
- Spark reads Kafka events, parses them into DataFrames, cleans and validates report fields, and processes incoming micro-batches.
- The report processing pipeline uses a Bloom filter for duplicate detection and Spark SQL for analytical results.
- Spark sends processed reports and analytics to the backend through HTTP requests.
- The backend stores reports, area statistics and alerts in MongoDB Atlas and provides endpoints for dashboard access.
Spark SQL analytics
The implemented analysis includes total reports, reports by area, reports by issue, unique reports, duplicate reports, reports by area and issue, unique reports by area, outage percentage, area ranking, area statistics, and alerts. The current streaming path runs these analyses within micro-batches; a separate time-windowed stateful streaming query with a watermark remains to be completed or verified before claiming that requirement is met.
Bloom filter evaluation
A benchmark implementation (bigdata/spark/src/main/scala/com/aquapulse/BloomFilterBenchmark.scala) provides a comparison with an exact set-based approach. The final evaluation should report filter parameters, observed error, memory estimates or measurements (clearly distinguished), and execution time. Do not interpret the successful run of unique reports as a duplicate rejection test.
Prerequisites
- Git
- Node.js LTS and npm
- Java 21 (used in the verified local run)
- sbt
- Apache Kafka 3.9.1, installed locally and initialized for KRaft
- MongoDB Atlas account and database access
- Internet access for dependencies and Atlas connectivity
Running the system locally (Windows PowerShell)
Clone the repository if needed:
git clone https://github.com/halamadini/AquaPulse_BigData.git
cd AquaPulse_BigData
Use a separate terminal for each long-running service. Start the backend before Spark so its HTTP sink is available. The instructions below reproduce the local setup tested on December 13, 2026. Paths may need adjustment on other computers.
1. Start Kafka
For an existing, initialized Kafka installation:
cd C:\kafka\kafka_2.13-3.9.1
$env:KAFKA_HEAP_OPTS="-Xms1G -Xmx1G"
.\bin\windows\kafka-server-start.bat .\config\kraft\server.properties
For a new installation, configure the KRaft storage path and initialize storage once using Kafka's documented procedure before starting the broker. Do not reformat existing storage.

From a separate terminal in the Kafka installation directory, verify or create the topic:
.\bin\windows\kafka-topics.bat --list --bootstrap-server localhost:9092
.\bin\windows\kafka-topics.bat --create --if-not-exists --topic water-reports --bootstrap-server localhost:9092 --partitions 1 --replication-factor 1
2. Configure MongoDB Atlas and start the backend
Allow the client IP in Atlas network access and create a database user with suitable permissions. In a new terminal at the repository root:
cd backend
if (!(Test-Path .env)) { Copy-Item .env.example .env }
Edit the local backend/.env file, using your own credentials:
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-host>/
MONGODB_DATABASE=aquapulse
KAFKA_BROKERS=localhost:9092
KAFKA_REPORTS_TOPIC=water-reports
Never commit .env or expose the connection URI in screenshots or videos. MongoDB Atlas is a cloud service and does not need a local MongoDB server.
npm install
npm start
Expected output:
MongoDB connected successfully: aquapulse
AquaPulse backend listening on http://localhost:5000
3. Start Spark Structured Streaming
In a new terminal at the repository root:
cd bigdata/spark
sbt
Inside the interactive sbt shell, run the following commands individually:
set libraryDependencies := libraryDependencies.value.map(_.withConfigurations(None))
set ThisBuild / scalaVersion := "2.13.18"
runMain com.aquapulse.WaterReportsStreaming
The temporary settings are needed for the tested local sbt execution because the current build marks Spark dependencies as Provided and declares Scala 2.13.16, while the runtime dependency requires 2.13.18. These commands do not modify the tracked build file. Reapply them after restarting sbt unless the build configuration has been updated.

Spark UI: http://localhost:4040
4. Generate and publish water reports
In a new terminal at the repository root:
cd bigdata/kafka/producer
sbt "runMain aquapulse.WaterKafkaProducer"
Expected output:
100 water reports sent successfully!
The producer exits after sending the reports. Spark and Kafka should remain running. Inspect Spark's output for processed batches and successful HTTP responses from the backend.
5. Start the dashboard
In a new terminal at the repository root:
cd frontend
npm install
npm run dev
Open the URL printed by Vite (normally http://localhost:5173). Use the frontend's .env.example if a different API URL is required.
MongoDB and REST API
The tested database name is aquapulse. The storage design includes reports, area statistics, and alerts. The backend uses validation and bulk database operations to store results.
Method	Endpoint	Purpose
GET	/api/health	Backend health check
GET	/api/reports	Retrieve reports
POST	/api/reports	Store processed reports
POST	/api/analytics	Store statistics and alerts
GET	/api/analytics/summary	Dashboard summary
GET	/api/analytics/statistics	Area statistics


Example checks in PowerShell:
Invoke-RestMethod http://localhost:5000/api/health
Invoke-RestMethod http://localhost:5000/api/analytics/summary
Dashboard
The interface includes Dashboard, Live Monitoring, Area Map, Analytics & Statistics, Alerts, and Authorities Dashboard navigation, with an Arabic/English language selector. The dashboard displays stored reports, affected areas, water issues, and alerts.
Verified integration results
During the December 13, 2026 local integration test, the producer published 100 reports. Spark received them in two micro-batches and the backend confirmed insertion of all 100 reports and 100 alerts.
Metric	Batch 1	Batch 2	Total
Received reports	1	99	100
Accepted reports	1	99	100
Inserted reports	1	99	100
Inserted alerts	1	99	100


Issue type	New reports
Water leaks	44
Low water pressure	32
Water outages	24


The dashboard displayed 216 stored reports, 8 affected areas, 34 water outages and 216 stored alerts after the test. These dashboard totals include existing data and are not the totals of the new 100-report batch alone.
Screenshots
<!-- Add screenshots here after capturing them. Suggested paths (create the files before uncommenting):
![Kafka producer](docs/screenshots/kafka-producer.png)
![Spark processing](docs/screenshots/spark-processing.png)
![Backend and MongoDB connection](docs/screenshots/backend-running.png)
![MongoDB collections](docs/screenshots/mongodb-collections.png)
![Dashboard overview](docs/screenshots/dashboard.png)
![Analytics](docs/screenshots/analytics.png)
![Area map](docs/screenshots/area-map.png)
![Alerts](docs/screenshots/alerts.png)
-->

## Team Contributions
Member	Main responsibility
Yaqeen	Kafka setup, data generation, producer and Kafka documentation
Hala	Spark Structured Streaming, Kafka consumption, data cleaning and validation
Manwa	Bloom filter, deduplication, Spark SQL analytics and benchmark
Tabarak	MongoDB integration, backend APIs, Spark HTTP integration and frontend dashboard


Limitations and further verification
- Synthetic reports are used instead of real water-service data.
- The successful integration run demonstrates micro-batch processing and persistence; it does not independently verify rejection of invalid or duplicate inputs.
- Stateful event-time windowing and watermarking need completion or verification in the current streaming code.
- Verify a separate Spark batch analysis over stored data and record the Bloom filter benchmark results before final submission.
- Spark emitted window-ranking performance and heartbeat timeout warnings; the tested batches completed before the heartbeat warning. Long-running stability still requires testing.
- npm reported two moderate vulnerabilities in the backend dependency audit; review them before deployment.
- Local sbt runtime settings currently require the adjustments documented above.
Documentation
- [Kafka documentation](bigdata/kafka/README.md)
- [Backend documentation](backend/README.md)
- [Frontend documentation](frontend/README.md)
- [Big data documentation](bigdata/README.md)

Before editing, run `git pull`. Work on a separate branch for each feature where possible, then open a Pull Request for review. Avoid committing `.env`, `node_modules/`, build output, or real personal data.


