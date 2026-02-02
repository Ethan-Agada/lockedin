# Locked In - Setup Guide

## Current Status ✅

The app foundation is complete! Here's what's been built:

### ✅ Completed

1. **Authentication System**

   - Sign up / Sign in with Supabase Auth
   - Protected routes with user checking
   - Auth context and hooks

2. **Task Management**

   - Create, read, update, delete tasks
   - Active tasks list with priority sorting
   - Task completion flow

3. **UI Components**

   - `AuthScreen`: Login/signup interface
   - `TaskItem`: Task card with AI Assist button
   - `FocusView`: Single-task deep focus mode
   - `PrioritySlider`: Visual priority adjustment (0-100)
   - `AIAssistModal`: Modal for AI plan generation

4. **Database Schema**

   - SQL migration file ready to run in Supabase
   - Row Level Security policies configured
   - Updated_at trigger for timestamps

5. **Navigation**
   - Tabs-based navigation
   - Focus view routing
   - Modal presentations

## Next Steps 🚀

### Immediate: Set Up Supabase

1. **Create Supabase Project**

   - Go to https://supabase.com
   - Create a new project
   - Wait for provisioning (takes ~2 minutes)

2. **Run Database Migration**

   - Go to SQL Editor in your Supabase dashboard
   - Copy the contents of `supabase/migrations/001_initial_schema.sql`
   - Paste and run it
   - Verify the `tasks` table was created

3. **Get API Keys**
   - Go to Project Settings → API
   - Copy the Project URL
   - Copy the `anon` public key
   - Create a `.env` file in the project root:

```bash
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

4. **Test the App**
   ```bash
   npm start
   ```
   - Create a test account
   - Add a task
   - Try the AI Assist (currently returns mock data)

### Phase 2: Implement AI Assistant

The AI feature currently returns mock data. To make it real:

1. **Create Supabase Edge Function**

   ```bash
   npx supabase functions new generate-ai-plan
   ```

2. **Implement OpenAI Integration**

   - Add your OpenAI API key
   - Use the prompt from `brain/context.md`
   - Return structured JSON matching the Task schema

3. **Update `lib/tasks.ts`**
   - Replace the mock `generateAIPlan()` function
   - Call the Edge Function endpoint
   - Handle errors gracefully

### Phase 3: Polish & Enhancements

- [ ] Add pull-to-refresh on task list
- [ ] Implement swipe-to-complete gestures
- [ ] Add task completion celebration animation
- [ ] Implement due date reminder notifications
- [ ] Add dark mode polish
- [ ] Add haptic feedback for key actions
- [ ] Implement task templates
- [ ] Add task recurrence

## File Structure

```
locked-in/
├── app/
│   ├── (tabs)/
│   │   ├── tasks.tsx       ← Main task list
│   │   └── _layout.tsx      ← Tab navigation
│   ├── focus/
│   │   └── [id].tsx        ← Single task focus view
│   └── _layout.tsx          ← Root layout + auth
├── components/
│   ├── auth-screen.tsx     ← Login/signup
│   ├── task-item.tsx       ← Task card
│   ├── focus-view.tsx      ← Focus mode UI
│   ├── priority-slider.tsx ← Priority slider
│   └── ai-assist-modal.tsx ← AI modal
├── lib/
│   ├── supabase.ts         ← Supabase client
│   ├── auth.tsx            ← Auth context
│   └── tasks.ts            ← Task CRUD operations
└── supabase/
    └── migrations/
        └── 001_initial_schema.sql
```

## Testing

Once Supabase is configured:

1. Sign up with a test account
2. Create a few tasks
3. Tap a task to enter Focus View
4. Try the AI Assist button (currently mock data)
5. Adjust the priority slider
6. Complete a task

## Troubleshooting

**Issue**: "Invalid API key" error

- Check your `.env` file has correct values
- Restart the Expo dev server

**Issue**: Tasks not loading

- Verify RLS policies are enabled in Supabase
- Check browser console for errors
- Verify you're signed in

**Issue**: Auth not working

- Check Supabase project is active
- Verify email confirmation is enabled (or disabled in dev)
- Check auth URL configuration

## Need Help?

- Check Supabase docs: https://supabase.com/docs
- Check Expo docs: https://docs.expo.dev
- Review the `brain/context.md` for product specs

---

Good luck building! 🚀
