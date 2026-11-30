# Initial Architecture Notes

Planned high-level flow:

Frontend → Backend API → Kafka → duplicate candidate check / Bloom Filter → Spark processing → MongoDB → Backend API → Frontend

This is a starting design, not a finalized implementation. The team must decide:
- Where the Bloom Filter runs and how its state is maintained.
- Which fields define a duplicate report.
- What time window and threshold trigger an area alert.
- Which component writes reports and alerts to MongoDB.
