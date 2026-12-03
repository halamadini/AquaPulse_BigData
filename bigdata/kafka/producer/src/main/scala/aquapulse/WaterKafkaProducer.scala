
package aquapulse

import org.apache.kafka.clients.producer.{KafkaProducer, ProducerRecord}
import org.apache.kafka.common.serialization.StringSerializer
import com.fasterxml.jackson.databind.ObjectMapper
import java.util.Properties
import com.fasterxml.jackson.module.scala.DefaultScalaModule
object WaterKafkaProducer {

  def main(args: Array[String]): Unit = {

    // Kafka configuration
    val props = new Properties()

    props.put("bootstrap.servers", "localhost:9092")
    props.put("key.serializer", classOf[StringSerializer].getName)
    props.put("value.serializer", classOf[StringSerializer].getName)

    // Create Kafka Producer
    val producer = new KafkaProducer[String, String](props)

    // JSON converter
    val mapper = new ObjectMapper()
    mapper.registerModule(DefaultScalaModule)
    // Kafka topic
    val topic = "water-reports"

    // Generate 100 water reports
    val reports = WaterDataGenerator.generateReports(100)

    // Send reports to Kafka
    reports.foreach { report =>

      val message = mapper.writeValueAsString(report)

      val record = new ProducerRecord[String, String](
        topic,
        report.reportId,
        message
      )

      producer.send(record)
    }

    // Ensure all messages are sent
    producer.flush()

    // Close producer
    producer.close()

    println("100 water reports sent successfully!")
  }
}
