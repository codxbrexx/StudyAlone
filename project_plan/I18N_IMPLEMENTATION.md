# Multi-Language (i18n) Implementation Guide

**Goal:** Serve the entire StudyAlone website and app in multiple languages, with the
user able to switch language and have that choice persist.

**Status:** Implementation plan. Nothing in here is built yet — this is the how-to.

**Audience:** Whoever implements this in this repo. It assumes familiarity with the
codebase but not with i18n.

---

## 1. Where this codebase stands today

All numbers below are measured from the current tree, not estimated.

| Fact | Value | Why it matters |
|---|---|---|
| i18n library installed | **none** | Greenfield — we pick the stack |
| `.tsx` files | 312 | Scale of the migration |
| `.tsx` lines (excl. tests) | 47,612 | |
| JSX text nodes ≥ 8 chars | ~575 | The bulk of the strings |
| `toast.*()` calls | **263** | Big, easily-missed string source |
| `title="…"` attributes | 108 | Tooltips — user-visible |
| `placeholder="…"` | 61 | |
| `aria-label="…"` | 35 | Screen-reader text, must translate |
| Backend `message:` strings | ~100 | API errors surface in toasts |
| `toLocaleDateString`/`Intl.*` calls | 82 | Already locale-aware-ish; needs a locale passed |
| Hardcoded `₹`/`$` occurrences | 360 | Currency formatting |
| React / Vite / Tailwind | 19.2 / 7.2 / **4.1** | Tailwind 4 has logical properties — good for RTL |
| `date-fns` | **4.1 installed** | Has locale support; no new date lib needed |
| Physical direction classes (`ml-`, `pr-`, `left-`…) | **546** | The RTL cost centre |
| Logical equivalents (`ms-`, `pe-`, `start-`…) | **0** | None of the RTL groundwork exists |

**Three things are missing that the plan has to create:**

1. **No `language` field on the User model.** `backend/src/models/User.js:70-71` has
   `country` and `countryFlag` (defaulting to `🇮🇳`) but no locale. Language preference
   has nowhere to live server-side.
2. **`<html lang="en">` is hardcoded** (`index.html:2`), and there are no `hreflang` tags.
   Search engines will index every language under one English URL unless §10 is done.
3. **The fonts cannot render most target languages.** See §7 — this is the constraint
   most likely to be discovered late and hurt, so read it before picking languages.

---

## 2. Choosing the stack

**Recommendation: `i18next` + `react-i18next`, with `i18next-resources-to-backend` for
lazy loading and `i18next-browser-languagedetector` for first-visit detection.**

```bash
npm i i18next react-i18next i18next-resources-to-backend i18next-browser-languagedetector
```

Why this over the alternatives:

- **vs. `react-intl` / FormatJS** — react-intl is excellent and ICU-native, but it wants
  message IDs extracted at build time via a Babel plugin. This project is on Vite with
  SWC/esbuild, so adding a Babel step is friction we don't need.
- **vs. Lingui** — very good DX, but its macro system also wants a compile step, and its
  ecosystem is smaller if we later need translator tooling.
- **vs. hand-rolling a `useTranslation` hook over a JSON map** — tempting at first and it
  fails at exactly the points that matter: plurals (§8), gendered strings, nested
  interpolation with JSX, lazy-loading, and fallback chains. We have 263 toasts alone;
  many are templated. Don't hand-roll.

`i18next` runs at runtime with no build step, works with Vite's dynamic import, has the
largest translator-tooling ecosystem, and `react-i18next` gives both a hook and a
`<Trans>` component for strings with embedded JSX (which we need — see §6.3).

---

## 3. Which languages

**This is a product decision — here is the input for it.** The signals in the codebase
point India-first: prices are in `₹` with paise-based plan config, `countryFlag` defaults
to `🇮🇳`, and the study streams are `engineering / medical / commerce / competitive`
(Indian exam categories).

A sensible phased set:

**Phase 1 — prove the pipeline (2 languages)**
`en` (source) + **`hi` (Hindi)**. Hindi is the largest secondary market and — critically —
it forces us to solve the font problem (§7) immediately rather than discovering it in
phase 3.

