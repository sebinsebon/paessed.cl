import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { setTimeout as wait } from "node:timers/promises";

const url = "http://127.0.0.1:3210";
const open = process.argv.includes("--open") && process.platform === "win32";
const show = () => spawn("explorer.exe", [url], { detached: true, stdio: "ignore" }).unref();

async function ready() {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(10000) });
    return response.ok && response.url === url + "/app/inicio" &&
      (await response.text()).includes("window.__PAESSED_LOCAL_STUDY__ = true;");
  } catch {
    return false;
  }
}

if (open && await ready()) {
  show();
  process.exit(0);
}

const next = createRequire(import.meta.url).resolve("next/dist/bin/next");
const server = spawn(process.execPath, [next, "dev", "-H", "127.0.0.1", "-p", "3210"], {
  stdio: "inherit",
  env: {
    ...process.env, APP_ENV: "local", PAESSED_DEV_MODE: "true", PAESSED_LOCAL_STUDY: "1",
    NEXT_PUBLIC_SUPABASE_URL: "", NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "",
    NEXT_TELEMETRY_DISABLED: "1"
  },
});
server.on("exit", code => { process.exitCode = code ?? 1; });

if (open) {
  while (server.exitCode === null && server.signalCode === null) {
    await wait(600);
    if (await ready()) {
      show();
      break;
    }
  }
}
