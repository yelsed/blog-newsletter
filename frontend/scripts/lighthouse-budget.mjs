// Holds the built homepage to its budget on the mobile preset of Lighthouse. Run after a build: it serves `.output`
// itself and measures the page once.
//
// Only what comes out the same on every machine can fail the check: accessibility, how much the page sends, and
// whether it shifts while loading. The performance score follows the processor and the graphics chip of the machine
// that measures, so here it is printed and never fails; its floor is held where the machine is always the same
// (docs/BY-HAND.md, "The performance score").
import { spawn } from 'node:child_process'
import { chromium } from '@playwright/test'
import { launch } from 'chrome-launcher'
import lighthouse from 'lighthouse'

const port = 3113
const address = `http://127.0.0.1:${port}/`
const kilobyte = 1024

/** What the page is held to. Each limit reads one number from the report. */
const limits = [
  { name: 'accessibility', unit: '', atLeast: 100, read: report => Math.round((report.categories.accessibility.score ?? 0) * 100) },
  { name: 'bytes sent, uncompressed (kB)', unit: ' kB', atMost: 800, read: report => Math.round(report.audits['total-byte-weight'].numericValue / kilobyte) },
  { name: 'requests', unit: '', atMost: 25, read: report => report.audits['network-requests'].details.items.length },
  { name: 'layout shift', unit: '', atMost: 0.02, read: report => Number(report.audits['cumulative-layout-shift'].numericValue.toFixed(3)) },
]

async function waitForServer() {
  for (let attempt = 0; attempt < 120; attempt++) {
    const answered = await fetch(address).then(response => response.ok, () => false)
    if (answered) return
    await new Promise(resolve => setTimeout(resolve, 250))
  }
  throw new Error(`The built site did not answer on ${address}`)
}

const server = spawn('node', ['.output/server/index.mjs'], { env: { ...process.env, PORT: String(port), HOST: '127.0.0.1' }, stdio: 'ignore' })
let chrome
let failed = false
try {
  await waitForServer()
  // The browser the tests use, so the budget needs no browser of its own.
  chrome = await launch({ chromePath: chromium.executablePath(), chromeFlags: ['--headless=new', '--no-sandbox'] })
  const { lhr: report } = await lighthouse(address, { port: chrome.port, onlyCategories: ['accessibility', 'performance'], output: 'json', logLevel: 'error' })
  for (const limit of limits) {
    const measured = limit.read(report)
    const held = 'atLeast' in limit ? measured >= limit.atLeast : measured <= limit.atMost
    console.log(`${held ? 'ok  ' : 'FAIL'} ${limit.name}: ${measured} (${'atLeast' in limit ? `at least ${limit.atLeast}` : `at most ${limit.atMost}`})`)
    if (!held) failed = true
  }
  if (report.categories.accessibility.score < 1) {
    const unmet = report.categories.accessibility.auditRefs.map(reference => report.audits[reference.id]).filter(audit => audit.score !== null && audit.score < 1)
    for (const audit of unmet) console.log(`     ${audit.id}: ${audit.title}`)
  }
  console.log(`info performance on this machine: ${Math.round((report.categories.performance.score ?? 0) * 100)} (not held here)`)
}
finally {
  await chrome?.kill()
  server.kill()
}
process.exit(failed ? 1 : 0)
