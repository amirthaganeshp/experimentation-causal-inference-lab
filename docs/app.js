const t = document.getElementById('themeToggle');
if (t) {
  t.addEventListener('click', () => {
    const c = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', c);
    try { localStorage.setItem('theme', c); } catch (e) {}
  });
}

// --- 0. Plain-English Glossary (Searchable & Categorized) ---
let glossCat = 'Core A/B';
const GLOSSARY = [
  { cat: 'Core A/B', term: 'Control vs Treatment', what: 'Control = current version (A). Treatment = new change you are testing (B).', ex: 'Old gray "Buy" button vs new green "Buy" button.' },
  { cat: 'Core A/B', term: 'Randomization', what: 'Flipping a fair coin to put each user into A or B so both groups match on average.', ex: 'Balances big spenders, mobile users, and night owls equally.' },
  { cat: 'Core A/B', term: 'Counterfactual', what: '"What would have happened if we had NOT launched this change?"', ex: 'The Control group plays the role of that alternate world.' },
  { cat: 'Core A/B', term: 'Confounder', what: 'A hidden third factor causing two things to move together falsely.', ex: 'Ice cream sales & drowning both rise in summer (heat is the confounder).' },
  { cat: 'Core A/B', term: 'ATE (Avg Treatment Effect)', what: 'The average causal lift across all users in the experiment.', ex: 'New button lifted conversion by +1.2% on average.' },
  { cat: 'Core A/B', term: 'ITT vs TOT', what: 'ITT compares everyone originally assigned (fair!). TOT checks only those who actually used it.', ex: 'Keep everyone in your A/B math even if they ignored the feature.' },
  { cat: 'Planning & Safety', term: 'Baseline (p₀) & MDE', what: 'p₀ = current rate before testing. MDE = smallest lift worth shipping.', ex: 'Currently 10% buy; care only if we reach at least 11% (+1pp MDE).' },
  { cat: 'Planning & Safety', term: 'Alpha (α) & Power (1−β)', what: 'α = chance of a false alarm (usually 5%). Power = chance of catching a real win (80%).', ex: 'Higher power or smaller MDE needs more users.' },
  { cat: 'Planning & Safety', term: 'SRM (Sample Ratio Mismatch)', what: '50/50 split accidentally sent skewed counts (like 53% vs 47%).', ex: 'STOP! Usually a tracking bug, bot filter mismatch, or crash.' },
  { cat: 'Planning & Safety', term: 'A/A Test & Peeking', what: 'A/A compares old vs old to test tooling. Peeking daily inflates fake wins from 5% to 25%+!', ex: 'Wait until your planned end date (or use sequential mSPRT).' },
  { cat: 'Planning & Safety', term: 'Guardrail Metric', what: 'A "do not break this!" safety metric monitored alongside your main goal.', ex: 'Do not ship a +2% sales lift if app crashes or load time spikes.' },
  { cat: 'Planning & Safety', term: 'Novelty & Winner’s Curse', what: 'Novelty = shiny new clicks that fade. Winner’s Curse = first big win is often lucky/inflated.', ex: 'Use a small long-term holdout to verify lasting impact.' },
  { cat: 'Causal & Speed-Up', term: 'CUPED', what: 'Subtracts each user’s pre-test habit noise so real lift stands out faster.', ex: 'If correlation ρ=0.7, you need ~49% fewer users (2× faster!).' },
  { cat: 'Causal & Speed-Up', term: 'DiD & Parallel Trends', what: 'Treated jump minus Control jump. Assumes both moved at the same pace before launch.', ex: 'Chicago growth minus Detroit growth after a Chicago billboard.' },
  { cat: 'Causal & Speed-Up', term: 'Synthetic Control', what: 'Blends several unchanged cities into a custom "fake twin" matching pre-launch data.', ex: '0.5 × Austin + 0.5 × Denver tracks your target city.' },
  { cat: 'Causal & Speed-Up', term: 'Propensity Score & SMD', what: 'Matches each opted-in user with a look-alike non-user. SMD < 0.10 confirms fair match.', ex: 'Compares power shopper vs power shopper (no self-selection bias).' },
  { cat: 'Causal & Speed-Up', term: 'RDD & IV', what: 'RDD compares just above/below a strict cutoff. IV uses a random outside nudge.', ex: 'Credit score 700 (approved) vs 699 (denied) are nearly identical.' },
  { cat: 'Causal & Speed-Up', term: 'DoubleML & DAG Traps', what: 'DoubleML cleans messy confounders with ML. Never condition on Mediators or Colliders!', ex: 'Filtering on a shared outcome (Collider) creates fake links.' },
  { cat: 'Bandits & Stats', term: 'Multi-Armed Bandit (MAB)', what: 'Automatically sends more traffic to winning options in real time.', ex: 'Like slot machines: quickly stop putting coins in bad ones.' },
  { cat: 'Bandits & Stats', term: 'Explore vs Exploit / Regret', what: 'Explore = try uncertain options; Exploit = pick best so far; Regret = missed wins.', ex: 'Try a new restaurant (explore) vs your favorite spot (exploit).' },
  { cat: 'Bandits & Stats', term: 'IPW (Weighting)', what: 'Re-weights users by 1 / probability assigned to fix biased p-values.', ex: 'Required to measure causal lift fairly from bandit logs.' },
  { cat: 'Bandits & Stats', term: 'Switchback Test', what: 'Flips the whole city ON and OFF across time blocks to avoid spillover.', ex: 'Used by Uber/DoorDash where riders affect nearby drivers.' },
  { cat: 'Bandits & Stats', term: 'HTE / Uplift', what: 'Checking if a change helps one subgroup (+4%) while hurting another (−2%).', ex: 'A single overall average can hide opposing user effects.' },
  { cat: 'Bandits & Stats', term: 'Bonferroni / BH / mSPRT', what: 'Math guardrails protecting you when checking many metrics or peeking early.', ex: 'Stops luck from masquerading as a real win.' },
];
const GLOSS_CATS = ['All', 'Core A/B', 'Planning & Safety', 'Causal & Speed-Up', 'Bandits & Stats'];
function renderGlossary() {
  const q = (document.getElementById('glossSearch').value || '').trim().toLowerCase();
  document.getElementById('glossTabs').innerHTML = GLOSS_CATS.map((c) => `<button type="button" class="seg-btn ${c === glossCat ? 'active' : ''}" data-c="${c}">${c}</button>`).join('');
  document.getElementById('glossTabs').querySelectorAll('.seg-btn').forEach((b) => b.addEventListener('click', () => { glossCat = b.dataset.c; renderGlossary(); }));
  const items = GLOSSARY.filter((g) => (glossCat === 'All' || g.cat === glossCat) && (!q || g.term.toLowerCase().includes(q) || g.what.toLowerCase().includes(q) || g.ex.toLowerCase().includes(q)));
  document.getElementById('glossGrid').innerHTML = items.length
    ? items.map((g) => `<div class="card why-card"><strong>${g.term}</strong><div>${g.what}</div><div style="margin-top:4px;color:var(--muted);font-size:11.8px;"><em>Example:</em> ${g.ex}</div></div>`).join('')
    : '<div class="card">No matching terms — try clearing the search box!</div>';
}
document.getElementById('glossSearch').addEventListener('input', renderGlossary);

