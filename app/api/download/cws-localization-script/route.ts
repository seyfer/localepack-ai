import { readFile } from "node:fs/promises";
import { join } from "node:path";

export async function GET() {
  const filePath = join(process.cwd(), "public", "scripts", "cws-localization.js");
  const fileBuffer = await readFile(filePath);

  return new Response(fileBuffer, {
    headers: {
      "Content-Type": "application/javascript",
      "Content-Disposition": 'attachment; filename="cws-localization.js"',
    },
  });
}
