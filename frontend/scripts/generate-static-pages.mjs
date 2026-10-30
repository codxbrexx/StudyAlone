/**
 * Build-time Static Prerender Generator for StudyAlone
 * Generates SEO & GEO optimized static HTML entrypoints for all public routes.
 * Ensures search crawlers and AI bots receive complete semantic HTML without waiting for JS execution.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.resolve(__dirname, '../dist');

if (!fs.existsSync(distDir)) {
  console.error('dist directory not found. Please run vite build first.');
  process.exit(1);
}

const baseIndexHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf-8');

const publicRoutes = [
  {
    path: 'pomodoro-timer',
    title: 'Free Aesthetic Pomodoro Timer Online with Lofi | StudyAlone',
    description: 'Free online Pomodoro timer with customizable 25/5 and 50/10 intervals, stopwatch mode, ambient soundscapes, and full-screen Zen mode. Zero ads.',
    canonical: 'https://studyalone.app/pomodoro-timer',
    bodyContent: `
      <main style="max-width: 900px; margin: 40px auto; padding: 20px; font-family: system-ui, sans-serif;">
        <p style="color: #4f46e5; font-weight: 600; text-transform: uppercase; font-size: 12px; letter-spacing: 0.05em;">Distraction-Free Online Study Timer</p>
        <h1 style="font-size: 36px; font-weight: 800; color: #0f172a; margin-top: 8px;">Free Aesthetic Pomodoro Timer Online with Lofi</h1>
        <p style="font-size: 16px; color: #475569; line-height: 1.6;">Synchronize intervals, block distractions, and conquer syllabus sprints with scientifically proven focus cycles. StudyAlone provides customizable 25/5 and 50/10 Pomodoro intervals, ambient soundscapes, and zero ads.</p>
        <section style="margin-top: 30px;">
          <h2 style="font-size: 24px; font-weight: 700; color: #0f172a;">How the Pomodoro Technique Works</h2>
          <p style="color: #475569; line-height: 1.6;">The Pomodoro Technique breaks complex study sessions into 25-minute uninterrupted sprints followed by 5-minute cognitive rests. After 4 completed cycles, take a longer 15–30 minute break.</p>
        </section>
      </main>
    `,
  },
  {
    path: 'study-rooms',
    title: 'Online Study Rooms — Virtual Silent Co-Working | StudyAlone',
    description: 'Discover live online study rooms. Join silent, camera-optional study spaces with synchronized Pomodoro intervals, group focus streaks, and ambient audio.',
    canonical: 'https://studyalone.app/study-rooms',
    bodyContent: `
      <main style="max-width: 1000px; margin: 40px auto; padding: 20px; font-family: system-ui, sans-serif;">
        <p style="color: #4f46e5; font-weight: 600; text-transform: uppercase; font-size: 12px; letter-spacing: 0.05em;">24/7 Live Multiplayer Study Spaces</p>
        <h1 style="font-size: 36px; font-weight: 800; color: #0f172a; margin-top: 8px;">Online Virtual Study Rooms & Silent Coworking</h1>
        <p style="font-size: 16px; color: #475569; line-height: 1.6;">Study synchronously with motivated students worldwide. Camera-optional, zero ads, synchronized Pomodoro intervals, and ambient soundscapes across Engineering, Medical, Commerce, and Competitive Exam tracks.</p>
        <section style="margin-top: 30px;">
          <h2 style="font-size: 24px; font-weight: 700; color: #0f172a;">Why Virtual Study Rooms Make Focus Inevitable</h2>
          <p style="color: #475569; line-height: 1.6;">By leveraging social facilitation and psychological body doubling, silent coworking alongside peers increases task adherence, dopamine regulation, and reduces digital distraction drift.</p>
        </section>
      </main>
    `,
  },
  {
    path: 'plans',
    title: 'StudyAlone Pricing — Free Forever & Scholar Plans',
    description: 'Start studying for free with unlimited timers and public focus rooms. Unlock AI study companions and private study rooms from $1.99/mo.',
    canonical: 'https://studyalone.app/plans',
    bodyContent: `
      <main style="max-width: 1000px; margin: 40px auto; padding: 20px; font-family: system-ui, sans-serif;">
        <h1 style="font-size: 36px; font-weight: 800; color: #0f172a;">StudyAlone Plans &amp; Pricing</h1>
        <p style="font-size: 16px; color: #475569; line-height: 1.6;">Choose the focus plan that matches your academic ambition. Free Forever tier includes full Pomodoro timer, Kanban tasks, and public study room entry.</p>
        <section style="margin-top: 20px;">
          <h2>Plus Scholar ($1.99/mo) &amp; Pro AI ($3.99/mo)</h2>
          <p>Unlock unlimited private focus rooms, cognitive AI PDF study synthesis, active recall flashcards, and advanced focus pattern heatmaps.</p>
        </section>
      </main>
    `,
  },
  {
    path: 'privacy-policy',
    title: 'Privacy Policy | StudyAlone',
    description: 'StudyAlone privacy policy, data protection standards, and zero-telemetry commitments.',
    canonical: 'https://studyalone.app/privacy-policy',
    bodyContent: `
      <main style="max-width: 800px; margin: 40px auto; padding: 20px; font-family: system-ui, sans-serif;">
        <h1 style="font-size: 32px; font-weight: 800; color: #0f172a;">Privacy Policy</h1>
        <p style="font-size: 14px; color: #475569; line-height: 1.6;">StudyAlone is committed to transparent, privacy-first productivity. We prioritize client-side data storage and do not sell student analytics to third parties.</p>
      </main>
    `,
  },
  {
    path: 'terms-of-service',
    title: 'Terms of Service | StudyAlone',
    description: 'StudyAlone terms of service, community rules, and subscription terms.',
    canonical: 'https://studyalone.app/terms-of-service',
    bodyContent: `
      <main style="max-width: 800px; margin: 40px auto; padding: 20px; font-family: system-ui, sans-serif;">
        <h1 style="font-size: 32px; font-weight: 800; color: #0f172a;">Terms of Service</h1>
        <p style="font-size: 14px; color: #475569; line-height: 1.6;">By accessing StudyAlone, you agree to our terms of service, community standards, and fair usage guidelines for virtual focus rooms.</p>
      </main>
    `,
  },
  {
    path: 'cookie-settings',
    title: 'Cookie Settings | StudyAlone',
    description: 'Manage your cookie preferences and local storage settings for StudyAlone.',
    canonical: 'https://studyalone.app/cookie-settings',
    bodyContent: `
      <main style="max-width: 800px; margin: 40px auto; padding: 20px; font-family: system-ui, sans-serif;">
        <h1 style="font-size: 32px; font-weight: 800; color: #0f172a;">Cookie &amp; Storage Preferences</h1>
        <p style="font-size: 14px; color: #475569;">Configure your analytics and performance cookie preferences for StudyAlone.</p>
      </main>
    `,
  },
];

console.log('Generating pre-rendered static HTML routes...');

for (const route of publicRoutes) {
  let html = baseIndexHtml;

  // Replace Title
  html = html.replace(/<title>.*?<\/title>/, `<title>${route.title}</title>`);

  // Replace Description
  html = html.replace(
    /<meta\s+name="description"\s+content=".*?"\s*\/>/,
    `<meta name="description" content="${route.description}" />`
  );

  // Replace Canonical
  html = html.replace(
    /<link\s+rel="canonical"\s+href=".*?"\s*\/>/,
    `<link rel="canonical" href="${route.canonical}" />`
  );

  // Replace OpenGraph Title & Description & URL
  html = html.replace(
    /<meta\s+property="og:title"\s+content=".*?"\s*\/>/,
    `<meta property="og:title" content="${route.title}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content=".*?"\s*\/>/,
    `<meta property="og:description" content="${route.description}" />`
  );
  html = html.replace(
    /<meta\s+property="og:url"\s+content=".*?"\s*\/>/,
    `<meta property="og:url" content="${route.canonical}" />`
  );

  // Replace Twitter Title & Description
  html = html.replace(
    /<meta\s+name="twitter:title"\s+content=".*?"\s*\/>/,
    `<meta name="twitter:title" content="${route.title}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"\s+content=".*?"\s*\/>/,
    `<meta name="twitter:description" content="${route.description}" />`
  );

  // Inject Pre-rendered Semantic Body into #root
  html = html.replace(
    '<div id="root"></div>',
    `<div id="root">${route.bodyContent}</div>`
  );

  // Write destination file
  const routeDir = path.join(distDir, route.path);
  if (!fs.existsSync(routeDir)) {
    fs.mkdirSync(routeDir, { recursive: true });
  }

  fs.writeFileSync(path.join(routeDir, 'index.html'), html, 'utf-8');
  console.log(`✓ Pre-rendered: /${route.path} -> dist/${route.path}/index.html`);
}

console.log('Static prerendering generation complete!');
