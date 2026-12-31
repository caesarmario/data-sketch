export type PublishedSketch = {
  status: 'published';
  caption?: string;
  href: string;
  lessonPath: string;
  relatedIds?: readonly number[];
  image: string;
  imageAlt: string;
  dateTime: string;
  month: string;
  modifiedAt: string;
  walkthrough: {
    heading: string;
    body: string;
  }[];
  takeaway: string;
};

type UpcomingSketch = {
  status: 'upcoming';
  teaserTitle: string;
  teaserDescription: string;
  href?: never;
  image?: never;
  imageAlt?: never;
};

export type Sketch = {
  id: number;
  title: string;
  lesson: string;
  date: string;
  category: string;
  tags: string[];
} & (PublishedSketch | UpcomingSketch);

export type SortOrder = 'oldest' | 'latest';
export const DEFAULT_SORT_ORDER: SortOrder = 'latest';

export function sortSketches(entries: readonly Sketch[], order: SortOrder) {
  const published = entries
    .filter(sketch => sketch.status === 'published')
    .sort((a, b) => order === 'latest' ? b.id - a.id : a.id - b.id);
  const upcoming = entries.filter(sketch => sketch.status === 'upcoming');
  return [...published, ...upcoming];
}

export function withUpcomingPreviews(entries: readonly Sketch[]): Sketch[] {
  const published = entries.filter(sketch => sketch.status === 'published');
  const nextId = Math.max(0, ...published.map(sketch => sketch.id)) + 1;
  const previewCount = 3 - (published.length % 3);
  const upcoming: Sketch[] = Array.from({ length: previewCount }, (_, index) => ({
    id: nextId + index, status: 'upcoming', title: 'Upcoming episode',
    lesson: `Episode ${nextId + index} is planned. Its topic has not been announced.`,
    date: 'Coming Soon', category: 'Coming Soon', tags: ['Coming Soon', 'Data Sketch'],
    teaserTitle: 'Upcoming episode', teaserDescription: 'Topic to be announced.',
  }));
  return [...published, ...upcoming];
}

