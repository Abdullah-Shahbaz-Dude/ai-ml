import { readFileSync } from "node:fs";
import path from "node:path";

let manifest: Record<string, string> | undefined;
export function getPublicReaderAsset(grade: string, subject: string, module: string): string | undefined {
  // Development uses freshly edited content unless explicitly testing generated assets.
  if (process.env.NODE_ENV !== "production" && process.env.TOI_LOCAL_READER_ASSETS !== "1") return undefined;
  if (!manifest) {
    try {
      const filename = path.join(/* turbopackIgnore: true */ process.cwd(), "generated", "academy", "reader-assets.json");
      manifest = JSON.parse(readFileSync(/* turbopackIgnore: true */ filename, "utf8"));
    } catch {
      // Older/local builds lacking generated assets keep the existing full reader.
      manifest = {};
    }
  }
  return manifest?.[`${grade}/${subject}/${module}`];
}
