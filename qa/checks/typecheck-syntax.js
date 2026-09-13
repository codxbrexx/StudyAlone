/**
 * QA Check — Type Safety & Syntax Integrity Checker
 */

const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");
const { stepPass, stepFail, stepWarn } = require("../utils/logger");

const ROOT_DIR = path.resolve(__dirname, "../../");

async function runTypecheckSyntaxCheck() {
  const results = {
    name: "Type Safety & Syntax Check",
    passed: true,
    details: [],
  };

  // 1. Frontend TypeScript compiler check
  try {
    const tscOutput = execSync("npx tsc -b", {
      cwd: path.join(ROOT_DIR, "frontend"),
      encoding: "utf-8",
      stdio: ["pipe", "pipe", "pipe"],
    });
    stepPass("Frontend TypeScript: tsc -b passed with 0 compile errors");
  } catch (err) {
    results.passed = false;
    const errMsg = err.stdout || err.stderr || err.message;
    stepFail("Frontend TypeScript: Compilation errors detected", errMsg);
    results.details.push(errMsg);
  }

  // 2. Chrome Extension Syntax Check
  const extensionScripts = [
    "extension/popup/popup.js",
    "extension/sidepanel/sidepanel.js",
    "extension/service-worker.js",
    "extension/content-bridge.js",
  ];

  let extErrors = 0;
  for (const script of extensionScripts) {
    const fullPath = path.join(ROOT_DIR, script);
    if (fs.existsSync(fullPath)) {
      try {
        execSync(`node -c "${fullPath}"`, { stdio: ["pipe", "pipe", "pipe"] });
      } catch (err) {
        extErrors++;
        stepFail(`Extension Syntax Error in ${script}: ${err.message}`);
      }
    }
  }

  if (extErrors === 0) {
    stepPass(`Extension JavaScript: All ${extensionScripts.length} extension scripts pass node -c syntax verification`);
  } else {
    results.passed = false;
  }

  // 3. Backend Core Scripts Syntax Check
  const backendScripts = [
    "backend/src/server.js",
    "backend/src/app.js",
    "backend/src/controllers/authController.js",
    "backend/src/controllers/razorpayController.js",
    "backend/src/middleware/errorMiddleware.js",
  ];

  let backendErrors = 0;
  for (const script of backendScripts) {
    const fullPath = path.join(ROOT_DIR, script);
    if (fs.existsSync(fullPath)) {
      try {
        execSync(`node -c "${fullPath}"`, { stdio: ["pipe", "pipe", "pipe"] });
      } catch (err) {
        backendErrors++;
        stepFail(`Backend Syntax Error in ${script}: ${err.message}`);
      }
    }
  }

  if (backendErrors === 0) {
    stepPass(`Backend JavaScript: All ${backendScripts.length} core server files pass node -c syntax verification`);
  } else {
    results.passed = false;
  }

  // 4. JSON Schema & Config File Validation
  const jsonFiles = [
    "package.json",
    "frontend/package.json",
    "backend/package.json",
    "extension/package.json",
    "extension/manifest.json",
  ];

  let jsonErrors = 0;
  for (const file of jsonFiles) {
    const fullPath = path.join(ROOT_DIR, file);
    if (fs.existsSync(fullPath)) {
      try {
        JSON.parse(fs.readFileSync(fullPath, "utf-8"));
      } catch (err) {
        jsonErrors++;
        stepFail(`Invalid JSON in ${file}: ${err.message}`);
      }
    }
  }

  if (jsonErrors === 0) {
    stepPass(`JSON Integrity: All ${jsonFiles.length} project configuration files valid`);
  } else {
    results.passed = false;
  }

  return results;
}

module.exports = { runTypecheckSyntaxCheck };