// --- 0. Causal Method Picker ---
let methodId = 'ab';
const METHODS = [
  { id: 'ab', lbl: 'Randomized A/B Test', when: 'You can randomly split users/sessions into Control vs Treatment.', idea: 'Gold standard! Randomization balances BOTH observed and hidden confounders automatically.', assump: 'SUTVA (no spillover between users), SRM passes, fixed horizon / sequential testing.' },
  { id: 'cuped', lbl: 'A/B + CUPED', when: 'You have pre-experiment metric history X correlated with outcome Y (ρ > 0.3).', idea: 'Subtracts each user’s natural pre-test baseline to shrink noise by ρ² and run tests faster!', assump: 'Covariate X MUST be strictly pre-experiment (never touched by treatment).' },
  { id: 'did', lbl: 'Difference-in-Differences', when: 'A launch/policy hit 1 region or group at a known time (no random split).', idea: 'Subtracts the Control group’s natural time trend from the Treatment group’s jump.', assump: 'Parallel Trends: both groups would have moved together without the launch.' },
  { id: 'psm', lbl: 'Propensity Matching (PSM)', when: 'Users self-selected (e.g., opted into loyalty program) and you have rich features X.', idea: 'Pairs each Treated user with a look-alike Control user who had the same odds P(T=1|X).', assump: 'No unobserved confounders + common overlap (SMD < 0.10 after matching).' },
  { id: 'iv', lbl: 'IV / RDD (Quick Note)', when: 'Hidden confounders exist, OR treatment triggers at a sharp score cutoff.', idea: 'Uses an exogenous nudge (IV) or compares users just above vs below a threshold (RDD).', assump: 'Relevance & exclusion restriction (IV); continuity at cutoff (RDD).' },
];
function renderMethods() {
  document.getElementById('methodTabs').innerHTML = METHODS.map((m) => `<button type="button" class="seg-btn ${m.id === methodId ? 'active' : ''}" data-id="${m.id}">${m.lbl}</button>`).join('');
  document.getElementById('methodTabs').querySelectorAll('.seg-btn').forEach((b) => b.addEventListener('click', () => { methodId = b.dataset.id; renderMethods(); }));
  const cur = METHODS.find((m) => m.id === methodId);
  document.getElementById('methodCards').innerHTML = [
    ['card why-card', 'When to Use', cur.when],
    ['card ok-card', 'Plain-English Idea', cur.idea],
    ['card warn-card', 'Key Assumption to Check', cur.assump],
  ].map(([cls, h, b]) => `<div class="${cls}"><strong>${h}</strong><span>${b}</span></div>`).join('');
}

