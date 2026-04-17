"use client";

const STEP_LABELS = [
  "Procedimento",
  "Tecnologias",
  "Equipe",
  "Anestesia",
  "Materiais",
  "Manutenção",
  "Margem",
  "Alíquota",
  "Resultado",
];

interface StepperProps {
  current: number;
  onStep: (n: number) => void;
}

export function Stepper({ current, onStep }: StepperProps) {
  return (
    <nav className="w-full overflow-x-auto">
      <ol className="flex items-center gap-1 min-w-max px-1">
        {STEP_LABELS.map((label, i) => {
          const done = i < current;
          const active = i === current;
          return (
            <li key={i} className="flex items-center">
              <button
                onClick={() => onStep(i)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  active
                    ? "bg-blue-600 text-white"
                    : done
                    ? "bg-blue-100 text-blue-700 hover:bg-blue-200"
                    : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                }`}
              >
                <span className={`flex items-center justify-center w-5 h-5 rounded-full text-[10px] font-bold ${
                  active
                    ? "bg-white text-blue-600"
                    : done
                    ? "bg-blue-600 text-white"
                    : "bg-gray-300 text-gray-600"
                }`}>
                  {done ? "✓" : i + 1}
                </span>
                <span className="hidden sm:inline">{label}</span>
              </button>
              {i < STEP_LABELS.length - 1 && (
                <div className={`w-4 h-px mx-0.5 ${done ? "bg-blue-400" : "bg-gray-300"}`} />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export { STEP_LABELS };
