import { FINE_PER_DAY } from "./constants.js";

const DAY_IN_MS = 24 * 60 * 60 * 1000;

function toUtcDayValue(date) {
  const value = new Date(date);
  return Date.UTC(value.getUTCFullYear(), value.getUTCMonth(), value.getUTCDate());
}

export function calculateOverdueDays(dueDate, comparisonDate = new Date()) {
  const difference = toUtcDayValue(comparisonDate) - toUtcDayValue(dueDate);
  return Math.max(0, Math.floor(difference / DAY_IN_MS));
}

export function calculateFine(dueDate, comparisonDate = new Date()) {
  return calculateOverdueDays(dueDate, comparisonDate) * FINE_PER_DAY;
}

export function isIssueOverdue(issue, comparisonDate = new Date()) {
  return !issue.returnedAt && calculateOverdueDays(issue.dueDate, comparisonDate) > 0;
}