// --- 1. Live Power & Sample Size Calculator ---
const Z_ALPHA = { '0.10': 1.6449, '0.05': 1.96, '0.01': 2.5758 };
const Z_POWER = { '0.80': 0.8416, '0.90': 1.2816, '0.95': 1.6449 };
function calcN(p0, mdeAbs, alphaKey, powerKey) {
  const p1 = Math.min(0.99, p0 + mdeAbs);
  const pb = 0.5 * (p0 + p1);
  const za = Z_ALPHA[alphaKey];
  const zb = Z_POWER[powerKey];
  return Math.ceil(((za * Math.sqrt(2 * pb * (1 - pb)) + zb * Math.sqrt(p0 * (1 - p0) + p1 * (1 - p1))) ** 2) / ((p1 - p0) ** 2));
}
function renderPower() {
  const p0Pct = Number(document.getElementById('pwBase').value);
  const mdePct = Number(document.getElementById('pwMde').value);
  const alphaKey = document.getElementById('pwAlpha').value;
  const powerKey = document.getElementById('pwPower').value;
  const traffic = Number(document.getElementById('pwTraffic').value);
  document.getElementById('pwBaseVal').textContent = `${p0Pct}%`;
  document.getElementById('pwMdeVal').textContent = `+${mdePct.toFixed(1)}pp`;
  document.getElementById('pwTrafficVal').textContent = traffic.toLocaleString();

  const p0 = p0Pct / 100;
  const nPer = calcN(p0, mdePct / 100, alphaKey, powerKey);
  const totalN = nPer * 2;
  const days = Math.max(1, Math.ceil(totalN / traffic));

  const mdes = [0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 4.0, 5.0];
  const ns = mdes.map((m) => calcN(p0, m / 100, alphaKey, powerKey));
  const maxN = Math.max(...ns);
  const mapX = (m) => 36 + ((m - 0.5) / 4.5) * 340;
  const mapY = (n) => 136 - (Math.min(n, maxN) / maxN) * 106;
  const line = mdes.map((m, i) => `${mapX(m).toFixed(1)},${mapY(ns[i]).toFixed(1)}`).join(' ');
  const curX = mapX(mdePct).toFixed(1);
  const curY = mapY(nPer).toFixed(1);

  document.getElementById('pwSvg').innerHTML = `
  <svg viewBox="0 0 400 162">
    <line x1="36" y1="136" x2="376" y2="136" stroke="var(--border)"/>
    <line x1="36" y1="24" x2="36" y2="136" stroke="var(--border)"/>
    <polyline points="${line}" fill="none" stroke="#38bdf8" stroke-width="2.5"/>
    <circle cx="${curX}" cy="${curY}" r="6" fill="#fb923c" stroke="#0f172a" stroke-width="1.5"/>
    <text x="44" y="20" fill="#38bdf8" font-size="10" font-weight="700">Sample Size per Variant vs MDE</text>
    <text x="206" y="154" text-anchor="middle" fill="var(--muted)" font-size="9.5">Minimum Detectable Effect (MDE in percentage points)</text>
  </svg>`;
  document.getElementById('pwCards').innerHTML = [
    ['card why-card', 'Users per Variant (n)', `<strong>${nPer.toLocaleString()}</strong> users`],
    ['card', 'Total Sample (50/50)', `<strong>${totalN.toLocaleString()}</strong> users`],
    ['card ok-card', 'Estimated Duration', `<strong>${days} day${days > 1 ? 's' : ''}</strong> (${Math.max(1, Math.ceil(days / 7))} full wk min recommended)`],
    ['card warn-card', 'Target Conversion (p₁)', `<strong>${(p0Pct + mdePct).toFixed(1)}%</strong> (+${((mdePct / p0Pct) * 100).toFixed(1)}% relative)`],
  ].map(([cls, k, v]) => `<div class="${cls}"><strong>${k}</strong><span>${v}</span></div>`).join('');
}
['pwBase', 'pwMde', 'pwAlpha', 'pwPower', 'pwTraffic'].forEach((id) => document.getElementById(id).addEventListener('input', renderPower));

