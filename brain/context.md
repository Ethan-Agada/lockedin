## Project Overview

**Name:** Locked in (working title)

**Vision:** A lightweight productivity app (React Native + Expo + Supabase) that helps users capture single tasks and use a built-in AI assistant (GPT) to generate suggested steps and a priority score. Users can adjust the AI-suggested priority with a slider and edit the AI's suggested plan.

**Target users:** Busy knowledge workers and students who prefer a single-task focus and want AI help breaking down tasks and prioritizing them.

---

## Core Features

- Add / edit / delete to-dos (title, description, due date, estimated time)
- Single-task focus view (one task visible at a time)
- **AI Assist** button per task that:
  - Sends task text to GPT and requests: suggested steps, estimated time, and a priority score (0–100)
  - Returns a short action plan and a numeric priority
- Priority slider that shows AI-suggested priority; user may override it
- A smooth clean slash animation when a to-do is done
- Task metadata stored in Supabase (Postgres) for sync across devices
- Simple onboarding and offline-first support (local cache + sync)

---

## User Stories

1. **As a user**, I can create a task so I can remember something I need to do.
2. **As a user**, I can ask the AI to suggest an action plan for a task so I can start immediately.
3. **As a user**, I can accept or modify the AI's priority using a slider.
4. **As a user**, I can view a single task in focus mode and mark it done.

---

## Tech Stack

- Frontend: React Native (Expo managed workflow)
- Backend & DB: Supabase (Postgres, Auth, Storage)
- AI: OpenAI / GPT (server-side relay via Supabase Functions or a small serverless endpoint)
- Analytics: optional (Supabase + Segment / PostHog)
- CI / CD: GitHub Actions -> EAS (Expo Application Services) / Play Store / App Store

---

## Data Model (Supabase)

**tasks** table

- id (uuid, pk)
- user_id (uuid, fk -> auth.users)
- title (text)
- description (text)
- due_at (timestamp, nullable)
- estimated_minutes (int, nullable)
- ai_plan (jsonb, nullable) — `{ steps: [..], total_estimate_minutes: X }`
- ai_priority (int, nullable) — 0..100 suggested by GPT
- user_priority (int, nullable) — 0..100 final value controlled by slider
- status (enum: active, completed, archived)
- created_at, updated_at

**audits / logs** (optional)

- id, task_id, event_type, payload (jsonb), created_at

---

## API / Function Endpoints

- `POST /rpc/generate_ai_plan` — accepts `{ task_id, title, description, user_context }` and returns `{ ai_plan, ai_priority }`.
  - Implementation: Supabase Edge Function or serverless endpoint that calls OpenAI API with a controlled prompt.
- `PATCH /tasks/:id` — update task fields (title, description, user_priority)
- `GET /tasks?user_id=...` — list tasks for user

---

## AI Prompting Strategy (example)

**System:** You are an assistant that converts short task descriptions into a compact step-by-step plan and a priority score (0-100). Prioritize clarity and brevity.

**User prompt template:**

```
Task title: {title}
Task description: {description}
User context: {optional context}
Return JSON: { steps: [{text, minutes}], total_minutes: N, priority: P }
```

- Validate outputs on server: ensure `priority` is integer 0..100 and `steps` is an array.
- Sanitize model outputs before saving to DB.

---

## UX / UI Components

- `TaskList` — simple vertical list; each item shows title and user_priority
- `TaskItem` — compact view with AI Assist button
- `FocusView` — single task, large text, steps (AI), priority slider, complete button
- `AiAssistModal` — shows loading -> result (plan + priority) -> accept / copy to task
- `PrioritySlider` — numeric display + slider (0–100)

Wireframe notes: mobile-first, big tap targets, accessible font sizes, dark/light modes.

---

## Priority & Roadmap (MVP)

**MVP (1–2 weeks)**

1. Basic CRUD tasks with Supabase auth
2. Focus view + priority slider UI
3. Serverless function to relay prompt to GPT and return JSON
4. Save `ai_plan` and `ai_priority` to DB and show in UI

**M2**

- Offline sync improvements
- Task suggestions and templates
- Analytics + A/B testing for AI prompt variations

---

## Environment Variables (example)

- `SUPABASE_URL`
- `SUPABASE_ANON_KEY` (only for client; use row-level security)
- `SUPABASE_SERVICE_KEY` (server-only)
- `OPENAI_API_KEY` (server-only)
- `EXPO_PUBLIC_*` for public config

---

## Security Notes

- Never call OpenAI API directly from the mobile client (expose keys). Use a serverless function or Supabase Edge Function.
- Use Supabase RLS policies so users can only access their own tasks.
- Rate-limit AI endpoint per user to avoid abuse and control cost.

---

## Example SQL (create tasks table)

```sql
create table public.tasks (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id),
  title text not null,
  description text,
  due_at timestamptz,
  estimated_minutes int,
  ai_plan jsonb,
  ai_priority int,
  user_priority int,
  status text default 'active',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
```

---

## Next steps / To do for me

- Create Supabase project and run SQL migration above
- Scaffold Expo app (`expo init`) and add `@supabase/supabase-js`
- Implement auth + tasks CRUD
- Implement Edge Function for AI relay and test a few prompt templates
- Build FocusView and PrioritySlider, wire up AI Assist flow

---

If you'd like, I can also generate:

- a `README.md` based on this context,
- seed SQL with sample tasks,
- or a small prototype React Native file (FocusView) to drop into the app.

---

_File generated: context.md — created as a project reference._
