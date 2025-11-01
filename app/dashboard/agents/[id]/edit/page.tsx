"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { getAgent, updateAgent, Agent } from "@/lib/supabase";
import ModelSelector from "@/components/ModelSelector";
import { getModelById } from "@/lib/ai-models";

export default function EditAgentPage() {
  const router = useRouter();
  const params = useParams();
  const agentId = params.id as string;

  const [agent, setAgent] = useState<Agent | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Estados del formulario
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [personality, setPersonality] = useState("");
  const [instructions, setInstructions] = useState("");
  const [avatarEmoji, setAvatarEmoji] = useState("🤖");
  const [isActive, setIsActive] = useState(true);
  const [aiModel, setAiModel] = useState("gpt-4o-mini");
  const [temperature, setTemperature] = useState(0.7);
  const [maxTokens, setMaxTokens] = useState(1000);

  // Lista de emojis
  const emojis = [
    "🤖",
    "👨‍💼",
    "👩‍💼",
    "🧑‍💻",
    "👨‍🔬",
    "👩‍🏫",
    "💼",
    "🎯",
    "⚡",
    "🚀",
    "💡",
    "🎨",
    "🏥",
    "💊",
    "🦷",
    "👨‍⚕️",
    "🍔",
    "🍕",
  ];

  useEffect(() => {
    loadAgent();
  }, [agentId]);

  async function loadAgent() {
    try {
      const agentData = await getAgent(agentId);

      if (!agentData) {
        alert("Agente no encontrado");
        router.push("/dashboard");
        return;
      }

      setAgent(agentData);
      setName(agentData.name);
      setDescription(agentData.description || "");
      setPersonality(agentData.personality);
      setInstructions(agentData.instructions);
      setAvatarEmoji(agentData.avatar_emoji);
      setIsActive(agentData.is_active);
      setAiModel((agentData as any).ai_model || "gpt-4o-mini");
      setTemperature((agentData as any).temperature || 0.7);
      setMaxTokens((agentData as any).max_tokens || 1000);
    } catch (error) {
      console.error("Error cargando agente:", error);
      alert("Error al cargar el agente");
      router.push("/dashboard");
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    setSaving(true);
    setError("");

    if (!name.trim()) {
      setError("El nombre es requerido");
      setSaving(false);
      return;
    }

    if (!personality.trim()) {
      setError("La personalidad es requerida");
      setSaving(false);
      return;
    }

    if (!instructions.trim()) {
      setError("Las instrucciones son requeridas");
      setSaving(false);
      return;
    }

    try {
      await updateAgent(agentId, {
        name: name.trim(),
        description: description.trim() || null,
        personality: personality.trim(),
        instructions: instructions.trim(),
        avatar_emoji: avatarEmoji,
        is_active: isActive,
        ai_model: aiModel,
        temperature: temperature,
        max_tokens: maxTokens,
      } as any);

      alert("¡Agente actualizado exitosamente! ✅");
      router.push("/dashboard");
    } catch (err: any) {
      console.error("Error al actualizar:", err);
      setError(err.message || "Error al actualizar el agente");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Cargando...</div>
      </div>
    );
  }

  if (!agent) {
    return null;
  }

  const selectedModelData = getModelById(aiModel);

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Barra de navegación */}
      <nav className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-4">
              <Link href="/dashboard">
                <Button variant="ghost">← Volver al Dashboard</Button>
              </Link>
              <div className="text-2xl">{avatarEmoji}</div>
              <h1 className="text-xl font-semibold">Editar Agente</h1>
            </div>
          </div>
        </div>
      </nav>

      {/* Contenido principal */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card className="p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Avatar Emoji */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-3">
                Avatar del Agente
              </label>
              <div className="flex gap-2 flex-wrap">
                {emojis.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => setAvatarEmoji(emoji)}
                    className={`text-4xl p-3 rounded-lg transition-all ${
                      avatarEmoji === emoji
                        ? "bg-blue-100 ring-2 ring-blue-500 scale-110"
                        : "bg-slate-100 hover:bg-slate-200"
                    }`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>

            {/* Estado activo/inactivo */}
            <div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="w-4 h-4"
                />
                <span className="text-sm font-medium text-slate-700">
                  Agente activo
                </span>
              </label>
              <p className="text-xs text-slate-500 mt-1">
                Los agentes inactivos no pueden recibir consultas
              </p>
            </div>

            {/* Selector de Modelo de IA */}
            <ModelSelector selectedModel={aiModel} onSelect={setAiModel} />

            {/* Configuración avanzada */}
            <Card className="p-4 bg-slate-50 border-slate-200">
              <h3 className="font-semibold text-sm mb-4">
                ⚙️ Configuración Avanzada
              </h3>

              <div className="space-y-4">
                {/* Temperature */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Temperature: {temperature}
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="2"
                    step="0.1"
                    value={temperature}
                    onChange={(e) => setTemperature(parseFloat(e.target.value))}
                    className="w-full"
                  />
                  <p className="text-xs text-slate-500 mt-1">
                    Controla la creatividad (0 = preciso, 2 = creativo)
                  </p>
                </div>

                {/* Max Tokens */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Max Tokens: {maxTokens}
                  </label>
                  <input
                    type="range"
                    min="100"
                    max="4000"
                    step="100"
                    value={maxTokens}
                    onChange={(e) => setMaxTokens(parseInt(e.target.value))}
                    className="w-full"
                  />
                  <p className="text-xs text-slate-500 mt-1">
                    Longitud máxima de respuestas
                  </p>
                </div>

                {/* Info del modelo */}
                {selectedModelData && (
                  <div className="pt-2 border-t">
                    <div className="text-xs text-slate-600 space-y-1">
                      <p>
                        <strong>Context Window:</strong>{" "}
                        {selectedModelData.contextWindow.toLocaleString()}{" "}
                        tokens
                      </p>
                      <p>
                        <strong>Cost:</strong>{" "}
                        {selectedModelData.costMultiplier}x relativo
                      </p>
                      <p>
                        <strong>Provider:</strong> {selectedModelData.provider}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </Card>

            {/* Nombre */}
            <div>
              <label
                htmlFor="name"
                className="block text-sm font-medium text-slate-700 mb-2"
              >
                Nombre del Agente *
              </label>
              <Input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full"
              />
            </div>

            {/* Descripción */}
            <div>
              <label
                htmlFor="description"
                className="block text-sm font-medium text-slate-700 mb-2"
              >
                Descripción (opcional)
              </label>
              <Input
                id="description"
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full"
              />
            </div>

            {/* Personalidad */}
            <div>
              <label
                htmlFor="personality"
                className="block text-sm font-medium text-slate-700 mb-2"
              >
                Personalidad *
              </label>
              <textarea
                id="personality"
                value={personality}
                onChange={(e) => setPersonality(e.target.value)}
                required
                rows={3}
                className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              />
              <p className="text-xs text-slate-500 mt-1">
                Define cómo debe comportarse tu agente
              </p>
            </div>

            {/* Instrucciones (System Prompt) */}
            <div>
              <label
                htmlFor="instructions"
                className="block text-sm font-medium text-slate-700 mb-2"
              >
                Instrucciones (System Prompt) *
              </label>
              <textarea
                id="instructions"
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                required
                rows={10}
                className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none font-mono text-sm"
              />
              <p className="text-xs text-slate-500 mt-1">
                {instructions.length} caracteres
              </p>
            </div>

            {/* Mensaje de error */}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded text-sm">
                {error}
              </div>
            )}

            {/* Botones */}
            <div className="flex gap-4 justify-end pt-4 border-t">
              <Link href="/dashboard">
                <Button type="button" variant="outline">
                  Cancelar
                </Button>
              </Link>
              <Button type="submit" disabled={saving}>
                {saving ? "Guardando..." : "Guardar Cambios"}
              </Button>
            </div>
          </form>
        </Card>

        {/* Info del agente */}
        <Card className="mt-6 p-6 bg-slate-50">
          <h3 className="font-semibold text-slate-900 mb-2">
            ℹ️ Información del Agente
          </h3>
          <div className="text-sm text-slate-600 space-y-1">
            <p>
              <strong>ID:</strong> {agent.id}
            </p>
            <p>
              <strong>Creado:</strong>{" "}
              {new Date(agent.created_at).toLocaleString("es-ES")}
            </p>
            <p>
              <strong>Última actualización:</strong>{" "}
              {new Date(agent.updated_at).toLocaleString("es-ES")}
            </p>
          </div>
        </Card>
      </main>
    </div>
  );
}
