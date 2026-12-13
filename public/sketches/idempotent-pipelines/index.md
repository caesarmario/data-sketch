# Idempotent Pipelines: Safe to Retry

> Retry the same logical batch without changing its intended result. Compare the order IDs and values after the retry.

December 2026 | Pipelines

Tags: Idempotency, Retries, Data Quality

Canonical page: https://datasketch.caesarmar.io/sketches/idempotent-pipelines/

![Two flows retry orders A and B. Append produces four rows. Keyed overwrite leaves two rows with the original amounts of 1200 and 800 cents.](https://datasketch.caesarmar.io/images/data-sketch/data-sketch-episode-13.jpg)

## LinkedIn caption

[Data Sketch #13] 🛠️ Idempotent Pipelines: Safe to Retry

Welcome back to Data Sketch. One diagram, one lesson from things I've learned in data engineering ✍️

A failed task doesn't always mean the write failed.

Imagine the database saves two orders, but the worker never receives the success acknowledgment. The task retries even though the data is already there.

An idempotent write preserves the intended business state when the same logical batch runs again. The task can still execute more than once.

Take illustrative batch B17 for business date 2026-10-26: Order A has 1200 cents and Order B has 800 cents, both stored as integer cents.

Compare two designs, each starting empty for that date.

Append without enforced business uniqueness writes both orders again. After retry, there are four rows: two copies of Order A at 1200 cents and two of Order B at 800 cents.

Keyed overwrite assigns the same incoming amounts again. After retry, that date still has two orders: Order A at 1200 cents and Order B at 800 cents.

In this PostgreSQL example, source keys are unique and non-null, the target enforces a primary key on (business_date, order_id), and both orders are written in one atomic statement. Overwrite updates those keys without replacing the whole table or deleting rows absent from the batch.

But MERGE or UPSERT alone doesn't make retries safe 😅

If the update adds the incoming amount to the stored amount, every retry adds it again.

B17 must reuse a frozen input snapshot and unchanged, deterministic code and business rules across attempts. Filtering by the same date doesn't freeze changing data.

This example assumes no conflicting newer writes. A stale retry could overwrite a correction, so production needs an explicit policy for concurrency and version ordering.

The scope here is table rows and values. Emails, payments and remote API calls need their own retry handling.

The practical check 💡
Repeat a committed write and compare the expected order IDs and amounts. Matching row counts alone aren't enough.

How do you test a retry when the write succeeds but the task never records success?

Tags:
#DataEngineering #DataPipelines #Idempotency #ApacheAirflow

## Reading the sketch

### Start with a committed batch

The database saves orders A and B, but the worker misses the success acknowledgment and retries the same batch.

### Compare the two writes

Append without enforced business uniqueness repeats both rows. Keyed overwrite sets the same amounts again for the same business date and order IDs.

### Test business values after retry

Reuse the frozen inputs and deterministic logic. Check the exact order IDs and amounts and define how newer writes should take precedence.

## Takeaway

Repeat a committed write in your test and compare the resulting business keys and values.

## Sources

- [Original LinkedIn post](https://lnkd.in/p/g2-CGRqe)
- [Mario Caesar](https://caesarmar.io/index.md)
