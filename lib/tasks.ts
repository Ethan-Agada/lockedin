import { supabase, Task } from "./supabase";

export async function getAllTasks(userId: string): Promise<Task[]> {
  const { data, error } = await supabase
    .from("tasks")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function getActiveTasks(userId: string): Promise<Task[]> {
  const { data, error } = await supabase
    .from("tasks")
    .select("*")
    .eq("user_id", userId)
    .eq("status", "active")
    .order("user_priority", { ascending: false, nullsLast: true })
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function getTask(taskId: string): Promise<Task | null> {
  const { data, error } = await supabase
    .from("tasks")
    .select("*")
    .eq("id", taskId)
    .single();

  if (error) throw error;
  return data;
}

export async function createTask(task: {
  title: string;
  description?: string;
  due_at?: string;
  estimated_minutes?: number;
}): Promise<Task> {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error("Not authenticated");

  const { data, error } = await supabase
    .from("tasks")
    .insert({
      user_id: user.id,
      ...task,
      status: "active",
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateTask(
  taskId: string,
  updates: Partial<Task>
): Promise<Task> {
  const { data, error } = await supabase
    .from("tasks")
    .update(updates)
    .eq("id", taskId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteTask(taskId: string): Promise<void> {
  const { error } = await supabase.from("tasks").delete().eq("id", taskId);

  if (error) throw error;
}

export async function completeTask(taskId: string): Promise<Task> {
  return updateTask(taskId, { status: "completed" });
}

export async function generateAIPlan(
  taskId: string,
  title: string,
  description?: string
): Promise<{ plan: Task["ai_plan"]; priority: number }> {
  const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error("Supabase credentials not configured");
  }

  try {
    const response = await fetch(
      `${supabaseUrl}/functions/v1/generate-ai-plan`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${supabaseAnonKey}`,
        },
        body: JSON.stringify({
          task_id: taskId,
          title,
          description,
        }),
      }
    );

    if (!response.ok) {
      const errorData = await response
        .json()
        .catch(() => ({ error: "Unknown error" }));
      throw new Error(
        errorData.error || `HTTP error! status: ${response.status}`
      );
    }

    const data = await response.json();
    return {
      plan: data.ai_plan,
      priority: data.ai_priority,
    };
  } catch (error) {
    // Fallback to mock data if edge function is not deployed
    console.warn("Edge function not available, using mock data:", error);
    return {
      plan: {
        steps: [
          { text: "Research and gather information", minutes: 30 },
          { text: "Create initial draft", minutes: 45 },
          { text: "Review and refine", minutes: 30 },
        ],
        total_minutes: 105,
      },
      priority: 65,
    };
  }
}
