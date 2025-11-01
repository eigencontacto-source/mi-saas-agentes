import { NextResponse } from "next/server";
import OpenAI from "openai";
import { createClient } from "@supabase/supabase-js";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request: Request) {
  try {
    const { description } = await request.json();

    if (!description) {
      return NextResponse.json(
        { error: "Description is required" },
        { status: 400 }
      );
    }

    console.log("🚀 Iniciando generación de agente con OpenAI...");
    console.log("📝 Descripción:", description);

    // Obtener el token de autenticación desde el header
    const authHeader = request.headers.get("authorization");

    if (!authHeader) {
      console.error("❌ No hay header de autorización");
      return NextResponse.json({ error: "No autenticado" }, { status: 401 });
    }

    const token = authHeader.replace("Bearer ", "");

    // Crear cliente de Supabase con el token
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

    console.log("✅ Cliente de Supabase creado");

    // Verificar autenticación
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      console.error("❌ Error de autenticación");
      return NextResponse.json({ error: "No autenticado" }, { status: 401 });
    }

    console.log("✅ Usuario autenticado:", user.id);

    // GENERAR CON OPENAI
    console.log("🤖 Llamando a OpenAI...");

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `Eres un experto en crear System Prompts para agentes conversacionales de IA.

Tu trabajo es tomar la descripción del usuario y generar:
1. name: Nombre corto y descriptivo del agente (máximo 50 caracteres)
2. description: Descripción breve y atractiva (máximo 150 caracteres)
3. personality: Descripción de la personalidad del agente (máximo 200 caracteres)
4. instructions: System Prompt detallado y profesional (máximo 2000 caracteres)

El System Prompt debe:
- Ser específico y detallado
- Definir claramente el rol y objetivo del agente
- Incluir el tono de voz y personalidad
- Especificar qué PUEDE hacer y qué NO PUEDE hacer
- Incluir ejemplos de cómo debe responder cuando sea relevante
- Estar escrito en el mismo idioma que la descripción del usuario

IMPORTANTE: Responde SOLO con un JSON válido en este formato exacto:
{
  "name": "Nombre del Agente",
  "description": "Breve descripción del agente",
  "personality": "Descripción de personalidad y tono",
  "instructions": "System Prompt completo y detallado"
}`,
        },
        {
          role: "user",
          content: description,
        },
      ],
      temperature: 0.7,
      response_format: { type: "json_object" },
    });

    const generatedContent = completion.choices[0].message.content;

    if (!generatedContent) {
      throw new Error("OpenAI no devolvió contenido");
    }

    console.log("✅ OpenAI respondió exitosamente");

    const parsed = JSON.parse(generatedContent);
    console.log("✅ JSON parseado correctamente");
    console.log("📋 Nombre generado:", parsed.name);

    // GUARDAR EN BASE DE DATOS
    console.log("💾 Insertando agente en base de datos...");

    const { data: agent, error: dbError } = await supabase
      .from("agents")
      .insert([
        {
          user_id: user.id,
          name: parsed.name,
          description: parsed.description,
          personality: parsed.personality,
          instructions: parsed.instructions,
          avatar_emoji: "🤖",
          ai_model: "gpt-4o-mini",
          temperature: 0.7,
          max_tokens: 1000,
        },
      ])
      .select()
      .single();

    if (dbError) {
      console.error("❌ Error BD:", dbError);
      throw new Error(`Error de base de datos: ${dbError.message}`);
    }

    console.log("✅ Agente guardado con ID:", agent.id);

    return NextResponse.json({
      success: true,
      agent,
      generated: parsed,
    });
  } catch (error: any) {
    console.error("❌ ERROR:", error.message);

    // Si el error es de OpenAI, dar más detalles
    if (error.status === 401) {
      return NextResponse.json(
        { error: "API Key de OpenAI inválida. Verifica tu .env.local" },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { error: error.message || "Error desconocido" },
      { status: 500 }
    );
  }
}
