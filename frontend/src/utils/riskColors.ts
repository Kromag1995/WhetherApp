export const RISK_LEVELS = {
  0: {
    label: "Low",
    color: "#16A34A",
  },
  1: {
    label: "Moderate",
    color: "#0EA5E9",
  },
  2: {
    label: "High",
    color: "#F59E0B",
  },
  3: {
    label: "Severe",
    color: "#DC2626",
  },
  4: {
    label: "No Travel",
    color: "#7F1D1D",
  },
} as const;

export function getRiskColor(risk: number): string {
  return RISK_LEVELS[risk as keyof typeof RISK_LEVELS]?.color ?? "#64748B";
}

export function getRiskLabel(risk: number): string {
  return RISK_LEVELS[risk as keyof typeof RISK_LEVELS]?.label ?? "Unkown";
}