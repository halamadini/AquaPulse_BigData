# Bloom Filter

## Overview
The Bloom Filter is a probabilistic data structure used in AquaPulse to identify potentially duplicate water reports using their reportId.

## Implementation
The Bloom Filter is implemented in Scala using a BitSet and multiple hash functions.

Implementation file:
bigdata/spark/src/main/scala/com/aquapulse/BloomFilter.scala

## Main Methods
- add(value): Inserts a report ID into the Bloom Filter.
- mightContain(value): Checks whether a report ID might already exist.

## Configuration
The test uses:
- Filter size: 1000 bits.
- Number of hash functions: 3.

## Testing
The Bloom Filter was tested independently and with Apache Spark using the water-reports.json dataset.

Test results:

| Report ID | Result |
|-----------|--------|
| WR-001 | New report |
| WR-002 | New report |
| WR-003 | New report |
| WR-001 | Possible duplicate |

## Limitations
The Bloom Filter may produce false positives but does not produce false negatives for correctly inserted items.

A possible duplicate should be verified before discarding a report.

## Integration Status
The Bloom Filter implementation and local Spark tests are complete.

Integration with Kafka and Spark Structured Streaming is pending. Persistent filter state has not yet been implemented.