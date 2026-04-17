"use client";

import { useReducer, useEffect, useState } from "react";
import { Stepper } from "@/components/Stepper";
import { Step0Procedure } from "@/components/steps/Step0Procedure";
import { Step1Technologies } from "@/components/steps/Step1Technologies";
import { Step2Team } from "@/components/steps/Step2Team";
import { Step3Anesthesia } from "@/components/steps/Step3Anesthesia";
import { Step4Materials } from "@/components/steps/Step4Materials";
import { Step5to7NumericSteps } from "@/components/steps/Step5to7NumericSteps";
import { Step8Result } from "@/components/steps/Step8Result";
import { reducer } from "@/lib/state/reducer";
import { initialState } from "@/lib/state/initialState";

const LS_KEY = "calc_cir_api_key";

export default function Home() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [showKeyInput, setShowKeyInput] = useState(false);

  // Carrega API key do localStorage ao montar
  useEffect(() => {
    const saved = localStorage.getItem(LS_KEY);
    if (saved) {
      dispatch({ type: "SET_API_KEY", apiKey: saved });
    }
  }, []);

  function saveApiKey(key: string) {
    dispatch({ type: "SET_API_KEY", apiKey: key });
    if (key) {
      localStorage.setItem(LS_KEY, key);
    } else {
      localStorage.removeItem(LS_KEY);
    }
  }

  function goTo(step: number) {
    dispatch({ type: "SET_STEP", step });
  }

  function next() {
    dispatch({ type: "SET_STEP", step: Math.min(state.step + 1, 8) });
  }

  function prev() {
    dispatch({ type: "SET_STEP", step: Math.max(state.step - 1, 0) });
  }

  function renderStep() {
    switch (state.step) {
      case 0:
        return <Step0Procedure state={state} dispatch={dispatch} onNext={next} />;
      case 1:
        return <Step1Technologies state={state} dispatch={dispatch} />;
      case 2:
        return <Step2Team state={state} dispatch={dispatch} />;
      case 3:
        return <Step3Anesthesia state={state} dispatch={dispatch} />;
      case 4:
        return <Step4Materials state={state} dispatch={dispatch} />;
      case 5:
      case 6:
      case 7:
        return <Step5to7NumericSteps state={state} dispatch={dispatch} stepIndex={state.step} />;
      case 8:
        return <Step8Result state={state} dispatch={dispatch} />;
      default:
        return null;
    }
  }

  const hasKey = state.apiKey.length > 10;

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <h1 className="text-lg font-bold text-gray-800">Calculadora Cirúrgica</h1>
              {state.procedureName && (
                <span className="text-sm text-blue-600 font-medium">
                  — {state.procedureName}
                </span>
              )}
            </div>

            {/* API Key indicator */}
            <button
              onClick={() => setShowKeyInput(!showKeyInput)}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                hasKey
                  ? "bg-green-100 text-green-700 hover:bg-green-200"
                  : "bg-red-100 text-red-700 hover:bg-red-200"
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${hasKey ? "bg-green-500" : "bg-red-500"}`} />
              {hasKey ? "API Key OK" : "Sem API Key"}
            </button>
          </div>

          {/* API Key input */}
          {showKeyInput && (
            <div className="mb-2 p-3 bg-gray-50 rounded-lg border flex items-center gap-3">
              <label className="text-xs text-gray-500 shrink-0">Anthropic API Key:</label>
              <input
                type="password"
                value={state.apiKey}
                onChange={(e) => saveApiKey(e.target.value)}
                placeholder="sk-ant-..."
                className="flex-1 border rounded px-2 py-1 text-xs font-mono"
              />
              {hasKey && (
                <button
                  onClick={() => saveApiKey("")}
                  className="text-red-500 hover:text-red-700 text-xs"
                >
                  Limpar
                </button>
              )}
              <button
                onClick={() => setShowKeyInput(false)}
                className="text-gray-400 hover:text-gray-600 text-xs"
              >
                ✕
              </button>
            </div>
          )}

          <Stepper current={state.step} onStep={goTo} />
        </div>
      </header>

      {/* Content */}
      <div className="max-w-6xl mx-auto px-4 py-6">
        {!hasKey && state.step === 0 && (
          <div className="mb-4 bg-amber-50 border border-amber-200 text-amber-800 rounded-lg px-4 py-2 text-sm">
            Configure sua API Key da Anthropic clicando em &quot;Sem API Key&quot; no canto superior direito para usar a extração por IA.
          </div>
        )}

        {state.error && state.step !== 0 && (
          <div className="mb-4 bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-2 text-sm">
            {state.error}
            <button
              onClick={() => dispatch({ type: "SET_ERROR", error: null })}
              className="ml-2 text-red-500 hover:text-red-700"
            >
              ✕
            </button>
          </div>
        )}

        <div className="bg-white rounded-xl shadow-sm border p-6">
          {renderStep()}
        </div>

        {/* Navigation */}
        {state.step > 0 && (
          <div className="flex justify-between mt-4">
            <button
              onClick={prev}
              className="px-5 py-2 rounded-lg border border-gray-300 text-sm font-medium hover:bg-gray-50 transition-colors"
            >
              ← Anterior
            </button>
            {state.step < 8 && (
              <button
                onClick={next}
                className="px-5 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors"
              >
                Próximo →
              </button>
            )}
          </div>
        )}
      </div>

      {/* Loading overlay */}
      {state.loading && (
        <div className="fixed inset-0 bg-black/20 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl px-8 py-6 shadow-xl flex items-center gap-3">
            <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
            <span className="text-sm font-medium text-gray-700">Processando...</span>
          </div>
        </div>
      )}
    </main>
  );
}
