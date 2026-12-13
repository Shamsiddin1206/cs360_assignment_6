import { hoursBetween } from "./dates.js";
import { DONE_STATUS, OVERDUE_MIN_AGE_HOURS } from "./policy.js";

export function isOverdueFor(createdAt, nowText, status) {
  if (status === DONE_STATUS) {
    return false;
  }

  return hoursBetween(createdAt, nowText) >= OVERDUE_MIN_AGE_HOURS;
}
