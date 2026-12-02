package com.aquapulse

import org.apache.spark.sql.{DataFrame, Row}

object ReportDeduplication {

  private val bloomFilter = new BloomFilter(1000, 3)

  private val seenReports =
    scala.collection.mutable.HashSet[String]()

  def removeDuplicates(df: DataFrame): DataFrame = {

    val uniqueReports =
      scala.collection.mutable.ArrayBuffer[Row]()

    val reports = df.collect()

    for (report <- reports) {

      val reportId = report.getAs[String]("reportId")

      if (bloomFilter.mightContain(reportId)) {

        if (!seenReports.contains(reportId)) {

          bloomFilter.add(reportId)
          seenReports.add(reportId)
          uniqueReports += report

        }

      } else {

        bloomFilter.add(reportId)
        seenReports.add(reportId)
        uniqueReports += report

      }
    }

    df.sparkSession.createDataFrame(
      df.sparkSession.sparkContext.parallelize(uniqueReports.toSeq),
      df.schema
    )
  }
}