// --- 2A. Guardrails & Decision ---
function renderGuardrails() {
  const latBad = document.getElementById('grLat').checked;
  const crashBad = document.getElementById('grCrash').checked;
  const liftFlat = document.getElementById('grLiftNeg').checked;
  const srmBad = checkSrm().srm;
  const regressed = [];
  if (latBad) regressed.push('p95 Latency');
  if (crashBad) regressed.push('Crash Rate');
  let verdict = 'SHIP', cls = 'badge-ship', msg = 'Primary metric positive (p=0.01), zero guardrails regressed, SRM healthy.';
  if (srmBad) { verdict = 'DEBUG_SRM'; cls = 'badge-hold'; msg = 'SRM failed (p < 0.001)! Do NOT read metric lift until traffic split is fixed.'; }
  else if (regressed.length) { verdict = 'HOLD_GUARDRAIL'; cls = 'badge-hold'; msg = `Hold rollout: ${regressed.join(' & ')} regressed significantly.`; }
  else if (liftFlat) { verdict = 'INVESTIGATE'; cls = 'badge-warn'; msg = 'Primary metric is flat (p=0.31). Check segments or run longer.'; }
  document.getElementById('grOut').innerHTML = `
    <div class="card"><strong>North Star (Conversion)</strong><span>${liftFlat ? '+0.2% (p = 0.31, flat)' : '+2.1% (p = 0.01, sig ✓)'}</span></div>
    <div class="card"><strong>Guardrails</strong><span>${regressed.length ? `⚠ ${regressed.join(', ')} regressed` : 'All healthy (Latency, Crash, Refund ✓)'}</span></div>
    <div class="card"><strong>Final Verdict</strong><span class="badge-verdict ${cls}">${verdict}</span><div style="margin-top:6px;color:var(--muted);">${msg}</div></div>`;
}

// --- 2B. SRM Check ---
function erfcApprox(x) {
  const z = Math.abs(x);
  const t2 = 1 / (1 + 0.5 * z);
  const r = t2 * Math.exp(-z * z - 1.26551223 + t2 * (1.00002368 + t2 * (0.37409196 + t2 * (0.09678418 + t2 * (-0.18628806 + t2 * (0.27886807 + t2 * (-1.13520398 + t2 * (1.48851587 + t2 * (-0.82215223 + t2 * 0.17087277)))))))));
  return x >= 0 ? r : 2 - r;
}
function checkSrm() {
  const c = Number(document.getElementById('srmC').value);
  const tr = Number(document.getElementById('srmT').value);
  const tot = c + tr;
  const exp = tot / 2;
  const chi2 = ((c - exp) ** 2) / exp + ((tr - exp) ** 2) / exp;
  const p = erfcApprox(Math.sqrt(chi2 / 2));
  return { c, tr, tot, chi2, p, srm: p < 0.001 };
}
function renderSrm() {
  const res = checkSrm();
  document.getElementById('srmCVal').textContent = res.c.toLocaleString();
  document.getElementById('srmTVal').textContent = res.tr.toLocaleString();
  const pctT = (res.tr / res.tot) * 100;
  document.getElementById('srmOut').innerHTML = `
    <strong>Chi-Square = ${res.chi2.toFixed(2)} · p = ${res.p < 0.0001 ? '< 0.0001' : res.p.toFixed(4)}</strong>
    <span>Split: ${(100 - pctT).toFixed(2)}% Control vs ${pctT.toFixed(2)}% Treatment</span>
    <div style="margin-top:8px;"><span class="badge-verdict ${res.srm ? 'badge-hold' : 'badge-ship'}">${res.srm ? 'SRM DETECTED — STOP & DEBUG' : 'HEALTHY 50/50 SPLIT'}</span></div>`;
  renderGuardrails();
}
['grLat', 'grCrash', 'grLiftNeg'].forEach((id) => document.getElementById(id).addEventListener('change', renderGuardrails));
['srmC', 'srmT'].forEach((id) => document.getElementById(id).addEventListener('input', renderSrm));

