package com.aquapulse

import org.apache.spark.sql.DataFrame

object ReportProcessingPipeline {

  case class ProcessingResult(
                               cleanReports: DataFrame,
                               allCleanReports: DataFrame,
                               analysisResults: Map[String, DataFrame],
                               receivedCount: Long,
                               acceptedCount: Long
                             )

  def processBatch(
                    batchDF: DataFrame,
                    previousReports: Option[DataFrame] = None
                  ): ProcessingResult = {

    require(!batchDF.isStreaming,
      "Use foreachBatch to process streaming data")

    // Count received reports
    val receivedCount = batchDF.count()

    // Remove duplicate reports
    val cleanDF =
      ReportDeduplication.removeDuplicates(batchDF)

    val acceptedCount = cleanDF.count()

    // Combine previous and current clean reports
    val allCleanDF = previousReports match {

      case Some(previousDF) =>
        previousDF.unionByName(cleanDF)

      case None =>
        cleanDF
    }

    // Execute all SQL queries
    val results =
      SparkSQLAnalysis.analyzeAll(allCleanDF)

    // Return processing results
    ProcessingResult(
      cleanDF,
      allCleanDF,
      results,
      receivedCount,
      acceptedCount
    )
  }
}