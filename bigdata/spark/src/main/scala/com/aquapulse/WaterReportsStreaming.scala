
package com.aquapulse

import org.apache.spark.sql.SparkSession
import org.apache.spark.sql.DataFrame

object WaterReportsStreaming {

  def main(args: Array[String]): Unit = {

    val spark = SparkSession.builder()
      .appName("AquaPulse Water Reports Streaming")
      .master("local[*]")
      .config("spark.sql.shuffle.partitions", "4")
      .getOrCreate()

    spark.sparkContext.setLogLevel("WARN")

    val rawReports =
      KafkaStreamReader.readFromKafka(spark)

    val cleanReports =
      ReportDataCleaner.cleanReports(rawReports)

    val query = cleanReports.writeStream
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

    query.awaitTermination()
  }
}