**Phase 2 — broaden within India**
`bn` (Bengali), `ta` (Tamil), `te` (Telugu), `mr` (Marathi).

**Phase 3 — international**
`es` (Spanish), `pt-BR`, `id` (Indonesian), `fr`, `de`. All Latin-script, so they are
near-free once the pipeline exists — no new fonts, no RTL.

**Phase 4 — only if there is real demand**
`ar` (Arabic) or `ur` (Urdu). These are RTL and cost far more than any other language on
this list — see §9. Do not include one in an early phase to "get it out of the way";
it is a project of its own.

Define the list in one place so nothing drifts:

```ts
// src/i18n/locales.ts
export const SUPPORTED_LOCALES = [
  { code: 'en', label: 'English',  native: 'English', dir: 'ltr', dateFns: 'enUS' },
  { code: 'hi', label: 'Hindi',    native: 'हिन्दी',   dir: 'ltr', dateFns: 'hi'   },
  { code: 'bn', label: 'Bengali',  native: 'বাংলা',    dir: 'ltr', dateFns: 'bn'   },
  { code: 'ta', label: 'Tamil',    native: 'தமிழ்',    dir: 'ltr', dateFns: 'ta'   },
  { code: 'es', label: 'Spanish',  native: 'Español', dir: 'ltr', dateFns: 'es'   },
] as const;

export type LocaleCode = (typeof SUPPORTED_LOCALES)[number]['code'];
export const DEFAULT_LOCALE: LocaleCode = 'en';
```

Always show the **native** name in the picker (`हिन्दी`, not "Hindi") — a user who needs
Hindi may not read the word "Hindi".

---

## 4. File layout

```
frontend/src/i18n/
  index.ts              # init — imported once from main.tsx
  locales.ts            # SUPPORTED_LOCALES, types (above)
  useLocale.ts          # switch language + persist + set <html lang/dir>
  locales/
    en/
      common.json       # buttons, nav, generic ("Save", "Cancel", "Loading…")
      landing.json      # marketing pages
      dashboard.json    # canvas, timer, dock labels
      tasks.json
      notes.json
      rooms.json
      settings.json
      errors.json       # incl. backend error codes (§11)
    hi/
      …same filenames…
```

**Use namespaces (one file per feature), not one giant `translation.json`.** Two reasons:
a 600-key file is unreviewable and merge-conflicts constantly, and namespaces let us lazy
load — a visitor on the landing page should not download the notes-editor strings.

**Namespace rule of thumb:** one per route group. If a string is used by three or more
namespaces, it belongs in `common`.

---

## 5. Setup code

### 5.1 `src/i18n/index.ts`

```ts
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import resourcesToBackend from 'i18next-resources-to-backend';
import LanguageDetector from 'i18next-browser-languagedetector';
import { SUPPORTED_LOCALES, DEFAULT_LOCALE } from './locales';

// Vite needs a statically analysable glob to code-split the JSON bundles.
// A bare `import(`./locales/${lng}/${ns}.json`)` with TWO variables is fragile
// across Vite versions; import.meta.glob is explicit and guaranteed to split.
const bundles = import.meta.glob('./locales/*/*.json');

i18n
  .use(
    resourcesToBackend((lng: string, ns: string) => {
      const load = bundles[`./locales/${lng}/${ns}.json`];
      if (!load) {
        return Promise.reject(new Error(`[i18n] missing bundle: ${lng}/${ns}`));
      }
      return load();
    })
  )
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    fallbackLng: DEFAULT_LOCALE,
    supportedLngs: SUPPORTED_LOCALES.map((l) => l.code),
    // 'hi-IN' from the browser should resolve to our 'hi' bundle.
    load: 'languageOnly',
    ns: ['common'],
    defaultNS: 'common',
    interpolation: {
      escapeValue: false, // React already escapes
    },
    detection: {
      order: ['localStorage', 'navigator'],
      lookupLocalStorage: 'studyalone-lang',
      caches: ['localStorage'],
    },
    // Log missing keys loudly in dev, silently fall back in prod.
    saveMissing: false,
    missingKeyHandler: import.meta.env.DEV
      ? (lngs, ns, key) => console.warn(`[i18n] missing: ${ns}:${key} (${lngs.join(',')})`)
      : undefined,
    react: { useSuspense: true },
  });

export default i18n;
```

