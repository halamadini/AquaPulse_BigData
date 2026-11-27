# Spark — Scala

The starter project uses Scala 2.13.16 and Spark 4.2.0 to align with the Spark version selected for this project setup.

## Compile

From this directory:

```bash
sbt compile
```

The Spark dependencies are marked `Provided`, because Spark is expected to be supplied by the Spark runtime when the application is submitted. The starter does not yet consume Kafka messages or write results to MongoDB.

Check that the installed JDK and Spark runtime are compatible before running a full streaming job.
