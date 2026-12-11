package com.aquapulse
import org.apache.spark.sql.DataFrame
import org.apache.spark.sql.functions._
import org.apache.spark.sql.types._
object ReportDataCleaner {
  private val reportSchema = StructType(Seq(
    StructField("reportId", StringType, nullable = true),
    StructField("area", StringType, nullable = true),
    StructField("issueType", StringType, nullable = true),
    StructField("description", StringType, nullable = true),
    StructField("reportedAt", StringType, nullable = true)
  ))
  def cleanReports(rawReports: DataFrame): DataFrame = {
    val parsedReports = rawReports
      .select(
        from_json(col("rawJson"), reportSchema).as("report")
      )
      .select("report.*")

    val normalizedReports = parsedReports
      .select(
        trim(col("reportId")).as("reportId"),
        initcap(trim(col("area"))).as("area"),
        upper(trim(col("issueType"))).as("issueType"),
        when(
          col("description").isNull ||
            length(trim(col("description"))) === 0,
          lit("No description provided")
        ).otherwise(
          trim(col("description"))
        ).as("description"),
        try_to_timestamp(col("reportedAt")).as("reportedAt")
      )
    val validReports = normalizedReports.filter(
      col("reportId").isNotNull &&
        length(col("reportId")) > 0 &&
        col("area").isNotNull &&
        length(col("area")) > 0 &&
        col("issueType").isin(
          "WATER_OUTAGE",
          "LOW_WATER_PRESSURE",
          "WATER_LEAK"
        ) &&
        col("reportedAt").isNotNull
    )
    validReports
  }
}