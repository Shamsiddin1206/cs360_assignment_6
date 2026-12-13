import { hoursBetween } from "./dates.js";

export function hoursSince(createdAt, nowText) {
  return Math.max(0, Math.floor(hoursBetween(createdAt, nowText)));
}

export function formatAge(hours) {
  return `${hours}h`;
}
