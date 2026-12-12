import { expect, test } from "bun:test"
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { resolveIdentity } from "../src/main/identity"
import { allocateDevProfile } from "./dev-profile"

test("each clone reserves a fresh directory without touching an existing profile", () => {
  const root = mkdtempSync(join(tmpdir(), "opencode-profile-test-"))

  try {
    const first = allocateDevProfile(join(root, "clone"))
    const db = join(first, "drafts.sqlite")
    writeFileSync(db, "live profile")
    const second = allocateDevProfile(join(root, "clone"))
    expect(second).not.toBe(first)
    expect(existsSync(join(second, "drafts.sqlite"))).toBe(false)
    expect(readFileSync(db, "utf8")).toBe("live profile")
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test("local launcher and unpackaged Electron use the fork dev profile identity", () => {
  expect(resolveIdentity("local", false).appID).toBe("com.walladanger.opencode.dev")
  expect(resolveIdentity("dev", false).appID).toBe(resolveIdentity("local", false).appID)
  expect(resolveIdentity("prod", true).appID).not.toBe(resolveIdentity("local", false).appID)
})
