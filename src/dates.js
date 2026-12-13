const MILLISECONDS_PER_HOUR = 3_600_000;

export function hoursBetween(startText, endText) {
  const start = new Date(startText);
  const end = new Date(endText);
  return (end.getTime() - start.getTime()) / MILLISECONDS_PER_HOUR;
}
