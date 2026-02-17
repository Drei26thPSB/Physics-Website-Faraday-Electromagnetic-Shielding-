// ---------- Helpers ----------
function clamp(n, min, max) {
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, n));
}

function fmtSI(value, unit) {
  const abs = Math.abs(value);
  if (abs === 0) return `0 ${unit}`;

  const prefixes = [
    { p: "p", f: 1e-12 }, { p: "n", f: 1e-9 }, { p: "u", f: 1e-6 },
    { p: "m", f: 1e-3 }, { p: "", f: 1 }, { p: "k", f: 1e3 },
    { p: "M", f: 1e6 }, { p: "G", f: 1e9 }, { p: "T", f: 1e12 },
  ];

  let best = prefixes[4];
  for (const pr of prefixes) {
    const scaled = abs / pr.f;
    if (scaled >= 1 && scaled < 1000) {
      best = pr;
      break;
    }
  }

  const out = value / best.f;
  const rounded =
    Math.abs(out) >= 100 ? out.toFixed(1) :
    Math.abs(out) >= 10 ? out.toFixed(2) :
    out.toFixed(3);

  return `${rounded} ${best.p}${unit}`;
}

// ---------- Diagram ----------
const toggleShieldBtn = document.getElementById("toggleShieldBtn");
const toggleLabelsBtn = document.getElementById("toggleLabelsBtn");
const shield = document.getElementById("shield");
const insideField = document.getElementById("insideField");
const labels = document.getElementById("labels");

if (toggleShieldBtn && toggleLabelsBtn && shield && insideField && labels) {
  const state = {
    shieldOn: false,
    labelsOn: true,
  };

  function renderDiagram() {
    shield.classList.toggle("hidden", !state.shieldOn);
    insideField.classList.toggle("hidden", state.shieldOn);

    toggleShieldBtn.textContent = state.shieldOn ? "Shield: ON" : "Shield: OFF";
    toggleShieldBtn.style.borderColor = state.shieldOn ? "rgba(46, 229, 157, 0.6)" : "rgba(77, 163, 255, 0.35)";
    toggleShieldBtn.style.background = state.shieldOn ? "rgba(46, 229, 157, 0.12)" : "rgba(77, 163, 255, 0.18)";

    labels.classList.toggle("hidden", !state.labelsOn);
    toggleLabelsBtn.textContent = state.labelsOn ? "Labels: ON" : "Labels: OFF";
  }

  toggleShieldBtn.addEventListener("click", () => {
    state.shieldOn = !state.shieldOn;
    renderDiagram();
  });

  toggleLabelsBtn.addEventListener("click", () => {
    state.labelsOn = !state.labelsOn;
    renderDiagram();
  });

  renderDiagram();
}

// ---------- Constants ----------
const k = 8.99e9;       // N*m^2/C^2
const eps0 = 8.854e-12; // C^2/(N*m^2)
const c = 3.00e8;       // m/s

// ---------- Calc 1: E-field ----------
const calcEBtn = document.getElementById("calcEBtn");
if (calcEBtn) {
  calcEBtn.addEventListener("click", () => {
    const qNc = Number(document.getElementById("qNc")?.value);
    const rCm = Number(document.getElementById("rCm")?.value);
    const eOut = document.getElementById("eOut");
    const eSteps = document.getElementById("eSteps");
    if (!eOut || !eSteps) return;

    const Q = qNc * 1e-9; // nC -> C
    const r = rCm * 1e-2; // cm -> m
    const rSafe = clamp(r, 1e-6, 1e6);
    const E = (k * Q) / (rSafe * rSafe);

    eOut.textContent = `Result: E = ${fmtSI(E, "N/C")}`;
    eSteps.textContent = `Solution: E = kQ/r^2 = (8.99e9 x ${Q.toExponential(3)}) / (${rSafe.toExponential(3)})^2 = ${E.toExponential(3)} N/C`;
    eSteps.classList.add("show");
  });
}

