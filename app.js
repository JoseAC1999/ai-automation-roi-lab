const fields = {
  hours: document.querySelector("#hours"),
  hourlyCost: document.querySelector("#hourlyCost"),
  errors: document.querySelector("#errors"),
  errorCost: document.querySelector("#errorCost"),
  buildCost: document.querySelector("#buildCost"),
  maintenance: document.querySelector("#maintenance"),
};

const outputs = {
  hours: document.querySelector("#hoursOut"),
  hourlyCost: document.querySelector("#hourlyCostOut"),
  errors: document.querySelector("#errorsOut"),
  errorCost: document.querySelector("#errorCostOut"),
  buildCost: document.querySelector("#buildCostOut"),
  maintenance: document.querySelector("#maintenanceOut"),
  monthlySavings: document.querySelector("#monthlySavings"),
  annualSavings: document.querySelector("#annualSavings"),
  payback: document.querySelector("#payback"),
  roi: document.querySelector("#roi"),
  scoreValue: document.querySelector("#scoreValue"),
  scoreCircle: document.querySelector("#scoreCircle"),
  decisionTitle: document.querySelector("#decisionTitle"),
  adviceText: document.querySelector("#adviceText"),
  heroDecision: document.querySelector("#heroDecision"),
  heroPayback: document.querySelector("#heroPayback"),
  heroSavings: document.querySelector("#heroSavings"),
};

const money = new Intl.NumberFormat("es-ES", {
  maximumFractionDigits: 0,
});

function euro(value) {
  return `${money.format(Math.max(0, value))} EUR`;
}

function getValues() {
  return Object.fromEntries(
    Object.entries(fields).map(([key, input]) => [key, Number(input.value)])
  );
}

function calculate(values) {
  const monthlyManualCost = values.hours * values.hourlyCost * 4.33;
  const monthlyErrorCost = values.errors * values.errorCost;
  const grossMonthlySavings = monthlyManualCost * 0.72 + monthlyErrorCost * 0.82;
  const netMonthlySavings = grossMonthlySavings - values.maintenance;
  const annualSavings = netMonthlySavings * 12;
  const paybackMonths = values.buildCost / Math.max(netMonthlySavings, 1);
  const roi = ((annualSavings - values.buildCost) / values.buildCost) * 100;
  const score = Math.max(8, Math.min(98, 100 - paybackMonths * 10 + roi / 16));

  return {
    netMonthlySavings,
    annualSavings,
    paybackMonths,
    roi,
    score: Math.round(score),
  };
}

function recommendation({ paybackMonths, roi, score }) {
  if (score >= 72 && paybackMonths <= 6) {
    return {
      title: "Automatizar ahora",
      label: "Automatizar",
      color: "#17574c",
      text:
        "Este proceso tiene suficiente volumen y coste oculto para justificar una automatizacion. Empieza por un MVP con logs y revision humana.",
    };
  }

  if (score >= 45) {
    return {
      title: "Validar con un piloto",
      label: "Pilotar",
      color: "#dca83b",
      text:
        "La oportunidad existe, pero conviene empezar con una version estrecha. Automatiza solo el tramo repetitivo y mide ahorro real durante dos semanas.",
    };
  }

  return {
    title: "Redisenar antes de automatizar",
    label: "Esperar",
    color: "#e65f4f",
    text:
      "El coste o el volumen todavia no compensan. Documenta el proceso, reduce excepciones y vuelve a calcular cuando haya mas repeticion.",
  };
}

function update() {
  const values = getValues();
  const result = calculate(values);
  const advice = recommendation(result);
  const circumference = 427;

  outputs.hours.textContent = `${values.hours} h`;
  outputs.hourlyCost.textContent = euro(values.hourlyCost);
  outputs.errors.textContent = values.errors;
  outputs.errorCost.textContent = euro(values.errorCost);
  outputs.buildCost.textContent = euro(values.buildCost);
  outputs.maintenance.textContent = euro(values.maintenance);

  outputs.monthlySavings.textContent = euro(result.netMonthlySavings);
  outputs.annualSavings.textContent = euro(result.annualSavings);
  outputs.payback.textContent = `${result.paybackMonths.toFixed(1)} meses`;
  outputs.roi.textContent = `${Math.round(result.roi)}%`;
  outputs.scoreValue.textContent = result.score;
  outputs.decisionTitle.textContent = advice.title;
  outputs.adviceText.textContent = advice.text;
  outputs.heroDecision.textContent = advice.label;
  outputs.heroPayback.textContent = `${result.paybackMonths.toFixed(1)} meses`;
  outputs.heroSavings.textContent = euro(result.annualSavings);

  outputs.scoreCircle.style.strokeDashoffset =
    circumference - (circumference * result.score) / 100;
  outputs.scoreCircle.style.stroke = advice.color;
}

Object.values(fields).forEach((field) => field.addEventListener("input", update));
update();
