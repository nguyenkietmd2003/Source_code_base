import { execFileSync } from "node:child_process";
import path from "node:path";
import husky from "husky";

function findGitRoot(): string | undefined {
  try {
    return execFileSync("git", ["rev-parse", "--show-toplevel"], { encoding: "utf8" }).trim();
  } catch {
    return undefined;
  }
}

function installGitHooks(): void {
  const gitRoot = findGitRoot();
  if (gitRoot === undefined || process.env.CI === "true") {
    return;
  }
  const projectRoot = process.cwd();
  const hooksDirectory = path.relative(gitRoot, path.join(projectRoot, ".husky"));
  process.chdir(gitRoot);
  const message = husky(hooksDirectory.split(path.sep).join("/"));
  if (message !== "") {
    process.stdout.write(`${message}\n`);
  }
}

installGitHooks();
