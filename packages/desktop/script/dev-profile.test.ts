import { expect, test } from "bun:test"
import { Database } from "bun:sqlite"
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  utimesSync,
  writeFileSync,
} from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { pathToFileURL } from "node:url"
import { resolveIdentity } from "../src/main/identity"
import { allocateDevProfile, cloneDevProfile, pruneDevProfiles, removeDevProfile } from "./dev-profile"

test("each clone reserves a fresh directory without touching an existing profile", () => {
  const root = mkdtempSync(join(tmpdir(), "opencode-profile-test-"))
  const source = join(root, "source")

  try {
    mkdirSync(source)
    const sourceDb = join(source, "drafts.sqlite")
    const db = new Database(sourceDb)
    db.exec(
      "CREATE TABLE drafts (id INTEGER PRIMARY KEY, body TEXT); INSERT INTO drafts (body) VALUES ('live profile')",
    )
    db.close()
    writeFileSync(join(source, "opencode.settings"), "settings")
    writeFileSync(join(source, "unrelated.txt"), "ignore")

    const first = cloneDevProfile(source, join(root, "clone"))
    writeFileSync(join(first, "opencode.settings"), "first clone")
    const firstDb = new Database(join(first, "drafts.sqlite"))
    firstDb.exec("INSERT INTO drafts (body) VALUES ('clone-only')")
    firstDb.close()

    const second = cloneDevProfile(source, join(root, "clone"))
    expect(second).not.toBe(first)
    expect(existsSync(join(second, "unrelated.txt"))).toBe(false)
    expect(readFileSync(join(second, "opencode.settings"), "utf8")).toBe("settings")
    expect(readFileSync(join(first, "opencode.settings"), "utf8")).toBe("first clone")

    const sourceReader = new Database(sourceDb, { readonly: true })
    expect(sourceReader.query("SELECT body FROM drafts ORDER BY id").all()).toEqual([{ body: "live profile" }])
    sourceReader.close()
    const secondReader = new Database(join(second, "drafts.sqlite"), { readonly: true })
    expect(secondReader.query("SELECT body FROM drafts ORDER BY id").all()).toEqual([{ body: "live profile" }])
    secondReader.close()
    const firstReader = new Database(join(first, "drafts.sqlite"), { readonly: true })
    expect(firstReader.query("SELECT body FROM drafts ORDER BY id").all()).toEqual([
      { body: "live profile" },
      { body: "clone-only" },
    ])
    firstReader.close()
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test("concurrent launches clone isolated profiles without touching each other", async () => {
  const root = mkdtempSync(join(tmpdir(), "opencode-profile-test-"))
  const source = join(root, "source")

  try {
    mkdirSync(source)
    const sourceDb = join(source, "drafts.sqlite")
    const db = new Database(sourceDb)
    db.exec(
      "CREATE TABLE drafts (id INTEGER PRIMARY KEY, body TEXT); INSERT INTO drafts (body) VALUES ('live profile')",
    )
    db.close()
    writeFileSync(join(source, "opencode.settings"), "settings")

    const prefix = join(root, "clone")
    const moduleUrl = pathToFileURL(join(import.meta.dirname, "dev-profile.ts")).href
    const script = `const { cloneDevProfile } = await import(${JSON.stringify(moduleUrl)}); console.log(cloneDevProfile(${JSON.stringify(source)}, ${JSON.stringify(prefix)}))`

    const children = Array.from({ length: 4 }, () =>
      Bun.spawn([process.execPath, "-e", script], { stdout: "pipe", stderr: "pipe" }),
    )

    const dirs = await Promise.all(
      children.map(async (child) => {
        const [stdout, stderr, code] = await Promise.all([
          new Response(child.stdout).text(),
          new Response(child.stderr).text(),
          child.exited,
        ])

        expect(code, stderr).toBe(0)

        return stdout.trim()
      }),
    )

    expect(new Set(dirs).size).toBe(dirs.length)
    expect(dirs.every((dir) => dir.startsWith(prefix) && statSync(dir).isDirectory())).toBe(true)

    for (const dir of dirs) {
      expect(readFileSync(join(dir, "opencode.settings"), "utf8")).toBe("settings")
      const reader = new Database(join(dir, "drafts.sqlite"), { readonly: true })
      expect(reader.query("SELECT body FROM drafts ORDER BY id").all()).toEqual([{ body: "live profile" }])
      reader.close()
    }

    const sourceReader = new Database(sourceDb, { readonly: true })
    expect(sourceReader.query("SELECT body FROM drafts ORDER BY id").all()).toEqual([{ body: "live profile" }])
    sourceReader.close()
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test("failed clones do not leave a reserved profile behind", () => {
  const root = mkdtempSync(join(tmpdir(), "opencode-profile-test-"))

  try {
    expect(() => cloneDevProfile(join(root, "missing-source"), join(root, "clone"))).toThrow()
    expect(readdirSync(root)).toEqual([])
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test("temporary profiles are removed after use without touching siblings", () => {
  const root = mkdtempSync(join(tmpdir(), "opencode-profile-test-"))

  try {
    const first = allocateDevProfile(join(root, "clone"))
    const second = allocateDevProfile(join(root, "clone"))
    writeFileSync(join(first, "drafts.sqlite"), "first")
    removeDevProfile(first)
    expect(existsSync(first)).toBe(false)
    expect(existsSync(second)).toBe(true)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test("stale unlocked profiles are pruned while active, recent and unrelated directories remain", () => {
  const root = mkdtempSync(join(tmpdir(), "opencode-profile-test-"))

  try {
    const prefix = join(root, "opencode-desktop-dev-abc12345")
    const oldTime = new Date(Date.now() - 25 * 60 * 60 * 1000)
    const stale = allocateDevProfile(prefix)
    const active = allocateDevProfile(prefix)
    const recent = allocateDevProfile(prefix)
    const legacy = prefix
    mkdirSync(legacy)
    const unrelated = allocateDevProfile(join(root, "other-profile"))

    for (const dir of [stale, active, legacy, unrelated]) utimesSync(dir, oldTime, oldTime)

    pruneDevProfiles(prefix, (dir) => dir === active)

    expect(existsSync(stale)).toBe(false)
    expect(existsSync(legacy)).toBe(false)
    expect(existsSync(active)).toBe(true)
    expect(existsSync(recent)).toBe(true)
    expect(existsSync(unrelated)).toBe(true)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test("local launcher and unpackaged Electron resolve the same fork dev identity", () => {
  const launcher = resolveIdentity("local", false)
  const electron = resolveIdentity("dev", false)
  expect(launcher.appID).toBe("com.walladanger.opencode.dev")
  expect(electron).toEqual(launcher)
  expect(resolveIdentity("prod", true).appID).not.toBe(launcher.appID)
})
