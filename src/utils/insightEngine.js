/**
 * insightEngine.js
 * Generates human-readable interpretations and actionable next steps
 * based on developer productivity metrics.
 */

const THRESHOLDS = {
  cycleTime:    { red: 5,   yellow: 3 },
  bugRate:      { red: 0.2, yellow: 0.1 },
  prThroughput: { low: 20,  veryLow: 10 },
  deployments:  { low: 5,   veryLow: 2 },
  leadTime:     { red: 7,   yellow: 4 },
};

function fmt(value) {
  if (typeof value !== "number") return value;
  return value % 1 === 0 ? value : parseFloat(value.toFixed(2));
}

/**
 * Generates contextual insights and suggested actions for a developer's metrics.
 * @param {Object} metrics - The developer metrics object from the API.
 * @returns {{ insights: string[], actions: string[] }}
 */
export function generateInsights(metrics) {
  const insights = [];
  const actions = [];

  const { cycleTime, bugRate, prThroughput, deployments, leadTime } = metrics;

  // ── Cycle Time ────────────────────────────────────────────────────────────
  if (cycleTime !== undefined) {
    if (cycleTime > THRESHOLDS.cycleTime.red) {
      const over = fmt(cycleTime - THRESHOLDS.cycleTime.red);
      insights.push(
        `Cycle time is ${fmt(cycleTime)} days — ${over}d above the 5-day target. ` +
        `This usually signals work getting blocked mid-sprint, slow review turnarounds, or unclear issue scoping.`
      );
      actions.push(
        `Review the last 5 in-progress issues for blockers. Check whether delays are coming from waiting on PR reviews, ` +
        `external dependencies, or scope creep — then address the most common pattern first.`
      );
    } else if (cycleTime > THRESHOLDS.cycleTime.yellow) {
      insights.push(
        `Cycle time (${fmt(cycleTime)}d) is slightly elevated. Worth monitoring — ` +
        `if it trends upward, look for early signs of review bottlenecks or unclear acceptance criteria.`
      );
    }
  }

  // ── Bug Rate ──────────────────────────────────────────────────────────────
  if (bugRate !== undefined) {
    if (bugRate > THRESHOLDS.bugRate.red) {
      insights.push(
        `Bug rate of ${fmt(bugRate)} means roughly 1 escaped production bug for every ${Math.round(1 / bugRate)} completed issues. ` +
        `This may indicate insufficient test coverage, thin PR reviews, or complexity spikes in recently shipped work.`
      );
      actions.push(
        `Identify the top 3 categories of escaped bugs this month. Add a targeted checklist item ` +
        `to your PR template for each — small review friction here compounds into far less debugging later.`
      );
    } else if (bugRate > THRESHOLDS.bugRate.yellow) {
      insights.push(
        `Bug rate (${fmt(bugRate)}) is slightly above the healthy baseline. Check if recent high-complexity issues ` +
        `shipped with lighter test coverage than usual.`
      );
    }
  }

  // ── Lead Time ─────────────────────────────────────────────────────────────
  if (leadTime !== undefined) {
    if (leadTime > THRESHOLDS.leadTime.red) {
      insights.push(
        `Lead time for changes is ${fmt(leadTime)} days — code is taking a long time from PR open to production. ` +
        `This can indicate a slow CI/CD pipeline, manual deploy gates, or large batch sizes.`
      );
      actions.push(
        `Audit your deployment pipeline for the slowest stage (CI queue time, approval gates, or manual steps). ` +
        `Even a 20% reduction in lead time meaningfully improves feedback loops and deployment confidence.`
      );
    } else if (leadTime > THRESHOLDS.leadTime.yellow) {
      insights.push(
        `Lead time (${fmt(leadTime)}d) is moderate — deployment pipeline is functional but could be tightened ` +
        `by looking at CI build parallelism or reducing approval hand-offs.`
      );
    }
  }

  // ── PR Throughput ─────────────────────────────────────────────────────────
  if (prThroughput !== undefined) {
    if (prThroughput < THRESHOLDS.prThroughput.veryLow) {
      insights.push(
        `PR throughput (${prThroughput} merged PRs) is very low this month. This could reflect a large single PR ` +
        `in flight, blocked work, or context-switching away from feature delivery.`
      );
      actions.push(
        `Break any in-flight PRs larger than 400 lines into smaller, independently reviewable chunks. ` +
        `Smaller PRs get reviewed faster and catch issues earlier.`
      );
    } else if (prThroughput < THRESHOLDS.prThroughput.low) {
      insights.push(
        `PR throughput (${prThroughput}) is below the 20-PR baseline. If cycle time is also elevated, ` +
        `this combination can indicate work piling up in review rather than being delivered.`
      );
    } else {
      insights.push(
        `Strong PR throughput at ${prThroughput} merged PRs — you're maintaining a healthy shipping cadence.`
      );
    }
  }

  // ── Deployments ───────────────────────────────────────────────────────────
  if (deployments !== undefined) {
    if (deployments < THRESHOLDS.deployments.veryLow) {
      insights.push(
        `Only ${deployments} deployment${deployments === 1 ? "" : "s"} this month — this is quite low and can increase ` +
        `deployment risk by batching too many changes together.`
      );
      actions.push(
        `Aim for at least one deployment per week. If release processes make this hard, ` +
        `raise this as a process improvement topic with your team — frequent small deploys reduce blast radius.`
      );
    } else if (deployments < THRESHOLDS.deployments.low) {
      insights.push(
        `Deployment frequency (${deployments}/month) is slightly below the healthy target of 5+. ` +
        `If no specific releases were blocked, see if any deploy steps can be automated to enable more frequent shipping.`
      );
    }
  }

  // ── Cross-metric patterns ─────────────────────────────────────────────────
  const highCycle   = cycleTime    > THRESHOLDS.cycleTime.red;
  const highBug     = bugRate      > THRESHOLDS.bugRate.red;
  const highPRCount = prThroughput >= THRESHOLDS.prThroughput.low;

  if (highCycle && highBug && highPRCount) {
    insights.push(
      `Pattern: high PR throughput with high cycle time and bug rate suggests shipping speed without sufficient ` +
      `quality gates. Consider adding automated linting and test thresholds to your CI pipeline.`
    );
  }

  // ── Fallback: healthy state ───────────────────────────────────────────────
  if (insights.length === 0) {
    insights.push("All metrics are within healthy ranges. Great work — maintain this consistency going forward.");
  }

  if (actions.length === 0) {
    actions.push("No immediate actions needed. Continue your current practices and watch for leading indicators like increasing PR review wait times or test flakiness.");
  }

  return { insights, actions };
}