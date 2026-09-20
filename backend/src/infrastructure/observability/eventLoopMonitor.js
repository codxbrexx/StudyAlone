const { monitorEventLoopDelay } = require("perf_hooks");

/**
 * Event loop lag monitor.
 *
 * Lag is the truest single signal of Node saturation: CPU and memory can look
 * fine while every request queues behind a blocked loop. The readiness probe
 * uses it so a saturated node is pulled from the load balancer instead of
 * accepting traffic it cannot serve.
 *
 * Uses perf_hooks' native histogram rather than a setInterval/Date.now sampler —
 * it is measured in the C++ layer, so it stays accurate precisely when the loop
 * is blocked and a JS timer would not fire.
 */

const RESOLUTION_MS = 10;
const LAG_THRESHOLD_MS = Number(process.env.EVENT_LOOP_LAG_THRESHOLD_MS) || 100;

let histogram = null;

function start() {
  if (histogram) return histogram;
  histogram = monitorEventLoopDelay({ resolution: RESOLUTION_MS });
  histogram.enable();
  return histogram;
}

function stop() {
  if (!histogram) return;
  histogram.disable();
  histogram = null;
}

/** Nanoseconds -> milliseconds, rounded to 2dp. */
function toMs(ns) {
  if (!Number.isFinite(ns)) return 0;
  return Math.round((ns / 1e6) * 100) / 100;
}

/**
 * Current lag percentiles.
 * p99 is the decision metric: a healthy loop can have a poor max from a single
 * GC pause, but a poor p99 means sustained saturation.
 */
function snapshot() {
  if (!histogram) {
    return { enabled: false, meanMs: 0, p99Ms: 0, maxMs: 0, thresholdMs: LAG_THRESHOLD_MS };
  }

  return {
    enabled: true,
    meanMs: toMs(histogram.mean),
    p50Ms: toMs(histogram.percentile(50)),
    p99Ms: toMs(histogram.percentile(99)),
    maxMs: toMs(histogram.max),
    thresholdMs: LAG_THRESHOLD_MS,
  };
}

/** True when the loop is responsive enough to accept new traffic. */
function isHealthy() {
  if (!histogram) return true;
  return toMs(histogram.percentile(99)) < LAG_THRESHOLD_MS;
}

/**
 * Clears accumulated samples.
 *
 * Without this the histogram is cumulative for the process lifetime, so one bad
 * minute during startup would keep the node marked unready forever. The probe
 * resets after each read, making each sample a window since the last check.
 */
function reset() {
  if (histogram) histogram.reset();
}

module.exports = {
  start,
  stop,
  snapshot,
  isHealthy,
  reset,
  LAG_THRESHOLD_MS,
};
