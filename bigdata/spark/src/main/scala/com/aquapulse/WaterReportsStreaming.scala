package com.aquapulse

import org.apache.spark.sql.{DataFrame, SparkSession}
import org.apache.spark.sql.functions._

object WaterReportsStreaming {

  def main(args: Array[String]): Unit = {

    val spark = SparkSession.builder()
      .appName("AquaPulse Water Reports Streaming")
      .master("local[*]")
      .config("spark.sql.shuffle.partitions", "4")
      .config("spark.sql.session.timeZone", "UTC")
      .getOrCreate()

    spark.sparkContext.setLogLevel("WARN")

    val rawReports =
      KafkaStreamReader.readFromKafka(spark)

    val cleanReports =
      ReportDataCleaner.cleanReports(rawReports)

    val processingQuery = cleanReports.writeStream
      .queryName("ReportProcessing")
      .foreachBatch { (batchDF: DataFrame, batchId: Long) =>

        println(s"Processing Batch: $batchId")

        val result =
          ReportProcessingPipeline.processBatch(batchDF)

        println(s"Received Reports: ${result.receivedCount}")
        println(s"Accepted Reports: ${result.acceptedCount}")

        println("========== CLEAN REPORTS ==========")
        result.cleanReports.show(false)

        println("========== ALL ANALYSIS RESULTS ==========")
        SparkSQLAnalysis.displayResults(result.analysisResults)

        BackendHttpClient.sendBatch(
          result.cleanReports,
          result.analysisResults
        )

      }
      .option(
        "checkpointLocation",
        "target/checkpoints/clean-reports-handoff"
      )
      .start()

    val watermarkedReports = cleanReports
      .withWatermark("reportedAt", "10 minutes")

    val areaStatistics = watermarkedReports
      .groupBy(
        window(col("reportedAt"), "5 minutes"),
        col("area")
      )
      .agg(
        approx_count_distinct(col("reportId"), 0.01)
          .as("reportCount")
      )

    val areaAlerts = areaStatistics
      .withColumn(
        "alertLevel",
        when(col("reportCount") >= 5, "HIGH")
          .when(col("reportCount") >= 3, "MEDIUM")
          .otherwise("LOW")
      )
      .select(
        col("window.start").as("windowStart"),
        col("window.end").as("windowEnd"),
        col("area"),
        col("reportCount"),
        col("alertLevel")
      )

    val alertsQuery = areaAlerts.writeStream
      .queryName("AreaWindowAlerts")
      .outputMode("update")
      .format("console")
      .option("truncate", "false")
      .option("numRows", "100")
      .option(
        "checkpointLocation",
        "target/checkpoints/area-window-alerts"
      )
      .start()

    try {
      spark.streams.awaitAnyTermination()
    } finally {
      processingQuery.stop()
      alertsQuery.stop()
      spark.stop()
    }
  }
}