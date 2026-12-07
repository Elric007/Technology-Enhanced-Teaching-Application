# Supabase Backend Setup Guide

## 1. Create a Supabase Project
1. Go to [https://supabase.com](https://supabase.com) and create a new project.
2. Note your **Project URL** and **Anon (public) key** from **Settings → API**.
   - Never expose the `service_role` key in Angular or any frontend file.

## 2. Run Database Migrations
Open the **SQL Editor** in your Supabase Dashboard and execute the files in order:
1. `supabase/migrations/001_initial_schema.sql` — Creates all tables, constraints, indexes, and triggers.
2. `supabase/migrations/002_rls_and_functions.sql` — Enables Row Level Security, creates the signup profile trigger, and installs the server-side grading RPCs (`get_exercise_questions`, `submit_assessment`, `get_attempt_details`).
3. `supabase/migrations/003_storage.sql` — Creates the private `learning-media` storage bucket and admin/student storage policies.
4. *(Optional)* `supabase/seed.sql` — Inserts the clearly labelled `"English Language Learning — Demonstration Lesson"` starter data.

## 3. Provision Initial Administrator & Lecturer Accounts
New users who sign up through the app always receive the `student` role automatically.
To promote your team's initial administrator:
1. Sign up via the app's **Register** tab (or create the user in **Supabase Auth → Users**).
2. Run in the **SQL Editor**:
```sql
UPDATE public.profiles
SET role = 'admin'
WHERE email = 'your-admin-email@example.com';
```

To create a restricted **Lecturer / Demo** account:
1. Create the user in **Supabase Auth → Users** (e.g., `lecturer@example.com`).
2. Optionally set their role to `'lecturer'` (which has student-level read/learning access without admin write privileges):
```sql
UPDATE public.profiles
SET role = 'lecturer', full_name = 'Course Lecturer'
WHERE email = 'lecturer@example.com';
```
