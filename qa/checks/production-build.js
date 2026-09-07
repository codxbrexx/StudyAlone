/**
 * QA Check — Production Build & Asset Verification
 */

const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");
const { stepPass, stepFail, stepWarn, stepInfo } = require("../utils/logger");

const ROOT_DIR = path.resolve(__dirname, "../../");

async function runProductionBuildCheck() {
  const results = {
    name: "Production Bundle & Build Check",
    passed: true,
    details: [],
  };

  stepInfo("Compiling frontend production bundle (tsc -b && vite build)...");
  const startTime = Date.now();

  try {
    const buildOutput = execSync("npm run build", {
      cwd: path.join(ROOT_DIR, "frontend"),
      encoding: "utf-8",
      stdio: ["pipe", "pipe", "pipe"],
    });

    const elapsed = ((Date.now() - startTime) / 1000).toFixed(2);
    stepPass(`Vite Production Build: Succeeded in ${elapsed}s`);

    // Verify dist directory
    const distDir = path.join(ROOT_DIR, "frontend/dist");
    if (!fs.existsSync(distDir)) {
      results.passed = false;
      stepFail("Build Artifact: frontend/dist directory was not created");
      return results;
    }

    const htmlPath = path.join(distDir, "index.html");
    if (!fs.existsSync(htmlPath) || fs.statSync(htmlPath).size === 0) {
      results.passed = false;
      stepFail("Build Artifact: frontend/dist/index.html is missing or empty");
      return results;
    }

    const assetsDir = path.join(distDir, "assets");
    if (fs.existsSync(assetsDir)) {
      const assetFiles = fs.readdirSync(assetsDir);
      const jsFiles = assetFiles.filter((f) => f.endsWith(".js"));
      const cssFiles = assetFiles.filter((f) => f.endsWith(".css"));

      let totalBytes = 0;
      assetFiles.forEach((f) => {
        totalBytes += fs.statSync(path.join(assetsDir, f)).size;
      });

      const totalMb = (totalBytes / (1024 * 1024)).toFixed(2);
      stepPass(
        `Artifact Verification: ${jsFiles.length} JS bundles, ${cssFiles.length} CSS stylesheets (${totalMb} MB total)`
      );
    }
  } catch (err) {
    results.passed = false;
    const errMsg = err.stdout || err.stderr || err.message;
    stepFail("Production Build: Failed to compile", errMsg);
    results.details.push(errMsg);
  }

  return results;
}

module.exports = { runProductionBuildCheck };