### 5.2 Wire it into `main.tsx`

`src/main.tsx` currently renders `<GoogleOAuthProvider><StrictMode><App /></StrictMode></GoogleOAuthProvider>`.
Add the i18n import **before** the render (the side-effecting import does the init), and a
Suspense boundary because `useSuspense: true` means the first bundle load suspends:

```tsx
import { StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import './i18n';              // side-effecting: initialises i18next
import App from './App.tsx';
import { GoogleOAuthProvider } from '@react-oauth/google';

createRoot(document.getElementById('root')!).render(
  <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID || 'PLACEHOLDER_CLIENT_ID'}>
    <StrictMode>
      <Suspense fallback={null}>
        <App />
      </Suspense>
    </StrictMode>
  </GoogleOAuthProvider>
);
```

> **Note on the existing comment in `main.tsx`.** It explains that `GoogleOAuthProvider`
> sits *outside* `StrictMode` on purpose. Keep that arrangement; only the `Suspense`
> wrapper and the `./i18n` import are new.

`fallback={null}` avoids a flash of a spinner, since the `en` bundle resolves almost
immediately. If you see a blank frame on slow connections, swap in the existing
`LoadingPage` component that `AppRoutes` already uses.

### 5.3 The locale switcher hook

This is where the three side effects of changing language live — do not scatter them.

```ts
// src/i18n/useLocale.ts
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { SUPPORTED_LOCALES, DEFAULT_LOCALE, type LocaleCode } from './locales';
import api from '@/lib/api'; // whatever the existing axios instance is called

export function useLocale() {
  const { i18n } = useTranslation();
  const current = (i18n.resolvedLanguage ?? DEFAULT_LOCALE) as LocaleCode;

  const setLocale = useCallback(
    async (code: LocaleCode) => {
      const meta = SUPPORTED_LOCALES.find((l) => l.code === code);
      if (!meta) return;

      await i18n.changeLanguage(code);

      // 1. Tell the document — screen readers, hyphenation, and RTL all key off these.
      document.documentElement.lang = code;
      document.documentElement.dir = meta.dir;

      // 2. Persist. Mirrors how useSettingsStore already splits guest vs account:
      //    guests -> localStorage, signed-in -> server.
      localStorage.setItem('studyalone-lang', code);
      if (localStorage.getItem('isGuest') !== 'true') {
        await api.put('/api/users/preferences', { language: code }).catch(() => {
          /* non-fatal: localStorage already holds it */
        });
      }
    },
    [i18n]
  );

  return { locale: current, setLocale, locales: SUPPORTED_LOCALES };
}
```

Also set `lang`/`dir` **on first load**, not only on change, or a returning Hindi user
gets `lang="en"` until they touch the picker. Add to `src/i18n/index.ts` after `.init()`:

```ts
i18n.on('languageChanged', (lng) => {
  const meta = SUPPORTED_LOCALES.find((l) => l.code === lng);
  document.documentElement.lang = lng;
  document.documentElement.dir = meta?.dir ?? 'ltr';
});
```

### 5.4 Where to put the picker

Two places, both of which already exist:

- `src/components/deepstudy/SettingsModal.tsx` — alongside the theme control, as a labelled
  select. This is the discoverable home.
- The landing page footer (`src/components/Footer.tsx`) — logged-out visitors never see
  the settings modal, and this is the conventional spot.

---

## 6. Migrating 575+ strings

### 6.1 Key naming

Use **semantic, hierarchical keys**, not the English text as the key:

```jsonc
// ✅ src/i18n/locales/en/dashboard.json
{
  "dock": {
    "focusScenePicker": "Focus Scene Picker",
    "whiteNoises": "White Noises",
    "deepFocus": "Deep Focus Mode"
  },
  "timer": {
    "start": "Start",
    "adjustBy": "{{sign}}{{minutes}} min"
  }
}
```

English-as-key looks convenient but breaks the moment you fix a typo in the source copy —
every translation silently orphans. Semantic keys survive copy edits.

### 6.2 The basic transform

