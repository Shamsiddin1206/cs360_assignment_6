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

function statusLabel(status) {
  return Object.hasOwn(STATUS_LABELS, status) ? STATUS_LABELS[status] : DEFAULT_STATUS_LABEL;
}

function requestAgeHours(request, nowText) {
  const ageHours = hoursSince(request.createdAt, nowText);
  if (Number.isNaN(ageHours)) {
    throw new Error(`Invalid date in request ${request.id}`);
  }
  return ageHours;
}

function countRequests(requests, nowText) {
  let totalRequests = 0;
  let overdueRequests = 0;
  const requestsByStatus = Object.fromEntries(STATUS_ORDER.map((status) => [status, 0]));

  for (const request of requests) {
    totalRequests += 1;
    if (Object.hasOwn(requestsByStatus, request.status)) {
      requestsByStatus[request.status] += 1;
    }
    if (isOverdueFor(request.createdAt, nowText, request.status)) {
      overdueRequests += 1;
    }
  }

  return { totalRequests, requestsByStatus, overdueRequests };
}

function isHighPriority(request, ageHours) {
  return request.impact === HIGH_IMPACT || ageHours >= HIGH_PRIORITY_MIN_AGE_HOURS;
}

function isMediumPriority(request, ageHours) {
  return request.impact === MEDIUM_IMPACT || ageHours >= MEDIUM_PRIORITY_MIN_AGE_HOURS;
}

function priorityFor(request, ageHours) {
  if (isHighPriority(request, ageHours)) {
    return PRIORITY.HIGH;
  }
  if (isMediumPriority(request, ageHours)) {
    return PRIORITY.MEDIUM;
  }
  return PRIORITY.LOW;
}

function toReportRow(request, nowText) {
  const ageHours = requestAgeHours(request, nowText);
  const priority = priorityFor(request, ageHours);
  return {
    id: request.id,
    priority,
    priorityRank: PRIORITY_RANK[priority],
    age: ageHours,
    status: request.status,
    title: request.title,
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

function sortReportRows(reportRows) {
  return reportRows.sort(compareReportRows);
}

function formatSummary(counts) {
  return [
    "MAINTENANCE REPORT",
    `Total: ${counts.totalRequests}`,
    ...STATUS_ORDER.map((status) => `${STATUS_LABELS[status]}: ${counts.requestsByStatus[status]}`),
    `Overdue: ${counts.overdueRequests}`,
    "--",
  ];
}

function formatRow(reportRow) {
  return [
    reportRow.id,
    reportRow.priority,
    statusLabel(reportRow.status),
    formatAge(reportRow.age),
    reportRow.title,
  ].join(" | ");
}

function formatReport(counts, reportRows) {
  return [...formatSummary(counts), ...reportRows.map(formatRow)].join("\n").trimEnd();
}

export function buildMaintenanceReport(requests, nowText) {
  if (!Array.isArray(requests)) {
    throw new TypeError("requests must be an array");
  }

  const reportRows = requests.map((request) => toReportRow(request, nowText));
  const counts = countRequests(requests, nowText);
  return formatReport(counts, sortReportRows(reportRows));
}
