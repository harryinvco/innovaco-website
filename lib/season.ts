/**
 * Seasonal decoration window.
 *
 * The decoration expires on its own so nobody has to remember to take it
 * down — the alternative is snow still falling on the site in March.
 *
 * Always evaluated in the browser, never at build time: every page is
 * statically generated, so a build-time check would freeze whichever season
 * the build happened to run in.
 */

/** Force the decoration on (true) or off (false); null follows the calendar. */
export const FESTIVE_OVERRIDE: boolean | null = null

/** 1 December through 6 January, the Greek Christmas season through Epiphany. */
export function isFestiveSeason(date: Date): boolean {
  if (FESTIVE_OVERRIDE !== null) return FESTIVE_OVERRIDE
  const month = date.getMonth() + 1
  const day = date.getDate()
  if (month === 12) return true
  if (month === 1) return day <= 6
  return false
}
