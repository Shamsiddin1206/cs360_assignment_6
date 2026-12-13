import { hoursBetween } from "./dates.js";

export function isOverdueFor(createdAt, nowText, status) {
  if (status === "done") {
    return false;
  }

  return hoursBetween(createdAt, nowText) >= 24;
}
