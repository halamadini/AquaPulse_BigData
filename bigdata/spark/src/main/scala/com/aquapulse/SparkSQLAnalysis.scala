package com.aquapulse

import org.apache.spark.sql.{SparkSession, DataFrame}

object SparkSQLAnalysis {

  def analyze(cleanDF: DataFrame): (DataFrame, DataFrame) = {

    val spark = cleanDF.sparkSession

    cleanDF.createOrReplaceTempView("reports")

    // Query 10: Water issue statistics by area
    val areaStatistics = spark.sql("""
      SELECT area,
      COUNT(*) AS totalReports,
      SUM(CASE WHEN issueType = 'WATER_OUTAGE'
        THEN 1 ELSE 0 END) AS waterOutages,
      SUM(CASE WHEN issueType = 'LOW_WATER_PRESSURE'
        THEN 1 ELSE 0 END) AS lowPressure,
      SUM(CASE WHEN issueType = 'WATER_LEAK'
        THEN 1 ELSE 0 END) AS waterLeaks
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

    (areaStatistics, alerts)
  }

  def main(args: Array[String]): Unit = {

    val spark = SparkSession.builder()
      .appName("AquaPulse Spark SQL")
      .master("local[*]")
      .getOrCreate()

    spark.sparkContext.setLogLevel("ERROR")

    val df = spark.read
      .option("multiLine", "true")
      .json("../../data/water-reports.json")

    df.printSchema()
    df.show(false)

    val cleanDF = ReportDeduplication.removeDuplicates(df)

    cleanDF.show(false)

    cleanDF.createOrReplaceTempView("reports")

    // Query 1: Total number of reports
    spark.sql("""
      SELECT COUNT(*) AS totalReports
      FROM reports
    """).show()

    // Query 2: Number of reports by area
    spark.sql("""
      SELECT area, COUNT(*) AS totalReports
      FROM reports
      GROUP BY area
      ORDER BY totalReports DESC, area ASC
    """).show()

    // Query 3: Number of reports by issue type
    spark.sql("""
      SELECT issueType, COUNT(*) AS totalReports
      FROM reports
      GROUP BY issueType
      ORDER BY totalReports DESC, issueType ASC
    """).show(false)

    // Query 4: Number of unique reports
    spark.sql("""
      SELECT COUNT(DISTINCT reportId) AS uniqueReports
      FROM reports
    """).show()

    // Query 5: Detect duplicate reports
    spark.sql("""
      SELECT reportId, COUNT(*) AS occurrences
      FROM reports
      GROUP BY reportId
      HAVING COUNT(*) > 1
    """).show()

    // Query 6: Reports by area and issue type
    spark.sql("""
      SELECT area, issueType, COUNT(*) AS totalReports
      FROM reports
      GROUP BY area, issueType
      ORDER BY totalReports DESC, area ASC
    """).show(false)

    // Query 7: Unique reports by area
    spark.sql("""
      SELECT area, COUNT(DISTINCT reportId) AS uniqueReports
      FROM reports
      GROUP BY area
      ORDER BY uniqueReports DESC, area ASC
    """).show()

    // Query 8: Water outage percentage
    spark.sql("""
      SELECT ROUND(
        SUM(CASE WHEN issueType = 'WATER_OUTAGE'
        THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 2
      ) AS waterOutagePercentage
      FROM reports
    """).show()

    // Query 9: Most affected areas
    spark.sql("""
      SELECT area, COUNT(*) AS totalReports,
      DENSE_RANK() OVER (
        ORDER BY COUNT(*) DESC
      ) AS areaRank
      FROM reports
      GROUP BY area
      ORDER BY areaRank ASC, area ASC
    """).show()

    // Execute Query 10 and Query 11
    val (areaStatistics, alerts) = analyze(cleanDF)

    areaStatistics.show(false)

    alerts.show(false)

    spark.stop()
  }
}