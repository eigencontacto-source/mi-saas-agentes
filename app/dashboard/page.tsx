"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { supabase, getCurrentUser } from "@/lib/supabase";
import { getConfiguredProviders } from "@/lib/api-keys";

interface Agent {
  id: string;
  name: string;
  description: string;
  system_prompt: string;
  model: string;
  created_at: string;
}

export default function DashboardPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [userEmail, setUserEmail] = useState("");
  const [agents, setAgents] = useState<Agent[]>([]);
  const [configuredProviders, setConfiguredProviders] = useState<string[]>([]);

  useEffect(() => {
    init();
  }, []);

  async function init() {
    const user = await getCurrentUser();

    if (!user) {
      router.push("/login");
      return;
    }

    setUserEmail(user.email || "");
    await loadAgents();
    await loadProviders();
    setLoading(false);
  }

  async function loadAgents() {
    const { data, error } = await supabase
      .from("agents")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error cargando agentes:", error);
      return;
    }

    setAgents(data || []);
  }

  async function loadProviders() {
    const providers = await getConfiguredProviders();
    setConfiguredProviders(providers);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/");
  }

  async function handleDeleteAgent(id: string, name: string) {
    if (!confirm("Eliminar el agente " + name + "?")) {
      return;
    }

    const { error } = await supabase.from("agents").delete().eq("id", id);

    if (error) {
      console.error("Error eliminando agente:", error);
      alert("Error al eliminar el agente");
      return;
    }

    alert("Agente eliminado");
    loadAgents();
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div>Cargando...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Navigation */}
      <nav className="bg-white border-b sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/dashboard">
              <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent cursor-pointer">
                AgentBuilder
              </span>
            </Link>

            <div className="flex items-center gap-4">
              <span className="text-sm text-slate-600">{userEmail}</span>
              <Link href="/dashboard/settings">
                <Button variant="outline">Configuracion</Button>
              </Link>
              <Button variant="ghost" onClick={handleLogout}>
                Cerrar sesion
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">
            Bienvenido, {userEmail.split("@")[0]}!
          </h1>
          <p className="text-slate-600">
            Gestiona tus agentes de IA desde aqui
          </p>
        </div>

        {/* Alert si no hay API Keys configuradas */}
        {configuredProviders.length === 0 && (
          <Card className="p-6 bg-amber-50 border-amber-200 mb-6">
            <h3 className="font-semibold text-amber-900 mb-2">
              Configura tus API Keys
            </h3>
            <p className="text-sm text-amber-800 mb-3">
              Para crear agentes, primero necesitas configurar al menos una API
              key de OpenAI, Anthropic, Google o Groq.
            </p>
            <Link href="/dashboard/settings">
              <Button size="sm">Ir a Configuracion</Button>
            </Link>
          </Card>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="p-6">
            <h3 className="text-4xl font-bold text-blue-600 mb-2">
              {agents.length}
            </h3>
            <p className="text-slate-600">Agentes Creados</p>
          </Card>

          <Card className="p-6">
            <h3 className="text-4xl font-bold text-green-600 mb-2">
              {agents.length}
            </h3>
            <p className="text-slate-600">Agentes Activos</p>
          </Card>

          <Card className="p-6">
            <h3 className="text-4xl font-bold text-purple-600 mb-2">0</h3>
            <p className="text-slate-600">Conversaciones Hoy</p>
          </Card>
        </div>

        {/* API Keys Status */}
        {configuredProviders.length > 0 && (
          <Card className="p-4 mb-6 bg-green-50 border-green-200">
            <div className="flex items-center gap-3">
              <span className="text-sm text-green-800 font-medium">
                Modelos disponibles:
              </span>
              {configuredProviders.map((provider) => (
                <span
                  key={provider}
                  className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs font-medium"
                >
                  {provider}
                </span>
              ))}
            </div>
          </Card>
        )}

        {/* Create Buttons */}
        <div className="flex gap-4 mb-8">
          <Link href="/dashboard/create-ai" className="flex-1">
            <Button
              size="lg"
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
              disabled={configuredProviders.length === 0}
            >
              Create with AI
            </Button>
          </Link>

          <Link href="/dashboard/create" className="flex-1">
            <Button
              size="lg"
              variant="outline"
              className="w-full"
              disabled={configuredProviders.length === 0}
            >
              + Create Manually
            </Button>
          </Link>
        </div>

        {/* Agents Section */}
        <div className="mb-4">
          <h2 className="text-xl font-semibold text-slate-900">
            Mis Agentes ({agents.length})
          </h2>
        </div>

        {/* Agents Grid */}
        {agents.length === 0 ? (
          <Card className="p-12 text-center">
            <div className="text-6xl mb-4">🤖</div>
            <h3 className="text-xl font-semibold mb-2">
              No tienes agentes todavia
            </h3>
            <p className="text-slate-600 mb-4">
              Crea tu primer agente para empezar
            </p>
            {configuredProviders.length > 0 && (
              <div className="flex gap-3 justify-center">
                <Link href="/dashboard/create-ai">
                  <Button>Create with AI</Button>
                </Link>
                <Link href="/dashboard/create">
                  <Button variant="outline">Create Manually</Button>
                </Link>
              </div>
            )}
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {agents.map((agent) => (
              <Card
                key={agent.id}
                className="p-6 hover:shadow-lg transition-shadow"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg mb-1">{agent.name}</h3>
                    <p className="text-xs text-slate-500">{agent.model}</p>
                  </div>
                  <span className="text-2xl">🤖</span>
                </div>

                <p className="text-sm text-slate-600 mb-4 line-clamp-2">
                  {agent.description}
                </p>

                <div className="flex gap-2 mb-3">
                  <Link href={"/chat/" + agent.id} className="flex-1">
                    <Button variant="default" className="w-full" size="sm">
                      Chatear
                    </Button>
                  </Link>

                  <Link href={"/dashboard/agents/" + agent.id + "/edit"}>
                    <Button variant="outline" size="sm">
                      Editar
                    </Button>
                  </Link>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDeleteAgent(agent.id, agent.name)}
                  >
                    Eliminar
                  </Button>
                </div>

                <div className="text-xs text-slate-400">
                  Creado: {new Date(agent.created_at).toLocaleDateString()}
                </div>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
