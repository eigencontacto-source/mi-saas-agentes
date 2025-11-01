import { NextRequest } from "next/server";
import { createClient } from "@supabase/supabase-js";
import OpenAI from "openai";
import Anthropic from "@anthropic-ai/sdk";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

async function getUserAPIKey(
  userId: string,
  provider: string
): Promise<string | null> {
  const { data, error } = await supabase
    .from("user_api_keys")
    .select("api_key")
    .eq("user_id", userId)
    .eq("provider", provider)
    .eq("is_active", true)
    .single();

  if (error || !data) return null;
  return data.api_key;
}

export async function POST(request: NextRequest) {
  const encoder = new TextEncoder();

  try {
    const { agentId, message, conversationId } = await request.json();

    const authHeader = request.headers.get("authorization");
    if (!authHeader) {
      return new Response("Unauthorized", { status: 401 });
    }

    const token = authHeader.replace("Bearer ", "");
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser(token);

    if (authError || !user) {
      return new Response("Unauthorized", { status: 401 });
    }

    const { data: agent, error: agentError } = await supabase
      .from("agents")
      .select("*")
      .eq("id", agentId)
      .eq("user_id", user.id)
      .single();

    if (agentError || !agent) {
      return new Response("Agent not found", { status: 404 });
    }

    let provider = "openai";
    const model = agent.ai_model || agent.model;

    if (model.includes("claude")) {
      provider = "anthropic";
    } else if (model.includes("gemini")) {
      provider = "google";
    } else if (model.includes("llama") || model.includes("mixtral")) {
      provider = "groq";
    }

    const apiKey = await getUserAPIKey(user.id, provider);
    if (!apiKey) {
      return new Response(`No API key configured for ${provider}`, {
        status: 400,
      });
    }

    const { data: history } = await supabase
      .from("messages")
      .select("role, content")
      .eq("agent_id", agentId)
      .eq("conversation_id", conversationId)
      .order("created_at", { ascending: true })
      .limit(20);

    const messages: ChatMessage[] = [
      {
        role: "system",
        content: agent.instructions || agent.system_prompt,
      },
      ...(history || []),
      {
        role: "user",
        content: message,
      },
    ];

    await supabase.from("messages").insert({
      agent_id: agentId,
      user_id: user.id,
      conversation_id: conversationId,
      role: "user",
      content: message,
    });

    const stream = new ReadableStream({
      async start(controller) {
        let fullResponse = "";

        try {
          if (provider === "openai") {
            const openai = new OpenAI({ apiKey });
            const streamResponse = await openai.chat.completions.create({
              model,
              messages: messages.map((m) => ({
                role: m.role,
                content: m.content,
              })),
              temperature: agent.temperature || 0.7,
              max_tokens: agent.max_tokens || 1000,
              stream: true,
            });

            for await (const chunk of streamResponse) {
              const content = chunk.choices[0]?.delta?.content || "";
              if (content) {
                fullResponse += content;
                controller.enqueue(
                  encoder.encode(`data: ${JSON.stringify({ content })}\n\n`)
                );
              }
            }
          } else if (provider === "anthropic") {
            const anthropic = new Anthropic({ apiKey });
            const systemPrompt =
              messages.find((m) => m.role === "system")?.content || "";
            const conversationMessages = messages.filter(
              (m) => m.role !== "system"
            );

            const streamResponse = await anthropic.messages.stream({
              model,
              max_tokens: agent.max_tokens || 1000,
              system: systemPrompt,
              messages: conversationMessages.map((m) => ({
                role: m.role === "user" ? "user" : "assistant",
                content: m.content,
              })),
            });

            for await (const event of streamResponse) {
              if (
                event.type === "content_block_delta" &&
                event.delta.type === "text_delta"
              ) {
                const content = event.delta.text;
                fullResponse += content;
                controller.enqueue(
                  encoder.encode(`data: ${JSON.stringify({ content })}\n\n`)
                );
              }
            }
          } else {
            controller.enqueue(
              encoder.encode(
                `data: ${JSON.stringify({
                  content: "Provider not supported for streaming",
                })}\n\n`
              )
            );
            fullResponse = "Provider not supported for streaming";
          }

          await supabase.from("messages").insert({
            agent_id: agentId,
            user_id: user.id,
            conversation_id: conversationId,
            role: "assistant",
            content: fullResponse,
          });

          controller.enqueue(encoder.encode("data: [DONE]\n\n"));
          controller.close();
        } catch (error: any) {
          console.error("Streaming error:", error);
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({ error: error.message })}\n\n`
            )
          );
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (error: any) {
    console.error("Chat error:", error);
    return new Response(error.message, { status: 500 });
  }
}
