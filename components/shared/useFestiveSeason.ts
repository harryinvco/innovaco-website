'use client'

import { useEffect, useState } from 'react'
import { isFestiveSeason } from '@/lib/season'

/**
 * False on the server and on the first client render, then true if we are in
 * the window. Decorating only after mount keeps the static HTML season-free,
 * so there is nothing for hydration to disagree about.
 */
export function useFestiveSeason(): boolean {
  const [festive, setFestive] = useState(false)

  useEffect(() => {
    setFestive(isFestiveSeason(new Date()))
  }, [])

  return festive
}