export const sketches: Sketch[] = withUpcomingPreviews([
  {
    id: 1, status: 'published', title: 'Backfill Playbook: From Request to Release',
    lesson: 'A backfill needs more than a rerun. I use five stages: define the scope, choose a strategy, run by partition, validate the result, and publish atomically.',
    date: 'Mar 2026', category: 'Pipelines', tags: ['Backfill', 'ETL', 'Release'],
    dateTime: '2026-03', month: 'March 2026', lessonPath: '/sketches/backfill-playbook/',
    modifiedAt: '2026-10-21',
    href: 'https://www.linkedin.com/posts/caesarmario_dataengineering-datapipelines-etl-activity-7434768333952020480-jUOO',
    image: '/images/data-sketch/data-sketch-episode-01.jpg',
    imageAlt: 'Data Sketch Episode 1: Backfill Playbook from Request to Release',
    walkthrough: [
      { heading: 'Intake', body: 'Define the scope first: the tables, date range, and owner.' },
      { heading: 'Plan', body: 'Choose the backfill strategy: recompute, rebuild, or patch.' },
      { heading: 'Run', body: 'Run by partition, track progress, and store the run ID.' },
      { heading: 'Validate', body: 'Check counts and uniqueness, then reconcile the metrics.' },
      { heading: 'Publish', body: 'Publish atomically by swapping tables or rebuilding marts, then monitor the release.' },
    ],
    takeaway: 'Treat a backfill like a release: define the scope, control the run, validate the result, and publish only when the gates pass.',
  },
  {
    id: 2, status: 'published', title: 'Join Duplication Debugging Workflow',
    lesson: 'If a join inflates your totals, compare row counts before and after the join. Then check what one row represents in each table and how many rows each key can match before you change the query.',
    date: 'Apr 2026', category: 'SQL', tags: ['SQL', 'Joins', 'Debugging'],
    dateTime: '2026-04', month: 'April 2026', lessonPath: '/sketches/join-duplication-debugging/',
    modifiedAt: '2026-12-01',
    relatedIds: [6, 10],
    href: 'https://www.linkedin.com/posts/caesarmario_sql-dataengineering-analyticsengineering-activity-7447440590171979776-NY45',
    image: '/images/data-sketch/data-sketch-episode-02.jpg',
    imageAlt: 'Data Sketch Episode 2: Join Duplication Debugging Workflow',
    walkthrough: [
      { heading: 'Confirm the symptom', body: 'Compare row counts and metrics before and after the join.' },
      { heading: 'Check aggregation and keys', body: 'Review the aggregation logic and test whether the join keys are unique.' },
      { heading: 'Compare table grain', body: 'Check whether both sides of the join describe data at the same grain.' },
      { heading: 'Inspect join behavior', body: 'Review the join type and look for unexpected nulls or dropped rows.' },
      { heading: 'Trace the cause', body: 'Use the evidence from each check to identify the root cause before changing the query.' },
    ],
    takeaway: 'Follow the row counts, keys, grain, and join behavior in order. Each check narrows the cause of duplicated or missing results.',
  },
  {
    id: 3, status: 'published', title: 'Full Refresh vs Incremental Load',
    lesson: 'Use a full refresh while rebuilding the table is still cheap or the logic changes often. When rebuilds take too long or cost too much, consider an incremental load if you can track changes, apply updates safely, and account for late records.',
    date: 'May 2026', category: 'Pipelines', tags: ['Incremental Load', 'Full Refresh', 'Watermark'],
    dateTime: '2026-05', month: 'May 2026', lessonPath: '/sketches/full-refresh-vs-incremental-load/',
    modifiedAt: '2026-12-01',
    relatedIds: [7, 5],
    href: 'https://www.linkedin.com/posts/caesarmario_dataengineering-datapipelines-etl-share-7447951803163336704-gHz_/',
    image: '/images/data-sketch/data-sketch-episode-03.jpg',
    imageAlt: 'Data Sketch Episode 3: Full Refresh vs Incremental Load',
    walkthrough: [
      { heading: 'Full refresh fits simpler loads', body: 'It works well with simple logic, infrequent updates, and rebuild costs that remain acceptable.' },
      { heading: 'Full refresh needs fewer controls', body: 'A pipeline can rebuild without a reliable watermark or upsert support.' },
      { heading: 'Incremental load fits growing workloads', body: 'It becomes useful when data volume and refresh cost make full rebuilds too slow.' },
      { heading: 'Incremental load needs reliable state', body: 'The pipeline needs a dependable watermark and a way to handle upserts.' },
      { heading: 'Late updates affect the decision', body: 'Frequent late updates add another constraint to incremental processing.' },
    ],
    takeaway: 'Full refresh keeps the logic simple. Incremental loading becomes more useful as data volume, refresh cost, and runtime grow.',
  },
  {
    id: 4, status: 'published', title: 'From Raw to Trusted: Bronze, Silver, and Gold',
    lesson: 'Getting data into a warehouse does not make it trusted. This sketch follows raw landed data through cleaning and standardization, then into business-ready datasets.',
    date: 'Jun 2026', category: 'Warehouse', tags: ['Bronze Silver Gold', 'Lakehouse', 'Data Modeling'],
    dateTime: '2026-06', month: 'June 2026', lessonPath: '/sketches/bronze-silver-gold/',
    modifiedAt: '2026-10-21',
    href: 'https://www.linkedin.com/posts/caesarmario_dataengineering-dataarchitecture-datawarehouse-activity-7477530103883673600-Ur5L',
    image: '/images/data-sketch/data-sketch-episode-04.jpg',
    imageAlt: 'Data Sketch Episode 4: From Raw to Trusted with Bronze, Silver, and Gold layers',
    walkthrough: [
      { heading: 'Bronze: raw landed data', body: 'The bronze layer receives data from source systems with minimal transformation.' },
      { heading: 'Silver: cleaned and standardized data', body: 'The silver layer cleans, standardizes, and deduplicates the landed data.' },
      { heading: 'Gold: business-ready trusted data', body: 'The gold layer turns prepared data into datasets for business use.' },
    ],
    takeaway: 'Each layer has a distinct job: land the source data, improve its quality, then shape it for business use.',
  },
  {
    id: 5, status: 'published', title: 'Safe Publish Pattern Flow',
    lesson: 'Prepare new data in a staging table, validate it, and publish only after the checks pass. This flow keeps failed results away from the target and includes monitoring after release.',
    date: 'Jul 2026', category: 'Pipelines', tags: ['Staging', 'Data Validation', 'Atomic Publish'],
    dateTime: '2026-07', month: 'July 2026', lessonPath: '/sketches/safe-publish-pattern/',
    modifiedAt: '2026-10-21',
    href: 'https://lnkd.in/p/g7Qw3Uvf',
    image: '/images/data-sketch/data-sketch-episode-05.jpg',
    imageAlt: 'Safe publish flow from building and staging data through validation, publishing, and monitoring, with a failure branch',
    walkthrough: [
      { heading: 'Build the new data', body: 'Run the transformation and prepare the new output.' },
      { heading: 'Write to staging', body: 'Keep the new result in a temporary or staging table instead of writing straight to the target.' },
      { heading: 'Validate before publishing', body: 'Check row counts, uniqueness, nulls, and reconciliation of the key metrics.' },
      { heading: 'Stop if validation fails', body: 'Halt the release and investigate the failed checks before replacing the target.' },
      { heading: 'Publish the validated result', body: 'Use an atomic swap or promotion where the target system supports it. The trusted table should change only when the new data is ready.' },
      { heading: 'Monitor after release', body: 'Check downstream dashboards, confirm freshness, and watch for anomalies after publishing.' },
    ],
    takeaway: 'Keep the current target available while preparing and validating its replacement. Failed checks should stop the release; successful checks still need follow-up monitoring.',
  },
  {
    id: 6, status: 'published', title: 'A Simple Reconciliation Workflow',
    lesson: 'A count mismatch is a starting point for investigation. Compare the date range, filters, grain, keys, pipeline stage, and late updates to understand why source and target results differ.',
    date: 'Aug 2026', category: 'Data Quality', tags: ['Reconciliation', 'Data Validation', 'Debugging'],
    dateTime: '2026-08', month: 'August 2026', lessonPath: '/sketches/reconciliation-workflow/',
    modifiedAt: '2026-10-21',
    href: 'https://lnkd.in/p/gEqAwxzN',
    image: '/images/data-sketch/data-sketch-episode-06.jpg',
    imageAlt: 'Reconciliation funnel checking count mismatch, date range, filters, grain, keys, pipeline stage, and late updates',
    walkthrough: [
      { heading: 'Confirm the mismatch', body: 'Identify which source and target counts differ before changing the pipeline.' },
      { heading: 'Align the date range', body: 'Compare the same date range or partition window on both sides.' },
      { heading: 'Compare the filters', body: 'Check that the WHERE conditions select comparable records.' },
      { heading: 'Check the grain', body: 'Confirm what each row represents. Counts at different grains are not directly comparable.' },
      { heading: 'Inspect the keys', body: 'Look for missing keys and duplicate rows that could explain the difference.' },
      { heading: 'Locate the pipeline stage', body: 'Determine which processing stage each dataset represents before comparing the results.' },
      { heading: 'Check late updates', body: 'Review delayed records and source changes that may not have reached the target yet.' },
    ],
    takeaway: 'Make the two sides comparable before treating a count difference as missing data. Date windows, filters, grain, and processing state all affect the result.',
  },
  {
    id: 7, status: 'published', title: 'Late-Arriving Data',
    lesson: 'Data can reach a pipeline after the period it belongs to. Historical edits, backdated transactions, batch uploads, network lag, and delayed source systems are five causes to check.',
    date: 'Aug 2026', category: 'Pipelines', tags: ['Late-Arriving Data', 'Source Updates', 'Batch Processing'],
    dateTime: '2026-08', month: 'August 2026', lessonPath: '/sketches/late-arriving-data/',
    modifiedAt: '2026-10-21',
    href: 'https://lnkd.in/p/ghHjf7Eb',
    image: '/images/data-sketch/data-sketch-episode-07.jpg',
    imageAlt: 'Five causes of late-arriving data: historical edits, backdated transactions, batch delays, network lag, and source delays',
    walkthrough: [
      { heading: 'Updated historical records', body: 'A source can modify a record after the pipeline has already processed its original value.' },
      { heading: 'Backdated transactions', body: 'A newly entered transaction can carry an older business date.' },
      { heading: 'Batch upload delays', body: 'A source may hold records until its next batch upload or processing run.' },
      { heading: 'API or network lag', body: 'Slow transmission can delay when records become available to the pipeline.' },
      { heading: 'Delayed source systems', body: 'A source can deliver data after the downstream pipeline has already run.' },
    ],
    takeaway: 'The date a record describes and the time it becomes available can differ. Check how the source creates, changes, and delivers records when investigating late data.',
  },
  {
    id: 8, status: 'published', title: 'Data Freshness',
    lesson: 'A successful pipeline run can still leave users with stale data. Check the latest timestamp, expected partition, row volume, source delay, and freshness SLA before treating the result as ready.',
    date: 'Sep 2026', category: 'Data Quality', tags: ['Data Freshness', 'Monitoring', 'SLA'],
    dateTime: '2026-09', month: 'September 2026', lessonPath: '/sketches/data-freshness/',
    modifiedAt: '2026-10-21',
    href: 'https://lnkd.in/p/gdfHCzTz',
    image: '/images/data-sketch/data-sketch-episode-08.jpg',
    imageAlt: 'Freshness checks after pipeline success, with publish and notify or alert, investigate, and communicate outcomes',
    walkthrough: [
      { heading: 'Check the latest timestamp', body: 'Inspect how recent the available data is, even when the pipeline reports success.' },
      { heading: 'Check the expected partition', body: 'Confirm that the partition needed for this delivery is present.' },
      { heading: 'Review the row volume', body: 'Check the amount of data received for the expected delivery.' },
      { heading: 'Check for source delay', body: 'Determine whether the source has delivered the data required for the refresh.' },
      { heading: 'Compare with the freshness SLA', body: 'Check whether the data meets the agreed freshness requirement.' },
      { heading: 'Choose the delivery outcome', body: 'Publish and notify users when the checks pass. If a check fails, alert, investigate, and communicate the delay.' },
    ],
    takeaway: 'Use freshness checks alongside pipeline status. Users need to know whether the expected data arrived and meets the delivery requirement.',
  },
  {
    id: 9, status: 'published', title: 'Partitioning: Why Scanning Less Data Matters',
    lesson: 'Scanning more data than a query needs can increase runtime and cost. Partitioning can reduce that work when the query can skip irrelevant partitions; it does not make every query faster.',
    date: 'Oct 2026', category: 'Warehouse', tags: ['Partitioning', 'Query Performance', 'Data Scanning'],
    dateTime: '2026-10', month: 'October 2026', lessonPath: '/sketches/partitioning/',
    modifiedAt: '2026-10-21',
    href: 'https://lnkd.in/p/gbbYGrdV',
    image: '/images/data-sketch/data-sketch-episode-09.jpg',
    imageAlt: 'Partitioning diagram showing how scanning less data can reduce query work and improve performance and cost',
    walkthrough: [
      { heading: 'Review how much data is scanned', body: 'Check whether the query reads data beyond what it needs for the result.' },
      { heading: 'Organize data into partitions', body: 'Partitioning separates data into groups that the query engine may be able to read independently.' },
      { heading: 'Skip irrelevant partitions', body: 'The benefit depends on whether the query can avoid reading partitions it does not need. A query that scans most partitions may gain little.' },
      { heading: 'Check the actual result', body: 'Compare the scanning work and runtime after the change. Cost savings depend on the platform and how it charges for the workload.' },
    ],
    takeaway: 'Partitioning helps when it reduces the data a query reads. Verify that the workload can use it before expecting lower runtime or cost.',
  },
  {
    id: 10, status: 'published', title: 'Data Contracts: What Should a Pipeline Promise?',
    lesson: 'A data contract makes producer and consumer expectations explicit: schema, grain, data quality, freshness, ownership, and how changes are communicated.',
    date: 'Oct 2026', category: 'Data Quality', tags: ['Data Contracts', 'Data Quality', 'Data Governance'],
    dateTime: '2026-10', month: 'October 2026', lessonPath: '/sketches/data-contracts/',
    modifiedAt: '2026-11-03',
    href: 'https://lnkd.in/p/gV8bmSsB',
    image: '/images/data-sketch/data-sketch-episode-10.jpg',
    imageAlt: 'Data Contracts diagram connecting schema, grain, freshness, data quality, ownership, and change management',
    caption: "[Data Sketch #10] 🤝﻿ Data Contracts: What Should a Pipeline Promise?\n\nWelcome back to Data Sketch. One diagram, one lesson from things I’ve learned in data engineering ✍️\n\nA pipeline can run perfectly and still surprise its downstream users.\n\n❗️ A column suddenly changes type.\n❗️A field disappears.\n❗️Yesterday’s daily table arrives three hours late.\n❗️A supposedly unique key starts producing duplicates.\n\nNothing necessarily “broke” from the producer’s point of view.\n\nBut something changed that the consumer was depending on.\n\nThat is where I find the idea of a data contract useful.\n\n👉﻿ A data contract is basically an explicit agreement between the team producing the data and the people or systems consuming it.\n\n❓ What schema should they expect?\n❓ What does one row represent?\n❓ When should the data arrive?\n❓ Which fields must be unique or non-null?\n❓ And who owns the dataset when something goes wrong?\n\nFor me, the interesting part is not the document itself.\n\nIt is making assumptions explicit before they quietly become dependencies.\n\nBecause once dashboards, models, or other pipelines depend on a dataset, changing it is no longer just an implementation detail.\n\nIt becomes a compatibility problem.\n\nThis diagram is the simple way I think about what a useful data contract should actually promise 🤝﻿\n\nCurious: does your team already define contracts between data producers and consumers?\n\nTags:\n#DataEngineering #DataContracts #DataQuality #DataGovernance #DataPipelines #AnalyticsEngineering #DataArchitecture #DataOps",
    walkthrough: [
      { heading: 'Schema and grain', body: 'Define expected columns, data types, allowed changes, primary keys, and uniqueness expectations.' },
      { heading: 'Data quality', body: 'Agree on required fields, valid values, duplicate rules, and quality thresholds.' },
      { heading: 'Freshness', body: 'Set the expected delivery time, refresh frequency, and freshness SLA.' },
      { heading: 'Ownership', body: 'Identify the producer, consumer, and dataset owner.' },
      { heading: 'Change management', body: 'Communicate breaking changes, version important changes, and coordinate with consumers.' },
    ],
    takeaway: 'Make assumptions explicit before downstream dashboards, models, and pipelines depend on them.',
  },
  {
    id: 11, status: 'published', title: 'Data Lineage: What Breaks If This Table Changes?',
    lesson: 'Before you change a table, trace its sources and see which dashboards and pipelines depend on it.',
    date: 'Nov 2026', category: 'Data Governance', tags: ['Data Lineage', 'Data Architecture', 'Data Governance'],
    dateTime: '2026-11', month: 'November 2026', lessonPath: '/sketches/data-lineage/',
    modifiedAt: '2026-11-23',
    href: 'https://lnkd.in/p/ghrbtu9Z',
    image: '/images/data-sketch/data-sketch-episode-11.jpg',
    imageAlt: 'A Newton’s cradle illustrates how a table change leads to upstream and downstream checks, dashboard and pipeline impact, and consumer notification.',
    caption: "[Data Sketch #11] 🧬 Data Lineage: What Breaks If This Table Changes?\n\nWelcome back to Data Sketch. One diagram, one lesson from things I’ve learned in data engineering ✍️\n\nChanging a table can look harmless.\n\nRename one column.\nChange a data type.\nAdjust one piece of business logic.\n\nThe pipeline still runs, so everything should be fine... right?\n\nNot always.\n\nThat table might feed another transformation. That transformation might build a mart. The mart might power several dashboards, extracts, or even another pipeline.\n\nSuddenly, a small upstream change has a much bigger blast radius than expected.\n\nThis is why I find data lineage useful.\n\nBefore changing an important table, I want to understand where the data comes from, what transforms it, and most importantly, who depends on it downstream.\n\nFor me, lineage is not just a nice graph in a catalog.\n\nIt helps answer a very practical question:\nIf I change this table, what could I break?\n\nKnowing that before deployment makes schema changes, logic changes, and deprecations much safer.\n\nThis diagram is the simple mental model I use when thinking about upstream and downstream impact 🧬\n\nCurious: how do you usually check downstream dependencies before changing a table?\n\nTags:\n#DataEngineering #DataLineage #DataArchitecture #DataWarehouse #DataGovernance #DataPipelines #AnalyticsEngineering #DataOps",
    walkthrough: [
      { heading: 'Trace the upstream inputs', body: 'Find the source data and transformations that feed the table you plan to change.' },
      { heading: 'Follow the downstream dependencies', body: 'Check the transformations and marts that read the table, then follow them to the dashboards, extracts, and pipelines they feed.' },
      { heading: 'Notify affected consumers', body: 'Tell the people who depend on the changed data what will change before you deploy.' },
    ],
    takeaway: 'Before you rename a column or change its type, use lineage to find the consumers that could break even if the pipeline still runs.',
  },
  {
    id: 12, status: 'published', title: 'Backfill vs Replay',
    lesson: 'Define which historical results to rebuild, then choose input history that covers the agreed scope.',
    date: 'Nov 2026', category: 'Pipelines', tags: ['Backfill', 'Replay', 'Stream Processing'],
    dateTime: '2026-11', month: 'November 2026', lessonPath: '/sketches/backfill-vs-replay/',
    modifiedAt: '2026-12-13',
    href: 'https://lnkd.in/p/gyU_5mPc',
    image: '/images/data-sketch/data-sketch-episode-12.jpg',
    imageAlt: 'A table compares backfill and replay by meaning, action, and scope. Backfill fills or recomputes past results. Replay rereads retained records.',
    caption: "[Data Sketch #12] 🔄Backfill vs 🔁 Replay\n\nWelcome back to Data Sketch. One diagram, one lesson. ✍️\n\nWhen an older result needs rebuilding, I'd first agree on what it should contain. Then I'd check which input history is still usable.\n\nHere, backfill means filling or recomputing historical coverage. Replay means rereading retained inputs. These are working meanings; tools may use the terms differently.\n\nThey can describe the same job. Replaying retained events can perform a backfill. Reading versioned raw files can also serve that historical goal without an event log. Replay can serve other goals too, such as rebuilding a current projection.\n\nA simple illustration 💭: rebuild the distinct paid-order count for October 1, 2026 (UTC), using corrected logic v2 and inputs published before October 4, 00:00 UTC.\n\nOrders A and B were paid on October 1, but B's event was published on October 3. If versioned files and a retained event log each preserve the complete relevant input, either route should produce the same candidate: 2 orders. Their results are not added together.\n\nReading only October 1 publications would miss B. Event time, publication time, and log positions describe different boundaries.\n\nThat example assumes complete inputs and the same interpretation. In practice, check retention, compaction, historical schema readers, and the intended logic. Make target writes safe to repeat, and protect external actions separately. Notifications and payments are disabled in this illustration; an exactly-once label alone does not establish that protection.\n\nBefore release, validate coverage and the candidate against the agreed scope. Which input history would you trust to rebuild an older result in your stack?\n\nTags:\n#DataSketch #DataEngineering #Backfill #StreamProcessing",
    walkthrough: [
      { heading: 'Define the historical result', body: 'Agree on the dates or partitions, the logic to use, and the cutoff for inputs before you rebuild.' },
      { heading: 'Choose the input history', body: 'Use retained events or versioned raw files that cover the scope. Check that your readers support the historical schemas.' },
      { heading: 'Validate before release', body: 'Compare the candidate against the agreed coverage. Make writes safe to repeat and protect external actions separately.' },
    ],
    takeaway: 'Set the historical coverage goal first. Replay retained inputs when they cover that goal.',
  },
  {
    id: 13, status: 'published', title: 'Idempotent Pipelines: Safe to Retry',
    lesson: 'Retry the same logical batch without changing its intended result. Compare the order IDs and values after the retry.',
    date: 'Dec 2026', category: 'Pipelines', tags: ['Idempotency', 'Retries', 'Data Quality'],
    dateTime: '2026-12', month: 'December 2026', lessonPath: '/sketches/idempotent-pipelines/',
    modifiedAt: '2026-12-13',
    href: 'https://lnkd.in/p/g2-CGRqe',
    image: '/images/data-sketch/data-sketch-episode-13.jpg',
    imageAlt: 'Two flows retry orders A and B. Append produces four rows. Keyed overwrite leaves two rows with the original amounts of 1200 and 800 cents.',
    caption: "[Data Sketch #13] 🛠️ Idempotent Pipelines: Safe to Retry\n\nWelcome back to Data Sketch. One diagram, one lesson from things I've learned in data engineering ✍️\n\nA failed task doesn't always mean the write failed.\n\nImagine the database saves two orders, but the worker never receives the success acknowledgment. The task retries even though the data is already there.\n\nAn idempotent write preserves the intended business state when the same logical batch runs again. The task can still execute more than once.\n\nTake illustrative batch B17 for business date 2026-10-26: Order A has 1200 cents and Order B has 800 cents, both stored as integer cents.\n\nCompare two designs, each starting empty for that date.\n\nAppend without enforced business uniqueness writes both orders again. After retry, there are four rows: two copies of Order A at 1200 cents and two of Order B at 800 cents.\n\nKeyed overwrite assigns the same incoming amounts again. After retry, that date still has two orders: Order A at 1200 cents and Order B at 800 cents.\n\nIn this PostgreSQL example, source keys are unique and non-null, the target enforces a primary key on (business_date, order_id), and both orders are written in one atomic statement. Overwrite updates those keys without replacing the whole table or deleting rows absent from the batch.\n\nBut MERGE or UPSERT alone doesn't make retries safe 😅\n\nIf the update adds the incoming amount to the stored amount, every retry adds it again.\n\nB17 must reuse a frozen input snapshot and unchanged, deterministic code and business rules across attempts. Filtering by the same date doesn't freeze changing data.\n\nThis example assumes no conflicting newer writes. A stale retry could overwrite a correction, so production needs an explicit policy for concurrency and version ordering.\n\nThe scope here is table rows and values. Emails, payments and remote API calls need their own retry handling.\n\nThe practical check 💡\nRepeat a committed write and compare the expected order IDs and amounts. Matching row counts alone aren't enough.\n\nHow do you test a retry when the write succeeds but the task never records success?\n\nTags:\n#DataEngineering #DataPipelines #Idempotency #ApacheAirflow",
    walkthrough: [
      { heading: 'Start with a committed batch', body: 'The database saves orders A and B, but the worker misses the success acknowledgment and retries the same batch.' },
      { heading: 'Compare the two writes', body: 'Append without enforced business uniqueness repeats both rows. Keyed overwrite sets the same amounts again for the same business date and order IDs.' },
      { heading: 'Test business values after retry', body: 'Reuse the frozen inputs and deterministic logic. Check the exact order IDs and amounts and define how newer writes should take precedence.' },
    ],
    takeaway: 'Repeat a committed write in your test and compare the resulting business keys and values.',
  },
  {
    id: 14, status: 'published', title: 'CDC Deletes: Why Upserts Are Not Enough',
    lesson: 'Trace a captured delete through the pipeline and verify that the matching key is absent from the current-state target.',
    date: 'Dec 2026', category: 'Pipelines', tags: ['CDC', 'Deletes', 'Data Quality'],
    dateTime: '2026-12', month: 'December 2026', lessonPath: '/sketches/cdc-deletes/',
    modifiedAt: '2027-01-04',
    href: 'https://lnkd.in/p/gcGPeEkd',
    image: '/images/data-sketch/data-sketch-episode-14.jpg',
    imageAlt: 'The source deletes a row and CDC captures the delete. The insert-and-update-only path leaves the row in its target. The path that applies the supported delete removes it.',
    caption: "[Data Sketch #14] 🗑️ CDC Deletes: Why Upserts Are Not Enough\n\nWelcome back to Data Sketch. One diagram, one lesson from things I've learned in data engineering ✍️\n\nA customer can disappear from the source and still exist downstream.\n\nImagine customer_id 42, with plan basic, already exists in the source and in each of two independent current-state targets. The source commits a hard delete, and change data capture (CDC) captures the deletion with the same customer key.\n\nCompare two handling policies after processing finishes.\n\nOne handles inserts and updates but deliberately ignores deletes. Customer 42 stays in that target with plan basic: a stale row.\n\nThe other successfully applies a supported delete for customer_id 42. That row is now absent from its target, matching this source deletion.\n\nHere, upsert means insert-or-update handling alone. Delete support depends on the connector and target, with the correct key mapping and configuration. A pipeline needs an explicit policy for carrying the deletion signal through to the target.\n\nThis example assumes changes are applied in source order, with no competing writes. An older update applied after the delete can recreate the row, so ordering or source-version rules and enough recovery history matter. A keyed delete alone doesn't make every replay safe.\n\nA soft-delete flag is different: the row stays stored, and consumers need a policy to filter, retain or remove it. Likewise, a row missing from a partial incremental extract isn't proof that it was deleted.\n\nThe target contract matters too. A history or audit store may intentionally retain records after a source deletion. This diagram is about a current-state target.\n\nThe practical check 💡\nTrace a captured delete through the pipeline and verify that the matching target key is absent after successful processing. Include an older update arriving after the delete in your validation.\n\nHow do you check that source deletes reach your current-state targets?\n\nTags:\n#DataEngineering #CDC #DataPipelines #DataQuality",
    walkthrough: [
      { heading: 'Capture the source delete', body: 'The source removes a row and change data capture records the deletion with the same key.' },
      { heading: 'Compare the target policies', body: 'Insert-or-update handling alone leaves a stale row. A supported delete with the correct key removes the matching row from a current-state target.' },
      { heading: 'Validate ordering and recovery', body: 'Check that the key is absent after processing. Test whether an older update arriving after the delete recreates the row.' },
    ],
    takeaway: 'Verify that captured deletes reach the target and that older updates cannot recreate deleted rows.',
  },
]);

export function findPublishedSketch(id: number) {
  const sketch = sketches.find(entry => entry.id === id);
  return sketch?.status === 'published' ? sketch : undefined;
}

export function relatedLessons(sketch: PublishedSketch & { id: number }) {
  const ids = sketch.relatedIds ?? [];
  if (ids.includes(sketch.id) || new Set(ids).size !== ids.length) {
    throw new Error(`Episode ${sketch.id} has duplicate or self-referencing related lessons`);
  }
  return ids.map(id => {
    const lesson = findPublishedSketch(id);
    if (!lesson) throw new Error(`Related episode ${id} is not published`);
    return lesson;
  });
}
