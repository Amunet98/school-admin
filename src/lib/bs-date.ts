// Single wrapper around `nepali-date-converter` (same package the backend uses).
// Attendance API responses already include a `date_bs` string — display those as-is,
// don't re-derive them. Use this util only when we need a BS label the backend hasn't
// already computed for us (e.g. a date-picker label, "today" display).
import NepaliDate from 'nepali-date-converter'

/** Today's date as an AD `YYYY-MM-DD` string (local time), the format the backend expects. */
export function todayAdString(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/**
 * Convert an AD `YYYY-MM-DD` string to a human BS label.
 * `locale` picks digit/month-name script: 'ne' → Devanagari, 'en' → Latin.
 */
export function adToBsLabel(adDateString: string, locale: 'ne' | 'en' = 'ne'): string {
  const [year, month, day] = adDateString.split('-').map(Number)
  if (!year || !month || !day) return adDateString
  const nepaliDate = NepaliDate.fromAD(new Date(year, month - 1, day))
  return nepaliDate.format('ddd, DD MMMM YYYY', locale === 'ne' ? 'np' : 'en')
}

/** Short BS label, e.g. "2083/04/02". */
export function adToBsShort(adDateString: string, locale: 'ne' | 'en' = 'ne'): string {
  const [year, month, day] = adDateString.split('-').map(Number)
  if (!year || !month || !day) return adDateString
  const nepaliDate = NepaliDate.fromAD(new Date(year, month - 1, day))
  return nepaliDate.format('YYYY/MM/DD', locale === 'ne' ? 'np' : 'en')
}
