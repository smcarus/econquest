/**
 * How old a figure behind a plain verdict line is, and whether it is too old to judge from.
 *
 * Verdict lines ("Monetary policy is tight", "Behind the curve", "room to cut") are simple rules on
 * live figures. A rule applied to a figure that is years old reads as if it were about today, so
 * each verdict line checks the age of the figure it rests on:
 *
 * - older than the source usually runs (src/utils/freshness.ts): the line says so, with the date;
 * - older than TOO_OLD_MONTHS: no verdict; the line says the figure is too old to judge from;
 * - an IMF WEO yearly average stands in for a missing monthly figure: the line names the year.
 *
 * Stated rules, not a model. Browser-safe, pure.
 */
import { formatMonth } from './oecdSdmx';
import { USUAL_MAX, monthsOld } from './freshness';

/** A monthly figure this many months old or more is too old to base a verdict on. */
export const TOO_OLD_MONTHS = 24;

export interface VerdictAge {
  /** 'YYYY-MM' for a monthly figure, 'YYYY' for a yearly average. */
  period: string;
  yearly: boolean;
  /** Whole months from the period (a year counts from its December) to today. */
  months: number;
  /** Older than the source usually runs. */
  stale: boolean;
  /** Too old to base a verdict on. */
  tooOld: boolean;
}

/** Age of a monthly ('YYYY-MM') or yearly ('YYYY') figure; undefined when the period cannot be read. */
export function verdictAge(period: string | undefined, now: Date = new Date(), usualMaxMonths = USUAL_MAX.cpi.max): VerdictAge | undefined {
  if (!period) return undefined;
  const yearly = /^\d{4}$/.test(period);
  const months = monthsOld(yearly ? `${period}-12` : period, now);
  if (months === null || months < 0) return undefined;
  // A yearly average covers last year at best, so it is judged on its year, not its months:
  // last year's average is the newest there can be; two years back or more is too old.
  if (yearly) {
    const behind = now.getUTCFullYear() - Number(period);
    return { period, yearly, months, stale: behind >= 1, tooOld: behind >= 2 };
  }
  return { period, yearly, months, stale: months > usualMaxMonths, tooOld: months >= TOO_OLD_MONTHS };
}

const monthWord = (n: number) => (n === 1 ? 'month' : 'months');

/**
 * The sentence added to a verdict line about its figure's age, or '' when the figure is current.
 * `what` names the figure in lower case ("inflation").
 */
export function ageNote(age: VerdictAge | undefined, what: string): string {
  if (!age || !age.stale) return '';
  if (age.yearly) return ` This uses the ${age.period} yearly average because no monthly ${what} figure is held, so it may not match the stance today.`;
  return ` The ${what} figure is for ${formatMonth(age.period)}, ${age.months} ${monthWord(age.months)} old, so read this with that date.`;
}

/** The line written in place of a verdict whose figure is too old. */
export function tooOldNote(age: VerdictAge, what: string, judgement: string): string {
  const when = age.yearly ? `the ${age.period} yearly average` : formatMonth(age.period);
  return `The latest ${what} figure is from ${when}, too old to judge ${judgement}.`;
}
