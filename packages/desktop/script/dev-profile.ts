import { Database } from "bun:sqlite"
import { copyFileSync, existsSync, mkdtempSync, readdirSync, rmSync, statSync } from "node:fs"
import { basename, dirname, join } from "node:path"

const STALE_DEV_PROFILE_MS = 24 * 60 * 60 * 1000

export function allocateDevProfile(prefix: string) {
  return mkdtempSync(`${prefix}-`)
}

export function cloneDevProfile(sourceDir: string, prefix: string) {
  const cloneDir = allocateDevProfile(prefix)

  try {
    copyDevProfile(sourceDir, cloneDir)

    return cloneDir
  } catch (error) {
    removeDevProfile(cloneDir)
    throw error
  }
}

export function removeDevProfile(dir: string) {
  try {
    rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 })
  } catch (error) {
    console.warn(`Could not remove temporary dev profile ${dir}: ${error}`)
  }
}

// Remove unlocked profiles left behind by earlier dev launches that crashed or were killed.
export function pruneDevProfiles(prefix: string, isActive: (dir: string) => boolean) {
  const parent = dirname(prefix)
  const name = basename(prefix)
  const cutoff = Date.now() - STALE_DEV_PROFILE_MS

  for (const entry of readEntries(parent)) {
    if (!entry.isDirectory() || (entry.name !== name && !entry.name.startsWith(`${name}-`))) continue
    const dir = join(parent, entry.name)

    try {
      if (statSync(dir).mtimeMs > cutoff || isActive(dir)) continue
    } catch {
      continue
    }

    removeDevProfile(dir)
  }
}

function copyDevProfile(sourceDir: string, cloneDir: string) {
  const sourceDb = join(sourceDir, "drafts.sqlite")
  const cloneDb = join(cloneDir, "drafts.sqlite")

  if (existsSync(sourceDb)) {
    const db = new Database(sourceDb, { readonly: true })

    try {
      db.exec(`VACUUM INTO ${JSON.stringify(cloneDb.replaceAll("\\", "/"))}`)
    } finally {
      db.close()
    }
  }

  for (const entry of readdirSync(sourceDir)) {
    if (
      entry === "opencode.settings" ||
      entry === "Local State" ||
      entry === "Preferences" ||
      entry.startsWith("window-state-")
    ) {
      copyFileSync(join(sourceDir, entry), join(cloneDir, entry))
    }
  }
}

function readEntries(path: string) {
  try {
    return readdirSync(path, { withFileTypes: true })
  } catch {
    return []
  }
}
