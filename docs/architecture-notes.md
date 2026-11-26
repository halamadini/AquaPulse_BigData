# Architecture Notes

## Initial planned flow

Frontend → Backend API → Kafka → Duplicate check / Bloom Filter → Spark processing → MongoDB → Backend API → Frontend

This is an initial high-level idea, not a finalized implementation design. The team should confirm:
- Where the Bloom Filter runs and how its state is maintained.
- How Spark consumes Kafka events.
- Which report fields define a duplicate.
- What time window and threshold trigger an area alert.
- Which component writes reports and alerts to MongoDB.
