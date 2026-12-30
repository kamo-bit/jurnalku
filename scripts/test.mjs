import { spawn } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve, dirname, basename } from "node:path";
import assert from "node:assert/strict";

// Clean up after the test process exits: libSQL's migration connections can stay
// open until process exit on Windows even after the client has been closed.
const directory = await mkdtemp(join(tmpdir(), "jurnalku-regression-"));
try {
  const child = spawn(process.execPath, ["--conditions=react-server", "--import", "tsx", "--test", "tests/flows.test.ts", "tests/store.test.ts"], {
    stdio: "inherit", env: { ...process.env, JURNALKU_TEST_DIR: directory },
  });
  process.exitCode = await new Promise((resolveExit, reject) => { child.on("error", reject); child.on("exit", code => resolveExit(code ?? 1)); });
} finally {
  assert.equal(dirname(resolve(directory)), resolve(tmpdir()));
  assert.ok(basename(directory).startsWith("jurnalku-regression-"));
  await rm(directory, { recursive: true, force: true, maxRetries: 3, retryDelay: 200 });
}
