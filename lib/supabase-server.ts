import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

export async function createServerSupabaseClient() {
  const cookieStore = await cookies();

  // Obtener las cookies de autenticación de Supabase
  const allCookies = cookieStore.getAll();

  // Buscar cookies que empiecen con 'sb-'
  const accessToken = allCookies.find(
    (cookie) =>
      cookie.name.includes("access-token") ||
      cookie.name.includes("access_token")
  )?.value;

  const refreshToken = allCookies.find(
    (cookie) =>
      cookie.name.includes("refresh-token") ||
      cookie.name.includes("refresh_token")
  )?.value;

  const supabase = createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      auth: {
        persistSession: false,
      },
      global: {
        headers: accessToken
          ? {
              Authorization: `Bearer ${accessToken}`,
            }
          : {},
      },
    }
  );

  // Si hay tokens, establecer la sesión
  if (accessToken && refreshToken) {
    await supabase.auth.setSession({
      access_token: accessToken,
      refresh_token: refreshToken,
    });
  }

  return supabase;
}
