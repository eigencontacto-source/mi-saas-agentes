"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { motion } from "framer-motion";
import { supabase } from "@/lib/supabase";

export default function CreateAIAgentPage() {
  const router = useRouter();
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [stage, setStage] = useState<"input" | "generating" | "done">("input");

  const handleGenerate = async () => {
    if (!description.trim()) {
      setError("Por favor describe qué tipo de agente quieres crear");
      return;
    }

    setLoading(true);
    setError("");
    setStage("generating");

    try {
      // Obtener el token de sesión actual
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        throw new Error("No hay sesión activa");
      }

      console.log("🔑 Enviando request con token");

      // Llamar a la API con el token en el header
      const response = await fetch("/api/agents/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ description: description.trim() }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Error al generar el agente");
      }

      const data = await response.json();
      console.log("✅ Agente generado:", data);

      // Esperar un momento para mostrar la animación
      await new Promise((resolve) => setTimeout(resolve, 2000));

      setStage("done");

      // Redirigir al dashboard
      setTimeout(() => {
        router.push("/dashboard");
      }, 1000);
    } catch (err: any) {
      console.error("❌ Error:", err);
      setError(err.message || "Error al generar el agente");
      setStage("input");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleGenerate();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 to-slate-900">
      {/* Barra de navegación */}
      <nav className="border-b border-slate-800 bg-slate-950/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/dashboard">
              <span className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent cursor-pointer">
                AgentBuilder
              </span>
            </Link>
            <Link href="/dashboard">
              <Button variant="ghost" className="text-slate-300">
                ← Volver
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Contenido principal */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        {stage === "input" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <h1 className="text-5xl font-bold text-white mb-4">
              What agent do you want to build?
            </h1>
            <p className="text-xl text-slate-400 mb-12">
              Describe what you want your agent to do, and AI will create it for
              you
            </p>

            <Card className="p-8 bg-slate-900/50 border-slate-800 backdrop-blur-sm">
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask AI to create an agent for your needs...

Example: I want an agent for a perfume store that helps customers find the perfect fragrance, provides detailed product information, and guides them through the purchase process. Should be friendly and persuasive but never pushy."
                rows={8}
                className="w-full bg-slate-950 border-slate-700 text-white placeholder-slate-500 rounded-lg p-4 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              />

              {error && (
                <div className="mt-4 text-red-400 text-sm">{error}</div>
              )}

              <div className="flex gap-4 justify-between items-center mt-6">
                <Button
                  variant="outline"
                  className="border-slate-700 text-slate-300"
                >
                  📋 Templates
                </Button>

                <Button
                  onClick={handleGenerate}
                  disabled={loading || !description.trim()}
                  className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white px-8"
                  size="lg"
                >
                  {loading ? "Generating..." : "Generate Agent →"}
                </Button>
              </div>

              <p className="text-xs text-slate-500 mt-4">
                Describe what you want to build or select from a template
              </p>
            </Card>
          </motion.div>
        )}

        {stage === "generating" && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center"
          >
            <div className="mb-8">
              <motion.div
                animate={{
                  rotate: 360,
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "linear",
                }}
                className="w-24 h-24 mx-auto mb-6 border-4 border-blue-500 border-t-transparent rounded-full"
              />
              <h2 className="text-3xl font-bold text-white mb-2">
                Creating your AI Agent...
              </h2>
              <p className="text-slate-400">
                This will take just a few seconds
              </p>
            </div>

            {/* Animación tipo BuildMyAgent */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="relative"
            >
              <div className="w-64 h-64 mx-auto relative">
                {/* Robot central */}
                <motion.div
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                  className="absolute inset-0 flex items-center justify-center"
                >
                  <div className="w-32 h-32 bg-gradient-to-br from-blue-500 to-purple-500 rounded-2xl flex items-center justify-center text-6xl">
                    🤖
                  </div>
                </motion.div>

                {/* Círculos de integraciones */}
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.5 + i * 0.2 }}
                    className="absolute"
                    style={{
                      top: "50%",
                      left: "50%",
                      transform: `translate(-50%, -50%) rotate(${
                        i * 120
                      }deg) translateY(-120px)`,
                    }}
                  >
                    <div className="w-16 h-16 bg-slate-800 border-2 border-slate-700 rounded-xl flex items-center justify-center text-2xl">
                      {["📧", "💬", "📊"][i]}
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}

        {stage === "done" && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 200 }}
              className="w-32 h-32 mx-auto mb-6 bg-gradient-to-br from-green-500 to-emerald-500 rounded-full flex items-center justify-center text-6xl"
            >
              ✓
            </motion.div>
            <h2 className="text-3xl font-bold text-white mb-2">
              Agent Created Successfully!
            </h2>
            <p className="text-slate-400">Redirecting to dashboard...</p>
          </motion.div>
        )}
      </main>
    </div>
  );
}
