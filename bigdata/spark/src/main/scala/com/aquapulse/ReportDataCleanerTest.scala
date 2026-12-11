package com.aquapulse
import org.apache.spark.sql.SparkSession
import org.apache.spark.sql.functions._
object ReportDataCleanerTest {
  def main(args: Array[String]): Unit = {
    val spark = SparkSession.builder()
      .appName("Report Data Cleaner Test")
      .master("local[*]")
      .getOrCreate()
    spark.sparkContext.setLogLevel("ERROR")
    import spark.implicits._
    val testReports = Seq(
      """{"reportId":"TEST-001","area":"hebron","issueType":"WATER_OUTAGE","description":"Water outage","reportedAt":"2026-12-10T12:00:00Z"}""",
      """{"reportId":"TEST-002","area":"nablus","issueType":"WATER_LEAK","description":"","reportedAt":"2026-12-10T12:00:00Z"}""",
      """{"reportId":"TEST-003","area":"","issueType":"WATER_LEAK","description":"Test","reportedAt":"2026-12-10T12:00:00Z"}""",
      """{"reportId":"TEST-004","area":"jenin","issueType":"WATER_OUTAGE","description":"Test","reportedAt":"invalid-date"}""",
      """{"reportId":"TEST-005","area":"ramallah","issueType":"UNKNOWN","description":"Test","reportedAt":"2026-12-10T12:00:00Z"}"""
    )
    val rawDF = testReports.toDF("rawJson")
    println("========== RAW REPORTS ==========")
    rawDF.show(false)
    val cleanedDF =
      ReportDataCleaner.cleanReports(rawDF)
    println("========== CLEANED REPORTS ==========")
    cleanedDF.show(false)
    println("========== VALIDATION RESULTS ==========")
    val total = cleanedDF.count()
    println(s"Valid reports: $total")
    assert(total == 2, "Expected exactly 2 valid reports")
    val emptyDescription =
      cleanedDF
        .filter(col("reportId") === "TEST-002")
        .select("description")
        .first()
        .getString(0)
    assert(
      emptyDescription == "No description provided",
      "Empty description was not handled correctly"
    )
    assert(
      !cleanedDF.filter(col("reportId") === "TEST-003").head(1).nonEmpty,
      "Empty area was not rejected"
    )
    assert(
      !cleanedDF.filter(col("reportId") === "TEST-004").head(1).nonEmpty,
      "Invalid date was not rejected"
    )
    assert(
      !cleanedDF.filter(col("reportId") === "TEST-005").head(1).nonEmpty,
      "Invalid issue type was not rejected"
    )
    println("SUCCESS: All Data Cleaning tests passed!")
    spark.stop()
  }
}