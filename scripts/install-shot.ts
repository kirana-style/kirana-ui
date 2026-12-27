/**
 * A picture of an installed project's first page, for `install-smoke.ts --screenshots <dir>`: the
 * build's own output served (its static files, or the template's own server where the page is
 * rendered on one), opened in Chromium, and saved as a PNG named after the entry. So a run of the
 * install matrix shows what each project a reader starts looks like, not only that it builds.
 *
 * A picture is never the install's verdict: whatever goes wrong here is said and the entry goes
 * on. Laravel's page needs PHP's server, which the runner has not got: no picture.
 */
import { spawn } from "node:child_process"
import type { ChildProcess } from "node:child_process"
import { existsSync, mkdirSync, readFileSync, statSync } from "node:fs"
import { createServer as createHttpServer } from "node:http"
import { createServer } from "node:net"
import type { AddressInfo } from "node:net"
import { extname, join } from "node:path"

import type { Template } from "../packages/create/src/catalog"

/**
 * An entry's name as a file's or a folder's: each run of characters a path segment should not hold
 * (an option's `/`) one `_`. The pictures and `install-smoke.ts`'s project folders are named so.
 */
export function asFileName(entry: string): string {
  return entry.replaceAll(/[^A-Za-z0-9._@-]+/g, "_")
}

/** A free port, asked of the system and given back. */
function freePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const server = createServer()
    server.once("error", reject)
    server.listen(0, () => {
      const { port } = server.address() as AddressInfo
      server.close(() => resolve(port))
    })
  })
}

/**
 * The templates whose page a server renders, and that server's command on a port, run in the app:
 * each framework's own preview of the build.
 */
const SERVERS: Partial<Record<Template, (port: number) => string[]>> = {
  "tanstack-start": (port) => ["vite", "preview", "--port", `${port}`],
  "tanstack-start-solid": (port) => ["vite", "preview", "--port", `${port}`],
  "solid-start": (port) => ["vite", "preview", "--port", `${port}`],
  "analog-angular": (port) => ["vite", "preview", "--port", `${port}`],
  "next-turbopack": (port) => ["next", "start", "-p", `${port}`],
  nuxt: (port) => ["nuxt", "preview", "--port", `${port}`],
}

/** The folder of static files to serve, where the build wrote an `index.html`. */
function staticRoot(app: string, output: string): string | undefined {
  return [join(app, output), join(app, output, "browser")].find((folder) =>
    existsSync(join(folder, "index.html"))
  )
}

const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".json": "application/json",
  ".woff2": "font/woff2",
  ".png": "image/png",
}

/** Serves `root` as files, an unknown path as its `index.html`; gives its port and its end. */
async function serveFiles(
  root: string
): Promise<{ port: number; stop: () => void }> {
  const server = createHttpServer((request, response) => {
    const path = decodeURIComponent(
      new URL(request.url ?? "/", "http://localhost").pathname
    )
    const asked = join(root, path.endsWith("/") ? `${path}index.html` : path)
    const file =
      asked.startsWith(root) && existsSync(asked) && statSync(asked).isFile()
        ? asked
        : join(root, "index.html")
    response.writeHead(200, {
      "content-type": TYPES[extname(file)] ?? "application/octet-stream",
    })
    response.end(readFileSync(file))
  })
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve))
  return {
    port: (server.address() as AddressInfo).port,
    stop: () => void server.close(),
  }
}

/** Waits until `url` answers, up to `seconds`. */
async function answers(url: string, seconds: number): Promise<boolean> {
  for (let tries = 0; tries < seconds * 4; tries++) {
    try {
      await fetch(url, { signal: AbortSignal.timeout(2000) })
      return true
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 250))
    }
  }
  return false
}

/**
 * Saves `<directory>/<name>.png`, the first page of the project built in `app`, and returns the
 * file's name; `undefined`, with the reason said, where there is no picture.
 */
export async function screenshot(
  directory: string,
  name: string,
  project: { app: string; template: Template; output: string }
): Promise<string | undefined> {
  let served: { port: number; stop: () => void } | undefined
  let child: ChildProcess | undefined
  try {
    const root = staticRoot(project.app, project.output)
    const command = SERVERS[project.template]
    if (root) served = await serveFiles(root)
    else if (command) {
      const port = await freePort()
      // Its own process group, so its end takes the server's children with it.
      child = spawn("npx", ["--no-install", ...command(port)], {
        cwd: project.app,
        detached: true,
        stdio: "ignore",
        env: { ...process.env, PORT: `${port}`, HOST: "127.0.0.1" },
      })
      served = {
        port,
        stop: () => {
          try {
            process.kill(-child!.pid!, "SIGTERM")
          } catch {
            // Already gone.
          }
        },
      }
    } else {
      console.log(`screenshot: ${name} has no page to serve here`)
      return undefined
    }
    const url = `http://127.0.0.1:${served.port}/`
    if (!(await answers(url, 40))) {
      console.log(`screenshot: ${name} did not answer at ${url}`)
      return undefined
    }
    const { chromium } = await import("playwright")
    // Without a GPU: on some machines headless Chromium's GPU path stops producing frames, and a
    // screenshot then waits for one that never comes. Playwright's own Chromium on a runner; the
    // installed Chrome where that is not downloaded.
    const args = ["--disable-gpu", "--disable-software-rasterizer"]
    const browser = await chromium
      .launch({ args })
      .catch(() => chromium.launch({ channel: "chrome", args }))
    try {
      const page = await browser.newPage({
        viewport: { width: 1280, height: 800 },
        colorScheme: "light",
      })
      await page.goto(url, { waitUntil: "networkidle", timeout: 30_000 })
      await page.evaluate(() => document.fonts.ready)
      mkdirSync(directory, { recursive: true })
      const file = `${asFileName(name)}.png`
      await page.screenshot({ path: join(directory, file), fullPage: true })
      console.log(`screenshot: ${file}`)
      return file
    } finally {
      await browser.close()
    }
  } catch (error) {
    console.log(`screenshot: ${name} failed: ${String(error).split("\n")[0]}`)
    return undefined
  } finally {
    served?.stop()
  }
}
