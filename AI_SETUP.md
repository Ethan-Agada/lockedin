# AI Assistant Setup Guide

The AI functionality is now implemented! Here's how to deploy it.

## Quick Start

### 1. Install Supabase CLI

```bash
npm install -g supabase
```

### 2. Login to Supabase

```bash
supabase login
```

This will open your browser to authenticate.

### 3. Link Your Project

```bash
# Link to your remote Supabase project
supabase link --project-ref YOUR_PROJECT_REF

# OR if you prefer to stay local first:
# supabase init
```

To find your project ref:

1. Go to https://app.supabase.com
2. Select your project
3. The project ref is in the URL: `https://app.supabase.com/project/YOUR_PROJECT_REF`

### 4. Deploy the Function

```bash
supabase functions deploy generate-ai-plan
```

### 5. Set Environment Secrets

In your Supabase dashboard:

1. Go to Project Settings → Edge Functions
2. Add secrets:
   - `OPENAI_API_KEY` - Get from https://platform.openai.com/api-keys
   - `SUPABASE_URL` - Your project URL (from API settings)
   - `SUPABASE_SERVICE_KEY` - From Project Settings → API → service_role key

Or via CLI:

```bash
supabase secrets set OPENAI_API_KEY=sk-... SUPABASE_URL=https://... SUPABASE_SERVICE_KEY=...
```

## Testing

### Test in the App

1. Make sure you have the `.env` file set up with your Supabase credentials
2. Start the app: `npm start`
3. Create a task
4. Tap "AI Assist" - it should now generate real plans!

### Test the Function Directly

```bash
curl -i --location --request POST \
  'https://YOUR_PROJECT.supabase.co/functions/v1/generate-ai-plan' \
  --header 'Authorization: Bearer YOUR_ANON_KEY' \
  --header 'Content-Type: application/json' \
  --data '{
    "task_id": "test-123",
    "title": "Build a todo app",
    "description": "Create a task management application with React Native"
  }'
```

## Cost Estimation

Using GPT-4o-mini (~$0.15 per 1M input tokens):

- ~100 tokens per request
- Cost: ~$0.00001 per AI plan
- 10,000 plans = $0.15
- Very affordable for testing!

To reduce costs further:

- Add rate limiting (max requests per user per day)
- Cache common task patterns
- Use cheaper models for simple tasks

## Troubleshooting

**Issue:** "Edge function not available"

- Make sure you deployed the function: `supabase functions deploy generate-ai-plan`
- Check function logs in Supabase dashboard

**Issue:** "OPENAI_API_KEY is not set"

- Add the secret in Project Settings → Edge Functions → Secrets
- Or via CLI: `supabase secrets set OPENAI_API_KEY=sk-...`

**Issue:** CORS errors

- The function handles CORS automatically
- Make sure you're using the anon key in authorization header

**Issue:** Slow responses

- Consider caching AI plans in the database
- Add a loading state with better UX
- Implement request deduplication

## Next Steps

Once the AI is working, consider:

- [ ] Add rate limiting per user
- [ ] Cache AI responses for similar tasks
- [ ] Add user context (all tasks) for better prioritization
- [ ] A/B test different prompts
- [ ] Track AI usage analytics

## Alternative: Quick Mock Mode

If you don't want to set up OpenAI yet, the app gracefully falls back to mock data. Just skip the deployment steps above - the AI Assist button will still work with sample data!
