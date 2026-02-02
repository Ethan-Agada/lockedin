# Generate AI Plan Edge Function

This Supabase Edge Function calls OpenAI's GPT API to generate task action plans and priority scores.

## Setup

### 1. Deploy the Function

From your project root:

```bash
npx supabase functions deploy generate-ai-plan
```

### 2. Set Environment Variables

In your Supabase dashboard:

1. Go to Project Settings → Edge Functions
2. Add these secrets:
   - `OPENAI_API_KEY` - Your OpenAI API key
   - `SUPABASE_URL` - Your project URL
   - `SUPABASE_SERVICE_KEY` - Your service role key

### 3. Test the Function

```bash
curl -i --location --request POST \
  'https://YOUR_PROJECT.supabase.co/functions/v1/generate-ai-plan' \
  --header 'Authorization: Bearer YOUR_ANON_KEY' \
  --header 'Content-Type: application/json' \
  --data '{"task_id":"test","title":"Build a todo app","description":"Create a simple task management app"}'
```

## Response Format

```json
{
  "ai_plan": {
    "steps": [
      { "text": "Set up project structure", "minutes": 30 },
      { "text": "Implement authentication", "minutes": 45 }
    ],
    "total_minutes": 75
  },
  "ai_priority": 70
}
```

## Cost Considerations

- Uses GPT-4o-mini (cheapest GPT-4 model)
- Max 500 tokens response
- Temperature 0.7 for balanced creativity
- Consider rate limiting per user

## Error Handling

The function handles:

- Invalid OpenAI responses
- JSON parsing errors
- Missing environment variables
- CORS requests
