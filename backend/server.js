const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// ─────────────────────────────────────────────────────────────
// MOCK DATA — mirrors the 5 source tables from the workbook
// ─────────────────────────────────────────────────────────────

const developers = [
  { id: "D001", name: "Hema S",       role: "Backend Engineer",   team: "Platform" },
  { id: "D002", name: "Arjun Mehta",  role: "Frontend Engineer",  team: "Growth" },
  { id: "D003", name: "Priya Nair",   role: "Full Stack Engineer", team: "Core" },
];

// Jira-like issues table
// status: "Done" | "In Progress" | "Todo"
const issues = [
  { id: "ISS-101", devId: "D001", status: "Done",        inProgressAt: "2026-04-01", doneAt: "2026-04-05" },
  { id: "ISS-102", devId: "D001", status: "Done",        inProgressAt: "2026-04-06", doneAt: "2026-04-13" },
  { id: "ISS-103", devId: "D001", status: "Done",        inProgressAt: "2026-04-14", doneAt: "2026-04-19" },
  { id: "ISS-104", devId: "D001", status: "Done",        inProgressAt: "2026-04-20", doneAt: "2026-04-27" },
  { id: "ISS-105", devId: "D001", status: "Done",        inProgressAt: "2026-04-28", doneAt: "2026-04-30" },
  { id: "ISS-201", devId: "D002", status: "Done",        inProgressAt: "2026-04-01", doneAt: "2026-04-04" },
  { id: "ISS-202", devId: "D002", status: "Done",        inProgressAt: "2026-04-05", doneAt: "2026-04-09" },
  { id: "ISS-203", devId: "D002", status: "Done",        inProgressAt: "2026-04-10", doneAt: "2026-04-15" },
  { id: "ISS-301", devId: "D003", status: "Done",        inProgressAt: "2026-04-02", doneAt: "2026-04-08" },
  { id: "ISS-302", devId: "D003", status: "Done",        inProgressAt: "2026-04-09", doneAt: "2026-04-16" },
];

// Pull request table
const pullRequests = [
  { id: "PR-101", devId: "D001", openedAt: "2026-04-01", mergedAt: "2026-04-03",  status: "merged" },
  { id: "PR-102", devId: "D001", openedAt: "2026-04-06", mergedAt: "2026-04-08",  status: "merged" },
  { id: "PR-103", devId: "D001", openedAt: "2026-04-10", mergedAt: "2026-04-14",  status: "merged" },
  { id: "PR-104", devId: "D001", openedAt: "2026-04-15", mergedAt: "2026-04-18",  status: "merged" },
  { id: "PR-105", devId: "D001", openedAt: "2026-04-20", mergedAt: "2026-04-22",  status: "merged" },
  { id: "PR-106", devId: "D001", openedAt: "2026-04-24", mergedAt: null,          status: "open"   },
  { id: "PR-201", devId: "D002", openedAt: "2026-04-01", mergedAt: "2026-04-02",  status: "merged" },
  { id: "PR-202", devId: "D002", openedAt: "2026-04-05", mergedAt: "2026-04-07",  status: "merged" },
  { id: "PR-203", devId: "D002", openedAt: "2026-04-11", mergedAt: "2026-04-13",  status: "merged" },
  { id: "PR-301", devId: "D003", openedAt: "2026-04-03", mergedAt: "2026-04-06",  status: "merged" },
  { id: "PR-302", devId: "D003", openedAt: "2026-04-10", mergedAt: "2026-04-14",  status: "merged" },
];

// CI/CD deployments table
const deployments = [
  { id: "DEP-101", devId: "D001", prId: "PR-101", deployedAt: "2026-04-04",  status: "success" },
  { id: "DEP-102", devId: "D001", prId: "PR-102", deployedAt: "2026-04-09",  status: "success" },
  { id: "DEP-103", devId: "D001", prId: "PR-103", deployedAt: "2026-04-16",  status: "success" },
  { id: "DEP-104", devId: "D001", prId: "PR-104", deployedAt: "2026-04-20",  status: "success" },
  { id: "DEP-105", devId: "D001", prId: "PR-105", deployedAt: "2026-04-23",  status: "success" },
  { id: "DEP-201", devId: "D002", prId: "PR-201", deployedAt: "2026-04-03",  status: "success" },
  { id: "DEP-202", devId: "D002", prId: "PR-202", deployedAt: "2026-04-08",  status: "success" },
  { id: "DEP-203", devId: "D002", prId: "PR-203", deployedAt: "2026-04-14",  status: "success" },
  { id: "DEP-301", devId: "D003", prId: "PR-301", deployedAt: "2026-04-07",  status: "success" },
  { id: "DEP-302", devId: "D003", prId: "PR-302", deployedAt: "2026-04-15",  status: "success" },
];

