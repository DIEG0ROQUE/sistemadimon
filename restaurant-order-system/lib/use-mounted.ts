"use client"

import { useEffect, useState } from "react"

/** Devuelve true después del primer render en cliente (evita mismatch de hidratación). */
export function useMounted(): boolean {
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  return mounted
}
