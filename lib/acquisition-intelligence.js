// Illustrative inputs only: none of these figures have been verified.
export const demoAcquisition = {
  askingPrice: 240000,
  monthlyRevenue: 30000,
  monthlyProfit: 8000,
  ownerHoursPerWeek: 20,
  topCustomerRevenueShare: 0.2,
  monthlyRevenueVolatility: 0.15,
};

// Multipliers represent retained monthly profit, not forecasts or guarantees.
export const scenarioAssumptions = [
  { id: "downside", label: "Downside", profitRetention: 0.7 },
  { id: "base", label: "Base", profitRetention: 0.85 },
  { id: "upside", label: "Upside", profitRetention: 1 },
];

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

function validateInput(input) {
  const fields = [
    "askingPrice",
    "monthlyRevenue",
    "monthlyProfit",
    "ownerHoursPerWeek",
    "topCustomerRevenueShare",
    "monthlyRevenueVolatility",
  ];

  for (const field of fields) {
    if (!Number.isFinite(input?.[field]) || input[field] < 0) {
      throw new RangeError(`${field} must be a finite non-negative number`);
    }
  }
  if (input.askingPrice === 0 || input.monthlyRevenue === 0) {
    throw new RangeError("askingPrice and monthlyRevenue must be greater than zero");
  }
  if (input.monthlyProfit > input.monthlyRevenue) {
    throw new RangeError("monthlyProfit cannot exceed monthlyRevenue");
  }
  if (input.topCustomerRevenueShare > 1 || input.monthlyRevenueVolatility > 1) {
    throw new RangeError("revenue share and volatility must be between 0 and 1");
  }
}

// Annual cash yield excludes resale proceeds, financing, taxes and transaction costs.
export function calculateScenarios(input) {
  validateInput(input);
  return scenarioAssumptions.map(({ id, label, profitRetention }) => {
    const monthlyProfit = input.monthlyProfit * profitRetention;
    const annualProfit = monthlyProfit * 12;
    return {
      id,
      label,
      profitRetention,
      monthlyProfit,
      annualProfit,
      annualRoi: annualProfit / input.askingPrice,
      paybackMonths: monthlyProfit > 0 ? input.askingPrice / monthlyProfit : null,
    };
  });
}

// These simple heuristic scores are not a diligence assessment. Higher means more risk.
export function calculateRisk(input) {
  validateInput(input);
  const margin = input.monthlyProfit / input.monthlyRevenue;
  const factors = [
    { id: "customer-concentration", label: "Customer concentration", score: input.topCustomerRevenueShare * 100, weight: 0.35 },
    { id: "revenue-volatility", label: "Revenue volatility", score: input.monthlyRevenueVolatility * 100, weight: 0.25 },
    { id: "owner-dependence", label: "Owner dependence", score: clamp(input.ownerHoursPerWeek / 60, 0, 1) * 100, weight: 0.2 },
    { id: "profit-margin", label: "Profit margin", score: (1 - clamp(margin / 0.4, 0, 1)) * 100, weight: 0.2 },
  ];
  const score = factors.reduce((sum, factor) => sum + factor.score * factor.weight, 0);
  return { score, level: score < 30 ? "low" : score < 60 ? "moderate" : "high", factors };
}

// AIS is a demo index combining cash yield, margin and the above heuristic risk score.
export function calculateAis(input) {
  const risk = calculateRisk(input);
  const baseScenario = calculateScenarios(input).find((scenario) => scenario.id === "base");
  const margin = input.monthlyProfit / input.monthlyRevenue;
  return Math.round(
    (100 - risk.score) * 0.4 +
      clamp(baseScenario.annualRoi / 0.5, 0, 1) * 100 * 0.4 +
      clamp(margin / 0.4, 0, 1) * 100 * 0.2,
  );
}

export function calculateAcquisitionIntelligence(input) {
  const scenarios = calculateScenarios(input);
  return {
    scenarios,
    risk: calculateRisk(input),
    ais: calculateAis(input),
  };
}
