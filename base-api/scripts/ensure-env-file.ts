import { copyFileSync, existsSync } from "node:fs";

if (!existsSync(".env")) {
  copyFileSync(".env.example", ".env");
  process.stdout.write("Created .env from .env.example\n");
}
