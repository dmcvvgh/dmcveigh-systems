// The database stores a birth date; the budget formula needs an age in years.

/** Whole years between `birthDate` (yyyy-mm-dd) and `today`. Undefined if the date is missing, invalid, or in the future. */
export function ageFromBirthDate(birthDate: string, today: Date): number | undefined {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(birthDate)) return undefined;
  const [y, m, d] = birthDate.split("-").map(Number);
  if (Number.isNaN(Date.parse(birthDate))) return undefined;
  let age = today.getFullYear() - y;
  const beforeBirthday = today.getMonth() + 1 < m || (today.getMonth() + 1 === m && today.getDate() < d);
  if (beforeBirthday) age -= 1;
  return age >= 0 ? age : undefined;
}
