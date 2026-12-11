package com.aquapulse

import scala.collection.mutable

object BloomFilterBenchmark {

  def main(args: Array[String]): Unit = {

    val size = 10000
    val numHashes = 3
    val totalReports = 1000

    val reports = (1 to totalReports)
      .map(i => s"REPORT-$i")

    val newReports = (1001 to 2000)
      .map(i => s"REPORT-$i")

    val bloomFilter = new BloomFilter(size, numHashes)
    val hashSet = mutable.HashSet.empty[String]

    // Bloom Filter insertion time
    val bloomStart = System.nanoTime()

    reports.foreach(bloomFilter.add)

    val bloomTime = System.nanoTime() - bloomStart

    // HashSet insertion time
    val hashStart = System.nanoTime()

    reports.foreach(id => hashSet.add(id))

    val hashTime = System.nanoTime() - hashStart

    // Membership testing
    val testReports = reports ++ newReports

    val bloomQueryStart = System.nanoTime()

    val bloomResults =
      testReports.map(bloomFilter.mightContain)

    val bloomQueryTime =
      System.nanoTime() - bloomQueryStart

    val hashQueryStart = System.nanoTime()

    val exactResults =
      testReports.map(hashSet.contains)

    val hashQueryTime =
      System.nanoTime() - hashQueryStart

    // Accuracy comparison
    val comparisons = bloomResults.zip(exactResults)

    val falsePositives = comparisons.count {
      case (approx, exact) => approx && !exact
    }

    val falseNegatives = comparisons.count {
      case (approx, exact) => !approx && exact
    }

    val truePositives = comparisons.count {
      case (approx, exact) => approx && exact
    }

    val trueNegatives = comparisons.count {
      case (approx, exact) => !approx && !exact
    }

    val fpr = falsePositives.toDouble /
      newReports.size * 100

    val expectedFpr = math.pow(
      1 - math.exp(
        -numHashes.toDouble * totalReports / size
      ),
      numHashes
    ) * 100

    // Memory estimates
    val bloomMemory = ((size + 63) / 64) * 8L

    val hashMemory = reports.map(
      _.length.toLong * 2
    ).sum

    // Benchmark results
    println("===== BLOOM FILTER BENCHMARK =====")

    println(s"Bloom Filter size: $size bits")
    println(s"Hash functions: $numHashes")
    println(s"Inserted reports: $totalReports")
    println(s"Tested reports: ${testReports.size}")

    println("\n===== ACCURACY =====")

    println(s"True Positives: $truePositives")
    println(s"True Negatives: $trueNegatives")
    println(s"False Positives: $falsePositives")
    println(s"False Negatives: $falseNegatives")
    println(f"Observed FPR: $fpr%.4f%%")
    println(f"Expected FPR: $expectedFpr%.4f%%")

    println("\n===== EXECUTION TIME =====")

    println(f"Bloom insertion: ${bloomTime / 1e6}%.4f ms")
    println(f"HashSet insertion: ${hashTime / 1e6}%.4f ms")

    println(f"Bloom lookup: ${bloomQueryTime / 1e6}%.4f ms")
    println(f"HashSet lookup: ${hashQueryTime / 1e6}%.4f ms")

    println("\n===== MEMORY ESTIMATES =====")

    println(s"Bloom BitSet storage: $bloomMemory bytes")
    println(s"HashSet ID UTF-16 equivalent: $hashMemory bytes")

    println("\n===== BENCHMARK COMPLETED =====")
  }
}