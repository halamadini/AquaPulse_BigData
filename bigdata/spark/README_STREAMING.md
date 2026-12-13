# AquaPulse – Spark Structured Streaming and Data Cleaning

## 1. Overview

This component is responsible for receiving real-time water availability reports from Apache Kafka, parsing JSON messages, cleaning and validating incoming data, and processing reports using Spark Structured Streaming.

The component also performs stateful window aggregation and generates alerts based on the approximate number of distinct water reports received from each geographical area.

## 2. Technologies

- Scala
- Apache Spark 4.2.0
- Spark Structured Streaming
- Spark SQL
- Spark DataFrames
- Apache Kafka
- JSON
- sbt

## 3. Implemented Components

| File | Description |
|---|---|
| KafkaStreamReader.scala | Reads incoming water reports from Apache Kafka. |
| ReportDataCleaner.scala | JSON parsing, data cleaning, normalization, and validation. |
| ReportDataCleanerTest.scala | Local testing of data cleaning and validation. |
| WaterReportsStreaming.scala | Streaming processing, pipeline integration, stateful aggregation, watermarking, and area alert generation. |

## 4. Kafka Configuration

- Bootstrap Server: localhost:9092
- Topic: water-reports
- Starting Offsets: earliest
- Data Source: Kafka
- Processing Mode: Structured Streaming

The Kafka reader uses Spark's `readStream` API to continuously receive incoming reports.

The following fields are extracted from Kafka messages:

- kafkaKey
- rawJson
- kafkaTimestamp
- partition
- offset

Kafka message keys and values are converted into strings before further processing.

## 5. JSON Parsing and Data Schema

Incoming JSON messages are parsed using `from_json` and a predefined `StructType` schema.

| Field | Data Type After Cleaning |
|---|---|
| reportId | String |
| area | String |
| issueType | String |
| description | String |
| reportedAt | Timestamp |

This schema corresponds to the water report fields received from Kafka.

## 6. Data Cleaning

The following data cleaning operations are implemented:

- Removing unnecessary whitespace from report IDs.
- Removing unnecessary whitespace from area names.
- Standardizing geographical area names using `initcap`.
- Trimming issue types and converting them to uppercase.
- Removing unnecessary whitespace from descriptions.
- Replacing missing or empty descriptions with `No description provided`.
- Converting report timestamps using `try_to_timestamp`.

### Data Normalization Example

| Field | Before Cleaning | After Cleaning |
|---|---|---|
| area | nAbLuS | Nablus |
| issueType | water_outage | WATER_OUTAGE |
| description | null | No description provided |

## 7. Data Validation

Invalid reports are filtered before being passed to the processing pipeline.

The validation process rejects:

- Missing report IDs.
- Empty or blank report IDs.
- Missing area names.
- Empty area names.
- Unsupported issue types.
- Missing timestamps.
- Invalid timestamps.
- Malformed JSON records that fail the required field checks.

Supported issue types:

- WATER_OUTAGE
- LOW_WATER_PRESSURE
- WATER_LEAK

Only reports satisfying the validation conditions are returned for further processing.

## 8. Spark Structured Streaming

The streaming application initializes a SparkSession and continuously processes incoming Kafka messages.

Spark configuration:

- Execution Mode: `local[*]`
- Shuffle Partitions: 4
- Session Time Zone: UTC
- Log Level: WARN

Two streaming queries are implemented:

| Query | Description |
|---|---|
| ReportProcessing | Processes cleaned micro-batches and integrates them with the report processing pipeline. |
| AreaWindowAlerts | Performs stateful aggregation and generates window-based area alerts. |

## 9. Micro-Batch Processing

The streaming component uses `foreachBatch` to process each cleaned micro-batch as a DataFrame.

Each micro-batch is passed to:

```scala
val result =
  ReportProcessingPipeline.processBatch(batchDF)
```

The application displays:

- Micro-batch ID.
- Number of received reports.
- Number of accepted reports.
- Cleaned reports.
- Spark SQL analysis results.

The processing pipeline connects the streaming component with the Bloom Filter and Spark SQL components.

## 10. Stateful Processing and Window Aggregation

Spark maintains aggregation state across multiple micro-batches.

The aggregation configuration includes:

- Event-time column: reportedAt.
- Window duration: 5 minutes.
- Grouping by geographical area and event-time window.
- Approximate distinct report counting using `approx_count_distinct`.
- Relative standard deviation parameter: 0.01.
- Output mode: update.

The aggregation updates the estimated distinct report count as additional reports arrive within the same window.

## 11. Watermark Implementation

A ten-minute watermark is applied to the event-time column:

```scala
cleanReports.withWatermark("reportedAt", "10 minutes")
```

The watermark allows Spark to manage aggregation state and handle late-arriving events.

Events arriving after their aggregation window has expired may be excluded from the stateful aggregation.

## 12. Window-Based Area Alerts

