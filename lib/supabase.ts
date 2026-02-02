import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || "";

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// Database types
export interface Task {
  id: string;
  user_id: string;
  title: string;
  description?: string;
  due_at?: string;
  estimated_minutes?: number;
  ai_plan?: {
    steps: Array<{ text: string; minutes: number }>;
    total_minutes: number;
  };
  ai_priority?: number;
  user_priority?: number;
  status: "active" | "completed" | "archived";
  color?: string;
  created_at: string;
  updated_at: string;
}

export interface AIPlanResponse {
  steps: Array<{ text: string; minutes: number }>;
  total_minutes: number;
  priority: number;
}
