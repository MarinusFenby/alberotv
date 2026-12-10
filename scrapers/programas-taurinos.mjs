import fs from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { GUIDE_SIGNALS, readTorosParaTodosGuide, buildTorosParaTodosSchedule } from "./canalsur-toros-epg.mjs";

const OUTPUT_FILE = path.resolve(process.cwd(), "data", "programas-taurinos.json");
const VERSION = "2026-12-10-v7-canal-sur-epg";

export async function collectTorosParaTodos(http = fetch, now = Date.now()) {
  const guides = await Promise.all(Object.entries(GUIDE_SIGNALS).map(async ([url, channel]) => {
    try {
      const response = await http(url, {
        headers: { "user-agent": "Mozilla/5.0", "accept-language": "es-ES,es;q=0.9" },
        signal: AbortSignal.timeout(15000)
      });
      if (!response.ok || response.url !== url) throw new Error(`HTTP o URL inesperada (${response.status})`);
      const result = readTorosParaTodosGuide(await response.text(), url, now);
      return { channel, url, ...result, status: result.coverageDays.length ? "observed" : "no_grid" };
    } catch (error) {
      return { channel, url, events: [], coverageDays: [], conflictedIds: [], status: "unavailable", error: error.message };
    }
  }));
  const events = buildTorosParaTodosSchedule(guides, now);
  return { scraperVersion: VERSION, source: "Programas taurinos", updatedAt: new Date(now).toISOString(),
    timeZone: "Europe/Madrid", checked: guides.length, programsPresent: Number(events.length > 0),
    programsWithTime: Number(events.length > 0), emissionsFound: events.length,
    diagnostics: guides.map(({ events, ...rest }) => ({ ...rest, emissionsFound: events.length })),
    events
  };
}

async function main() {
  const output = await collectTorosParaTodos();
  if (!output.events.length && output.diagnostics.every(d => d.status === "unavailable")) {
    console.warn("No se pudo leer ninguna parrilla oficial; se conserva el último archivo, sin marcarlo fresco.");
    return;
  }
  await fs.mkdir(path.dirname(OUTPUT_FILE), { recursive: true });
  await fs.writeFile(OUTPUT_FILE, JSON.stringify(output, null, 2) + "\n","utf8");
  console.log(`Toros para Todos: ${output.events.length} emisión(es) con fuente y fecha.`);
  for (const x of output.events) console.log(`${x.date} · ${x.time}–${x.sourceLocalEndTime} · ${x.source}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
