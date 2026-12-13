
package com.aquapulse

import java.net.URI
import java.net.http.{HttpClient, HttpRequest, HttpResponse}
import java.time.Duration

import org.apache.spark.sql.DataFrame

object BackendHttpClient {

  private val backendUrl =
    sys.env.getOrElse(
      "AQUAPULSE_BACKEND_URL",
      "http://localhost:5000"
    ).stripSuffix("/")

  private val client = HttpClient.newBuilder()
    .connectTimeout(Duration.ofSeconds(10))
    .build()

  private def sendPost(
                        endpoint: String,
                        jsonBody: String
                      ): Unit = {

    val request = HttpRequest.newBuilder()
      .uri(URI.create(s"$backendUrl$endpoint"))
      .timeout(Duration.ofSeconds(30))
      .header("Content-Type", "application/json")
      .POST(HttpRequest.BodyPublishers.ofString(jsonBody))
      .build()

    val response = client.send(
      request,
      HttpResponse.BodyHandlers.ofString()
    )

    if (
      response.statusCode() < 200 ||
        response.statusCode() >= 300
    ) {
      throw new RuntimeException(
        s"Backend request failed: ${response.statusCode()} - ${response.body()}"
      )
    }

    println(s"Successfully sent data to $endpoint")
    println(response.body())
  }


  private def dataframeToJson(
                               df: DataFrame
                             ): String = {

    df.toJSON.collect().mkString("[", ",", "]")
  }


  def sendReports(
                   cleanReports: DataFrame
                 ): Unit = {

    println("Sending cleaned reports...")

    val reportsJson = dataframeToJson(cleanReports)

    if (reportsJson == "[]") {
      println("No reports to send.")
      return
    }

    sendPost(
      "/api/reports",
      reportsJson
    )
  }


  def sendAnalytics(
                     analysisResults: Map[String, DataFrame]
                   ): Unit = {

    val areaStatisticsJson =
      dataframeToJson(
        analysisResults("areaStatistics")
      )

    val alertsJson =
      dataframeToJson(
        analysisResults("alerts")
      )

    if (
      areaStatisticsJson == "[]" &&
        alertsJson == "[]"
    ) {
      println("No analytics results to send.")
      return
    }

    val analyticsJson =
      s"""{
         |"areaStatistics": $areaStatisticsJson,
         |"alerts": $alertsJson
         |}""".stripMargin

    println("Sending analytics...")

    sendPost(
      "/api/analytics",
      analyticsJson
    )
  }


  def sendBatch(
                 cleanReports: DataFrame,
                 analysisResults: Map[String, DataFrame]
               ): Unit = {

    println("========== SENDING DATA TO BACKEND ==========")

    sendReports(cleanReports)

    sendAnalytics(analysisResults)

    println("========== BACKEND INTEGRATION COMPLETED ==========")
  }
}