// --- 3. CUPED Variance Reduction ---
function renderCuped() {
  const rho = Number(document.getElementById('cupRho').value);
  document.getElementById('cupRhoVal').textContent = rho.toFixed(2);
  const redPct = rho * rho * 100;
  const sdNew = Math.sqrt(Math.max(0.05, 1 - rho * rho));
  const mapX = (x) => 200 + x * 46;
  const mapY = (d) => 136 - d * 120;
  const rawPts = [], cupPts = [];
  for (let i = -40; i <= 40; i++) {
    const x = i / 10;
    const dRaw = Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI);
    const dCup = Math.exp(-0.5 * (x / sdNew) ** 2) / (sdNew * Math.sqrt(2 * Math.PI));
    rawPts.push(`${mapX(x).toFixed(1)},${Math.max(12, mapY(dRaw)).toFixed(1)}`);
    cupPts.push(`${mapX(x).toFixed(1)},${Math.max(12, mapY(dCup)).toFixed(1)}`);
  }
  document.getElementById('cupSvg').innerHTML = `
  <svg viewBox="0 0 400 156">
    <line x1="20" y1="136" x2="380" y2="136" stroke="var(--border)"/>
    <polyline points="${rawPts.join(' ')}" fill="none" stroke="#94a3b8" stroke-width="2" stroke-dasharray="4,3"/>
    <polyline points="${cupPts.join(' ')}" fill="none" stroke="#34d399" stroke-width="2.6"/>
    <text x="24" y="20" fill="#94a3b8" font-size="10" font-weight="700">-- Raw Y (Wide Noise)</text>
    <text x="165" y="20" fill="#34d399" font-size="10" font-weight="700">— CUPED Y_adj (Narrower!)</text>
  </svg>`;
  document.getElementById('cupCards').innerHTML = [
    ['card ok-card', 'Variance Reduction (ρ²)', `<strong>${redPct.toFixed(1)}% smaller</strong> variance`],
    ['card why-card', 'Sample Size Saved', `Need <strong>${redPct.toFixed(0)}% fewer users</strong> for same power!`],
    ['card', 'Speed Multiplier', `Runs <strong>${(1 / Math.max(0.1, 1 - rho * rho)).toFixed(2)}× faster</strong>`],
  ].map(([cls, k, v]) => `<div class="${cls}"><strong>${k}</strong><span>${v}</span></div>`).join('');
}
document.getElementById('cupRho').addEventListener('input', renderCuped);

// --- 4. Difference-in-Differences (DiD) ---
let didMode = 'parallel';
function renderDid() {
  document.getElementById('didTabs').innerHTML = [['parallel', 'Parallel Trends Hold ✓'], ['violated', 'Trend Violated ⚠']].map(([id, l]) => `<button type="button" class="seg-btn ${id === didMode ? 'active' : ''}" data-id="${id}">${l}</button>`).join('');
  document.getElementById('didTabs').querySelectorAll('.seg-btn').forEach((b) => b.addEventListener('click', () => { didMode = b.dataset.id; renderDid(); }));
  const cPre = 90, cPost = 98, tPre = didMode === 'parallel' ? 100 : 104, tPost = 118;
  const cfPost = tPre + (cPost - cPre);
  const tau = (tPost - tPre) - (cPost - cPre);
  const mapY = (v) => 144 - (v - 82) * 3.1;
  document.getElementById('didSvg').innerHTML = `
  <svg viewBox="0 0 400 162">
    <line x1="205" y1="18" x2="205" y2="144" stroke="var(--warn)" stroke-dasharray="4,3"/>
    <text x="205" y="14" text-anchor="middle" fill="var(--warn)" font-size="9.5" font-weight="700">Launch</text>
    <line x1="70" y1="${mapY(cPre)}" x2="330" y2="${mapY(cPost)}" stroke="#38bdf8" stroke-width="2.6"/>
    <line x1="70" y1="${mapY(tPre)}" x2="330" y2="${mapY(cfPost)}" stroke="#94a3b8" stroke-width="2" stroke-dasharray="5,4"/>
    <line x1="70" y1="${mapY(tPre)}" x2="330" y2="${mapY(tPost)}" stroke="#34d399" stroke-width="2.8"/>
    <line x1="336" y1="${mapY(cfPost)}" x2="336" y2="${mapY(tPost)}" stroke="#fb923c" stroke-width="3"/>
    <text x="344" y="${(mapY(cfPost) + mapY(tPost)) / 2 + 4}" fill="#fb923c" font-size="10.5" font-weight="700">τ=+${tau}</text>
    <text x="70" y="156" text-anchor="middle" fill="var(--muted)" font-size="9.5">Pre-Period</text>
    <text x="330" y="156" text-anchor="middle" fill="var(--muted)" font-size="9.5">Post-Period</text>
  </svg>`;
  document.getElementById('didMeta').innerHTML = `<strong>DiD = (${tPost} − ${tPre}) − (${cPost} − ${cPre}) = +${tau.toFixed(1)}</strong> · ${didMode === 'parallel' ? 'Valid causal estimate (same pre-slope).' : '<strong style="color:var(--warn)">Warning:</strong> Pre-trends differed, so estimate mixes real lift + bias!'}`;
}

