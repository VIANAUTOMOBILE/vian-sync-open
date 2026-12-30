// Comprueba que las rutas citadas en la documentación existen, para que ningún agente siga un mapa roto.
import { existsSync, readFileSync } from "node:fs";

const DOCS = ["AGENTS.md", "README.md", "docs/ARQUITECTURA.md", "docs/DOMINIO.md", "docs/SECTOR.md", "docs/RETO.md"];
const RUTA = /`((?:backend|frontend|docs|bitacora|scripts)\/[\w./-]*)`/g;
const IGNORADAS = new Set(["backend/data/"]); // se genera en local

const rotas = DOCS.flatMap((doc) =>
  [...readFileSync(doc, "utf8").matchAll(RUTA)]
    .map(([, ruta]) => ruta)
    .filter((ruta) => !IGNORADAS.has(ruta) && !existsSync(ruta))
    .map((ruta) => `${doc}: ${ruta}`)
);

if (rotas.length) {
  console.error(`Rutas que no existen:\n${rotas.join("\n")}`);
  process.exit(1);
}
console.log("Documentación al día.");
