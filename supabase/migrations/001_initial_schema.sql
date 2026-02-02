-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Create tasks table
create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  title text not null,
  description text,
  due_at timestamptz,
  estimated_minutes int,
  ai_plan jsonb,
  ai_priority int check (ai_priority >= 0 and ai_priority <= 100),
  user_priority int check (user_priority >= 0 and user_priority <= 100),
  status text default 'active' not null check (status in ('active', 'completed', 'archived')),
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- Enable Row Level Security
alter table public.tasks enable row level security;

-- Create policies
-- Users can only see their own tasks
create policy "Users can view own tasks"
  on public.tasks
  for select
  using (auth.uid() = user_id);

-- Users can insert their own tasks
create policy "Users can insert own tasks"
  on public.tasks
  for insert
  with check (auth.uid() = user_id);

-- Users can update their own tasks
create policy "Users can update own tasks"
  on public.tasks
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Users can delete their own tasks
create policy "Users can delete own tasks"
  on public.tasks
  for delete
  using (auth.uid() = user_id);

-- Create updated_at trigger
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger set_updated_at
  before update on public.tasks
  for each row
  execute function public.handle_updated_at();

-- Create index for faster queries
create index tasks_user_id_idx on public.tasks(user_id);
create index tasks_status_idx on public.tasks(status);

