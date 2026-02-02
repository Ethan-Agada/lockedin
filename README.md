# Locked In 🔐

A lightweight productivity app built with React Native (Expo) and Supabase that helps users capture tasks and use AI to generate suggested action plans and priority scores.

## Features

- ✨ **Task Management**: Add, edit, and complete tasks with title, description, due date, and estimated time
- 🤖 **AI Assist**: Get AI-powered suggestions for action steps and priority scores
- 🎯 **Priority Slider**: Adjust task priorities with a visual slider (0-100)
- 👁️ **Focus View**: Single-task focus mode for deep work
- 🔐 **Authentication**: Secure user accounts with Supabase Auth
- 📱 **Cross-Platform**: iOS, Android, and Web support

## Prerequisites

- Node.js (v18 or higher)
- Expo CLI
- Supabase account (free tier works)
- OpenAI API key (for AI features)

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to SQL Editor and run the migration from `supabase/migrations/001_initial_schema.sql`
3. Get your project URL and anon key from Project Settings → API

### 3. Configure Environment Variables

Create a `.env` file in the root directory:

```env
EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Note: Never commit your `.env` file to version control!

### 4. Start the App

```bash
npm start
```

Then choose your platform:
- Press `i` for iOS simulator
- Press `a` for Android emulator
- Press `w` for web browser

## Project Structure

```
app/
  (tabs)/
    tasks.tsx      # Main task list screen
    index.tsx      # Home screen
  focus/
    [id].tsx       # Focus view for individual tasks
  _layout.tsx      # Root layout with auth

components/
  auth-screen.tsx       # Login/signup screen
  task-item.tsx        # Individual task card
  focus-view.tsx       # Single task focus view
  priority-slider.tsx  # Priority adjustment slider
  ai-assist-modal.tsx  # AI planning modal

lib/
  supabase.ts      # Supabase client configuration
  auth.tsx         # Authentication context & hooks
  tasks.ts         # Task CRUD operations
```

## Development

### Database Schema

The app uses a single `tasks` table with the following fields:

- `id` (uuid): Primary key
- `user_id` (uuid): Foreign key to auth.users
- `title` (text): Task title
- `description` (text): Task description
- `due_at` (timestamp): Due date
- `estimated_minutes` (int): Time estimate
- `ai_plan` (jsonb): AI-generated action plan
- `ai_priority` (int): AI-suggested priority (0-100)
- `user_priority` (int): User-adjusted priority (0-100)
- `status` (enum): active | completed | archived
- `created_at`, `updated_at`: Timestamps

### Row Level Security

All tasks are protected by Row Level Security (RLS) policies ensuring users can only access their own tasks.

### AI Integration (Coming Soon)

The AI Assist feature currently returns mock data. To implement:

1. Create a Supabase Edge Function
2. Add OpenAI API key to function environment
3. Implement the prompt strategy from `brain/context.md`
4. Update `lib/tasks.ts` → `generateAIPlan()` function

## Tech Stack

- **Frontend**: React Native (Expo)
- **Routing**: Expo Router (file-based)
- **Backend**: Supabase (PostgreSQL, Auth, Edge Functions)
- **AI**: OpenAI GPT (via Edge Function)
- **State Management**: React Context + Hooks

## Roadmap

- [x] Basic task CRUD operations
- [x] Authentication with Supabase
- [x] Focus view and priority slider
- [x] UI components (TaskItem, FocusView, etc.)
- [ ] AI Edge Function implementation
- [ ] Offline sync improvements
- [ ] Task completion animations
- [ ] Analytics integration

## License

MIT

## Support

For issues and questions, please open a GitHub issue.