```tsx
// before
<h3 className="font-bold text-base text-[#191918]">Study with others</h3>

// after
import { useTranslation } from 'react-i18next';
const { t } = useTranslation('landing');
<h3 className="font-bold text-base text-[#191918]">{t('compare.cards.together.title')}</h3>
```

For non-component files (utils, stores) use the singleton rather than the hook:

```ts
import i18n from '@/i18n';
toast.error(i18n.t('errors:network.offline'));
```

### 6.3 Strings containing JSX

`t()` returns a string, so anything with embedded markup needs `<Trans>`. This is common
in the landing page. Do **not** solve it by splitting the sentence into three `t()` calls —
word order differs between languages and the fragments become untranslatable.

```tsx
import { Trans } from 'react-i18next';

// en/landing.json:
// "hero.subtitle": "One workspace instead of <b>five tabs</b>."
<Trans i18nKey="hero.subtitle" ns="landing" components={{ b: <strong className="font-bold" /> }} />
```

### 6.4 Suggested migration order

Work namespace by namespace, shipping each — this keeps PRs reviewable and means a
half-done migration still works (untranslated keys fall back to `en`).

1. `common` — buttons, nav, generic labels. Unblocks everything else.
2. `landing` — highest SEO and first-impression value, and the copy is stable.
3. `errors` — pair with the backend work in §11; 263 toasts depend on it.
4. `dashboard` → `tasks` → `notes` → `rooms` → `settings`.

### 6.5 Finding what you missed

There is no substitute for reading the diff, but these catch most stragglers:

```bash
# Bare JSX text nodes that are still English
grep -rnoE '>[A-Z][A-Za-z ,.!?]{8,}<' src --include=*.tsx

# Untranslated user-visible attributes
grep -rnE '(placeholder|aria-label|title)="[A-Z]' src --include=*.tsx

# Toasts with literal strings
grep -rnE "toast\.(success|error|info|warning)\(\s*['\"\`]" src --include=*.tsx --include=*.ts
```

Add an ESLint rule to stop regressions once a namespace is done:
`eslint-plugin-i18next`'s `no-literal-string`, scoped with `overrides` to the migrated
directories so it doesn't drown you in errors on day one.

---

## 7. The font problem — read before picking languages

**This is the single most likely thing to derail the project.** `index.html:67` loads
exactly four families:

```
Instrument Serif · Lora · Manrope · JetBrains Mono
```

None of them include Devanagari, Bengali, Tamil, Telugu, Arabic or CJK glyphs. Add Hindi
today and every Hindi character falls back to whatever the OS supplies — different on
Windows, macOS, Android and Linux, with different metrics and vertical rhythm. The
`font-serif` headings (used throughout the landing page and dashboard) would be worst hit,
because `Instrument Serif` is Latin-only and the fallback is typically an unstyled system
serif.

**Fix: load a script-matched font per locale and switch via a CSS custom property.**

```css
/* src/index.css */
@import url('https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400..800&display=swap');
@import url('https://fonts.googleapis.com/css2?family=Noto+Serif+Devanagari:wght@400..700&display=swap');

:root {
  --font-sans: 'Manrope', system-ui, sans-serif;
  --font-serif: 'Instrument Serif', 'Lora', serif;
}

:root:lang(hi), :root:lang(mr) {
  --font-sans: 'Noto Sans Devanagari', 'Manrope', system-ui, sans-serif;
  --font-serif: 'Noto Serif Devanagari', 'Lora', serif;
}
:root:lang(bn) { --font-sans: 'Noto Sans Bengali', 'Manrope', sans-serif; /* … */ }
:root:lang(ta) { --font-sans: 'Noto Sans Tamil',   'Manrope', sans-serif; /* … */ }
```

This works because §5.3 sets `document.documentElement.lang`. `index.css:274` already
resolves `font-family: var(--font-sans)`, so the plumbing exists.

**Load the script font only for locales that need it** — do not add five Noto families to
the global `@import`, or every English visitor pays for fonts they will never render.
Either inject the `<link>` on language change, or move to per-locale CSS files imported
dynamically.

