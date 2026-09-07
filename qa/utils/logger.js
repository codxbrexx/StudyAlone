/**
 * QA Module — Terminal Logger & Formatter
 * Provides clean, branded ANSI styling, checkmarks, timing, and formatted tables.
 */

const colors = {
  reset: "\x1b[0m",
  bold: "\x1b[1m",
  dim: "\x1b[2m",
  italic: "\x1b[3m",
  underline: "\x1b[4m",
  
  red: "\x1b[31m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  blue: "\x1b[34m",
  magenta: "\x1b[35m",
  cyan: "\x1b[36m",
  white: "\x1b[37m",
  gray: "\x1b[90m",
  
  bgRed: "\x1b[41m",
  bgGreen: "\x1b[42m",
  bgYellow: "\x1b[43m",
  bgBlue: "\x1b[44m",
  bgMagenta: "\x1b[45m",
};

const symbols = {
  success: `${colors.green}✔${colors.reset}`,
  failure: `${colors.red}✖${colors.reset}`,
  warning: `${colors.yellow}⚠${colors.reset}`,
  info: `${colors.cyan}ℹ${colors.reset}`,
  bullet: `${colors.gray}•${colors.reset}`,
  arrow: `${colors.magenta}➜${colors.reset}`,
  check: `${colors.green}PASSED${colors.reset}`,
  fail: `${colors.red}FAILED${colors.reset}`,
  warn: `${colors.yellow}WARNING${colors.reset}`,
};

const formatDuration = (ms) => {
  if (ms < 1000) return `${ms}ms`;
  return `${(ms / 1000).toFixed(2)}s`;
};

const banner = (title) => {
  const line = "─".repeat(64);
  console.log(`\n${colors.magenta}${line}${colors.reset}`);
  console.log(`${colors.bold}${colors.white}  ${title}${colors.reset}`);
  console.log(`${colors.magenta}${line}${colors.reset}\n`);
};

const section = (title) => {
  console.log(`\n${colors.bold}${colors.cyan}▶ ${title}${colors.reset}`);
  console.log(`${colors.gray}${"┄".repeat(60)}${colors.reset}`);
};

const stepPass = (message, detail = "") => {
  const detailStr = detail ? ` ${colors.gray}(${detail})${colors.reset}` : "";
  console.log(`  ${symbols.success} ${colors.white}${message}${colors.reset}${detailStr}`);
};

const stepFail = (message, error = "") => {
  console.log(`  ${symbols.failure} ${colors.red}${message}${colors.reset}`);
  if (error) {
    const indented = String(error)
      .split("\n")
      .map((l) => `      ${colors.red}${l}${colors.reset}`)
      .join("\n");
    console.log(indented);
  }
};

const stepWarn = (message, detail = "") => {
  const detailStr = detail ? ` ${colors.gray}(${detail})${colors.reset}` : "";
  console.log(`  ${symbols.warning} ${colors.yellow}${message}${colors.reset}${detailStr}`);
};

const stepInfo = (message) => {
  console.log(`  ${symbols.info} ${colors.gray}${message}${colors.reset}`);
};

module.exports = {
  colors,
  symbols,
  formatDuration,
  banner,
  section,
  stepPass,
  stepFail,
  stepWarn,
  stepInfo,
};