// --- 5. Propensity Score Matching (PSM) ---
let psmMode = 'matched';
function renderPsm() {
  document.getElementById('psmTabs').innerHTML = [['naive', 'Naive (Biased)'], ['matched', 'Matched PSM ✓']].map(([id, l]) => `<button type="button" class="seg-btn ${id === psmMode ? 'active' : ''}" data-id="${id}">${l}</button>`).join('');
  document.getElementById('psmTabs').querySelectorAll('.seg-btn').forEach((b) => b.addEventListener('click', () => { psmMode = b.dataset.id; renderPsm(); }));
  const treatedX = [250, 290, 320, 345];
  const ctrlX = psmMode === 'naive' ? [60, 95, 130, 170, 245, 288, 316, 342] : [245, 288, 316, 342];
  const tDots = treatedX.map((x) => `<circle cx="${x}" cy="58" r="8" fill="#34d399"/>`).join('');
  const cDots = ctrlX.map((x) => `<circle cx="${x}" cy="106" r="8" fill="#38bdf8" opacity="${psmMode === 'naive' && x < 200 ? '0.45' : '1'}"/>`).join('');
  const links = psmMode === 'matched' ? treatedX.map((x, i) => `<line x1="${x}" y1="66" x2="${ctrlX[i]}" y2="98" stroke="#fb923c" stroke-width="2" stroke-dasharray="3,2"/>`).join('') : '';
  document.getElementById('psmSvg').innerHTML = `
  <svg viewBox="0 0 400 156">
    <line x1="30" y1="132" x2="370" y2="132" stroke="var(--border)"/>
    <text x="16" y="62" fill="#34d399" font-size="9.5" font-weight="700">Treated</text>
    <text x="16" y="110" fill="#38bdf8" font-size="9.5" font-weight="700">Control</text>
    ${links}${tDots}${cDots}
    <text x="200" y="148" text-anchor="middle" fill="var(--muted)" font-size="9.5">Propensity Score P(Treated | X) → (Low 0.1 to High 0.9)</text>
  </svg>`;
  document.getElementById('psmMeta').innerHTML = psmMode === 'naive'
    ? '<strong style="color:var(--warn)">Naive Difference = +$48 (BIASED!)</strong> — compares eager power users against low-propensity casual users.'
    : '<strong style="color:var(--accent-2)">Matched ATT = +$9 (Clean!)</strong> — compares look-alike Treated &amp; Control users with SMD &lt; 0.10.';
}