Alert levels are determined according to the approximate number of distinct reports received from the same area within a five-minute window.

| Report Count | Alert Level |
|---|---|
| 1–2 | LOW |
| 3–4 | MEDIUM |
| 5 or more | HIGH |

The aggregation produces the following output fields:

- windowStart
- windowEnd
- area
- reportCount
- alertLevel

Window-based alerts are displayed in the Spark console using update output mode.

These alerts are separate from the issue-type alerts generated by Spark SQL analysis.

## 13. Checkpoint Configuration

Separate checkpoint directories are used to track streaming progress and maintain supported streaming state.

| Streaming Query | Checkpoint Directory |
|---|---|
| ReportProcessing | target/checkpoints/clean-reports-handoff |
| AreaWindowAlerts | target/checkpoints/area-window-alerts |

## 14. Local Testing Results

### Data Cleaning and Validation Test

| Test Case | Expected Result |
|---|---|
| Valid report | Accepted |
| Empty description | Default description |
| Empty area | Rejected |
| Invalid timestamp | Rejected |
| Unsupported issue type | Rejected |
| Null description | Default description |
| Missing report ID | Rejected |
| Blank report ID | Rejected |
| Malformed JSON | Rejected |
| Inconsistent formatting | Normalized |
| Missing timestamp | Rejected |
| Null area | Rejected |

### Validation Results

| Metric | Result |
|---|---:|
| Total reports | 12 |
| Valid reports | 4 |
| Rejected reports | 8 |
| Passed test cases | 12 |
| Failed test cases | 0 |

All 12 data cleaning test cases passed successfully.

### Live Kafka Streaming Test

Five simulated test reports were published to a running Kafka server for the same geographical area within a five-minute event-time window.

| Report Count | Expected Alert | Actual Alert |
|---|---|---|
| 1 | LOW | LOW |
| 2 | LOW | LOW |
| 3 | MEDIUM | MEDIUM |
| 4 | MEDIUM | MEDIUM |
| 5 | HIGH | HIGH |

The results confirmed that aggregation state was maintained across multiple micro-batches.

### Watermark Test

A newer event was published to advance the watermark, followed by a late event belonging to an expired aggregation window.

| Test | Result |
|---|---|
| New event processing | Passed |
| New window creation | Passed |
| Late event handling | Passed |
| Expired window remained unchanged | Passed |

The late event did not update the expired aggregation window.

### Compilation and Integration Test

| Test | Result |
|---|---|
| Kafka connection | Passed |
| JSON parsing | Passed |
| Data cleaning | Passed |
| Data validation | Passed |
| Live streaming | Passed |
| Stateful aggregation | Passed |
| Window-based alert generation | Passed |
| Watermark testing | Passed |
| Compilation after team integration | Passed |
| Data cleaning tests after team integration | Passed |

Live streaming, stateful aggregation, and watermark tests were completed before team integration.

Compilation and data cleaning tests were repeated successfully after integration.

Full end-to-end runtime testing remains pending.

## 15. Processing Pipeline

```mermaid
flowchart TD
    A[Kafka Topic: water-reports] --> B[Kafka Stream Reader]
    B --> C[JSON Parsing]
    C --> D[Data Cleaning and Validation]
    D --> E[Micro-Batch Processing]
    E --> F[Report Processing Pipeline]
    F --> G[Bloom Filter and Spark SQL Analysis]
    G --> H[Backend Integration]
    D --> I[Watermark]
    I --> J[Stateful Window Aggregation]
    J --> K[Area Alerts]
    K --> L[Spark Console]
```

## 16. Team Integration

The cleaned reports are passed to the report processing pipeline for duplicate detection and SQL analysis.

The integrated streaming application calls the backend communication component using:

```scala
BackendHttpClient.sendBatch(
  result.cleanReports,
  result.analysisResults
)
```

This connects processed reports and SQL analysis results with the backend component implemented by the team.

The streaming component provides the connection between Kafka data ingestion and downstream processing.

## 17. Running the Application

### Prerequisites

- Compatible Java Development Kit.
- sbt.
- Scala and Spark dependencies.
- Apache Kafka.
- Kafka topic named `water-reports`.

From the project root:

```bash
cd bigdata/spark
```

### Compile

```bash
sbt compile
```

### Run Data Cleaning Tests

```bash
sbt "runMain com.aquapulse.ReportDataCleanerTest"
```

Kafka is not required for the local data cleaning tests.

### Run Spark Structured Streaming

```bash
sbt "runMain com.aquapulse.WaterReportsStreaming"
```

Kafka must be running on localhost:9092 with the `water-reports` topic available.

The integrated streaming application also requires the backend service to be running.

## 18. Current Limitations

- Window-based alerts are currently displayed in the Spark console.
- Distinct report counting is approximate.
- Window duration and watermark duration are fixed.
- Alert thresholds are fixed.
- Full end-to-end runtime testing after team integration remains pending.