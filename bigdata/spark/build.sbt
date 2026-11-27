ThisBuild / scalaVersion := "2.13.16"
ThisBuild / version := "0.1.0"
ThisBuild / organization := "com.aquapulse"

lazy val root = (project in file("."))
  .settings(
    name := "aquapulse-spark",
    libraryDependencies ++= Seq(
      "org.apache.spark" %% "spark-sql" % "4.2.0" % Provided,
      "org.apache.spark" %% "spark-sql-kafka-0-10" % "4.2.0" % Provided
    )
  )
