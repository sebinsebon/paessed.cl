import { spawn } from "node:child_process";
const child = spawn(process.execPath, ["node_modules/next/dist/bin/next", "dev", ...process.argv.slice(2)], { stdio: "inherit", env: { ...process.env, PAESSED_DEV_MODE: "true", PAESSED_EDITORIAL_DEMO: "true" } });
child.on("exit", code => process.exit(code ?? 1));
