import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dir = path.dirname(fileURLToPath(import.meta.url));
const files = fs
  .readdirSync(dir)
  .filter((name) => /^\d{2}-.+\.md$/.test(name))
  .sort();

const today = new Date().toISOString().slice(0, 10);
const header = [
  "GRID — conhecimento para o Aura",
  `Atualizado em ${today}`,
  "Fonte autorizada no repo: docs/aura-knowledge/",
  "Não misturar com docs/status-cloud.md (handoff de engenharia).",
  "",
  "",
].join("\n");

const body = files
  .map((name) => {
    const text = fs.readFileSync(path.join(dir, name), "utf8").trimEnd();
    return `========================================\n${name}\n========================================\n\n${text}\n`;
  })
  .join("\n");

const out = path.join(dir, "GRID-conhecimento-aura.txt");
fs.writeFileSync(out, header + body, "utf8");
console.log(`Wrote ${files.length} parts → ${path.basename(out)}`);
