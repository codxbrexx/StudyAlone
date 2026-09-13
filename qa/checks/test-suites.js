/**
 * QA Check — Automated Test Suites Runner (Backend Jest + Frontend Vitest)
 */

const path = require("path");
const { execSync } = require("child_process");
const { stepPass, stepFail, stepInfo } = require("../utils/logger");

const ROOT_DIR = path.resolve(__dirname, "../../");

async function runTestSuitesCheck() {
  const results = {
    name: "Automated Test Suites Execution",
    passed: true,
    details: [],
  };

  // 1. Backend Jest Suite
  stepInfo("Executing Backend Jest test suite (including security tests)...");
  try {
    const jestOutput = execSync("npm test", {
      cwd: path.join(ROOT_DIR, "backend"),
      encoding: "utf-8",
      stdio: ["pipe", "pipe", "pipe"],
    });

    // Parse test summary from output
    const suiteMatch = jestOutput.match(/Test Suites:\s+([0-9]+ passed,\s+[0-9]+ total)/);
    const testsMatch = jestOutput.match(/Tests:\s+([0-9]+ passed,\s+[0-9]+ total)/);
    const suiteStr = suiteMatch ? suiteMatch[1] : "all suites passed";
    const testsStr = testsMatch ? testsMatch[1] : "all tests passed";

    stepPass(`Backend Test Suite: ${suiteStr} (${testsStr})`);
  } catch (err) {
    results.passed = false;
    const errMsg = err.stdout || err.stderr || err.message;
    stepFail("Backend Test Suite: Failures encountered", errMsg);
    results.details.push(errMsg);
  }

  // 2. Frontend Vitest Suite
  stepInfo("Executing Frontend Vitest test suite...");
  try {
    const vitestOutput = execSync("npx vitest run", {
      cwd: path.join(ROOT_DIR, "frontend"),
      encoding: "utf-8",
      stdio: ["pipe", "pipe", "pipe"],
    });

    const vSuiteMatch = vitestOutput.match(/Test Files\s+([0-9]+ passed)/);
    const vTestsMatch = vitestOutput.match(/Tests\s+([0-9]+ passed)/);
    const vSuiteStr = vSuiteMatch ? vSuiteMatch[1] : "all test files passed";
    const vTestsStr = vTestsMatch ? vTestsMatch[1] : "all tests passed";

    stepPass(`Frontend Test Suite: ${vSuiteStr} (${vTestsStr})`);
  } catch (err) {
    results.passed = false;
    const errMsg = err.stdout || err.stderr || err.message;
    stepFail("Frontend Test Suite: Failures encountered", errMsg);
    results.details.push(errMsg);
  }

  return results;
}

module.exports = { runTestSuitesCheck };
