import { NextResponse } from "next/server";
import OpenAI from "openai";
import { createClient } from "@supabase/supabase-js";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request: Request) {
  try {
    const { agentId, message, conversationHistory } = await request.json();

    if (!agentId || !message) {
      return NextResponse.json(
        { error: "Agent ID and message are required" },
        { status: 400 }
      );
    }

    console.log("💬 Nueva consulta al agente:", agentId);
    console.log("📝 Mensaje:", message);

    // Obtener token de autenticación
    const authHeader = request.headers.get("authorization");

    if (!authHeader) {
      return NextResponse.json({ error: "No autenticado" }, { status: 401 });
    }

    // Crear cliente de Supabase
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        global: {
          headers: {
            Authorization: authHeader,
          },
        },
      }
    );

    // Verificar autenticación
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "No autenticado" }, { status: 401 });
    }

    // Obtener el agente de la base de datos
    const { data: agent, error: agentError } = await supabase
      .from("agents")
      .select("*")
      .eq("id", agentId)
      .single();

    if (agentError || !agent) {
      console.error("❌ Agente no encontrado:", agentError);
      return NextResponse.json(
        { error: "Agente no encontrado" },
        { status: 404 }
      );
    }

    console.log("✅ Agente encontrado:", agent.name);
    console.log("🤖 Usando modelo:", agent.ai_model || "gpt-4o-mini");

    // Preparar mensajes para OpenAI
    const messages: any[] = [
      {
        role: "system",
        content: agent.instructions,
      },
    ];

    // Agregar historial de conversación si existe
    if (conversationHistory && conversationHistory.length > 0) {
      messages.push(...conversationHistory);
    }

    // Agregar mensaje del usuario
    messages.push({
      role: "user",
      content: message,
    });

    console.log(
      "🤖 Llamando a OpenAI con modelo:",
      agent.ai_model || "gpt-4o-mini"
    );

    // Llamar a OpenAI con el modelo configurado
    const completion = await openai.chat.completions.create({
      model: agent.ai_model || "gpt-4o-mini",
      messages: messages,
      temperature: agent.temperature || 0.7,
      max_tokens: agent.max_tokens || 1000,
    });

    const assistantMessage = completion.choices[0].message.content;

    console.log("✅ Respuesta generada");

    return NextResponse.json({
      success: true,
      response: assistantMessage,
      agent: {
        id: agent.id,
        name: agent.name,
        avatar_emoji: agent.avatar_emoji,
        model: agent.ai_model || "gpt-4o-mini",
      },
    });
  } catch (error: any) {
    console.error("❌ ERROR en chat:", error.message);

    return NextResponse.json(
      { error: error.message || "Error al generar respuesta" },
      { status: 500 }
    );
  }
}
