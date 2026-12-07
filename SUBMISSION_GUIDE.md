# SUBMISSION GUIDE — PART 2: TECHNOLOGY-ENHANCED TEACHING APPLICATION (CLO3)

Use this template to prepare your official assignment submission document. Replace all `[PLACEHOLDER]` sections with your team's real deployment URL, screenshots, Part 1 lesson plan alignment, original media details, group contributions, and references.

---

## 1. Application Access Information

- **Live Application URL (Vercel HTTPS):** `[INSERT YOUR DEPLOYED VERCEL URL HERE]`
- **Lecturer / Demo Account Email:** `[INSERT LECTURER DEMO EMAIL]`
- **Lecturer / Demo Account Password:** `[INSERT LECTURER DEMO PASSWORD]`
- **Student Test Account Email (optional):** `[INSERT STUDENT TEST EMAIL]`
- **Student Test Account Password (optional):** `[INSERT STUDENT TEST PASSWORD]`

### How to Access & Navigate
1. Open the application URL in Chrome, Safari, Edge, or any mobile browser.
2. Sign in using the provided **Lecturer / Demo** credentials.
3. On the **Student Dashboard**, open the published lesson to navigate through the five **5E Phases** (`Engage`, `Explore`, `Explain`, `Elaborate`, `Evaluate`).
4. Play the embedded audio and video materials, open/download the written learning files, complete the interactive practice/assessment quiz, and view the discussion forum.
5. *(Optional)* To install as a Progressive Web App (PWA):
   - **Android Chrome:** Menu (⋮) → **Install app**
   - **iOS Safari:** Share icon → **Add to Home Screen**

---

## 2. Screenshots of Main Sections

Insert screenshots captured from your deployed application below:

1. **Login Page:** `[Insert screenshot]`
2. **Student Dashboard:** `[Insert screenshot]`
3. **5E Lesson Environment (Engage–Evaluate):** `[Insert screenshot]`
4. **Audio & Video Players:** `[Insert screenshot]`
5. **Written Learning Resources (PDF/DOCX):** `[Insert screenshot]`
6. **Interactive Exercise & Assessment Feedback:** `[Insert screenshot]`
7. **Discussion Space:** `[Insert screenshot]`
8. **Admin Dashboard & Media Upload Interface:** `[Insert screenshot]`

---

## 3. Technological Tools Used

| Category | Tool / Technology | Purpose |
|---|---|---|
| **Frontend Framework** | Angular 22 (TypeScript, Standalone Components, Reactive Forms, Router) | Single-page application & responsive UI |
| **Icons & Styling** | Custom SCSS Design System + `@lucide/angular` | Warm Editorial Education visual identity |
| **PWA** | `@angular/service-worker` & Web App Manifest | Installable mobile/desktop web app & offline shell caching |
| **Backend & Database** | Supabase (PostgreSQL + Row Level Security) | Structured LMS schema, role-based access, server-side grading |
| **Authentication** | Supabase Auth | Secure email/password login and role separation |
| **Media Storage** | Supabase Storage (`learning-media` private bucket) | Hosting original audio, video, captions, and written resources |
| **Hosting** | Vercel | HTTPS deployment for desktop and mobile access |

---

## 4. Brief User Guide

### For Learners
1. **Sign In** with your learner or lecturer account.
2. **Select a Lesson** from the dashboard or the **Lessons** tab.
3. **Follow the 5E Stepper** (`1. Engage` through `5. Evaluate`), reading instructions and interacting with audio, video, and written files in each phase.
4. **Complete Activities & Assessments** directly in the browser—no external file uploads are required. Click **Submit Answers** to receive instant marks and question-by-question feedback.
5. **Participate in Discussions** under the **Discuss** tab to post reflections and reply to peers.

### For Administrators (TESL Team)
1. Sign in with an **Admin** account to access `/admin`.
2. Use **Lessons & 5E Phases** to enter your Part 1 lesson title, introduction, learning objectives, and 5E phase instructions/content.
3. Use **Audio Resources**, **Video Resources**, and **Written Resources** to upload your team's original media and associate each file with the correct lesson, 5E phase, and learning objective.
4. Use **Exercises & Quizzes** to create formative/summative questions, set passing scores, and write feedback explanations.
5. Use **Student Results** to review learner scores and **Discussions** to moderate posts.

