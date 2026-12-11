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
        println(s"\n========== BATCH: $batchId ==========")

        val result =
          ReportProcessingPipeline.processBatch(batchDF)
        println(s"Received reports: ${result.receivedCount}")
        println(s"Accepted reports: ${result.acceptedCount}")
        println("\n========== CLEAN REPORTS ==========")
        result.cleanReports.show(false)
        println("\n========== SPARK SQL ANALYSIS ==========")
        SparkSQLAnalysis.displayResults(result.analysisResults)
      }
      .option(
        "checkpointLocation",
        "target/checkpoints/pipeline-integration"
      )
      .start()
    query.awaitTermination()
  }
}