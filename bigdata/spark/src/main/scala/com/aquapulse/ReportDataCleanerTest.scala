package com.aquapulse
import org.apache.spark.sql.SparkSession
import org.apache.spark.sql.functions._
object ReportDataCleanerTest {
  def main(args: Array[String]): Unit = {
    val spark = SparkSession.builder()
      .appName("Report Data Cleaner Test")
      .master("local[*]")
      .config("spark.sql.session.timeZone", "UTC")
      .getOrCreate()
    spark.sparkContext.setLogLevel("ERROR")
    import spark.implicits._
    try {
      val testReports = Seq(
        """{"reportId":"TEST-001","area":"hebron","issueType":"WATER_OUTAGE","description":"Water outage","reportedAt":"2026-12-10T12:00:00Z"}""",
        """{"reportId":"TEST-002","area":"nablus","issueType":"WATER_LEAK","description":"","reportedAt":"2026-12-10T12:00:00Z"}""",
        """{"reportId":"TEST-003","area":"","issueType":"WATER_LEAK","description":"Test","reportedAt":"2026-12-10T12:00:00Z"}""",
        """{"reportId":"TEST-004","area":"jenin","issueType":"WATER_OUTAGE","description":"Test","reportedAt":"invalid-date"}""",
        """{"reportId":"TEST-005","area":"ramallah","issueType":"UNKNOWN","description":"Test","reportedAt":"2026-12-10T12:00:00Z"}""",
        """{"reportId":"TEST-006","area":"nablus","issueType":"WATER_LEAK","description":null,"reportedAt":"2026-12-10T12:00:00Z"}""",
        """{"area":"jenin","issueType":"WATER_OUTAGE","description":"Test","reportedAt":"2026-12-10T12:00:00Z"}""",
        """{"reportId":"   ","area":"hebron","issueType":"WATER_LEAK","description":"Test","reportedAt":"2026-12-10T12:00:00Z"}""",
        """INVALID_JSON""",


        """{"reportId":" TEST-010 ","area":"  nAbLuS  ","issueType":" water_outage ","description":"  Test report  ","reportedAt":"2026-12-10T12:00:00Z"}""",


        """{"reportId":"TEST-011","area":"jenin","issueType":"WATER_LEAK","description":"Test"}""",
        """{"reportId":"TEST-012","area":null,"issueType":"WATER_OUTAGE","description":"Test","reportedAt":"2026-12-10T12:00:00Z"}"""
      )

      val rawDF = testReports.toDF("rawJson")
      println("========== RAW REPORTS ==========")
      rawDF.show(false)

      val cleanedDF =
        ReportDataCleaner.cleanReports(rawDF)
      println("========== CLEANED REPORTS ==========")
      cleanedDF.show(false)

      val total = rawDF.count()
      val valid = cleanedDF.count()
      val rejected = total - valid
      println("========== VALIDATION RESULTS ==========")
      println(s"Total reports: $total")
      println(s"Valid reports: $valid")
      println(s"Rejected reports: $rejected")

      assert(valid == 4, "Expected exactly 4 valid reports")
      val validIds = cleanedDF
        .select("reportId")
        .as[String]
        .collect()
        .toSet
      assert(
        validIds == Set(
          "TEST-001",
          "TEST-002",
          "TEST-006",
          "TEST-010"
        ),
        "Unexpected valid report IDs"
      )
      val defaultDescriptions = cleanedDF
        .filter(col("reportId").isin("TEST-002", "TEST-006"))
        .filter(col("description") === "No description provided")
        .count()
      assert(
        defaultDescriptions == 2,
        "Missing descriptions were not handled correctly"
      )
      val normalizedReport = cleanedDF
        .filter(col("reportId") === "TEST-010")
        .first()
      assert(
        normalizedReport.getAs[String]("area") == "Nablus",
        "Area normalization failed"
      )
      assert(
        normalizedReport.getAs[String]("issueType") == "WATER_OUTAGE",
        "Issue type normalization failed"
      )
      assert(
        normalizedReport.getAs[String]("description") == "Test report",
        "Description trimming failed"
      )
      println("SUCCESS: All 12 Data Cleaning test cases passed!")
    } finally {
      spark.stop()
    }
  }
}