---

## 5. Integration of Compulsory Components (LMS, Audio, Video, Written Files)

Describe your team's actual uploaded resources below before submission:

- **LMS Environment:** Structured around the 5E model with lesson introductions, learning objectives, learner instructions, progress tracking, discussions, and server-graded assessments.
- **Original Audio Material (min. 1):** `[Insert title, format (MP3/WAV), duration, lesson & 5E phase, and learning purpose]`
- **Original Instructional Video (min. 1):** `[Insert title, format (MP4/WebM), duration, lesson & 5E phase, and learning purpose]`
- **Written Learning Files (min. 2):**
  1. `[Insert Resource 1 title, category (e.g., Learner Notes), format (PDF/DOCX), and 5E phase]`
  2. `[Insert Resource 2 title, category (e.g., Worksheet / Rubric), format (PDF/DOCX), and 5E phase]`

---

## 6. Alignment with Part 1 Lesson Plan

Complete this table to show how each digital resource and activity aligns with your Part 1 lesson plan:

| 5E Phase | Part 1 Learning Objective | Digital Resource / Activity in Portal | Assessment / Evidence of Learning |
|---|---|---|---|
| **Engage** | `[From Part 1]` | `[e.g., Intro Video / Discussion Prompt]` | `[e.g., Discussion post]` |
| **Explore** | `[From Part 1]` | `[e.g., Audio Resource / Learner Notes]` | `[e.g., Guided questions]` |
| **Explain** | `[From Part 1]` | `[e.g., Mini Lecture / Reference Guide]` | `[e.g., Comprehension check]` |
| **Elaborate** | `[From Part 1]` | `[e.g., Interactive Practice Exercise]` | `[e.g., Auto-graded practice]` |
| **Evaluate** | `[From Part 1]` | `[e.g., Formative Assessment Quiz]` | `[e.g., Score, % & feedback]` |

---

## 7. Evidence of Assessment & Feedback Mechanisms

- **Automated Server-Side Scoring:** Assessments are graded via the `submit_assessment` PostgreSQL function, calculating `Marks obtained / Total marks × 100` and pass/review status without exposing answer keys prior to submission.
- **Question-by-Question Feedback:** Learners immediately see their submitted answer, the correct answer (when incorrect), marks awarded, and an instructor-authored explanation.
- **Attempt History:** Learners can review past attempts in **Progress & Guide**, and instructors/admins can inspect all submissions in **Admin → Student Results**.
- `[Insert screenshot of a graded assessment result and feedback screen here]`

---

## 8. Group Contribution Table

| No. | Student Name | Student ID | Assigned Role & Responsibilities | Contribution (%) |
|---|---|---|---|---|
| 1 | `[Member 1 Name]` | `[ID]` | `[e.g., LMS setup, 5E lesson content, audio recording]` | `[%]` |
| 2 | `[Member 2 Name]` | `[ID]` | `[e.g., Instructional video production & captions]` | `[%]` |
| 3 | `[Member 3 Name]` | `[ID]` | `[e.g., Written worksheets, learner notes & rubric]` | `[%]` |
| 4 | `[Member 4 Name]` | `[ID]` | `[e.g., Assessment design, testing & documentation]` | `[%]` |

---

## 9. References

List all academic, curriculum, and media references in APA 7th edition format:

- `[Insert Reference 1]`
- `[Insert Reference 2]`
- `[Insert Reference 3]`

---

## 10. AI-Use Declaration

Declare any generative AI tools used during software development, lesson drafting, or media preparation in accordance with university academic integrity guidelines:

- **Application Development:** `[Specify AI tools used, e.g., Antigravity coding assistant for Angular/Supabase scaffolding, and how outputs were reviewed and tested by the team.]`
- **Educational Content & Media:** `[State clearly which materials were created originally by the team and whether any AI tools were used for brainstorming, editing, or transcription.]`
