# Spark — Scala

The starter project uses Scala 2.13.16 and Spark 4.2.0 to align with the Spark version selected for this project setup.

## Compile

From this directory:

```bash
sbt compile
```

The Spark dependencies are marked `Provided`, because Spark is expected to be supplied by the Spark runtime when the application is submitted. The starter does not yet consume Kafka messages or write results to MongoDB.

Check that the installed JDK and Spark runtime are compatible before running a full streaming job.


## Spark SQL and Bloom Filter Implementation

### Implemented Components

- BloomFilter.scala: Bloom Filter implementation using MurmurHash3.
- ReportDeduplication.scala: Duplicate report detection and removal.
- BloomFilterTest.scala: Bloom Filter testing and false positive rate evaluation.
- SparkSQLAnalysis.scala: Water report analysis using 11 SQL queries.

### Spark SQL Analysis

- Total number of reports.
- Reports by area.
- Reports by issue type.
- Unique reports.
- Duplicate report detection.
- Reports by area and issue type.
- Unique reports by area.
- Water outage percentage.
- Ranking of affected areas.
- Water issue statistics by area.
- Water issue alert levels.

### Local Testing Results

- Total reports: 4
- Unique reports: 3
- Duplicate reports: 1
- False positives: 0
- True negatives: 3
- Observed false positive rate: 0.0%

Cross-batch duplicate detection was also tested successfully using simulated batches.

### Current Limitations

The current implementation uses local JSON data and in-memory deduplication. Large-scale distributed processing requires further development.

### Pending Integration

- Apache Kafka integration.
- Spark Structured Streaming.
- MongoDB integration.
- End-to-end pipeline testing.
