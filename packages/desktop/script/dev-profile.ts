import { mkdtempSync } from "node:fs"

export function allocateDevProfile(prefix: string) {
  return mkdtempSync(`${prefix}-`)
}
