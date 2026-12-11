package com.aquapulse

import org.apache.spark.sql.{DataFrame, Row}
import scala.collection.mutable

object ReportDeduplication {

  private val bloomFilter = new BloomFilter(10000, 3)

  private val seenReports = mutable.HashSet[String]()

  def removeDuplicates(df: DataFrame): DataFrame = {

    require(!df.isStreaming,
      "Pass a micro-batch DataFrame using foreachBatch")

    val uniqueReports = mutable.ArrayBuffer[Row]()

    val reports = df.toLocalIterator()

    while (reports.hasNext) {

      val report = reports.next()

      val reportId = report.getAs[String]("reportId")

      if (reportId != null && reportId.trim.nonEmpty) {

        if (!bloomFilter.mightContain(reportId) ||
          !seenReports.contains(reportId)) {

          bloomFilter.add(reportId)

          seenReports.add(reportId)

          uniqueReports += report
        }
      }
    }

    df.sparkSession.createDataFrame(
      df.sparkSession.sparkContext.parallelize(
        uniqueReports.toSeq
      ),
      df.schema
    )
  }
}