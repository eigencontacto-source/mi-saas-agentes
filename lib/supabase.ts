import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Exponer en window para debugging
if (typeof window !== "undefined") {
  (window as any).supabase = supabase;
}

// ============================================
// TIPOS
// ============================================

export interface Agent {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  personality: string;
  instructions: string;
  avatar_emoji: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  ai_model?: string;
  temperature?: number;
  max_tokens?: number;
  context_length?: number;
}

// ============================================
// AUTENTICACIÓN (SOLO CLIENTE)
// ============================================

export async function signUp(email: string, password: string, name: string) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: name } },
  });
  if (error) throw error;
  return data;
}

export async function signIn(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  if (error) throw error;
  return data;
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function getCurrentUser() {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

export async function getSession() {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  return session;
}

// ============================================
// FUNCIONES PARA AGENTES (SOLO CLIENTE)
// ============================================

export async function getAgents(): Promise<Agent[]> {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    console.log("No hay usuario autenticado");
    return [];
  }

  console.log("Buscando agentes para user:", user.id);

  const { data, error } = await supabase
    .from("agents")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error en getAgents:", error);
    return [];
  }

  console.log("Agentes obtenidos:", data?.length || 0);
  return data || [];
}

export async function getAgent(id: string): Promise<Agent | null> {
  const { data, error } = await supabase
    .from("agents")
    .select("*")
    .eq("id", id)
    .single();

  if (error) throw error;
  return data;
}

export async function createAgent(agent: {
  name: string;
  description?: string;
  personality: string;
  instructions: string;
  avatar_emoji?: string;
}) {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("No autenticado");
  }

  const { data, error } = await supabase
    .from("agents")
    .insert([
      {
        user_id: user.id,
        name: agent.name,
        description: agent.description || null,
        personality: agent.personality,
        instructions: agent.instructions,
        avatar_emoji: agent.avatar_emoji || "🤖",
        ai_model: "gpt-4o-mini",
        temperature: 0.7,
        max_tokens: 1000,
      },
    ])
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateAgent(id: string, updates: Partial<Agent>) {
  const { data, error } = await supabase
    .from("agents")
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteAgent(id: string) {
  const { error } = await supabase.from("agents").delete().eq("id", id);

  if (error) throw error;
}
