package com.aquapulse

import org.apache.spark.sql.SparkSession

object BloomFilterTest {

  def main(args: Array[String]): Unit = {

    val spark = SparkSession.builder()
      .appName("BloomFilterTest")
      .master("local[*]")
      .getOrCreate()

    spark.sparkContext.setLogLevel("ERROR")

    import spark.implicits._

    try {

      // Test 1: Bloom Filter performance

      println("\n===== Bloom Filter Performance Test =====")

      val bloomFilter = new BloomFilter(10000, 3)

      val insertedIds =
        (1 to 1000).map(i => s"WR-$i")

      insertedIds.foreach(id => bloomFilter.add(id))

      val falseNegatives = insertedIds.count(
        id => !bloomFilter.mightContain(id)
      )

      val newIds =
        (1001 to 2000).map(i => s"WR-$i")

      val falsePositives = newIds.count(
        id => bloomFilter.mightContain(id)
      )

      val trueNegatives =
        newIds.size - falsePositives

      val fpr =
        falsePositives.toDouble / newIds.size * 100

      println(s"Inserted IDs: ${insertedIds.size}")
      println(s"Tested New IDs: ${newIds.size}")
      println(s"False Negatives: $falseNegatives")
      println(s"False Positives: $falsePositives")
      println(s"True Negatives: $trueNegatives")
      println(f"False Positive Rate: $fpr%.2f%%")

      assert(falseNegatives == 0,
        "Bloom Filter produced false negatives")

      // Test 2: First Micro-Batch

      println("\n===== Micro-Batch 1 =====")

      val batch1 = Seq(
        ("WR-001", "Nablus", "WATER_OUTAGE",
          "Water unavailable", "2026-12-11T06:00:00Z"),

        ("WR-002", "Jenin", "LOW_WATER_PRESSURE",
          "Low pressure", "2026-12-11T06:01:00Z"),

        ("WR-001", "Nablus", "WATER_OUTAGE",
          "Water unavailable", "2026-12-11T06:00:00Z")

      ).toDF(
        "reportId",
        "area",
        "issueType",
        "description",
        "reportedAt"
      )

      val cleanBatch1 =
        ReportDeduplication.removeDuplicates(batch1)

      cleanBatch1.show(false)

      assert(cleanBatch1.count() == 2,
        "Batch 1 deduplication failed")

      // Test 3: Second Micro-Batch

      println("\n===== Micro-Batch 2 =====")

      val batch2 = Seq(
        ("WR-001", "Nablus", "WATER_OUTAGE",
          "Water unavailable", "2026-12-11T06:00:00Z"),

        ("WR-003", "Tulkarm", "WATER_LEAK",
          "Water leakage", "2026-12-11T06:02:00Z")

      ).toDF(
        "reportId",
        "area",
        "issueType",
        "description",
        "reportedAt"
      )

      val cleanBatch2 =
        ReportDeduplication.removeDuplicates(batch2)

      cleanBatch2.show(false)

      assert(cleanBatch2.count() == 1,
        "Cross-batch deduplication failed")

      // Final results

      val allCleanReports =
        cleanBatch1.unionByName(cleanBatch2)

      assert(
        allCleanReports.select("reportId")
          .as[String].collect().toSet ==
          Set("WR-001", "WR-002", "WR-003"),
        "Unexpected report IDs"
      )

      println("\n===== Final Results =====")

      val totalReports =
        batch1.count() + batch2.count()

      val uniqueReports = allCleanReports.count()

      println(s"Total Reports: $totalReports")
      println(s"Unique Reports: $uniqueReports")
      println(s"Duplicates Removed: ${totalReports - uniqueReports}")

      allCleanReports.show(false)

      println("All tests passed successfully!")

    } finally {
      spark.stop()
    }
  }
}