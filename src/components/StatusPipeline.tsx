"use client";

import { CheckCircle2, Circle, Loader2 } from "lucide-react";

interface Step {
  id: string;
  label: string;
  status: "pending" | "running" | "done" | "error";
}

interface StatusPipelineProps {
  steps: Step[];
}

export function StatusPipeline({ steps }: StatusPipelineProps) {
  return (
    <div className="flex flex-col gap-3">
      {steps.map((step, idx) => (
        <div key={step.id} className="flex items-center gap-3">
          <div className="flex-shrink-0">
            {step.status === "done" && (
              <CheckCircle2 className="w-5 h-5 text-roblox-green" />
            )}
            {step.status === "running" && (
              <Loader2 className="w-5 h-5 text-roblox-blue animate-spin" />
            )}
            {step.status === "pending" && (
              <Circle className="w-5 h-5 text-gray-500" />
            )}
            {step.status === "error" && (
              <Circle className="w-5 h-5 text-roblox-red" />
            )}
          </div>
          <span
            className={`text-sm font-medium ${
              step.status === "done"
                ? "text-roblox-green"
                : step.status === "running"
                ? "text-roblox-blue"
                : step.status === "error"
                ? "text-roblox-red"
                : "text-gray-400"
            }`}
          >
            {step.label}
          </span>
          {idx < steps.length - 1 && (
            <div className="flex-1 h-px bg-gray-700 ml-2" />
          )}
        </div>
      ))}
    </div>
  );
}