// --- 6. Multi-Armed Bandits (MAB) Live Traffic & Regret Simulator ---
let mabAlgo = 'thompson';
const MAB_TRUE = [0.04, 0.07, 0.10]; // A, B, C
const MAB_NAMES = ['Variant A (4%)', 'Variant B (7%)', 'Variant C (10%)'];
let mabPulls = [0, 0, 0];
let mabWins = [0, 0, 0];
const MAB_INFO = {
  eps: { lbl: 'ε-Greedy (10%)', desc: 'Exploits current winner <strong>90%</strong> of the time; randomly explores <strong>10%</strong>.' },
  thompson: { lbl: 'Thompson Sampling', desc: 'Draws from Bayesian Beta posteriors — naturally balances <strong>explore &amp; exploit</strong>!' },
  ucb: { lbl: 'UCB', desc: 'Picks highest <code>mean + uncertainty bonus</code> (bonus shrinks as traffic grows).' },
  contextual: { lbl: 'Contextual Bandits', desc: 'Uses user features (device, geo, history) to personalize the best variant per user.' },
};
function sampleNormalApprox() {
  return (Math.random() + Math.random() + Math.random() + Math.random() - 2) * 1.15;
}
function pickMabArm() {
  if (mabAlgo === 'eps') {
    if (Math.random() < 0.10) return Math.floor(Math.random() * 3);
    const rates = [0, 1, 2].map((i) => (mabPulls[i] ? mabWins[i] / mabPulls[i] : 0.5));
    return rates.indexOf(Math.max(...rates));
  }
  if (mabAlgo === 'ucb') {
    const tot = mabPulls.reduce((a, b) => a + b, 0) + 1;
    const scores = [0, 1, 2].map((i) => {
      if (!mabPulls[i]) return 999;
      return mabWins[i] / mabPulls[i] + Math.sqrt((1.2 * Math.log(tot)) / mabPulls[i]);
    });
    return scores.indexOf(Math.max(...scores));
  }
  // Thompson (approx Beta via mean + sd*Z) & Contextual demo
  const samples = [0, 1, 2].map((i) => {
    const a = 1 + mabWins[i];
    const b = 1 + (mabPulls[i] - mabWins[i]);
    const mu = a / (a + b);
    const sd = Math.sqrt((a * b) / (((a + b) ** 2) * (a + b + 1)));
    return mu + sd * sampleNormalApprox();
  });
  return samples.indexOf(Math.max(...samples));
}
function simMab(n) {
  for (let i = 0; i < n; i++) {
    const arm = pickMabArm();
    mabPulls[arm] += 1;
    if (Math.random() < MAB_TRUE[arm]) mabWins[arm] += 1;
  }
  renderMab();
}
function resetMab() { mabPulls = [0, 0, 0]; mabWins = [0, 0, 0]; simMab(30); }
function renderMab() {
  document.getElementById('mabTabs').innerHTML = Object.entries(MAB_INFO).map(([id, o]) => `<button type="button" class="seg-btn ${id === mabAlgo ? 'active' : ''}" data-id="${id}">${o.lbl}</button>`).join('');
  document.getElementById('mabTabs').querySelectorAll('.seg-btn').forEach((b) => b.addEventListener('click', () => { mabAlgo = b.dataset.id; resetMab(); }));
  const total = mabPulls.reduce((a, b) => a + b, 0) || 1;
  const totalWins = mabWins.reduce((a, b) => a + b, 0);
  const abExpected = total * ((0.04 + 0.07 + 0.10) / 3);
  const colors = ['#94a3b8', '#38bdf8', '#34d399'];
  const bars = [0, 1, 2].map((i) => {
    const share = mabPulls[i] / total;
    const bw = Math.max(4, share * 230);
    const y = 34 + i * 38;
    const obs = mabPulls[i] ? (mabWins[i] / mabPulls[i]) * 100 : 0;
    return `<text x="16" y="${y + 16}" fill="var(--text)" font-size="10.5" font-weight="700">${MAB_NAMES[i]}</text><rect x="120" y="${y}" width="${bw.toFixed(1)}" height="24" rx="5" fill="${colors[i]}" opacity="0.88"/><text x="${(126 + bw).toFixed(1)}" y="${y + 16}" fill="var(--text)" font-size="10">${(share * 100).toFixed(0)}% traffic (${mabPulls[i]} · obs ${obs.toFixed(1)}%)</text>`;
  }).join('');
  document.getElementById('mabSvg').innerHTML = `<svg viewBox="0 0 430 156"><text x="215" y="18" text-anchor="middle" fill="#38bdf8" font-size="10.5" font-weight="700">Live Traffic Split (${total} total users)</text>${bars}</svg>`;
  document.getElementById('mabCards').innerHTML = [
    ['card why-card', MAB_INFO[mabAlgo].lbl, MAB_INFO[mabAlgo].desc],
    ['card ok-card', 'Conversions vs Fixed A/B', `Bandit got <strong>${totalWins}</strong> conversions vs ~<strong>${abExpected.toFixed(1)}</strong> expected with equal 33/33/33 split!`],
    ['card warn-card', 'Causal Caveat', 'Adaptive weights bias naive p-values. Use <strong>IPW (Inverse Probability Weighting)</strong> with logged assignment odds.'],
  ].map(([cls, h, b]) => `<div class="${cls}"><strong>${h}</strong><span>${b}</span></div>`).join('');
}
document.getElementById('mabStepBtn').addEventListener('click', () => simMab(25));
document.getElementById('mabRunBtn').addEventListener('click', () => simMab(200));
document.getElementById('mabResetBtn').addEventListener('click', resetMab);