// ---------- Calc 2: Flux ----------
const calcFluxBtn = document.getElementById("calcFluxBtn");
if (calcFluxBtn) {
  calcFluxBtn.addEventListener("click", () => {
    const qEncNc = Number(document.getElementById("qEncNc")?.value);
    const fluxOut = document.getElementById("fluxOut");
    const fluxSteps = document.getElementById("fluxSteps");
    if (!fluxOut || !fluxSteps) return;

    const Qenc = qEncNc * 1e-9;
    const flux = Qenc / eps0;

    fluxOut.textContent = `Result: Phi = ${fmtSI(flux, "N*m^2/C")}`;
    fluxSteps.textContent = `Solution: Phi = Qenc/eps0 = ${Qenc.toExponential(3)} / ${eps0.toExponential(3)} = ${flux.toExponential(3)} N*m^2/C`;
    fluxSteps.classList.add("show");
  });
}

// ---------- Calc 3: Mesh rule ----------
const calcMeshBtn = document.getElementById("calcMeshBtn");
if (calcMeshBtn) {
  calcMeshBtn.addEventListener("click", () => {
    const fMHz = Number(document.getElementById("freqMHz")?.value);
    const meshOut = document.getElementById("meshOut");
    const meshSteps = document.getElementById("meshSteps");
    if (!meshOut || !meshSteps) return;

    const f = clamp(fMHz, 0.001, 1e6) * 1e6; // MHz -> Hz
    const lambda = c / f;
    const holeMax = lambda / 20;

    meshOut.textContent = `Result: lambda = ${fmtSI(lambda, "m")} | opening <= ${fmtSI(holeMax, "m")}`;
    meshSteps.textContent = `Solution: f = ${f.toExponential(3)} Hz, lambda = c/f = ${c.toExponential(3)} / ${f.toExponential(3)} = ${lambda.toExponential(3)} m, max opening = lambda/20 = ${holeMax.toExponential(3)} m`;
    meshSteps.classList.add("show");
  });
}

// ---------- Quiz ----------
const quizForm = document.getElementById("quizForm");
const quizOut = document.getElementById("quizOut");
const answers = { q1: "b", q2: "b", q3: "a", q4: "b", q5: "a" };
const answerText = {
  q1: { a: "Large and random", b: "Approximately zero", c: "Always the same as outside" },
  q2: { a: "It has large openings", b: "Openings are small compared to wavelength", c: "It is painted dark" },
  q3: { a: "Enclosed charge", b: "Temperature", c: "Mass" },
  q4: { a: "Increasing gravity", b: "Reducing electromagnetic interference", c: "Making food spicy" },
  q5: { a: "True", b: "False" },
};

if (quizForm && quizOut) {
  quizForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const data = new FormData(quizForm);
    let score = 0;
    let missing = 0;

    for (const [q, correct] of Object.entries(answers)) {
      const picked = data.get(q);
      const feedbackEl = document.getElementById(`${q}Feedback`);

      if (!picked) {
        missing++;
        if (feedbackEl) {
          feedbackEl.textContent = `No answer selected. Correct answer: ${answerText[q][correct]}.`;
          feedbackEl.className = "q-feedback warn show";
        }
        continue;
      }

      if (picked === correct) {
        score++;
        if (feedbackEl) {
          feedbackEl.textContent = `Correct: ${answerText[q][correct]}.`;
          feedbackEl.className = "q-feedback ok show";
        }
      } else if (feedbackEl) {
        feedbackEl.textContent = `Your answer: ${answerText[q][picked]}. Correct answer: ${answerText[q][correct]}.`;
        feedbackEl.className = "q-feedback bad show";
      }
    }

    const total = Object.keys(answers).length;

    if (missing > 0) {
      quizOut.textContent = `Score: ${score}/${total} (missing ${missing})`;
      quizOut.style.borderColor = "rgba(0, 0, 0, 0.12)";
      return;
    }

    quizOut.textContent = `Score: ${score}/${total}`;

    if (score === total) quizOut.style.borderColor = "rgba(46, 229, 157, 0.6)";
    else if (score >= total - 1) quizOut.style.borderColor = "rgba(77, 163, 255, 0.6)";
    else quizOut.style.borderColor = "rgba(255, 92, 122, 0.55)";
  });
}
