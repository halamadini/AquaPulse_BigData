package com.aquapulse

import org.apache.spark.sql.{SparkSession, DataFrame}

object SparkSQLAnalysis {

  // Analyze clean water reports
  def analyzeAll(cleanDF: DataFrame): Map[String, DataFrame] = {

    require(!cleanDF.isStreaming,
      "Pass a micro-batch DataFrame using foreachBatch")

    val spark = cleanDF.sparkSession

    cleanDF.createOrReplaceTempView("reports")

    // Query 1: Total number of reports
    val totalReports = spark.sql("""
      SELECT COUNT(*) AS totalReports
      FROM reports
    """)

    // Query 2: Reports by area
    val reportsByArea = spark.sql("""
      SELECT area, COUNT(*) AS totalReports
      FROM reports
      GROUP BY area
      ORDER BY totalReports DESC, area ASC
    """)

    // Query 3: Reports by issue type
    val reportsByIssue = spark.sql("""
      SELECT issueType, COUNT(*) AS totalReports
      FROM reports
      GROUP BY issueType
      ORDER BY totalReports DESC, issueType ASC
    """)

    // Query 4: Unique reports
    val uniqueReports = spark.sql("""
      SELECT COUNT(DISTINCT reportId) AS uniqueReports
      FROM reports
    """)

    // Query 5: Remaining duplicates
    val duplicateReports = spark.sql("""
      SELECT reportId, COUNT(*) AS occurrences
      FROM reports
      GROUP BY reportId
      HAVING COUNT(*) > 1
    """)

    // Query 6: Reports by area and issue
    val reportsByAreaAndIssue = spark.sql("""
      SELECT area, issueType,
      COUNT(*) AS totalReports
      FROM reports
      GROUP BY area, issueType
      ORDER BY totalReports DESC, area ASC
    """)

    // Query 7: Unique reports by area
    val uniqueReportsByArea = spark.sql("""
      SELECT area,
      COUNT(DISTINCT reportId) AS uniqueReports
      FROM reports
      GROUP BY area
      ORDER BY uniqueReports DESC, area ASC
    """)

    // Query 8: Water outage percentage
    val waterOutagePercentage = spark.sql("""
      SELECT CASE
        WHEN COUNT(*) = 0 THEN 0.0
        ELSE ROUND(
          SUM(CASE WHEN issueType = 'WATER_OUTAGE'
            THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 2
        )
      END AS waterOutagePercentage
      FROM reports
    """)

    // Query 9: Most affected areas
    val areaRanking = spark.sql("""
      SELECT area, COUNT(*) AS totalReports,
      DENSE_RANK() OVER (
        ORDER BY COUNT(*) DESC
      ) AS areaRank
      FROM reports
      GROUP BY area
      ORDER BY areaRank ASC, area ASC
    """)

    // Query 10: Water issue statistics by area
    val areaStatistics = spark.sql("""
    SELECT area,
    COUNT(*) AS totalReports,
    SUM(CASE WHEN issueType = 'WATER_OUTAGE'
      THEN 1 ELSE 0 END) AS waterOutages,
    SUM(CASE WHEN issueType = 'LOW_WATER_PRESSURE'
      THEN 1 ELSE 0 END) AS lowPressure,
    SUM(CASE WHEN issueType = 'WATER_LEAK'
      THEN 1 ELSE 0 END) AS waterLeaks,
    current_timestamp() AS calculatedAt
    FROM reports
    GROUP BY area
    ORDER BY area ASC
  """)

    // Query 11: Water issue alerts
    val alerts = spark.sql("""
      SELECT reportId, area, issueType, reportedAt,
      CASE
        WHEN issueType = 'WATER_OUTAGE' THEN 'HIGH'
        WHEN issueType = 'WATER_LEAK' THEN 'MEDIUM'
        WHEN issueType = 'LOW_WATER_PRESSURE' THEN 'LOW'
        ELSE 'UNKNOWN'
      END AS alertLevel
      FROM reports
      ORDER BY reportedAt ASC
    """)

    // Return all analysis results
    Map(
      "totalReports" -> totalReports,
      "reportsByArea" -> reportsByArea,
      "reportsByIssue" -> reportsByIssue,
      "uniqueReports" -> uniqueReports,
      "duplicateReports" -> duplicateReports,
      "reportsByAreaAndIssue" -> reportsByAreaAndIssue,
      "uniqueReportsByArea" -> uniqueReportsByArea,
      "waterOutagePercentage" -> waterOutagePercentage,
      "areaRanking" -> areaRanking,
      "areaStatistics" -> areaStatistics,
      "alerts" -> alerts
    )
  }

  // Keep compatibility with the previous method
  def analyze(cleanDF: DataFrame): (DataFrame, DataFrame) = {

    val results = analyzeAll(cleanDF)

    (
      results("areaStatistics"),
      results("alerts")
    )
  }

  // Display all analysis results
  def displayResults(results: Map[String, DataFrame]): Unit = {

    val queryNames = Seq(
      "totalReports",
      "reportsByArea",
      "reportsByIssue",
      "uniqueReports",
      "duplicateReports",
      "reportsByAreaAndIssue",
      "uniqueReportsByArea",
      "waterOutagePercentage",
      "areaRanking",
      "areaStatistics",
      "alerts"
    )

    queryNames.zipWithIndex.foreach {
      case (name, index) =>

        println(s"\n===== Query ${index + 1}: $name =====")

        results(name).show(false)
    }
  }

  // Local testing without Kafka
  def main(args: Array[String]): Unit = {

    val spark = SparkSession.builder()
      .appName("AquaPulse Spark SQL")
      .master("local[*]")
      .getOrCreate()

    spark.sparkContext.setLogLevel("ERROR")

    try {

      val df = spark.read
        .option("multiLine", "true")
        .json("../../data/water-reports.json")

      println("\n===== Original Reports =====")

      df.printSchema()
      df.show(false)

      val cleanDF =
        ReportDeduplication.removeDuplicates(df)

      println("\n===== Clean Reports =====")

      cleanDF.show(false)

      println(s"Received Reports: ${df.count()}")
      println(s"Accepted Reports: ${cleanDF.count()}")

      val results = analyzeAll(cleanDF)

      displayResults(results)

      println("\nAll SQL queries executed successfully!")

    } finally {
      spark.stop()
    }
  }
}