// --- 7. Advanced Causal Methods & DAG Traps ---
let advId = 'synth';
const ADV_METHODS = [
  { id: 'synth', lbl: 'Synthetic Control', problem: 'A policy/campaign hit just <strong>1 city or store</strong> (no single good match).', how: 'Builds a <strong>weighted blend</strong> of untreated donor cities so their pre-launch trend matches the treated city.', watch: 'Check pre-period fit error (RMSE) and run placebo tests on untreated cities.' },
  { id: 'rdd', lbl: 'RDD (Cutoff)', problem: 'Treatment triggers strictly at a sharp threshold (e.g., credit score ≥ 700).', how: 'Compares people <strong>just above (701)</strong> vs <strong>just below (699)</strong> — virtually identical except for treatment!', watch: 'Check for gaming/bunching right at the cutoff line.' },
  { id: 'iv', lbl: 'Instrumental Variables (IV)', problem: 'Hidden confounders exist, making simple comparisons biased.', how: 'Uses an <strong>external random nudge</strong> (instrument) that affects treatment but has NO direct arrow to outcome.', watch: 'Must satisfy Relevance (strong first stage) &amp; Exclusion Restriction.' },
  { id: 'dml', lbl: 'DoubleML', problem: 'High-dimensional observational data with many nonlinear confounders <code>X</code>.', how: 'Uses flexible ML models to predict &amp; residualize BOTH treatment and outcome with <strong>cross-fitting</strong>.', watch: 'Still requires no unmeasured confounders!' },
  { id: 'net', lbl: 'Switchbacks & Network Effects', problem: 'Marketplaces/social apps violate independence (treating one user shifts prices/supply for neighbors).', how: 'Use <strong>Cluster/Geo randomization</strong> or <strong>Switchback tests</strong> alternating ON/OFF time windows.', watch: 'Add cooldown/washout gaps between switchback windows.' },
  { id: 'dag', lbl: 'DAG Traps & Long-Term', problem: 'Accidentally controlling for the wrong column creates fake correlations!', how: '<strong>DO control</strong> Confounders (<code>X→T, X→Y</code>). <strong>DO NOT</strong> control Mediators (<code>T→M→Y</code>) or Colliders (<code>T→C←Y</code>)!', watch: 'Use small <strong>Holdouts</strong> to catch Novelty Effects &amp; Winner’s Curse; correct HTE slicing for multiple testing.' },
];
function renderAdv() {
  document.getElementById('advTabs').innerHTML = ADV_METHODS.map((a) => `<button type="button" class="seg-btn ${a.id === advId ? 'active' : ''}" data-id="${a.id}">${a.lbl}</button>`).join('');
  document.getElementById('advTabs').querySelectorAll('.seg-btn').forEach((b) => b.addEventListener('click', () => { advId = b.dataset.id; renderAdv(); }));
  const cur = ADV_METHODS.find((a) => a.id === advId);
  document.getElementById('advCards').innerHTML = [
    ['card', 'When You Need It', cur.problem],
    ['card ok-card', 'How It Works', cur.how],
    ['card warn-card', 'Watch Out For', cur.watch],
  ].map(([cls, h, b]) => `<div class="${cls}"><strong>${h}</strong><span>${b}</span></div>`).join('');
}

// --- 8. Guides & Python Source Grid ---
const BASE = 'https://github.com/amirthaganeshp/experimentation-causal-inference-lab/tree/main';
document.getElementById('modGrid').innerHTML = [
  ['00_start_here_plain_english_glossary ↗', 'Start Here! Zero-jargon glossary with everyday examples for every term', `${BASE}/00_start_here_plain_english_glossary`],
  ['01_ab_testing_and_power ↗', 'Hypotheses, MDE, sample size formula, SRM & peeking problem', `${BASE}/01_ab_testing_and_power`],
  ['02_metrics_guardrails_and_cuped ↗', 'North Star vs guardrails, Ship/Hold rules & CUPED derivation', `${BASE}/02_metrics_guardrails_and_cuped`],
  ['03_quasi_experiments_did_and_psm ↗', 'DiD parallel trends, Propensity Score Matching & method picker', `${BASE}/03_quasi_experiments_did_and_psm`],
  ['04_multi_armed_bandits_and_sequential ↗', 'MAB (ε-Greedy, Thompson, UCB, Contextual), IPW & mSPRT', `${BASE}/04_multi_armed_bandits_and_sequential`],
  ['05_advanced_causal_methods_and_pitfalls ↗', '8-Step Checklist, Synthetic Control, RDD, IV, DoubleML & DAGs', `${BASE}/05_advanced_causal_methods_and_pitfalls`],
  ['src/exp_lab/core.py ↗', 'Pure-Python functions for sample size, SRM, CUPED, DiD & PSM', `${BASE}/src/exp_lab`],
].map(([n, d, url]) => `<a class="card" href="${url}" target="_blank" rel="noopener"><strong>${n}</strong><span>${d}</span></a>`).join('');

renderGlossary();
renderMethods();
renderPower();
renderSrm();
renderCuped();
renderDid();
renderPsm();
resetMab();
renderAdv();
