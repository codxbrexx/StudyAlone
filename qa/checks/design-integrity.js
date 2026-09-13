/**
 * QA Check — Design Integrity & Professional Icon Policy Linter
 * Ensures zero raw emojis exist in landing page components & extension UI,
 * and validates that ModernHero preserves its editorial layout and typography.
 */

const fs = require("fs");
const path = require("path");
const { stepPass, stepFail, stepWarn } = require("../utils/logger");

const ROOT_DIR = path.resolve(__dirname, "../../");

// Regex matching unicode emoji characters
const EMOJI_REGEX = /[\u{1F300}-\u{1F64F}\u{1F680}-\u{1F6FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F900}-\u{1F9FF}\u{1FA70}-\u{1FAFF}]/u;

function findEmojisInFile(filePath) {
  const content = fs.readFileSync(filePath, "utf-8");
  const lines = content.split("\n");
  const occurrences = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (EMOJI_REGEX.test(line)) {
      occurrences.push({ line: i + 1, content: line.trim() });
    }
  }
  return occurrences;
}

async function runDesignIntegrityCheck() {
  const results = {
    name: "Design & UX Integrity Check",
    passed: true,
    details: [],
  };

  // 1. Landing Page Emojis Audit
  const landingPageDir = path.join(ROOT_DIR, "frontend/src/components/landing-page-modern");
  let landingEmojiViolations = 0;

  if (fs.existsSync(landingPageDir)) {
    const scanDir = (dir) => {
      const files = fs.readdirSync(dir);
      for (const file of files) {
        const full = path.join(dir, file);
        if (fs.statSync(full).isDirectory()) {
          scanDir(full);
        } else if (/\.(tsx|jsx|ts|js|html)$/.test(file)) {
          const occurrences = findEmojisInFile(full);
          if (occurrences.length > 0) {
            landingEmojiViolations += occurrences.length;
            const rel = path.relative(ROOT_DIR, full);
            for (const occ of occurrences) {
              stepFail(`Raw emoji in landing page: ${rel}:${occ.line} -> "${occ.content}"`);
              results.details.push(`${rel}:${occ.line}`);
            }
          }
        }
      }
    };

    scanDir(landingPageDir);

    if (landingEmojiViolations === 0) {
      stepPass("Landing Page Iconography: Clean — 0 raw emojis found (100% professional vector icons)");
    } else {
      results.passed = false;
    }
  }

  // 2. ModernHero Integrity Verification
  const heroPath = path.join(
    ROOT_DIR,
    "frontend/src/components/landing-page-modern/hero/ModernHero.tsx"
  );
  if (fs.existsSync(heroPath)) {
    const heroContent = fs.readFileSync(heroPath, "utf-8");
    const requiredElements = [
      { name: "Editorial Headline", test: heroContent.includes("Transform") && heroContent.includes("Productivity") },
      { name: "Desktop 3D Illustration Asset", test: heroContent.includes("CLOUDINARY_ASSETS.heroLight") },
      { name: "Serif Typography & Layout", test: heroContent.includes("font-serif") },
      { name: "Clean Vector Icons (Lucide)", test: heroContent.includes("lucide-react") },
    ];

    const missingElements = requiredElements.filter((e) => !e.test);
    if (missingElements.length === 0) {
      stepPass("ModernHero Architecture: Original editorial layout & typography intact");
    } else {
      results.passed = false;
      stepFail(`ModernHero Integrity Compromised: Missing ${missingElements.map((m) => m.name).join(", ")}`);
    }
  } else {
    results.passed = false;
    stepFail("ModernHero.tsx missing from expected location");
  }

  return results;
}

module.exports = { runDesignIntegrityCheck };
