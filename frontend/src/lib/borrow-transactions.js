export const BORROW_DURATION_OPTIONS = [
  { label: "3 days", unit: "days", value: 3, days: 3 },
  { label: "7 days", unit: "days", value: 7, days: 7 },
  { label: "14 days", unit: "days", value: 14, days: 14 },
  { label: "1 week", unit: "weeks", value: 1, days: 7 },
  { label: "2 weeks", unit: "weeks", value: 2, days: 14 },
];

export function addLoanDuration(baseDate, unit, value) {
  const date = new Date(baseDate);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const daysToAdd = unit === "weeks" ? value * 7 : value;
  date.setDate(date.getDate() + daysToAdd);

  return date.toISOString().slice(0, 10);
}

export function toLoanDurationDays(unit, value) {
  return unit === "weeks" ? value * 7 : value;
}

export function getDurationStateFromDays(days) {
  const numericDays = Number(days) || 7;
  const matchedOption = BORROW_DURATION_OPTIONS.find((option) => option.days === numericDays && option.unit === "days");

  if (matchedOption) {
    return {
      unit: matchedOption.unit,
      value: matchedOption.value,
    };
  }

  if (numericDays % 7 === 0) {
    return {
      unit: "weeks",
      value: Math.max(1, numericDays / 7),
    };
  }

  return {
    unit: "days",
    value: numericDays,
  };
}
