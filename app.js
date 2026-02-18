// ---------- Helpers ----------
function clampNum(n, min, max) {
  if (Number.isNaN(n)) return min;
  return Math.min(max, Math.max(min, n));
}

function fmtSI(value, unit) {
  // Simple SI formatter for large/small values
  const abs = Math.abs(value);

  if (abs === 0) return `0 ${unit}`;

  const prefixes = [
    { p: "p", f: 1e-12 },
    { p: "n", f: 1e-9 },
    { p: "µ", f: 1e-6 },
    { p: "m", f: 1e-3 },
    { p: "", f: 1 },
    { p: "k", f: 1e3 },
    { p: "M", f: 1e6 },
    { p: "G", f: 1e9 },
    { p: "T", f: 1e12 },
  ];

  // pick nearest
  let best = prefixes[4];
  for (const pr of prefixes) {
    const scaled = abs / pr.f;
    if (scaled >= 1 && scaled < 1000) {
      best = pr;
      break;
    }
  }

  const out = value / best.f;
  const rounded = Math.abs(out) >= 100 ? out.toFixed(1) : Math.abs(out) >= 10 ? out.toFixed(2) : out.toFixed(3);
  return `${rounded} ${best.p}${unit}`;
}

// ---------- Diagram toggles ----------
const toggleShieldBtn = document.getElementById("toggleShieldBtn");
const toggleLabelsBtn = document.getElementById("toggleLabelsBtn");

const shield = document.getElementById("shield");
const insideField = document.getElementById("insideField");
const labels = document.getElementById("labels");

let shieldOn = false;
let labelsOn = true;

function renderDiagram() {
  // Shield ON: show shield; hide inside field lines
  shield.classList.toggle("hidden", !shieldOn);
  insideField.classList.toggle("hidden", shieldOn);

  toggleShieldBtn.textContent = shieldOn ? "Shield: ON" : "Shield: OFF";
  toggleShieldBtn.style.borderColor = shieldOn ? "rgba(46, 229, 157, 0.6)" : "rgba(77, 163, 255, 0.35)";
  toggleShieldBtn.style.background = shieldOn ? "rgba(46, 229, 157, 0.12)" : "rgba(77, 163, 255, 0.18)";

  labels.classList.toggle("hidden", !labelsOn);
  toggleLabelsBtn.textContent = labelsOn ? "Labels: ON" : "Labels: OFF";
}

toggleShieldBtn.addEventListener("click", () => {
  shieldOn = !shieldOn;
  renderDiagram();
});

toggleLabelsBtn.addEventListener("click", () => {
  labelsOn = !labelsOn;
  renderDiagram();
});

renderDiagram();

// ---------- Calculators ----------
const k = 8.99e9; // N·m^2/C^2
const eps0 = 8.854e-12; // C^2/(N·m^2)
const c = 3.0e8; // m/s

document.getElementById("calcEBtn").addEventListener("click", () => {
  const qNc = Number(document.getElementById("qNc").value);
  const rCm = Number(document.getElementById("rCm").value);

  const Q = qNc * 1e-9; // nC -> C
  const r = rCm * 1e-2; // cm -> m
  const rSafe = clampNum(r, 1e-6, 1e6);

  const E = (k * Q) / (rSafe * rSafe); // N/C
  document.getElementById("eOut").textContent = `Result: E = ${fmtSI(E, "N/C")}`;
});

document.getElementById("calcFluxBtn").addEventListener("click", () => {
  const qEncNc = Number(document.getElementById("qEncNc").value);
  const Qenc = qEncNc * 1e-9; // C

  const flux = Qenc / eps0; // N·m^2/C
  document.getElementById("fluxOut").textContent = `Result: Φ = ${fmtSI(flux, "N·m²/C")}`;
});

document.getElementById("calcMeshBtn").addEventListener("click", () => {
  const fMHz = Number(document.getElementById("freqMHz").value);
  const f = clampNum(fMHz, 0.001, 1e6) * 1e6; // MHz -> Hz

  const lambda = c / f; // m
  const holeMax = lambda / 20; // rule of thumb

  const lambdaText = fmtSI(lambda, "m");
  const holeText = fmtSI(holeMax, "m");

  document.getElementById("meshOut").textContent = `Result: λ = ${lambdaText} | suggested hole size ≤ ${holeText}`;
});

// ---------- Quiz ----------
const quizForm = document.getElementById("quizForm");
const quizOut = document.getElementById("quizOut");

const answers = {
  q1: "b",
  q2: "b",
  q3: "a",
  q4: "b",
  q5: "a",
};

quizForm.addEventListener("submit", (e) => {
  e.preventDefault();

  let score = 0;
  let total = Object.keys(answers).length;
  let missing = 0;

  for (const q of Object.keys(answers)) {
    const picked = new FormData(quizForm).get(q);
    if (!picked) {
      missing += 1;
      continue;
    }
    if (picked === answers[q]) score += 1;
  }

  if (missing > 0) {
    quizOut.textContent = `Score: incomplete. You missed ${missing} question(s).`;
    quizOut.style.borderColor = "rgba(255, 255, 255, 0.12)";
    return;
  }

  quizOut.textContent = `Score: ${score}/${total}`;

  if (score === total) {
    quizOut.style.borderColor = "rgba(46, 229, 157, 0.6)";
  } else if (score >= total - 1) {
    quizOut.style.borderColor = "rgba(115, 209, 255, 0.6)";
  } else {
    quizOut.style.borderColor = "rgba(255, 92, 122, 0.55)";
  }
});
