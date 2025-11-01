"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AI_MODELS, AIModel } from "@/lib/ai-models";

interface ModelSelectorProps {
  selectedModel: string;
  onSelect: (modelId: string) => void;
}

export default function ModelSelector({
  selectedModel,
  onSelect,
}: ModelSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const selectedModelData = AI_MODELS.find((m) => m.id === selectedModel);

  const filteredModels = AI_MODELS.filter(
    (model) =>
      model.displayName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      model.provider.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSelect = (modelId: string) => {
    onSelect(modelId);
    setIsOpen(false);
  };

  return (
    <div className="relative">
      <label className="block text-sm font-medium text-slate-700 mb-2">
        🤖 AI Model
      </label>

      {/* Botón selector */}
      <Button
        type="button"
        variant="outline"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full justify-between"
      >
        <div className="flex items-center gap-2">
          <span className="font-medium">{selectedModelData?.provider}:</span>
          <span>{selectedModelData?.displayName}</span>
        </div>
        <span className="text-xs text-slate-500">
          {selectedModelData?.costMultiplier}x
        </span>
      </Button>

      {/* Dropdown */}
      {isOpen && (
        <Card className="absolute z-50 w-full mt-2 p-4 max-h-96 overflow-y-auto">
          {/* Buscador */}
          <input
            type="text"
            placeholder="Search models..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-md mb-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          {/* Sección: Recommended */}
          <div className="mb-4">
            <h3 className="text-xs font-semibold text-green-600 uppercase mb-2">
              Recommended
            </h3>
            {filteredModels
              .filter((model) => model.recommended)
              .map((model) => (
                <ModelOption
                  key={model.id}
                  model={model}
                  isSelected={model.id === selectedModel}
                  onSelect={handleSelect}
                />
              ))}
          </div>

          {/* Otros modelos */}
          <div>
            <h3 className="text-xs font-semibold text-slate-500 uppercase mb-2">
              Other Models
            </h3>
            {filteredModels
              .filter((model) => !model.recommended)
              .map((model) => (
                <ModelOption
                  key={model.id}
                  model={model}
                  isSelected={model.id === selectedModel}
                  onSelect={handleSelect}
                />
              ))}
          </div>
        </Card>
      )}
    </div>
  );
}

// Componente para cada opción de modelo
function ModelOption({
  model,
  isSelected,
  onSelect,
}: {
  model: AIModel;
  isSelected: boolean;
  onSelect: (id: string) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(model.id)}
      className={`w-full text-left px-3 py-2 rounded-lg mb-1 transition-colors ${
        isSelected ? "bg-blue-100 text-blue-900" : "hover:bg-slate-100"
      }`}
    >
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className="font-medium text-sm">{model.provider}:</span>
            <span className="text-sm">{model.displayName}</span>
            {model.recommended && (
              <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">
                Recommended
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-1">{model.description}</p>
        </div>
        <span className="text-sm font-medium text-slate-600 ml-2">
          {model.costMultiplier}x
        </span>
      </div>
    </button>
  );
}
