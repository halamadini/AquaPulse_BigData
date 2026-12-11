package com.aquapulse
import org.apache.spark.sql.{DataFrame, SparkSession}
object KafkaStreamReader {
  private val kafkaBootstrapServers = "localhost:9092"
  private val kafkaTopic = "water-reports"
  def readFromKafka(spark: SparkSession): DataFrame = {
    val kafkaDF = spark.readStream
      .format("kafka")
      .option("kafka.bootstrap.servers", kafkaBootstrapServers)
      .option("subscribe", kafkaTopic)
      .option("startingOffsets", "earliest")
      .load()
    val reportsDF = kafkaDF.selectExpr(
      "CAST(key AS STRING) AS kafkaKey",
      "CAST(value AS STRING) AS rawJson",
      "timestamp AS kafkaTimestamp",
      "partition",
      "offset"
    )
    reportsDF
  }
}