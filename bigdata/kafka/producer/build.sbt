
ThisBuild / version := "0.1.0"
ThisBuild / scalaVersion := "2.12.18"

lazy val root = (project in file("."))
  .settings(
    name := "AquaPulseProducer",
    libraryDependencies ++= Seq(
      "org.apache.kafka" % "kafka-clients" % "3.9.1",
      "com.fasterxml.jackson.core" % "jackson-databind" % "2.17.2",
      "com.fasterxml.jackson.module" %% "jackson-module-scala" % "2.17.2"
    )
  )
