import { supabase } from "./supabase";

export interface UserAPIKey {
  id: string;
  user_id: string;
  provider: "openai" | "anthropic" | "google" | "groq";
  api_key: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export type Provider = "openai" | "anthropic" | "google" | "groq";

// Obtener todas las API keys del usuario
export async function getUserAPIKeys(): Promise<UserAPIKey[]> {
  const { data, error } = await supabase
    .from("user_api_keys")
    .select("*")
    .eq("is_active", true);

  if (error) {
    console.error("Error obteniendo API keys:", error);
    return [];
  }

  return data || [];
}

// Obtener una API key específica por proveedor
export async function getAPIKeyByProvider(
  provider: Provider
): Promise<string | null> {
  const { data, error } = await supabase
    .from("user_api_keys")
    .select("api_key")
    .eq("provider", provider)
    .eq("is_active", true)
    .single();

  if (error || !data) {
    return null;
  }

  return data.api_key;
}

// Guardar o actualizar una API key
export async function saveAPIKey(
  provider: Provider,
  apiKey: string
): Promise<void> {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Usuario no autenticado");
  }

  // Intentar actualizar primero
  const { data: existing } = await supabase
    .from("user_api_keys")
    .select("id")
    .eq("user_id", user.id)
    .eq("provider", provider)
    .single();

  if (existing) {
    // Actualizar
    const { error } = await supabase
      .from("user_api_keys")
      .update({
        api_key: apiKey,
        updated_at: new Date().toISOString(),
      })
      .eq("id", existing.id);

    if (error) throw error;
  } else {
    // Insertar nuevo
    const { error } = await supabase.from("user_api_keys").insert([
      {
        user_id: user.id,
        provider,
        api_key: apiKey,
      },
    ]);

    if (error) throw error;
  }
}

// Eliminar una API key
export async function deleteAPIKey(provider: Provider): Promise<void> {
  const { error } = await supabase
    .from("user_api_keys")
    .delete()
    .eq("provider", provider);

  if (error) throw error;
}

// Verificar qué proveedores tiene configurados el usuario
export async function getConfiguredProviders(): Promise<Provider[]> {
  const keys = await getUserAPIKeys();
  return keys.map((k) => k.provider);
}
