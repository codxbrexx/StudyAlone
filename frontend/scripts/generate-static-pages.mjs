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
    description: 'Start studying for free with unlimited timers and public focus rooms. Upgrade to Plus or Pro for AI study companions, private study rooms, and advanced analytics.',
    canonical: 'https://studyalone.app/plans',
    bodyContent: `
      <main style="max-width: 1000px; margin: 40px auto; padding: 20px; font-family: system-ui, sans-serif;">
        <h1 style="font-size: 36px; font-weight: 800; color: #0f172a;">StudyAlone Plans &amp; Pricing</h1>
        <p style="font-size: 16px; color: #475569; line-height: 1.6;">Choose the focus plan that matches your academic ambition. Free Forever tier includes full Pomodoro timer, Kanban tasks, and public study room entry.</p>
        <section style="margin-top: 20px;">
          <h2>Plus Scholar &amp; Pro AI Membership</h2>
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
  {
    path: 'hubs',
    title: 'Academic Study Cohorts & Online Hubs | StudyAlone',
    description: 'Connect with academic cohorts across Engineering, Medical, Commerce, and Competitive exams. Silent virtual study rooms and collective focus goals.',
    canonical: 'https://studyalone.app/hubs',
    bodyContent: `
      <main style="max-width: 1000px; margin: 40px auto; padding: 20px; font-family: system-ui, sans-serif;">
        <h1 style="font-size: 36px; font-weight: 800; color: #0f172a;">Academic Study Cohorts</h1>
        <p style="font-size: 16px; color: #475569; line-height: 1.6;">Join dedicated virtual study spaces organized by academic stream. Study with peers tackling the same syllabus, exams, and milestones across Engineering, Medical, Commerce, and Competitive exams.</p>
      </main>
    `,
  },
  {
    path: 'hubs/engineering',
    title: 'Engineering Online Study Room & Coding Space | StudyAlone',
    description: 'Connect with computer science, software, and engineering students in live focus rooms. Track collective coding hours and complete daily syllabus sprints.',
    canonical: 'https://studyalone.app/hubs/engineering',
    bodyContent: `
      <main style="max-width: 1000px; margin: 40px auto; padding: 20px; font-family: system-ui, sans-serif;">
        <h1 style="font-size: 36px; font-weight: 800; color: #0f172a;">Engineering Online Study Room &amp; Coding Space</h1>
        <p style="font-size: 16px; color: #475569; line-height: 1.6;">Join computer science, software, and engineering students in live focus rooms. Track collective coding hours, solve algorithms, and complete daily syllabus sprints.</p>
      </main>
    `,
  },
  {
    path: 'hubs/medical',
    title: 'Medical Online Study Room — NEET, MBBS & USMLE | StudyAlone',
    description: 'Virtual study space for medical students and aspirants. Study long hours with silent peers, synchronized deep work intervals, and active recall retention.',
    canonical: 'https://studyalone.app/hubs/medical',
    bodyContent: `
      <main style="max-width: 1000px; margin: 40px auto; padding: 20px; font-family: system-ui, sans-serif;">
        <h1 style="font-size: 36px; font-weight: 800; color: #0f172a;">Medical Online Study Room — NEET, MBBS &amp; USMLE</h1>
        <p style="font-size: 16px; color: #475569; line-height: 1.6;">Virtual study space for medical students and healthcare aspirants. Study long hours with silent peers, synchronized deep work intervals, and high-yield active recall.</p>
      </main>
    `,
  },
  {
    path: 'hubs/commerce',
    title: 'Commerce & CA Online Study Room | StudyAlone',
    description: 'Virtual study space for CA, ACCA, and Commerce students. Study with synchronized focus blocks, daily targets, and silent peer accountability.',
    canonical: 'https://studyalone.app/hubs/commerce',
    bodyContent: `
      <main style="max-width: 1000px; margin: 40px auto; padding: 20px; font-family: system-ui, sans-serif;">
        <h1 style="font-size: 36px; font-weight: 800; color: #0f172a;">Commerce &amp; CA Online Study Room</h1>
        <p style="font-size: 16px; color: #475569; line-height: 1.6;">Virtual study space for CA, ACCA, CFA, and Commerce students. Study with synchronized focus blocks, daily targets, and silent peer accountability.</p>
      </main>
    `,
  },
  {
    path: 'hubs/competitive',
    title: 'Competitive Exam Study Room — UPSC, SSC & Civil Services | StudyAlone',
    description: 'Online study room for competitive exam aspirants. Join 12-hour study sprints, daily consistency streaks, and camera-optional silent accountability.',
    canonical: 'https://studyalone.app/hubs/competitive',
    bodyContent: `
      <main style="max-width: 1000px; margin: 40px auto; padding: 20px; font-family: system-ui, sans-serif;">
        <h1 style="font-size: 36px; font-weight: 800; color: #0f172a;">Competitive Exam Study Room — UPSC, SSC &amp; Civil Services</h1>
        <p style="font-size: 16px; color: #475569; line-height: 1.6;">Online study room for competitive exam aspirants. Join 12-hour study sprints, daily consistency streaks, and camera-optional silent accountability.</p>
      </main>
    `,
  },
  {
    path: 'guides',
    title: 'Deep Work & Study Guides | StudyAlone Knowledge Base',
    description: 'Master deep work, the Pomodoro Technique, active recall, and long-hour study habits with evidence-based guides.',
    canonical: 'https://studyalone.app/guides',
    bodyContent: `
      <main style="max-width: 1000px; margin: 40px auto; padding: 20px; font-family: system-ui, sans-serif;">
        <h1 style="font-size: 36px; font-weight: 800; color: #0f172a;">StudyAlone Learning &amp; Deep Work Guides</h1>
        <p style="font-size: 16px; color: #475569; line-height: 1.6;">Evidence-based frameworks, focus habits, and memory retention strategies designed for high-performing students.</p>
      </main>
    `,
  },
  {
    path: 'guides/pomodoro-technique',
    title: 'The Definitive Pomodoro Technique Guide for Deep Work & Exams | StudyAlone',
    description: 'Master the Pomodoro Technique. Discover optimal work/break ratios (25/5 vs 50/10), how to handle distractions, and achieve consistent 8-hour focus days.',
    canonical: 'https://studyalone.app/guides/pomodoro-technique',
    bodyContent: `
      <main style="max-width: 900px; margin: 40px auto; padding: 20px; font-family: system-ui, sans-serif;">
        <h1 style="font-size: 36px; font-weight: 800; color: #0f172a;">The Definitive Pomodoro Technique Guide for Deep Work &amp; Exams</h1>
        <p style="font-size: 16px; color: #475569; line-height: 1.6;">The Pomodoro Technique is more than a 25-minute timer — it is a cognitive operating rhythm that eliminates decision fatigue, prevents attention fragmentation, and creates effortless momentum.</p>
      </main>
    `,
  },
  {
    path: 'guides/study-long-hours-without-burnout',
    title: 'How to Study 8–12 Hours Daily Without Burnout or Brain Fog | StudyAlone',
    description: 'Evidence-based guide on studying long hours safely. Learn cognitive pacing, dopamine regulation, nutrition, and silent body doubling accountability.',
    canonical: 'https://studyalone.app/guides/study-long-hours-without-burnout',
    bodyContent: `
      <main style="max-width: 900px; margin: 40px auto; padding: 20px; font-family: system-ui, sans-serif;">
        <h1 style="font-size: 36px; font-weight: 800; color: #0f172a;">How to Study 8–12 Hours Daily Without Burnout or Brain Fog</h1>
        <p style="font-size: 16px; color: #475569; line-height: 1.6;">Sustaining 8–12 hours of productive studying daily is not about willpower — it is about nervous system regulation, circadian pacing, and social body doubling.</p>
      </main>
    `,
  },
  {
    path: 'guides/feynman-technique-active-recall',
    title: 'Feynman Technique & Active Recall: Master Complex Syllabi Faster | StudyAlone',
    description: 'Learn how to combine the Feynman Technique with active recall flashcards to understand difficult concepts deeply and pass high-stakes exams.',
    canonical: 'https://studyalone.app/guides/feynman-technique-active-recall',
    bodyContent: `
      <main style="max-width: 900px; margin: 40px auto; padding: 20px; font-family: system-ui, sans-serif;">
        <h1 style="font-size: 36px; font-weight: 800; color: #0f172a;">Feynman Technique &amp; Active Recall: Master Complex Syllabi Faster</h1>
        <p style="font-size: 16px; color: #475569; line-height: 1.6;">Passive re-reading is an illusion of competence. Combining Richard Feynman\'s simplification framework with active retrieval is the fastest path to exam mastery.</p>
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
