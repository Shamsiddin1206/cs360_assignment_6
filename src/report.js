import { formatAge, hoursSince } from "./format.js";
import {
  DEFAULT_STATUS_LABEL,
  HIGH_IMPACT,
  HIGH_PRIORITY_MIN_AGE_HOURS,
  MEDIUM_IMPACT,
  MEDIUM_PRIORITY_MIN_AGE_HOURS,
  PRIORITY,
  PRIORITY_RANK,
  STATUS_LABELS,
  STATUS_ORDER,
  STATUS_RANK,
} from "./policy.js";
import { isOverdueFor } from "./week.js";

function statusLabel(st) {
  return Object.hasOwn(STATUS_LABELS, st) ? STATUS_LABELS[st] : DEFAULT_STATUS_LABEL;
}

function requestAge(item, nowText) {
  const age = hoursSince(item.createdAt, nowText);
  if (Number.isNaN(age)) {
    throw new Error(`Invalid date in request ${item.id}`);
  }
  return age;
}

function countRequests(requests, nowText) {
  let n = 0;
  let overdue = 0;
  const byStatus = Object.fromEntries(STATUS_ORDER.map((status) => [status, 0]));

  for (const item of requests) {
    n += 1;
    if (Object.hasOwn(byStatus, item.status)) {
      byStatus[item.status] += 1;
    }
    if (isOverdueFor(item.createdAt, nowText, item.status)) {
      overdue += 1;
    }
  }

  return { n, byStatus, overdue };
}

function priorityFor(item, age) {
  let x;
  if (item.impact === HIGH_IMPACT) {
    x = PRIORITY.HIGH;
  } else if (age >= HIGH_PRIORITY_MIN_AGE_HOURS) {
    x = PRIORITY.HIGH;
  } else if (item.impact === MEDIUM_IMPACT || age >= MEDIUM_PRIORITY_MIN_AGE_HOURS) {
    x = PRIORITY.MEDIUM;
  } else {
    x = PRIORITY.LOW;
  }
  return x;
}

function toReportRow(item, nowText) {
  const age = requestAge(item, nowText);
  const x = priorityFor(item, age);
  return {
    id: item.id,
    priority: x,
    priorityRank: PRIORITY_RANK[x],
    age,
    status: item.status,
    title: item.title,
  };
}

function compareReportRows(left, right) {
  if (left.priorityRank !== right.priorityRank) {
    return right.priorityRank - left.priorityRank;
  }
  if (left.age !== right.age) {
    return right.age - left.age;
  }
  return STATUS_RANK[left.status] - STATUS_RANK[right.status];
}

function sortReportRows(d) {
  return d.sort(compareReportRows);
}

function formatSummary(counts) {
  return [
    "MAINTENANCE REPORT",
    `Total: ${counts.n}`,
    ...STATUS_ORDER.map((status) => `${STATUS_LABELS[status]}: ${counts.byStatus[status]}`),
    `Overdue: ${counts.overdue}`,
    "--",
  ];
}

function formatRow(item) {
  return [
    item.id,
    item.priority,
    statusLabel(item.status),
    formatAge(item.age),
    item.title,
  ].join(" | ");
}

function formatReport(counts, d) {
  return [...formatSummary(counts), ...d.map(formatRow)].join("\n").trimEnd();
}

export function buildMaintenanceReport(requests, nowText) {
  if (!Array.isArray(requests)) {
    throw new TypeError("requests must be an array");
  }

  const d = requests.map((item) => toReportRow(item, nowText));
  const counts = countRequests(requests, nowText);
  return formatReport(counts, sortReportRows(d));
}