**Then re-check the layout.** Devanagari and Bengali have taller ascenders/descenders than
Latin at the same `font-size`. Fixed-height elements will clip. Specifically re-test:
`StatsOverview` card titles (`truncate` at `text-xs`), the dock tooltips
(`IconButton.tsx:46`, `whitespace-nowrap`), and any `line-clamp-2`.

---

## 8. Plurals, interpolation and formatting

### 8.1 Plurals

English has 2 plural forms; Arabic has 6; Russian has 4; Japanese has 1. Never build a
plural by hand (`count === 1 ? 'task' : 'tasks'`). i18next uses `Intl.PluralRules`:

```jsonc
// en/tasks.json
{
  "pending_one":   "You have {{count}} pending task",
  "pending_other": "You have {{count}} pending tasks"
}
```

```tsx
t('tasks:pending', { count: tasks.length })
```

This matters concretely: `PriorityTasks.tsx:39` currently renders
`You have {tasks.length} pending tasks for today` — hardcoded plural, and wrong at
`count === 1`.

### 8.2 Dates

82 call sites already use `toLocaleDateString`/`Intl.*`. Most pass no locale, so they
follow the browser, which will disagree with the app's selected language the moment a
user picks Hindi in an `en-US` browser. **Pass the locale explicitly.**

For `date-fns` (4.1 is installed), pass the locale object:

```ts
import { format } from 'date-fns';
import { hi, enUS } from 'date-fns/locale';

const dateFnsLocales = { en: enUS, hi };
format(date, 'PP', { locale: dateFnsLocales[locale] ?? enUS });
```

Use format tokens like `PP`/`p` (locale-aware presets), **not** `dd/MM/yyyy` — a literal
pattern forces one culture's date order on everyone.

### 8.3 Numbers and currency

The 360 hardcoded `₹`/`$` occurrences deserve a decision, and it is a **product** decision,
not a formatting one:

- If prices stay INR-only, keep `₹` but format the digits per-locale:
  `new Intl.NumberFormat(locale, { style: 'currency', currency: 'INR' }).format(799)`.
  Note this yields `₹799.00` in `en-IN` and `799,00 ₹` in `de-DE` — the symbol moves,
  which is correct.
- If you later charge in local currency, that is a Razorpay/pricing change, far beyond
  i18n. **Translating the UI does not mean localising the price** — keep these separate.

Centralise it in one helper so the decision has a single place to change:

```ts
// src/utils/formatCurrency.ts
export const formatCurrency = (paise: number, locale: string) =>
  new Intl.NumberFormat(locale, { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })
    .format(paise / 100);
```

---

## 9. RTL (Arabic / Urdu) — cost it honestly

**546 physical direction classes, 0 logical ones.** That is the real number, and it is
why §3 puts RTL in its own phase.

Tailwind 4 supports logical properties, so the mechanical fix is a rename:

| Physical | Logical |
|---|---|
| `ml-4` / `mr-4` | `ms-4` / `me-4` |
| `pl-6` / `pr-6` | `ps-6` / `pe-6` |
| `left-0` / `right-0` | `start-0` / `end-0` |
| `text-left` / `text-right` | `text-start` / `text-end` |
| `border-l` / `border-r` | `border-s` / `border-e` |

Setting `document.documentElement.dir = 'rtl'` (already in §5.3) then flips everything
that uses logical properties automatically.

**What the rename does not fix, and what makes this a real project:**

- **Icons that encode direction.** `ChevronRight`, `ArrowRight` in "View All →" affordances
  must mirror. Flip with `rtl:rotate-180` or swap the component.
- **Framer Motion `x` offsets.** Slide-in panels animating `x: -100` slide from the wrong
  side. Every `x`/`translate-x` needs a sign flip under RTL, and `layoutId` transitions
  need re-checking.
- **The bottom dock** (`BottomDock.tsx`) is a horizontally-scrolled row; RTL scroll origin
  differs across browsers and is a classic source of bugs.
- **Charts.** Recharts axes do not mirror automatically.
- **Mixed-direction text.** An Arabic sentence containing "StudyAlone" or `25:00` needs
  bidi isolation (`<bdi>`) or the punctuation lands in the wrong place.

