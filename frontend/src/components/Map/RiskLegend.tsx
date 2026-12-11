import { RISK_LEVELS } from "../../utils/riskColors";

export default function RiskLegend() {
  return (
    <div className="risk-legend">
      <strong>Risk Level</strong>

      {Object.entries(RISK_LEVELS).map(([risk, data]) => (
        <div className="risk-legend-item" key={risk}>
          <span
            className="risk-color"
            style={{ backgroundColor: data.color }}
          />
          <span>{data.label}</span>
        </div>
      ))}
    </div>
  );
}