// Post-release bugs table
const bugs = [
  { id: "BUG-101", devId: "D001", issueId: "ISS-101", reportedAt: "2026-04-10" },
  { id: "BUG-102", devId: "D001", issueId: "ISS-103", reportedAt: "2026-04-22" },
  { id: "BUG-201", devId: "D002", issueId: "ISS-201", reportedAt: "2026-04-06" },
  { id: "BUG-301", devId: "D003", issueId: "ISS-301", reportedAt: "2026-04-12" },
  { id: "BUG-302", devId: "D003", issueId: "ISS-302", reportedAt: "2026-04-20" },
];

// ─────────────────────────────────────────────────────────────
// HELPER — difference between two date strings in days
// ─────────────────────────────────────────────────────────────
function daysBetween(dateA, dateB) {
  const msPerDay = 1000 * 60 * 60 * 24;
  return (new Date(dateB) - new Date(dateA)) / msPerDay;
}

function round2(n) {
  return Math.round(n * 100) / 100;
}

// ─────────────────────────────────────────────────────────────
// METRIC CALCULATIONS — per the assignment definitions
// ─────────────────────────────────────────────────────────────

/**
 * Cycle Time: avg days from issue moved to In Progress → marked Done
 */
function calcCycleTime(devId) {
  const done = issues.filter(i => i.devId === devId && i.status === "Done");
  if (!done.length) return null;
  const total = done.reduce((sum, i) => sum + daysBetween(i.inProgressAt, i.doneAt), 0);
  return round2(total / done.length);
}

/**
 * Lead Time for Changes: avg days from PR opened → successful production deployment
 */
function calcLeadTime(devId) {
  const devPRs = pullRequests.filter(pr => pr.devId === devId && pr.status === "merged");
  const pairs = devPRs.map(pr => {
    const dep = deployments.find(d => d.prId === pr.id && d.status === "success");
    return dep ? daysBetween(pr.openedAt, dep.deployedAt) : null;
  }).filter(v => v !== null);
  if (!pairs.length) return null;
  return round2(pairs.reduce((a, b) => a + b, 0) / pairs.length);
}

/**
 * Deployment Frequency: count of successful production deployments in the month
 */
function calcDeployments(devId) {
  return deployments.filter(d => d.devId === devId && d.status === "success").length;
}

/**
 * PR Throughput: count of merged pull requests in the month
 */
function calcPRThroughput(devId) {
  return pullRequests.filter(pr => pr.devId === devId && pr.status === "merged").length;
}

/**
 * Bug Rate: escaped production bugs / issues completed in the month
 */
function calcBugRate(devId) {
  const completedIssues = issues.filter(i => i.devId === devId && i.status === "Done").length;
  const escapedBugs     = bugs.filter(b => b.devId === devId).length;
  if (!completedIssues) return null;
  return round2(escapedBugs / completedIssues);
}

// ─────────────────────────────────────────────────────────────
// ROUTES
// ─────────────────────────────────────────────────────────────

// GET /api/dev — returns default developer (first in list)
app.get("/api/dev", (req, res) => {
  const dev = developers[0];
  res.json(buildResponse(dev));
});

// GET /api/dev/:id — returns a specific developer by ID
app.get("/api/dev/:id", (req, res) => {
  const dev = developers.find(d => d.id === req.params.id);
  if (!dev) return res.status(404).json({ error: "Developer not found" });
  res.json(buildResponse(dev));
});

// GET /api/developers — returns list of all developers (for a switcher UI)
app.get("/api/developers", (req, res) => {
  res.json(developers.map(d => ({ id: d.id, name: d.name, role: d.role, team: d.team })));
});

function buildResponse(dev) {
  return {
    id:           dev.id,
    name:         dev.name,
    role:         dev.role,
    team:         dev.team,
    cycleTime:    calcCycleTime(dev.id),
    leadTime:     calcLeadTime(dev.id),
    bugRate:      calcBugRate(dev.id),
    deployments:  calcDeployments(dev.id),
    prThroughput: calcPRThroughput(dev.id),
  };
}

// ─────────────────────────────────────────────────────────────
app.listen(5000, () => {
  console.log("Server running on http://localhost:5000");
  console.log("Routes:");
  console.log("  GET /api/dev            → default developer");
  console.log("  GET /api/dev/:id        → specific developer (D001, D002, D003)");
  console.log("  GET /api/developers     → all developers list");
});