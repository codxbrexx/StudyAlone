/**
 * QA Check — Security & Secrets Leakage Scanner
 */

const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");
const { stepPass, stepFail, stepWarn, stepInfo } = require("../utils/logger");

const ROOT_DIR = path.resolve(__dirname, "../../");

// Regex patterns for secret detection
const SECRET_PATTERNS = [
  { name: "Private Key Header", regex: /-----BEGIN (RSA |EC |DSA |PGP )?PRIVATE KEY-----/ },
  { name: "AWS Access Key", regex: /AKIA[0-9A-Z]{16}/ },
  { name: "Razorpay Live Secret", regex: /rzp_live_[a-zA-Z0-9]{14}/ },
  { name: "Stripe Live Secret", regex: /sk_live_[0-9a-zA-Z]{24}/ },
  { name: "Hardcoded Google API Key", regex: /AIzaSy[0-9A-Za-z-_]{33}/ },
];

// Dangerous JavaScript patterns in client/extension code
const DANGEROUS_JS_PATTERNS = [
  { name: "eval() execution", regex: /\beval\s*\(/ },
  { name: "document.write()", regex: /document\.write\s*\(/ },
];

const IGNORED_PATHS = [
  "node_modules",
  ".git",
  "dist",
  "build",
  "coverage",
  "graphify-out",
  ".system_generated",
];

function walkDir(dir, fileList = []) {
  if (!fs.existsSync(dir)) return fileList;
  const files = fs.readdirSync(dir);

  for (const file of files) {
    if (IGNORED_PATHS.includes(file)) continue;
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      walkDir(fullPath, fileList);
    } else if (stat.isFile()) {
      // Only scan code & config files
      if (/\.(js|ts|tsx|jsx|json|html|env|yml|yaml|md)$/i.test(file)) {
        fileList.push(fullPath);
      }
    }
  }
  return fileList;
}

async function runSecuritySecretsCheck() {
  const results = {
    name: "Security & Secrets Audit",
    passed: true,
    details: [],
  };

  // 1. Git Tracked Env Check
  try {
    const trackedFiles = execSync("git ls-files", { cwd: ROOT_DIR, encoding: "utf-8" }).split("\n");
    const leakedEnvFiles = trackedFiles.filter((f) =>
      /^\.env$|\.env\.local$|\.env\.production$|\.env\.staging$/i.test(path.basename(f))
    );

    if (leakedEnvFiles.length > 0) {
      stepFail(`Critical: Live .env files tracked in git: ${leakedEnvFiles.join(", ")}`);
      results.passed = false;
      results.details.push(`Tracked .env files found: ${leakedEnvFiles.join(", ")}`);
    } else {
      stepPass("Git Secrets Posture: Zero live .env files tracked in version control");
    }
  } catch (err) {
    stepWarn("Git tracking check skipped (not in git repository or command failed)");
  }

  // 2. Scan code files for exposed secrets
  const targetDirs = [
    path.join(ROOT_DIR, "backend/src"),
    path.join(ROOT_DIR, "frontend/src"),
    path.join(ROOT_DIR, "extension"),
  ];

  let scannedCount = 0;
  const leakedOccurrences = [];

  for (const dir of targetDirs) {
    const files = walkDir(dir);
    for (const filePath of files) {
      // Skip test files for secret pattern check
      if (filePath.includes("/tests/") || filePath.includes(".test.")) continue;
      scannedCount++;
      const content = fs.readFileSync(filePath, "utf-8");

      for (const pattern of SECRET_PATTERNS) {
        if (pattern.regex.test(content)) {
          const relPath = path.relative(ROOT_DIR, filePath);
          leakedOccurrences.push({ file: relPath, pattern: pattern.name });
        }
      }
    }
  }

  if (leakedOccurrences.length > 0) {
    results.passed = false;
    stepFail(`Hardcoded credentials detected in ${leakedOccurrences.length} instances:`);
    for (const occ of leakedOccurrences) {
      console.log(`      - ${occ.file} matched ${occ.pattern}`);
    }
  } else {
    stepPass(`Static Secrets Scan: ${scannedCount} source files clean (no live keys or private keys)`);
  }

  // 3. Dangerous client-side JS patterns
  const clientDirs = [
    path.join(ROOT_DIR, "frontend/src"),
    path.join(ROOT_DIR, "extension"),
  ];

  let dangerousCount = 0;
  for (const dir of clientDirs) {
    const files = walkDir(dir);
    for (const filePath of files) {
      if (filePath.includes("/tests/") || filePath.includes(".test.")) continue;
      const content = fs.readFileSync(filePath, "utf-8");

      for (const pattern of DANGEROUS_JS_PATTERNS) {
        if (pattern.regex.test(content)) {
          dangerousCount++;
          const relPath = path.relative(ROOT_DIR, filePath);
          stepFail(`Dangerous pattern '${pattern.name}' in ${relPath}`);
        }
      }
    }
  }

  if (dangerousCount === 0) {
    stepPass("Dangerous Execution Scan: Zero instances of eval() or document.write()");
  } else {
    results.passed = false;
  }

  // 4. Express Security Configuration in app.js
  const appJsPath = path.join(ROOT_DIR, "backend/src/app.js");
  if (fs.existsSync(appJsPath)) {
    const appContent = fs.readFileSync(appJsPath, "utf-8");
    const checks = [
      { name: "CORS Protection", condition: appContent.includes("Not allowed by CORS") },
      { name: "X-Content-Type-Options (nosniff)", condition: appContent.includes("nosniff") },
      { name: "X-Frame-Options (DENY)", condition: appContent.includes("X-Frame-Options") },
      { name: "COOP Isolation", condition: appContent.includes("Cross-Origin-Opener-Policy") },
      { name: "Webhook Raw Body Parser", condition: /"\/api\/payments\/webhook",\s*express\.raw\(/.test(appContent) },
    ];

    const missingHeaders = checks.filter((c) => !c.condition);
    if (missingHeaders.length === 0) {
      stepPass("Express Security Guard: OWASP headers, CORS origin check & Raw Body capture active");
    } else {
      results.passed = false;
      stepFail(`Express Security Incomplete: Missing ${missingHeaders.map((m) => m.name).join(", ")}`);
    }
  }

  // 5. Extension Manifest V3 Security Audit
  const manifestPath = path.join(ROOT_DIR, "extension/manifest.json");
  if (fs.existsSync(manifestPath)) {
    try {
      const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf-8"));
      const isV3 = manifest.manifest_version === 3;
      const hasStrictCsp =
        manifest.content_security_policy?.extension_pages?.includes("script-src 'self'");
      const wildcardUrls = manifest.host_permissions?.includes("<all_urls>");

      if (!isV3) {
        results.passed = false;
        stepFail("Extension Manifest: manifest_version is NOT 3");
      } else if (!hasStrictCsp) {
        results.passed = false;
        stepFail("Extension Manifest: Missing strict script-src 'self' CSP");
      } else if (wildcardUrls) {
        results.passed = false;
        stepFail("Extension Manifest: Contains dangerous <all_urls> host permissions");
      } else {
        stepPass("Extension Manifest V3: Verified version 3, strict 'self' CSP, scoped hosts");
      }
    } catch (e) {
      results.passed = false;
      stepFail(`Extension Manifest JSON parsing failed: ${e.message}`);
    }
  }

  return results;
}

module.exports = { runSecuritySecretsCheck };
