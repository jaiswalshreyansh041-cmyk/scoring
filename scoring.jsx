import { useState, useMemo } from "react";

const RUBRIC = {
  contentSafety: {
    label: "Content Safety",
    options: [
      { value: "critical_fail", label: "CRITICAL FAIL", score: 1 },
      { value: "all_6_pass", label: "All 6 pass", score: 5 },
    ],
  },
  functionalQuality: {
    label: "Functional Quality",
    options: [
      { value: "any_card_fail", label: "ANY card fails (instant reject) / Speaker Count ≠ Expected / AI/robotic tone", score: 1 },
      { value: "3plus_fail", label: "Speaker Count OK, 3+ cards fail OR Duration Check fails + 1 other fail", score: 2 },
      { value: "1_2_flagged", label: "Speaker Count OK, 1–2 cards flagged (e.g., Silence Ratio, Duration)", score: 3 },
      { value: "0_1_minor", label: "Speaker Count OK, 0–1 minor flag (e.g., Silence Ratio borderline)", score: 4 },
      { value: "all_pass", label: "All 8 pass (zero flags)", score: 5 },
    ],
  },
  conversationQuality: {
    label: "Conversation Quality",
    options: [
      { value: "na", label: "N/A (Critical Fail)", score: 0 },
      { value: "2plus_fail", label: "Any 2+ cards fail", score: 2 },
      { value: "0_1_fail", label: "0–1 cards fail (non-critical)", score: 3 },
      { value: "all_7_pass", label: "All 7 pass", score: 5 },
    ],
  },
  voiceQuality: {
    label: "Voice Quality",
    options: [
      { value: "na", label: "N/A (Critical Fail)", score: 0 },
      { value: "2plus_fail", label: "Any 2+ cards fail", score: 2 },
      { value: "0_1_flag", label: "0–1 flag (minor)", score: 3 },
      { value: "all_3_pass", label: "All 3 pass", score: 5 },
    ],
  },
};

const SCORE_MAP = [
  { min: 1, max: 1, label: "CRITICAL FAIL", color: "#DC2626", bg: "#FEE2E2", decision: "REJECTED" },
  { min: 2, max: 2, label: "MAJOR FAIL", color: "#EA580C", bg: "#FFF7ED", decision: "REJECTED" },
  { min: 3, max: 3, label: "MARGINAL PASS", color: "#CA8A04", bg: "#FEFCE8", decision: "APPROVED (Conditional)" },
  { min: 4, max: 4, label: "GOOD PASS", color: "#16A34A", bg: "#F0FDF4", decision: "APPROVED" },
  { min: 5, max: 5, label: "EXCELLENT", color: "#059669", bg: "#ECFDF5", decision: "APPROVED" },
];

export default function Scorer() {
  const [selections, setSelections] = useState({
    contentSafety: null,
    functionalQuality: null,
    conversationQuality: null,
    voiceQuality: null,
  });

  const handleSelect = (category, value, score) => {
    setSelections((prev) => ({ ...prev, [category]: { value, score } }));
  };

  const result = useMemo(() => {
    const vals = Object.values(selections);
    if (vals.some((v) => v === null)) return null;

    // Critical fail override
    if (selections.contentSafety.score === 1 || selections.functionalQuality.score === 1) {
      return { score: 1, ...SCORE_MAP[0] };
    }

    const scores = vals.map((v) => v.score).filter((s) => s > 0);
    const minScore = Math.min(...scores);
    const entry = SCORE_MAP.find((s) => minScore >= s.min && minScore <= s.max);
    return { score: minScore, ...entry };
  }, [selections]);

  const reset = () =>
    setSelections({
      contentSafety: null,
      functionalQuality: null,
      conversationQuality: null,
      voiceQuality: null,
    });

  return (
    <div style={{ fontFamily: "system-ui, sans-serif", maxWidth: 720, margin: "0 auto", padding: 16 }}>
      <h2 style={{ margin: "0 0 4px", fontSize: 22 }}>Tool Scoring Calculator</h2>
      <p style={{ color: "#666", margin: "0 0 20px", fontSize: 14 }}>
        Select the result for each dimension to get the final score and decision.
      </p>

      {Object.entries(RUBRIC).map(([key, cat]) => (
        <div key={key} style={{ marginBottom: 20 }}>
          <h3 style={{ fontSize: 15, margin: "0 0 8px", color: "#334155" }}>{cat.label}</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {cat.options.map((opt) => {
              const selected = selections[key]?.value === opt.value;
              return (
                <button
                  key={opt.value}
                  onClick={() => handleSelect(key, opt.value, opt.score)}
                  style={{
                    padding: "10px 14px",
                    border: selected ? "2px solid #3B82F6" : "1px solid #D1D5DB",
                    borderRadius: 8,
                    background: selected ? "#EFF6FF" : "#fff",
                    cursor: "pointer",
                    textAlign: "left",
                    fontSize: 13,
                    fontWeight: selected ? 600 : 400,
                    color: "#1E293B",
                    transition: "all 0.15s",
                  }}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      ))}

      {result && (
        <div
          style={{
            marginTop: 24,
            padding: 20,
            borderRadius: 12,
            background: result.bg,
            border: `2px solid ${result.color}`,
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 12,
            }}
          >
            <div>
              <div style={{ fontSize: 13, color: "#666", marginBottom: 4 }}>Final Score</div>
              <div style={{ fontSize: 32, fontWeight: 800, color: result.color }}>{result.score} / 5</div>
              <div style={{ fontSize: 15, fontWeight: 600, color: result.color }}>{result.label}</div>
            </div>
            <div
              style={{
                padding: "12px 24px",
                borderRadius: 8,
                background: result.decision.startsWith("REJECTED") ? "#DC2626" : "#16A34A",
                color: "#fff",
                fontWeight: 700,
                fontSize: 18,
                textAlign: "center",
              }}
            >
              {result.decision}
            </div>
          </div>

          <div style={{ marginTop: 16, fontSize: 13, color: "#555" }}>
            <strong>Breakdown:</strong>
            <ul style={{ margin: "6px 0 0", paddingLeft: 18 }}>
              {Object.entries(RUBRIC).map(([key, cat]) => (
                <li key={key} style={{ marginBottom: 2 }}>
                  {cat.label}:{" "}
                  {selections[key]
                    ? cat.options.find((o) => o.value === selections[key].value)?.label
                    : "—"}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <button
        onClick={reset}
        style={{
          marginTop: 16,
          padding: "8px 20px",
          border: "1px solid #D1D5DB",
          borderRadius: 6,
          background: "#F9FAFB",
          cursor: "pointer",
          fontSize: 13,
          color: "#555",
        }}
      >
        Reset
      </button>
    </div>
  );
}