
package aquapulse

import java.time.Instant
import java.util.UUID
import scala.util.Random

object WaterDataGenerator {

  private val random = new Random()

  private val areas = Seq(
    "Nablus",
    "Jenin",
    "Tulkarm",
    "Qalqilya",
    "Ramallah",
    "Hebron",
    "Bethlehem"
  )

  private val issueTypes = Seq(
    "WATER_OUTAGE",
    "LOW_WATER_PRESSURE",
    "WATER_LEAK"
  )

  private val descriptions = Map(
    "WATER_OUTAGE" ->
      "Water is currently unavailable",

    "LOW_WATER_PRESSURE" ->
      "Water pressure is very low",

    "WATER_LEAK" ->
      "Water leakage reported in the area"
  )

  def generateReport(): WaterReport = {

    val issueType =
      issueTypes(random.nextInt(issueTypes.length))

    WaterReport(
      reportId = s"WR-${UUID.randomUUID()}",
      area = areas(random.nextInt(areas.length)),
      issueType = issueType,
      description = descriptions(issueType),
      reportedAt = Instant.now().toString
    )
  }

  def generateReports(count: Int): Seq[WaterReport] = {

    require(count > 0, "Count must be greater than zero")

    (1 to count).map(_ => generateReport())
  }
}
