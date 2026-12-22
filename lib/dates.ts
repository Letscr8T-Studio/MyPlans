export const YEAR = 2027;
export const DAY = 864e5;
/** Dates are kept as UTC midnights of the person's own local day, so they never shift. */
export const at = (iso: string) => { const [y, m, d] = iso.split("-").map(Number); return Date.UTC(y, m - 1, d); };
export const iso = (t: number) => new Date(t).toISOString().slice(0, 10);
export const today = () => { const d = new Date(); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()); };
export const show = (t: number, o: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" }) =>
  new Date(t).toLocaleDateString("en-GB", { ...o, timeZone: "UTC" });

/** Monday of week 1. The year is four parts of 13 weeks. */
export const START = Date.UTC(2027, 0, 4);
export const JAN1 = Date.UTC(YEAR, 0, 1);
export const weekOf = (t: number) => Math.max(0, Math.min(51, Math.floor((t - START) / (7 * DAY))));
export const thisWeek = () => weekOf(today());
export const partOf = (week: number) => Math.floor(week / 13);
export const thisPart = () => partOf(thisWeek());
export const started = () => today() >= START;
/** Which part of the year a date falls in, and how far through it (0 to 100). */
export const place = (t: number): [number, number] => {
  const d = Math.max(0, Math.min(363, (t - START) / DAY)), q = Math.floor(d / 91);
  return [q, ((d - q * 91) / 91) * 100];
};
export const dayOfYear = (t = today()) => Math.round((t - JAN1) / DAY) + 1;

export const PART = ["January to March", "April to June", "July to September", "October to December"];
export const PART_SHORT = ["Jan to Mar", "Apr to Jun", "Jul to Sep", "Oct to Dec"];
export const PART_END = ["31 March", "30 June", "30 September", "31 December"];
export const PART_MONTH = ["March", "June", "September", "December"];
export const PART_ISO = ["2027-03-31", "2027-06-30", "2027-09-30", "2027-12-31"];
