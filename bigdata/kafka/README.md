# AquaPulse – Kafka Data Generation

## 1. Overview

This component is responsible for generating simulated water availability reports using Scala and publishing them to Apache Kafka.

## 2. Data Schema

Each water report contains:

| Field | Type | Description |
|---|---|---|
| reportId | String | Unique report identifier |
| area | String | Geographic area |
| issueType | String | Type of water issue |
| description | String | Report description |
| reportedAt | String | Report timestamp in ISO-8601 format |

## 3. Technologies

- Scala
- Apache Kafka
- Kafka Producer API
- JSON
- sbt

## 4. Kafka Configuration

- Bootstrap Server: localhost:9092
- Topic: water-reports
- Message Key: reportId
- Message Value: JSON report

## 5. Data Generation

The Scala Data Generator creates simulated reports using random geographic areas and issue types. Each newly generated report receives a unique UUID.

## 6. Message Publishing

The Kafka Producer converts reports into JSON messages and publishes them to the water-reports topic.

## 7. Testing

The component is tested using Kafka Console Consumer to verify:
- Successful message delivery.
- Correct JSON structure.
- Unique report identifiers.
- Different areas and issue types.
- Duplicate report scenarios.
- Message delivery counts.

## 8. Integration

The water-reports topic provides the input stream for Spark Structured Streaming.

The message schema is shared with the other AquaPulse components to ensure consistent data processing.