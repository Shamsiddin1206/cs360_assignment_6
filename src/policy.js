export const HIGH_PRIORITY_MIN_AGE_HOURS = 72;
export const MEDIUM_PRIORITY_MIN_AGE_HOURS = 24;
export const OVERDUE_MIN_AGE_HOURS = 24;

export const DONE_STATUS = "done";

export const STATUS_ORDER = Object.freeze([
  "open",
  "in-progress",
  "blocked",
  "review",
  "done",
]);

export const STATUS_RANK = Object.freeze({
  open: 1,
  "in-progress": 2,
  blocked: 3,
  review: 4,
  done: 5,
});

export const STATUS_LABELS = Object.freeze({
  open: "Open",
  "in-progress": "In progress",
  blocked: "Blocked",
  review: "Review",
  done: "Done",
});

export const DEFAULT_STATUS_LABEL = STATUS_LABELS.open;

export const PRIORITY = Object.freeze({
  HIGH: "HIGH",
  MEDIUM: "MEDIUM",
  LOW: "LOW",
});

export const PRIORITY_RANK = Object.freeze({
  HIGH: 3,
  MEDIUM: 2,
  LOW: 1,
});

export const HIGH_IMPACT = "high";
export const MEDIUM_IMPACT = "medium";
