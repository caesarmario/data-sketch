# CDC Deletes: Why Upserts Are Not Enough

> Trace a captured delete through the pipeline and verify that the matching key is absent from the current-state target.

December 2026 | Pipelines

Tags: CDC, Deletes, Data Quality

Canonical page: https://datasketch.caesarmar.io/sketches/cdc-deletes/

![The source deletes a row and CDC captures the delete. The insert-and-update-only path leaves the row in its target. The path that applies the supported delete removes it.](https://datasketch.caesarmar.io/images/data-sketch/data-sketch-episode-14.jpg)

## LinkedIn caption

[Data Sketch #14] 🗑️ CDC Deletes: Why Upserts Are Not Enough

Welcome back to Data Sketch. One diagram, one lesson from things I've learned in data engineering ✍️

A customer can disappear from the source and still exist downstream.

Imagine customer_id 42, with plan basic, already exists in the source and in each of two independent current-state targets. The source commits a hard delete, and change data capture (CDC) captures the deletion with the same customer key.

Compare two handling policies after processing finishes.

One handles inserts and updates but deliberately ignores deletes. Customer 42 stays in that target with plan basic: a stale row.

The other successfully applies a supported delete for customer_id 42. That row is now absent from its target, matching this source deletion.

Here, upsert means insert-or-update handling alone. Delete support depends on the connector and target, with the correct key mapping and configuration. A pipeline needs an explicit policy for carrying the deletion signal through to the target.

This example assumes changes are applied in source order, with no competing writes. An older update applied after the delete can recreate the row, so ordering or source-version rules and enough recovery history matter. A keyed delete alone doesn't make every replay safe.

A soft-delete flag is different: the row stays stored, and consumers need a policy to filter, retain or remove it. Likewise, a row missing from a partial incremental extract isn't proof that it was deleted.

The target contract matters too. A history or audit store may intentionally retain records after a source deletion. This diagram is about a current-state target.

The practical check 💡
Trace a captured delete through the pipeline and verify that the matching target key is absent after successful processing. Include an older update arriving after the delete in your validation.

How do you check that source deletes reach your current-state targets?

Tags:
#DataEngineering #CDC #DataPipelines #DataQuality

## Reading the sketch

### Capture the source delete

The source removes a row and change data capture records the deletion with the same key.

### Compare the target policies

Insert-or-update handling alone leaves a stale row. A supported delete with the correct key removes the matching row from a current-state target.

### Validate ordering and recovery

Check that the key is absent after processing. Test whether an older update arriving after the delete recreates the row.

## Takeaway

Verify that captured deletes reach the target and that older updates cannot recreate deleted rows.

## Sources

- [Original LinkedIn post](https://lnkd.in/p/gcGPeEkd)
- [Mario Caesar](https://caesarmar.io/index.md)