Do the physical→logical rename **early and incrementally anyway** — it is harmless in LTR,
it is mostly mechanical, and it means RTL is a decision rather than a rewrite later.

---

## 10. Routing and SEO

The landing page is the reason to do i18n at all, so do not let it be invisible to search
engines. **Use path-prefixed URLs:** `/hi/`, `/es/`, with unprefixed `/` = English.

Query strings (`?lang=hi`) and cookie-only switching are both poor for SEO — Google needs
a distinct, crawlable URL per language.

```tsx
// AppRoutes.tsx sketch — a prefix layout that syncs the param into i18next
<Route path=":lang?" element={<LocaleLayout />}>
  {/* existing routes unchanged underneath */}
</Route>
```

`LocaleLayout` reads the `:lang` param, validates it against `SUPPORTED_LOCALES`,
calls `setLocale` if it differs, and `<Navigate replace>`s to the unprefixed path for
`en` so there is exactly one canonical English URL.

Then, per page, emit:

```html
<html lang="hi">                                  <!-- §5.3 already handles this -->
<link rel="alternate" hreflang="en" href="https://studyalone.app/" />
<link rel="alternate" hreflang="hi" href="https://studyalone.app/hi/" />
<link rel="alternate" hreflang="x-default" href="https://studyalone.app/" />
```

`index.html` also carries `og:title` / `og:description` (lines 26-30) as static English.
Those need to become per-locale.

> **Caveat worth knowing up front.** This app is a client-rendered Vite SPA. Crawlers will
> execute JS and index it, but translated `<title>`/`<meta>` injected at runtime is weaker
> than server-rendered. If organic search in these languages is a real goal, the honest
> answer is that the landing page wants pre-rendering (`vite-plugin-ssg` or similar) per
> locale. That is a separate project — flagging it so it is a known trade-off rather than
> a surprise.

---

## 11. Backend

### 11.1 Store the preference

`backend/src/models/User.js` needs the field (near `country` at line 70):

```js
language: {
  type: String,
  enum: ['en', 'hi', 'bn', 'ta', 'es'],
  default: 'en',
},
```

Expose it on the existing user-preferences update route so §5.3's `PUT` works.

### 11.2 API error messages — send codes, not prose

There are ~100 `message:` strings in the backend, and they surface in the 263 frontend
toasts. **Do not translate them server-side for the UI.** Instead have the API return a
stable code and let the client translate it:

```js
// before
return res.status(429).json({ message: 'Too many requests, please try again later.' });

// after
return res.status(429).json({ code: 'RATE_LIMITED', message: 'Too many requests…' });
```

```tsx
toast.error(t(`errors:${err.code}`, { defaultValue: err.message }));
```

Keep `message` as the English fallback, so a code the frontend doesn't know yet still
shows something useful. This is better than server-side translation because the client
already knows the user's chosen language, while the server only knows what it was told.

The existing `CIRCUIT_OPEN` error handling in `errorMiddleware.js` already follows this
code-based shape — extend that pattern rather than inventing a second one.

### 11.3 Emails

`backend/src/utils/sendEmail.js` is the one place where the **server** must localise,
because there is no client. Read `user.language`, pick a template per locale, and fall
back to `en`. Set the email's `Content-Language` header.

### 11.4 AI-generated content

`llmService.js` has **no language handling at all** — every Gemini prompt is English, so
a Hindi user gets a fully translated UI wrapped around English AI output. That is a jarring
half-experience.

Thread the locale into the prompt:

```js
const LANGUAGE_NAMES = { en: 'English', hi: 'Hindi', bn: 'Bengali', ta: 'Tamil', es: 'Spanish' };
const instruction = `Respond entirely in ${LANGUAGE_NAMES[user.language] ?? 'English'}.`;
```

Two caveats to set expectations honestly: model quality varies by language and is
noticeably weaker for lower-resource languages, and **any cached AI responses must be keyed
by language** or a Hindi user will be served an English user's cached answer.

---

## 12. Testing

- **Unit** — add a small test-only i18n instance with `lng: 'en'` and the real `en`
  bundles, so existing tests that assert on English text keep passing unchanged.
