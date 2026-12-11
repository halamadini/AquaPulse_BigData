# Spark — Scala

The project uses Scala 2.13.16 and Spark 4.2.0
to align with the selected project setup.

## Compile

From this directory:

sbt compile

The Spark dependencies are marked Provided,
because Spark is expected to be supplied by
the Spark runtime when the application is submitted.

Check that the installed JDK and Spark runtime
are compatible before running a full streaming job.

## Implemented Components

| File | Description |
|---|---|
| BloomFilter.scala | Bloom Filter implementation using MurmurHash3. |
| ReportDeduplication.scala | Duplicate report detection and removal using Bloom Filter and HashSet. |
| BloomFilterTest.scala | Bloom Filter evaluation and cross-batch deduplication testing. |
| SparkSQLAnalysis.scala | Water report analysis using 11 SQL queries. |
| ReportProcessingPipeline.scala | Integration of deduplication and cumulative SQL analysis. |
| ReportProcessingPipelineTest.scala | Local integration testing using simulated micro-batches. |

## Data Schema

The processing pipeline uses the following fields:

- reportId
- area
- issueType
- description
- reportedAt

This schema matches the Kafka producer data model.

## Bloom Filter Implementation

- Bit array size: 10,000 bits.
- Number of hash functions: 3.
- Hash algorithm: MurmurHash3.
- HashSet verification prevents false positives
  from causing valid reports to be removed.
- Duplicate detection within and across batches.
- Invalid report IDs are ignored.

## Spark SQL Analysis

The following 11 SQL queries are implemented:

1. Total number of reports.
2. Reports by area.
3. Reports by issue type.
4. Unique reports.
5. Remaining duplicate report detection.
6. Reports by area and issue type.
7. Unique reports by area.
8. Water outage percentage.
9. Ranking of affected areas.
10. Water issue statistics by area.
11. Water issue alert levels.

All analysis results are returned as DataFrames.

## Local Testing Results

### Initial JSON Dataset Test

- Total reports: 4
- Unique reports: 3
- Duplicate reports: 1
- False positives: 0
- True negatives: 3
- Observed false positive rate: 0.0%

### Bloom Filter Evaluation

| Metric | Result |
|---|---:|
| Inserted IDs | 1000 |
| Tested new IDs | 1000 |
| False negatives | 0 |
| False positives | 21 |
| True negatives | 979 |
| False positive rate | 2.10% |

### Cross-Batch Deduplication Test

| Metric | Result |
|---|---:|
| Total reports | 5 |
| Unique reports | 3 |
| Duplicates removed | 2 |

### Spark SQL Test

All 11 SQL queries executed successfully.

### Pipeline Integration Test

| Metric | Result |
|---|---:|
| Micro-batches | 2 |
| Total received reports | 6 |
| Total accepted reports | 4 |
| Duplicates removed | 2 |
| Test status | Passed |

All local test programs completed with exit code 0.

## Processing Pipeline

mermaid
flowchart TD
A[Data Generator] --> B[Kafka Producer]
B --> C[Spark Structured Streaming]
C --> D[Report Processing Pipeline]
D --> E[Bloom Filter and HashSet]
E --> F[Spark SQL Analysis]
F --> G[MongoDB]
G --> H[Dashboard]

The diagram represents the intended end-to-end
architecture. Kafka, streaming and MongoDB
integration remain pending.

## Spark Streaming Integration

The streaming component should pass each
micro-batch DataFrame to:

ReportProcessingPipeline.processBatch(batchDF)

For cumulative analysis, previous clean reports
must also be passed:

val result =
ReportProcessingPipeline.processBatch(
batchDF,
previousReports
)

Here, previousReports is an
Option[DataFrame], initially None.

After successful processing and output storage,
the caller should update it using:

previousReports = Some(result.allCleanReports)

The method must be called inside foreachBatch,
not directly on a streaming DataFrame.

## Processing Output

The ProcessingResult contains:

- cleanReports: Accepted reports from the current batch.
- allCleanReports: Cumulative accepted reports.
- analysisResults: Map containing 11 SQL results.
- receivedCount: Number of received reports.
- acceptedCount: Number of accepted reports.

## MongoDB and Dashboard Integration

The following analysis results are available
for storage and visualization:

| Result Key | Purpose |
|---|---|
| totalReports | Total report count |
| reportsByArea | Reports grouped by area |
| reportsByIssue | Reports grouped by issue type |
| uniqueReports | Unique report count |
| duplicateReports | Remaining duplicate reports |
| reportsByAreaAndIssue | Area and issue distribution |
| uniqueReportsByArea | Unique reports per area |
| waterOutagePercentage | Water outage percentage |
| areaRanking | Ranking of affected areas |
| areaStatistics | Detailed statistics per area |
| alerts | Water issue alerts |

Example:

val statistics =
result.analysisResults("areaStatistics")

val alerts =
result.analysisResults("alerts")

### Alert Levels

| Issue Type | Alert Level |
|---|---|
| WATER_OUTAGE | HIGH |
| WATER_LEAK | MEDIUM |
| LOW_WATER_PRESSURE | LOW |
| Other | UNKNOWN |

## Running Local Tests

Run the following objects using IntelliJ IDEA:

1. BloomFilterTest
2. SparkSQLAnalysis
3. ReportProcessingPipelineTest

In Run Configurations, enable:

Add dependencies with "provided" scope to classpath

Kafka is not required for these local tests.

## Current Limitations

- Deduplication state is stored in memory.
- State is not restored after application restart.
- Deduplication is performed on the Spark driver.
- HashSet memory usage increases with unique reports.
- Cumulative DataFrame history requires further
  optimization for large-scale processing.
- Micro-batch retry and failure recovery require
  further development.
- Dashboard storage and update behavior must be
  coordinated with the MongoDB component.

## Current Status

- [x] Bloom Filter implementation
- [x] Duplicate report removal
- [x] False positive rate evaluation
- [x] Cross-batch deduplication
- [x] Spark SQL analysis
- [x] Processing pipeline implementation
- [x] Local pipeline integration testing
- [ ] Kafka and Spark Streaming integration
- [ ] MongoDB and Dashboard integration
- [ ] End-to-end pipeline testing