export interface AIModel {
  id: string;
  name: string;
  provider: "OpenAI" | "Anthropic" | "Google" | "xAI" | "Other";
  displayName: string;
  costMultiplier: number; // Multiplicador de costo relativo
  recommended: boolean;
  maxTokens: number;
  contextWindow: number;
  description: string;
}

export const AI_MODELS: AIModel[] = [
  // OpenAI Models
  {
    id: "gpt-4o",
    name: "gpt-4o",
    provider: "OpenAI",
    displayName: "GPT-4o",
    costMultiplier: 1.33,
    recommended: true,
    maxTokens: 4096,
    contextWindow: 128000,
    description: "Modelo más capaz de OpenAI, ideal para tareas complejas",
  },
  {
    id: "gpt-4o-mini",
    name: "gpt-4o-mini",
    provider: "OpenAI",
    displayName: "GPT-4o Mini",
    costMultiplier: 0.33,
    recommended: true,
    maxTokens: 4096,
    contextWindow: 128000,
    description:
      "Versión económica y rápida de GPT-4, ideal para la mayoría de casos",
  },
  {
    id: "gpt-4-turbo",
    name: "gpt-4-turbo",
    provider: "OpenAI",
    displayName: "GPT-4 Turbo",
    costMultiplier: 1.0,
    recommended: false,
    maxTokens: 4096,
    contextWindow: 128000,
    description: "GPT-4 optimizado para velocidad",
  },
  {
    id: "gpt-3.5-turbo",
    name: "gpt-3.5-turbo",
    provider: "OpenAI",
    displayName: "GPT-3.5 Turbo",
    costMultiplier: 0.15,
    recommended: false,
    maxTokens: 4096,
    contextWindow: 16385,
    description: "Modelo rápido y económico para tareas simples",
  },

  // Anthropic Models
  {
    id: "claude-3-5-sonnet-20241022",
    name: "claude-3-5-sonnet-20241022",
    provider: "Anthropic",
    displayName: "Claude 3.5 Sonnet",
    costMultiplier: 0.67,
    recommended: true,
    maxTokens: 8192,
    contextWindow: 200000,
    description:
      "Modelo más avanzado de Anthropic, excelente para razonamiento",
  },
  {
    id: "claude-3-haiku-20240307",
    name: "claude-3-haiku-20240307",
    provider: "Anthropic",
    displayName: "Claude 3 Haiku",
    costMultiplier: 0.25,
    recommended: true,
    maxTokens: 4096,
    contextWindow: 200000,
    description: "Modelo rápido y económico de Anthropic",
  },

  // Google Models
  {
    id: "gemini-1.5-pro",
    name: "gemini-1.5-pro",
    provider: "Google",
    displayName: "Gemini 1.5 Pro",
    costMultiplier: 1.33,
    recommended: false,
    maxTokens: 8192,
    contextWindow: 1000000,
    description: "Modelo avanzado de Google con contexto masivo",
  },
  {
    id: "gemini-1.5-flash",
    name: "gemini-1.5-flash",
    provider: "Google",
    displayName: "Gemini 1.5 Flash",
    costMultiplier: 0.33,
    recommended: true,
    maxTokens: 8192,
    contextWindow: 1000000,
    description: "Modelo rápido de Google con gran contexto",
  },
];

export function getModelById(id: string): AIModel | undefined {
  return AI_MODELS.find((model) => model.id === id);
}

export function getModelsByProvider(provider: string): AIModel[] {
  return AI_MODELS.filter((model) => model.provider === provider);
}

export function getRecommendedModels(): AIModel[] {
  return AI_MODELS.filter((model) => model.recommended);
}
