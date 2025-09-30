import fs from "fs";
import { parse } from "csv-parse/sync";

function main() {
  const inputPath = process.argv[2] || "clientes.csv";

  // 1. Leer archivo CSV completo
  const raw = fs.readFileSync(inputPath, "utf8");

  // 2. Detectar delimitador (coma o punto y coma)
  const firstLine = raw.split(/\r?\n/)[0] || "";
  const delimiter = firstLine.includes(";") ? ";" : ",";

  // 3. Parsear el CSV tolerando filas incompletas
  const rows = parse(raw, {
    columns: true,
    skip_empty_lines: true,
    bom: true,
    delimiter,
    trim: true,
    relax_column_count: true,
    relax_column_count_less: true,
    relax_quotes: true
  });

  // 4. Función helper para sacar valores sin importar mayúsculas/minúsculas
  const pick = (row, keys) => {
    for (const k of keys) {
      if (row[k] != null && row[k] !== "") return String(row[k]).trim();
    }
    return "";
  };

  // 5. Filtrar, dar formato y evitar duplicados
  const resultado = [];
  const seen = new Set(); // para emails únicos

  for (const row of rows) {
    const ciudad = pick(row, ["ciudad", "Ciudad", "CIUDAD"]).toLowerCase();
    if (ciudad === "santiago") {
      const nombre   = pick(row, ["nombre", "Nombre", "NOMBRE"]);
      const apellido = pick(row, ["apellido", "Apellido", "APELLIDO"]);
      const correo   = pick(row, ["email", "Email", "EMAIL", "correo", "Correo", "CORREO"]);

      if (nombre && apellido && correo) {
        const emailKey = correo.trim().toLowerCase();
        if (!seen.has(emailKey)) {
          seen.add(emailKey);
          resultado.push(`${nombre} ${apellido} <${correo}>`);
        }
      }
    }
  }

  // 6. Ordenar alfabéticamente
  resultado.sort((a, b) => a.localeCompare(b, "es"));

  // 7. Mostrar título y lista final
  console.log("=== Clientes de Santiago ==="); // 👈 encabezado extra (opcional)
  for (const linea of resultado) console.log(linea);
}

main();
