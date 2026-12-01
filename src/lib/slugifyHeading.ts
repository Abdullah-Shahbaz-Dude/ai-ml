export function slugifyHeading(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/\\(frac|sqrt|times|cdot|pm|mp|alpha|beta|gamma|delta|Delta|pi|infty|text|mathbf|mathrm)/g, "")
    .replace(/\{#[^}]+\}/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}
