# Backfill vs Replay

> Define which historical results to rebuild, then choose input history that covers the agreed scope.

November 2026 | Pipelines

Tags: Backfill, Replay, Stream Processing

Canonical page: https://datasketch.caesarmar.io/sketches/backfill-vs-replay/

![A table compares backfill and replay by meaning, action, and scope. Backfill fills or recomputes past results. Replay rereads retained records.](https://datasketch.caesarmar.io/images/data-sketch/data-sketch-episode-12.jpg)

## LinkedIn caption

[Data Sketch #12] 🔄Backfill vs 🔁 Replay

Welcome back to Data Sketch. One diagram, one lesson. ✍️

When an older result needs rebuilding, I'd first agree on what it should contain. Then I'd check which input history is still usable.

Here, backfill means filling or recomputing historical coverage. Replay means rereading retained inputs. These are working meanings; tools may use the terms differently.

They can describe the same job. Replaying retained events can perform a backfill. Reading versioned raw files can also serve that historical goal without an event log. Replay can serve other goals too, such as rebuilding a current projection.

A simple illustration 💭: rebuild the distinct paid-order count for October 1, 2026 (UTC), using corrected logic v2 and inputs published before October 4, 00:00 UTC.

Orders A and B were paid on October 1, but B's event was published on October 3. If versioned files and a retained event log each preserve the complete relevant input, either route should produce the same candidate: 2 orders. Their results are not added together.

Reading only October 1 publications would miss B. Event time, publication time, and log positions describe different boundaries.

That example assumes complete inputs and the same interpretation. In practice, check retention, compaction, historical schema readers, and the intended logic. Make target writes safe to repeat, and protect external actions separately. Notifications and payments are disabled in this illustration; an exactly-once label alone does not establish that protection.

Before release, validate coverage and the candidate against the agreed scope. Which input history would you trust to rebuild an older result in your stack?

Tags:
#DataSketch #DataEngineering #Backfill #StreamProcessing

## Reading the sketch

### Define the historical result

Agree on the dates or partitions, the logic to use, and the cutoff for inputs before you rebuild.

### Choose the input history

Use retained events or versioned raw files that cover the scope. Check that your readers support the historical schemas.

### Validate before release

Compare the candidate against the agreed coverage. Make writes safe to repeat and protect external actions separately.

## Takeaway

Set the historical coverage goal first. Replay retained inputs when they cover that goal.

## Sources

- [Original LinkedIn post](https://lnkd.in/p/gyU_5mPc)
- [Mario Caesar](https://caesarmar.io/index.md)