- **Completeness (CI gate)** — a script that walks `locales/en/*.json` and fails the build
  if any other locale is missing a key, or has a key `en` does not. This is the single
  highest-value automated check; without it, translations silently rot.
- **Pseudo-locale** — add a dev-only `en-XA` that renders `Save` as `[Šàvé —————]`.
  It catches two classes of bug at once: strings that were never wrapped in `t()`
  (they stay plain English and jump out visually), and layouts that break on ~40% longer
  text. German and Tamil both run long; pseudo-locale finds those overflows before a
  translator does.
- **Visual** — extend `scripts/deep-ui-audit.mjs`, which already sweeps 22 routes × 4
  viewports. Add a locale dimension and keep its existing overflow assertion; text
  expansion is exactly what that check is good at catching.

---

## 13. Phased plan

| Phase | Work | Rough effort |
|---|---|---|
| 0 | Install deps, `src/i18n/*`, wire `main.tsx`, picker in settings + footer, `language` on User model | 1–2 days |
| 1 | Migrate `common` + `landing` to `t()`. Ship `en` + `hi`. Solve fonts (§7). | 3–5 days |
| 2 | `errors` namespace + backend error codes (§11.2) + the 263 toasts | 2–3 days |
| 3 | `dashboard`, `tasks`, `notes`, `rooms`, `settings` | 5–8 days |
| 4 | Dates/numbers/currency helpers (§8), 82 call sites | 1–2 days |
| 5 | URL prefixes + `hreflang` + per-locale meta (§10) | 2–3 days |
| 6 | CI completeness gate, pseudo-locale, audit script locale dimension | 1–2 days |
| 7 | Add Latin-script languages (`es`, `pt-BR`, `fr`…) — translation only | ~1 day each |
| 8 | *Optional* physical→logical class rename (546 sites), then RTL | 1–2 weeks |

Phases 0–2 deliver a genuinely bilingual public site — that is the milestone worth aiming
at first, because it is where the traffic is and it validates the whole pipeline before
the expensive app-wide migration in phase 3.

---

## 14. Pitfalls specific to this codebase

1. **`StrictMode` double-invokes effects.** `main.tsx` now has real `<StrictMode>`. If you
   put `changeLanguage()` in a `useEffect`, it fires twice in dev. Make it idempotent
   (guard on `i18n.resolvedLanguage === code`).
2. **Zustand stores outside React.** `useSettingsStore` and friends are read via
   `getState()` in places. Those cannot use the `useTranslation` hook — import the
   `i18n` singleton and call `i18n.t()`.
3. **`countryFlag` is not a language.** `User.js:71` defaults to `🇮🇳`. Country ≠ language
   (an Indian user may want English; a US user may want Hindi). Keep the two fields
   independent and never derive one from the other.
4. **The landing page has two implementations.** `LandingPage.tsx` and
   `LandingPageModern.tsx` both exist, with `LandingPageModern` on `/`. Translate the live
   one first and check whether the other is dead before spending effort on it — the same
   dead-code trap documented for the dashboard in `DASHBOARD_UI_UX_REVIEW.md` §2.
5. **Don't translate the brand.** "StudyAlone" stays "StudyAlone" in every locale. Keep it
   out of translatable strings, or a translator will localise it.
6. **`sr-only` text counts.** Screen-reader-only strings are user-facing; translate them.
7. **Service worker caching.** `main.tsx:28-45` registers `sw.js` in production. Make sure
   the locale JSON chunks are either versioned or excluded, or a user switching language
   can be served a stale bundle.

---

## 15. Definition of done for phase 1

- [ ] `/` and `/hi/` both render, fully translated, no English leaking on the landing page
- [ ] Language picker in settings modal **and** landing footer, showing native names
- [ ] Choice persists across reload for guests (localStorage) and across devices for
      signed-in users (server)
- [ ] `<html lang>` and `dir` correct on first paint, not just after switching
- [ ] Devanagari renders in Noto Serif/Sans Devanagari, not an OS fallback
- [ ] No layout overflow at 390px in either language (`deep-ui-audit.mjs` still reports
      `Total Overflow Bugs: 0`)
- [ ] CI fails if `hi` is missing a key present in `en`
- [ ] Existing test suites still pass unchanged
