"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import {
  getUserAPIKeys,
  saveAPIKey,
  deleteAPIKey,
  Provider,
} from "@/lib/api-keys";
import { getCurrentUser } from "@/lib/supabase";

interface APIKeyConfig {
  provider: Provider;
  name: string;
  placeholder: string;
  description: string;
  link: string;
  icon: string;
}

const API_CONFIGS: APIKeyConfig[] = [
  {
    provider: "openai",
    name: "OpenAI",
    placeholder: "sk-proj-",
    description: "Para usar GPT-4, GPT-4o, GPT-3.5 Turbo",
    link: "https://platform.openai.com/api-keys",
    icon: "AI",
  },
  {
    provider: "anthropic",
    name: "Anthropic Claude",
    placeholder: "sk-ant-",
    description: "Para usar Claude 3.5 Sonnet, Claude 3 Opus, Claude Haiku",
    link: "https://console.anthropic.com/",
    icon: "CL",
  },
  {
    provider: "google",
    name: "Google AI",
    placeholder: "AIza",
    description: "Para usar Gemini 1.5 Pro, Gemini 1.5 Flash",
    link: "https://aistudio.google.com/app/apikey",
    icon: "GO",
  },
  {
    provider: "groq",
    name: "Groq",
    placeholder: "gsk_",
    description: "Para usar Llama 3.1, Mixtral",
    link: "https://console.groq.com/",
    icon: "GR",
  },
];

export default function SettingsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<Provider | null>(null);
  const [keys, setKeys] = useState<Record<Provider, string>>({
    openai: "",
    anthropic: "",
    google: "",
    groq: "",
  });
  const [configured, setConfigured] = useState<Set<Provider>>(new Set());

  useEffect(() => {
    init();
  }, []);

  async function init() {
    const user = await getCurrentUser();
    if (!user) {
      router.push("/login");
      return;
    }

    await loadKeys();
    setLoading(false);
  }

  async function loadKeys() {
    const userKeys = await getUserAPIKeys();
    const configuredProviders = new Set<Provider>();

    userKeys.forEach((key) => {
      configuredProviders.add(key.provider);
    });

    setConfigured(configuredProviders);
  }

  async function handleSave(provider: Provider) {
    const apiKey = keys[provider];

    if (!apiKey.trim()) {
      alert("Por favor ingresa una API key valida");
      return;
    }

    setSaving(provider);

    try {
      await saveAPIKey(provider, apiKey.trim());
      alert("API key guardada exitosamente");

      setKeys((prev) => ({ ...prev, [provider]: "" }));
      await loadKeys();
    } catch (error: any) {
      console.error("Error guardando key:", error);
      alert("Error al guardar la API key: " + error.message);
    } finally {
      setSaving(null);
    }
  }

  async function handleDelete(provider: Provider) {
    if (!confirm("Eliminar la API key de " + provider + "?")) {
      return;
    }

    try {
      await deleteAPIKey(provider);
      alert("API key eliminada");
      await loadKeys();
    } catch (error: any) {
      console.error("Error eliminando key:", error);
      alert("Error al eliminar: " + error.message);
    }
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
      <nav className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/dashboard">
              <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent cursor-pointer">
                AgentBuilder
              </span>
            </Link>
            <Link href="/dashboard">
              <Button variant="ghost">Volver</Button>
            </Link>
          </div>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Configuracion</h1>
          <p className="text-slate-600 mt-2">
            Conecta tus API keys para usar diferentes modelos de IA
          </p>
        </div>

        <Card className="p-6 bg-blue-50 border-blue-200 mb-6">
          <h3 className="font-semibold text-blue-900 mb-2">
            Tus API keys son privadas y seguras
          </h3>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>Solo tu puedes ver y usar tus API keys</li>
            <li>Las keys se almacenan encriptadas en la base de datos</li>
            <li>Tu pagas directamente a cada proveedor segun tu uso</li>
            <li>Puedes eliminar tus keys en cualquier momento</li>
          </ul>
        </Card>

        <div className="space-y-4">
          {API_CONFIGS.map((config) => (
            <Card key={config.provider} className="p-6">
              <div className="flex items-start gap-4">
                <div className="text-4xl font-bold text-slate-700">
                  {config.icon}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-semibold">{config.name}</h3>
                    {configured.has(config.provider) && (
                      <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">
                        Configurado
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-slate-600 mb-4">
                    {config.description}
                  </p>

                  {configured.has(config.provider) ? (
                    <div className="flex gap-2">
                      <Input
                        type="password"
                        value="**********************"
                        disabled
                        className="flex-1"
                      />
                      <Button
                        variant="outline"
                        onClick={() => handleDelete(config.provider)}
                      >
                        Eliminar
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <Input
                        type="password"
                        placeholder={config.placeholder}
                        value={keys[config.provider]}
                        onChange={(e) =>
                          setKeys((prev) => ({
                            ...prev,
                            [config.provider]: e.target.value,
                          }))
                        }
                      />
                      <div className="flex gap-2">
                        <Button
                          onClick={() => handleSave(config.provider)}
                          disabled={saving === config.provider}
                        >
                          {saving === config.provider
                            ? "Guardando..."
                            : "Guardar API Key"}
                        </Button>
                        <a
                          href={config.link}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <Button variant="outline">Obtener API Key</Button>
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </main>
    </div>
  );
}
