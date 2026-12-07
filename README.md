# English Learning Portal — Technology-Enhanced Teaching Application

An academic **Technology-Enhanced Teaching Application** built with **Angular 22**, **TypeScript**, **Supabase** (Auth, PostgreSQL, Storage, RLS), and **Angular PWA** for delivering structured 5E English language lessons, original audio/video/written learning materials, interactive exercises, server-graded assessments, and moderated discussions.

---

## Visual Design Direction

**Warm Editorial Education** — Sage Green (`#87977B`), Deep Forest (`#35483A`), Warm Ivory (`#F8F6F0`), Soft Cream (`#F0EDE3`), Muted Beige (`#DED8C9`), and Terracotta (`#C17D62`) accents, paired with `Lora` serif headings and `Inter` sans-serif interface typography.

---

## Core Features

### Student / Learner Experience (`/student`)
- **Welcoming Dashboard**: Personalised greeting, featured lesson progress bar, completed phases count, pending activities, recent assessment results, and clear submission instructions.
- **5E Lesson Environment**: Interactive 5-phase stepper (`Engage`, `Explore`, `Explain`, `Elaborate`, `Evaluate`) with learning objectives, phase instructions, and completion tracking.
- **Media & Written Resource Viewers**:
  - **Audio**: HTML5 audio player with collapsible transcript and listening instructions.
  - **Video**: Responsive HTML5 video player (`playsinline`) with optional WebVTT captions and viewing instructions.
  - **Written Resources**: Open PDF in new tab or download PDF/DOC/DOCX files via authenticated signed URLs.
- **Interactive Exercises & Assessments**: Supports Multiple Choice, True/False, Fill-in-the-Blank, and Matching questions, graded securely on the server with immediate score, percentage, and question-by-question feedback.
- **Discussions**: View lesson and general discussion topics, post comments, and reply to peers.
- **Progress & Profile**: Track module completion, review past assessment feedback, and update display name.

### Admin / Content Creator Experience (`/admin`)
- **Overview Dashboard**: Counts of total/published lessons, registered learners, audio/video/written resources, and assessment attempts.
- **Lessons & 5E Phase Management**: Create, edit, publish/unpublish, feature, and delete lessons; manage learning objectives; edit all five 5E phases.
- **Media Upload & Management**: Drag-and-drop uploads to a private Supabase Storage bucket (`learning-media`) with MIME type and 100 MB size validation, lesson/5E phase/objective association, metadata editing, file replacement, and deletion.
- **Exercises & Assessments**: Create practice exercises and graded assessments, configure passing score and retry policy, and manage questions with explanations and marks.
- **Discussion Moderation**: Create, pin, lock, and delete topics; moderate learner posts.
- **Student Results**: View all learner assessment attempts and inspect question-by-question responses.

---

## Security & Access Control

- **Supabase Authentication** with route guards (`authGuard`, `adminGuard`, `guestGuard`).
- **Row Level Security (RLS)** enforced in PostgreSQL across all 12 tables.
- **Role Protection**: New sign-ups always receive the `student` role via database trigger; learners cannot promote themselves.
- **Protected Answer Keys**: Students never have direct `SELECT` access to `exercise_questions.correct_answer` or `explanation`. Questions are fetched via `get_exercise_questions()` RPC and graded server-side via `submit_assessment()` RPC.
- **Private Media Storage**: All uploaded audio, video, captions, and written files are stored in a private `learning-media` bucket and served via short-lived signed URLs.

---

## Local Development Setup

### Prerequisites
- Node.js 20+ (tested on Node.js 22.23.5) and npm
- A Supabase project ([https://supabase.com](https://supabase.com))

### 1. Install Dependencies
```bash
npm install --legacy-peer-deps
```

### 2. Configure Supabase Backend
Follow [supabase/README.md](./supabase/README.md) to run:
1. `supabase/migrations/001_initial_schema.sql`
2. `supabase/migrations/002_rls_and_functions.sql`
3. `supabase/migrations/003_storage.sql`
4. *(Optional)* `supabase/seed.sql` (adds the clearly labelled `"English Language Learning — Demonstration Lesson"` starter data)

### 3. Configure Environment Variables
Copy `.env.example` for reference and set your **public** Supabase URL and Anon Key in `src/environments/environment.ts` (for local dev) or `public/env.js` (for static/Vercel deployment):
```js
window.__ENV__ = {
  SUPABASE_URL: 'https://your-project-ref.supabase.co',
  SUPABASE_ANON_KEY: 'your-supabase-anon-key'
};
```
> **Security Note**: Never place your Supabase `service_role` key in frontend code or `.env` files.

### 4. Run Locally
```bash
npm start
```
Open `http://localhost:4200`.

### 5. Build & Test
```bash
npm run build
npx ng test --watch=false
```

---

## Deploying to Vercel (HTTPS + PWA)

1. Push this repository to GitHub.
2. Import the repository in [Vercel](https://vercel.com).
3. `vercel.json` is preconfigured with `npm run build`, output directory `dist/english-learning-portal/browser`, and SPA rewrites.
4. Set your `SUPABASE_URL` and `SUPABASE_ANON_KEY` in `src/environments/environment.prod.ts` (or generate `public/env.js` during build).
5. Deploy! HTTPS is enabled automatically, allowing full PWA installation on Android Chrome and iOS Safari.

### Installing as a PWA
- **Android Chrome**: Open the deployed HTTPS URL → tap the browser menu (⋮) → **Install app** / **Add to Home screen**.
- **iOS Safari**: Open the deployed HTTPS URL → tap **Share** → **Add to Home Screen**.
