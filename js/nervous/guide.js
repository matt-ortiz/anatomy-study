// Illustrated study guide for the Nervous System unit, plus the unit's hero and home cards.
// js/app.js calls window.UNIT_GUIDE (see "Unit guide" there). Everything here comes from the
// three class slide decks; lines marked "Memory hook" are study aids, not slide text.
(function () {
  "use strict";

  // Colors follow the textbook figures: sensory is blue, motor is red,
  // sympathetic is green and parasympathetic is purple.
  const CHAPTERS = [
    { id: "map", n: "1", title: "The big picture", blurb: "The three jobs of the system and how its divisions fit together.", first: "organization" },
    { id: "tissue", n: "2", topic: "tissue", title: "Neurons & support cells", blurb: "Parts of a neuron, the six support cells and how neurons are classified.", first: "neuron" },
    { id: "impulse", n: "3", topic: "impulse", title: "Nerve impulses & reflexes", blurb: "The action potential step by step, the synapse and the reflex arc.", first: "impulse-start", test: true },
    { id: "brain", n: "4", topic: "brain", title: "The brain", blurb: "Four regions, the lobes and what each part is in charge of.", first: "brain-sagittal", test: true },
    { id: "cord", n: "5", topic: "cord", title: "Protection & spinal cord", blurb: "Meninges, cerebrospinal fluid, the blood brain barrier and the cord.", first: "meninges" },
    { id: "pns", n: "6", topic: "pns", title: "Peripheral & autonomic", blurb: "Nerve structure, spinal nerves and fight-or-flight vs housekeeping.", first: "nerve", test: true },
  ];
  const CH = Object.fromEntries(CHAPTERS.map(c => [c.id, c]));

  // What the teacher flagged: "(on the test)" in a slide title, or a star.
  const ON_TEST = [
    { label: "Starting a nerve impulse", guide: "impulse" },
    { label: "The action potential", guide: "impulse" },
    { label: "Parts of the brain", study: "brain-sagittal" },
    { label: "Structure of a nerve", study: "nerve" },
    { label: "Spinal nerves", study: "spinal-nerves" },
  ];
  const STARRED = [
    { label: "Organization of the nervous system", study: "organization" },
    { label: "Neuron anatomy", study: "neuron" },
    { label: "Multipolar, bipolar, unipolar", study: "neuron-shapes" },
    { label: "Regions of the brain", study: "brain-regions" },
    { label: "Cerebral hemispheres", study: "cerebrum" },
    { label: "Sensory and motor areas", study: "motor-sensory" },
    { label: "Spinal cord cross section", study: "spinal-cord-section" },
    { label: "Somatic vs autonomic", study: "somatic-autonomic" },
  ];

  // ---------- Small building blocks ----------
  const h = (title, tag) => `<h2 class="n-h">${title}${tag ? ` <span class="n-flag${tag[0] === "★" ? " n-flag-star" : ""}">${tag}</span>` : ""}</h2>`;
  const hook = html => `<aside class="n-hook"><span class="n-hook-label">Memory hook</span><div>${html}</div></aside>`;
  const flagged = html => `<aside class="n-test"><span class="n-test-label">On the test</span><div>${html}</div></aside>`;
  const cards = (items, cls = "") => `<div class="n-cards ${cls}">${items.map(c =>
    `<div class="n-card" ${c.tone ? `data-tone="${c.tone}"` : ""}>${c.tag ? `<span class="n-tag">${c.tag}</span>` : ""}<h3>${c.t}</h3><p>${c.d}</p></div>`).join("")}</div>`;
  const flow = (items, cls = "") => `<ol class="n-flow ${cls}">${items.map((s, i) =>
    `<li ${s.tone ? `data-tone="${s.tone}"` : ""}><span class="n-flow-n">${i + 1}</span><div><b>${s.t}</b>${s.d ? `<span>${s.d}</span>` : ""}</div></li>`).join("")}</ol>`;
  const compare = (heads, rows) => `<div class="n-table-wrap"><table class="n-table">
    <thead><tr><th></th>${heads.map(x => `<th data-tone="${x.tone}">${x.t}</th>`).join("")}</tr></thead>
    <tbody>${rows.map(r => `<tr><th>${r[0]}</th>${r.slice(1).map(c => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;

  // ---------- Hero ----------
  const AXON = "M150 118 C 215 84, 285 160, 360 122 S 470 92, 536 116";
  const neuronSVG = `
    <svg class="n-neuron" viewBox="0 0 640 230" aria-hidden="true">
      <g class="n-dend" fill="none" stroke-linecap="round">
        <path d="M112 118 C 84 96, 66 74, 44 44 M70 76 C 58 78, 44 76, 30 68 M62 64 C 62 50, 66 38, 74 28"/>
        <path d="M112 118 C 78 120, 52 122, 18 112 M56 120 C 44 130, 34 134, 20 136"/>
        <path d="M112 118 C 90 146, 74 168, 56 200 M78 164 C 64 166, 50 170, 38 180 M68 182 C 70 194, 70 204, 66 214"/>
        <path d="M112 118 C 116 92, 122 66, 134 34 M124 68 C 136 60, 146 52, 152 40"/>
        <path d="M112 118 C 120 148, 130 172, 146 198 M132 174 C 122 184, 116 194, 114 208"/>
      </g>
      <path class="n-axon" d="${AXON}" fill="none"/>
      <path class="n-myelin" d="${AXON}" fill="none"/>
      <g class="n-term" fill="none" stroke-linecap="round">
        <path d="M536 116 C 560 100, 578 84, 600 70 M536 116 C 566 116, 586 118, 612 122 M536 116 C 558 134, 574 150, 596 170"/>
      </g>
      <g class="n-bulbs"><circle cx="602" cy="68" r="6"/><circle cx="615" cy="122" r="6"/><circle cx="598" cy="172" r="6"/></g>
      <circle class="n-soma" cx="112" cy="118" r="38"/>
      <circle class="n-nucleus" cx="108" cy="114" r="15"/>
      <circle class="n-nucleolus" cx="104" cy="111" r="5"/>
      <circle class="n-pulse" r="7" style="offset-path:path('${AXON}')"/>
      <circle class="n-pulse n-pulse-2" r="7" style="offset-path:path('${AXON}')"/>
    </svg>`;

  function heroHTML(api) {
    const c = api.counts(), p = api.progress();
    const pct = p.total ? Math.round(p.done / p.total * 100) : 0;
    return `
      <section class="n-hero">
        <div class="n-hero-text">
          <p class="n-kicker">Anatomy · Nervous system</p>
          <h1>Think fast.<br>This is how your body does it.</h1>
          <p class="n-lede">Neurons, the brain and spinal cord, and the nerves that reach everything else. Read the guide, study the diagrams, then quiz yourself.</p>
          <div class="n-stats">
            <span><b>${c.diagrams}</b> diagrams</span>
            <span><b>${c.questions}</b> questions</span>
            <span><b>${c.blanks}</b> fill-ins</span>
          </div>
          <div class="n-hero-progress" role="img" aria-label="${pct}% mastered">
            <div class="n-hero-bar"><span style="width:${pct}%"></span></div>
            <span>${p.done} of ${p.total} mastered</span>
          </div>
        </div>
        ${neuronSVG}
      </section>`;
  }

  // ---------- Home cards ----------
  function homeHTML(api) {
    const chapter = c => {
      const p = c.topic ? api.progress(c.topic) : null;
      const pct = p && p.total ? Math.round(p.done / p.total * 100) : 0;
      return `<button class="n-chapter" data-guide="${c.id}" data-sec="${c.id}">
        <span class="n-chapter-n">${c.n}</span>
        <span class="n-chapter-body">
          <span class="n-chapter-title">${c.title}${c.test ? ` <span class="n-flag">On the test</span>` : ""}</span>
          <span class="n-chapter-blurb">${c.blurb}</span>
          ${p ? `<span class="n-chapter-bar"><span style="width:${pct}%"></span></span>` : ""}
        </span>
        <span class="n-chapter-go" aria-hidden="true">→</span>
      </button>`;
    };
    const chip = x => `<button class="n-pill" ${x.guide ? `data-guide="${x.guide}"` : `data-study="${x.study}"`}>${x.label}</button>`;
    return `
      <section class="card n-guide-card">
        <div class="n-card-head">
          <h2>Start with the study guide</h2>
          <p class="muted">Six short chapters that explain the unit in plain words, with the teacher's key phrases in bold.</p>
        </div>
        <div class="n-chapters">${CHAPTERS.map(chapter).join("")}</div>
      </section>
      <section class="card n-watch">
        <div class="n-watch-col">
          <h2><span class="n-flag">On the test</span> Your teacher said so</h2>
          <p class="muted">These slides are marked "on the test". Learn them first.</p>
          <div class="n-pills">${ON_TEST.map(chip).join("")}</div>
        </div>
        <div class="n-watch-col">
          <h2><span class="n-star" aria-hidden="true">★</span> Starred slides</h2>
          <p class="muted">Your teacher put a star on these. Expect to label them.</p>
          <div class="n-pills">${STARRED.map(chip).join("")}</div>
        </div>
      </section>`;
  }

  // ---------- Chapter 1: the big picture ----------
  const ORG = {
    ns: { t: "Nervous system", d: "The body's control and communication system. It gathers information, decides what to do and sends out a response." },
    cns: { t: "Central nervous system (CNS)", tone: "cns", d: "The <b>brain</b> and the <b>spinal cord</b>. This is where integration happens." },
    pns: { t: "Peripheral nervous system (PNS)", tone: "pns", d: "<b>Nerves outside the brain and spinal cord</b>: the cranial nerves and the spinal nerves." },
    sensory: { t: "Sensory (afferent) division", tone: "sensory", d: "Nerve fibers that <b>carry information to the central nervous system</b> from the sense organs." },
    motor: { t: "Motor (efferent) division", tone: "motor", d: "Nerve fibers that <b>carry impulses away from the central nervous system</b>." },
    somatic: { t: "Somatic nervous system", tone: "somatic", d: "<b>Voluntary.</b> It controls skeletal muscles." },
    autonomic: { t: "Autonomic nervous system", tone: "autonomic", d: "<b>Involuntary.</b> It controls cardiac muscle, smooth muscle and glands." },
    symp: { t: "Sympathetic division", tone: "symp", d: "<b>\"Fight-or-flight.\"</b> The E division: exercise, excitement, emergency and embarrassment." },
    para: { t: "Parasympathetic division", tone: "para", d: "<b>Housekeeping.</b> The D division: digestion, defecation and diuresis. It conserves energy." },
  };
  const orgNode = (id, sub) => `<button class="n-org-node" data-org="${id}" ${ORG[id].tone ? `data-tone="${ORG[id].tone}"` : ""}><b>${ORG[id].t.replace(/ \((CNS|PNS)\)/, "")}</b>${sub ? `<span>${sub}</span>` : ""}</button>`;
  const orgHTML = () => `
    <div class="n-org" role="group" aria-label="Organization of the nervous system">
      <ul class="n-tree"><li>${orgNode("ns")}
        <ul>
          <li>${orgNode("cns", "brain and spinal cord")}</li>
          <li>${orgNode("pns", "cranial and spinal nerves")}
            <ul>
              <li>${orgNode("sensory", "to the CNS")}</li>
              <li>${orgNode("motor", "away from the CNS")}
                <ul>
                  <li>${orgNode("somatic", "voluntary")}</li>
                  <li>${orgNode("autonomic", "involuntary")}
                    <ul>
                      <li>${orgNode("symp", "fight-or-flight")}</li>
                      <li>${orgNode("para", "housekeeping")}</li>
                    </ul>
                  </li>
                </ul>
              </li>
            </ul>
          </li>
        </ul>
      </li></ul>
      <div class="n-org-detail" id="n-org-detail" aria-live="polite"></div>
    </div>`;
  const orgDetail = id => `<h3>${ORG[id].t}</h3><p>${ORG[id].d}</p>`;

  const chMap = () => `
    ${h("Three jobs")}
    <p>Everything the nervous system does comes down to three steps, always in this order.</p>
    ${flow([
      { t: "Sensory input", d: "Gathering information. It monitors changes inside and outside the body. Those changes are called <b>stimuli</b>.", tone: "sensory" },
      { t: "Integration", d: "It processes and interprets the sensory input and <b>decides if action is needed</b>.", tone: "cns" },
      { t: "Motor output", d: "A response to the integrated stimuli. The response <b>activates muscles or glands</b>.", tone: "motor" },
    ], "n-flow-row")}

    ${h("How it's organized", "★ Starred")}
    <p>Tap any box to see what it does. The split starts by structure (CNS or PNS), then by direction, then by what gets controlled.</p>
    ${orgHTML()}
    ${hook("<b>Afferent arrives, efferent exits.</b> Sensory fibers are afferent (they arrive at the CNS). Motor fibers are efferent (they exit the CNS).")}`;

  // ---------- Chapter 2: neurons & support cells ----------
  const chTissue = () => `
    ${h("The neuron", "★ Starred")}
    <p>Neurons are nerve cells, <b>specialized to transmit messages</b>. Each has a cell body and processes (fibers) that extend from it. A message moves through the parts in one direction.</p>
    ${flow([
      { t: "Dendrites", d: "Conduct impulses <b>toward</b> the cell body." },
      { t: "Cell body", d: "The nucleus and <b>metabolic center</b> of the cell. It has a large nucleolus." },
      { t: "Axon", d: "Conducts impulses <b>away from</b> the cell body." },
      { t: "Axonal terminals", d: "Contain <b>vesicles with neurotransmitters</b>." },
    ], "n-flow-row n-flow-4")}
    ${cards([
      { t: "Nissl substance", d: "Specialized <b>rough endoplasmic reticulum</b> in the cell body." },
      { t: "Neurofibrils", d: "<b>Intermediate cytoskeleton</b> that maintains the cell's shape." },
      { t: "Schwann cells", d: "Produce <b>myelin sheaths</b> around the axon in jelly-roll fashion." },
      { t: "Nodes of Ranvier", d: "<b>Gaps in the myelin sheath</b> along the axon." },
      { t: "Synaptic cleft", d: "The <b>gap between adjacent neurons</b>." },
      { t: "Synapse", d: "The <b>junction between nerves</b>." },
    ], "n-cards-3")}
    ${hook("<b>D</b>endrites <b>d</b>eliver to the cell body. <b>A</b>xons carry it <b>a</b>way.")}

    ${h("Support cells (neuroglia)")}
    <p>Six cells hold up, protect and insulate the neurons. Four work in the CNS and two in the PNS.</p>
    <div class="n-split">
      <div><h3 class="n-split-title" data-tone="cns">In the CNS</h3>
        ${cards([
          { t: "Astrocytes", d: "Abundant, <b>star-shaped</b> cells. They brace neurons, form a barrier between capillaries and neurons, and control the chemical environment of the brain." },
          { t: "Microglia", d: "<b>Spider-like phagocytes</b> that dispose of debris." },
          { t: "Ependymal cells", d: "Line the cavities of the brain and spinal cord and <b>circulate cerebrospinal fluid</b>." },
          { t: "Oligodendrocytes", d: "Produce the <b>myelin sheath</b> around nerve fibers in the central nervous system." },
        ], "n-cards-1")}
      </div>
      <div><h3 class="n-split-title" data-tone="pns">In the PNS</h3>
        ${cards([
          { t: "Satellite cells", d: "<b>Protect neuron cell bodies</b>." },
          { t: "Schwann cells", d: "Form the <b>myelin sheath</b> in the peripheral nervous system." },
        ], "n-cards-1")}
        ${hook("Two cells make myelin. <b>Oligodendrocytes</b> do it in the CNS and <b>Schwann cells</b> do it in the PNS.")}
      </div>
    </div>

    ${h("Where the cell bodies are", "★ Starred")}
    <p>Most neuron cell bodies are found in the central nervous system.</p>
    ${cards([
      { t: "Gray matter", d: "Cell bodies and <b>unmyelinated fibers</b>." },
      { t: "Nuclei", d: "Clusters of cell bodies <b>within the white matter</b> of the central nervous system." },
      { t: "Ganglia", d: "Collections of cell bodies <b>outside the central nervous system</b>.", tone: "test" },
    ], "n-cards-3")}

    ${h("Sorting neurons by what they do")}
    ${cards([
      { tag: "Afferent", tone: "sensory", t: "Sensory neurons", d: "Carry impulses <b>from the sensory receptors</b>: cutaneous sense organs and proprioceptors (which detect stress or tension)." },
      { tag: "In between", tone: "cns", t: "Interneurons", d: "Also called association neurons. Found in neural pathways in the central nervous system. They <b>connect sensory and motor neurons</b>." },
      { tag: "Efferent", tone: "motor", t: "Motor neurons", d: "Carry impulses <b>from the central nervous system</b>." },
    ], "n-cards-3")}

    ${h("Sorting neurons by shape", "★ Starred")}
    ${cards([
      { t: "Multipolar", d: "<b>Many extensions</b> from the cell body. The <b>most common</b> type." },
      { t: "Bipolar", d: "<b>One axon and one dendrite</b>. Common in the <b>eye and nose</b>." },
      { t: "Unipolar", d: "A <b>short single process</b> leaving the cell body. <b>All sensory neurons</b>." },
    ], "n-cards-3 n-shapes")}
    ${hook("Count the poles. <b>Multi</b> = many, <b>bi</b> = two, <b>uni</b> = one.")}`;

  // ---------- Chapter 3: impulses & reflexes ----------
  // Membrane model: 8 spots along the axon. "hot" spots are depolarized (outside −, inside +).
  const STEPS = [
    { t: "Resting membrane", hot: [], d: "The plasma membrane at rest is <b>polarized</b>. Fewer positive ions are inside the cell than outside it.", key: "Outside +, inside −" },
    { t: "A stimulus arrives", hot: [0], na: 0, d: "A stimulus <b>depolarizes</b> the neuron's membrane. The depolarized membrane lets <b>sodium (Na⁺) flow inside</b>.", key: "Outside −, inside + (at that spot)" },
    { t: "The action potential starts", hot: [0, 1, 2], na: 1, d: "The <b>exchange of ions initiates an action potential</b> in the neuron. Action potential is another name for the nerve impulse.", key: "Na⁺ in = depolarization" },
    { t: "It spreads", hot: [0, 1, 2, 3, 4], arrow: true, d: "Once the action potential starts, it is <b>propagated over the entire axon</b>. Impulses travel faster when fibers have a myelin sheath.", key: "The whole axon, every time" },
    { t: "Repolarization", hot: [3, 4, 5, 6], k: 1, arrow: true, d: "<b>Potassium ions (K⁺) rush out</b> of the neuron after the sodium ions rush in. That re-polarizes the membrane.", key: "K⁺ out = repolarization" },
    { t: "The pump resets everything", hot: [], pump: true, d: "The <b>sodium-potassium pump</b> restores the original configuration. This action <b>requires ATP</b>.", key: "Pump needs ATP" },
  ];
  function membraneSVG(step) {
    const s = STEPS[step], cols = [0, 1, 2, 3, 4, 5, 6, 7], x = i => 96 + i * 53;
    const hot = i => s.hot.includes(i);
    const sign = (i, y, inside) => {
      const plus = inside ? hot(i) : !hot(i);
      return `<text x="${x(i)}" y="${y}" class="n-ion ${plus ? "plus" : "minus"}">${plus ? "+" : "−"}</text>`;
    };
    const runs = [];
    cols.forEach(i => { if (hot(i)) { const last = runs[runs.length - 1]; if (last && last[1] === i - 1) last[1] = i; else runs.push([i, i]); } });
    return `<svg class="n-membrane" viewBox="0 0 560 250" role="img" aria-label="${s.t}: ${s.key}">
      <defs><clipPath id="n-tube"><rect x="52" y="86" width="456" height="78" rx="39"/></clipPath>
        <marker id="n-ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="context-stroke"/></marker></defs>
      <text x="280" y="24" class="n-mem-label">outside the cell</text>
      <rect class="n-tube" x="52" y="86" width="456" height="78" rx="39"/>
      <g clip-path="url(#n-tube)">${runs.map(([a, b]) => `<rect class="n-hot" x="${x(a) - 27}" y="86" width="${(b - a + 1) * 53 + 1}" height="78"/>`).join("")}</g>
      <rect class="n-tube-edge" x="52" y="86" width="456" height="78" rx="39"/>
      ${cols.map(i => sign(i, 70, false) + sign(i, 190, false) + sign(i, 110, true) + sign(i, 152, true)).join("")}
      <text x="280" y="131" class="n-mem-label in">inside the axon</text>
      ${s.na != null ? `<g class="n-na"><line x1="${x(s.na) - 16}" y1="36" x2="${x(s.na) - 16}" y2="98" marker-end="url(#n-ah)"/><text x="${x(s.na) - 26}" y="46" text-anchor="end">Na⁺</text></g>` : ""}
      ${s.k != null ? `<g class="n-k"><line x1="${x(s.k) - 16}" y1="100" x2="${x(s.k) - 16}" y2="38" marker-end="url(#n-ah)"/><text x="${x(s.k) - 26}" y="46" text-anchor="end">K⁺</text></g>` : ""}
      ${s.arrow ? `<g class="n-dir"><line x1="${x(s.hot[s.hot.length - 1]) - 44}" y1="131" x2="${x(s.hot[s.hot.length - 1]) + 18}" y2="131" marker-end="url(#n-ah)"/></g>` : ""}
      ${s.pump ? `<g class="n-pump"><rect x="232" y="70" width="96" height="32" rx="16"/><text x="280" y="91">pump · ATP</text>
        <line x1="216" y1="100" x2="216" y2="40" marker-end="url(#n-ah)" class="na"/><text x="206" y="50" text-anchor="end" class="na">Na⁺ out</text>
        <line x1="344" y1="40" x2="344" y2="100" marker-end="url(#n-ah)" class="k"/><text x="354" y="50" class="k">K⁺ in</text></g>` : ""}
      <text x="280" y="232" class="n-mem-key">${s.key}</text>
    </svg>`;
  }
  const stepperHTML = step => `
    <div class="n-stepper" data-step-now="${step}">
      <div class="n-stepper-stage">${membraneSVG(step)}</div>
      <div class="n-stepper-side">
        <div class="n-step-count">Step ${step + 1} of ${STEPS.length}</div>
        <h3>${STEPS[step].t}</h3>
        <p>${STEPS[step].d}</p>
        <div class="n-step-dots" role="tablist" aria-label="Steps">${STEPS.map((s, i) =>
          `<button role="tab" data-step="${i}" aria-selected="${i === step}" aria-label="Step ${i + 1}: ${s.t}">${i + 1}</button>`).join("")}</div>
        <div class="btn-row">
          <button class="btn" data-step="${Math.max(0, step - 1)}" ${step === 0 ? "disabled" : ""}>Back</button>
          <button class="btn btn-primary" data-step="${step === STEPS.length - 1 ? 0 : step + 1}">${step === STEPS.length - 1 ? "Start over" : "Next step"}</button>
        </div>
      </div>
    </div>`;

  const chImpulse = () => `
    ${h("Two things every neuron can do")}
    ${cards([
      { t: "Irritability", d: "The ability to <b>respond to stimuli</b>." },
      { t: "Conductivity", d: "The ability to <b>transmit an impulse</b>." },
    ], "n-cards-2")}

    ${h("The nerve impulse, step by step", "On the test")}
    <p>Both of these slides are marked "on the test". Step through it until you can say each stage without looking.</p>
    <div id="n-stepper">${stepperHTML(0)}</div>
    ${flagged("<b>Sodium in, potassium out, pump resets.</b> Na⁺ flowing in depolarizes the membrane. K⁺ rushing out repolarizes it. The sodium-potassium pump puts the ions back, and that takes ATP.")}

    ${h("Crossing to the next neuron")}
    <p>Impulses are able to <b>cross the synapse</b> to another nerve. A chemical carries the message across the gap.</p>
    ${flow([
      { t: "Release", d: "<b>Neurotransmitter is released</b> from a nerve's axon terminal." },
      { t: "Bind", d: "The <b>dendrite of the next neuron has receptors</b> that are stimulated by the neurotransmitter." },
      { t: "Restart", d: "An <b>action potential is started</b> in the dendrite." },
    ], "n-flow-row")}

    ${h("Reflexes")}
    <p>A reflex is a <b>rapid, predictable and involuntary</b> response to a stimulus. The reflex arc is the direct route from a sensory neuron, to an interneuron, to an effector.</p>
    ${flow([
      { t: "Receptor", d: "Picks up the stimulus.", tone: "sensory" },
      { t: "Sensory neuron", d: "Carries it to the spinal cord.", tone: "sensory" },
      { t: "Integration center", d: "In the spinal cord.", tone: "cns" },
      { t: "Motor neuron", d: "Carries the response out.", tone: "motor" },
      { t: "Effector", d: "The muscle or gland that acts.", tone: "motor" },
    ], "n-flow-row n-flow-5")}
    ${cards([
      { t: "Autonomic reflexes", tone: "autonomic", d: "Smooth muscle regulation, heart and blood pressure regulation, regulation of glands and digestive system regulation." },
      { t: "Somatic reflexes", tone: "somatic", d: "Activation of <b>skeletal muscles</b>." },
    ], "n-cards-2")}`;

  // ---------- Chapter 4: the brain ----------
  const chBrain = () => `
    ${h("Where it comes from")}
    <p>The CNS <b>develops from the embryonic neural tube</b>. The tube becomes the brain and the spinal cord. The opening of the tube becomes the <b>ventricles</b>: four chambers within the brain, filled with cerebrospinal fluid.</p>

    ${h("Four regions", "★ Starred")}
    ${cards([
      { tag: "1", t: "Cerebral hemispheres", d: "The paired (left and right) <b>superior parts</b> of the brain. They make up <b>more than half of the brain mass</b>." },
      { tag: "2", t: "Diencephalon", d: "Sits <b>on top of the brain stem</b>, enclosed by the cerebral hemispheres. Thalamus, hypothalamus and epithalamus." },
      { tag: "3", t: "Brain stem", d: "<b>Attaches to the spinal cord.</b> Midbrain, pons and medulla oblongata." },
      { tag: "4", t: "Cerebellum", d: "Two hemispheres with convoluted surfaces. <b>Involuntary coordination</b> of body movements: balance and posture." },
    ], "n-cards-2 n-numbered")}

    ${h("The cerebrum's surface")}
    ${cards([
      { t: "Gyri", d: "The <b>ridges</b>." },
      { t: "Sulci", d: "The <b>grooves</b>." },
      { t: "Fissures", d: "<b>Thick grooves</b> that divide the cerebrum into lobes." },
    ], "n-cards-3")}
    <p>The four surface lobes are the <b>frontal</b>, <b>parietal</b>, <b>occipital</b> and <b>temporal</b> lobes.</p>
    ${flagged("Your teacher wrote these two in red. The <b>primary motor area</b> is part of the <b>frontal lobe</b> and sends impulses to skeletal muscles. The <b>somatic sensory area</b> is part of the <b>parietal lobe</b> and receives impulses from the body's sensory receptors.")}
    ${hook("The central sulcus is the fence. <b>Motor is in front</b> of it (frontal lobe, precentral gyrus). <b>Sensory is behind</b> it (parietal lobe, postcentral gyrus).")}
    <div class="n-split">
      <div><h3 class="n-split-title">Special senses</h3>
        <ul class="n-list"><li><b>Gustatory area</b>: taste</li><li><b>Visual area</b></li><li><b>Auditory area</b></li><li><b>Olfactory area</b>: smell</li></ul></div>
      <div><h3 class="n-split-title">Interpretation areas</h3>
        <ul class="n-list"><li>Speech/language region</li><li>Language comprehension region</li><li>General interpretation area</li></ul></div>
    </div>
    ${cards([
      { t: "Gray matter", d: "The <b>outer layer</b>. Composed mostly of <b>neuron cell bodies</b>." },
      { t: "White matter", d: "<b>Fiber tracts</b> inside the gray matter. Example: the <b>corpus callosum connects the hemispheres</b>." },
    ], "n-cards-2")}

    ${h("Diencephalon")}
    ${cards([
      { t: "Thalamus", d: "Surrounds the third ventricle. The <b>relay station (router)</b> for sensory impulses. It transfers impulses to the correct part of the cortex." },
      { t: "Hypothalamus", d: "Under the thalamus. An important <b>autonomic nervous system center</b>: body temperature, water balance and metabolism. Part of the limbic system (emotions). The <b>pituitary gland</b> is attached to it." },
      { t: "Epithalamus", d: "Forms the roof of the third ventricle. Houses the <b>pineal body</b> (the sleep/wake clock) and includes the <b>choroid plexus</b>, which forms cerebrospinal fluid." },
    ], "n-cards-3")}
    ${hook("<b>Hypo</b> means under. The hypothalamus is under the thalamus, and <b>epi</b> (upon) sits above it.")}

    ${h("Brain stem")}
    <p>From top to bottom: <b>midbrain</b>, <b>pons</b>, <b>medulla oblongata</b>.</p>
    <div class="n-medulla">
      <div><h3>Medulla oblongata</h3><p>The <b>lowest part</b> of the brain stem. It merges into the spinal cord, includes important fiber tracts and contains the control centers that keep you alive.</p></div>
      <ul><li>Heart rate</li><li>Blood pressure</li><li>Breathing</li><li>Swallowing</li><li>Vomiting</li></ul>
    </div>

    ${h("When the brain is injured")}
    ${cards([
      { t: "Concussion", d: "Slight brain injury. <b>No permanent brain damage.</b>" },
      { t: "Contusion", d: "Nervous tissue destruction occurs. Nervous tissue <b>does not regenerate</b> (no mitosis)." },
      { t: "Cerebral edema", d: "Swelling from the inflammatory response. It may <b>compress and kill brain tissue</b>." },
      { t: "Cerebrovascular accident (CVA)", d: "Commonly called a <b>stroke</b>. A ruptured blood vessel supplying a region of the brain. Tissue fed by that vessel dies." },
      { t: "Alzheimer's disease", d: "Progressive degenerative brain disease. Abnormal protein deposits and twisted fibers within neurons. Memory loss, irritability and confusion." },
    ], "n-cards-3")}`;

  // ---------- Chapter 5: protection & spinal cord ----------
  const chCord = () => `
    ${h("Layers of protection")}
    <p>From the outside in. The three meninges are the middle of the stack.</p>
    <ol class="n-layers">
      <li data-l="1"><b>Scalp and skin</b></li>
      <li data-l="2"><b>Skull and vertebral column</b></li>
      <li data-l="3"><b>Dura mater</b><span>Double-layered external covering. Folds inward in several areas.</span></li>
      <li data-l="4"><b>Arachnoid layer</b><span>The middle layer. Web-like.</span></li>
      <li data-l="5"><b>Pia mater</b><span>The internal layer. Clings to the surface of the brain.</span></li>
      <li data-l="6"><b>Brain</b><span>Also cushioned by cerebrospinal fluid and guarded by the blood brain barrier.</span></li>
    </ol>
    ${hook("Outside to inside the meninges spell <b>D-A-P</b>: dura, arachnoid, pia. <b>Dura</b> is durable (tough), <b>arachnoid</b> is the spider web, and <b>pia</b> hugs the brain.")}

    ${h("Cerebrospinal fluid")}
    ${cards([
      { t: "What it is", d: "Similar to <b>blood plasma</b> in composition." },
      { t: "What it does", d: "Forms a <b>watery cushion</b> to protect the brain." },
      { t: "Where it flows", d: "The <b>arachnoid space</b>, the <b>ventricles</b> and the <b>central canal</b> of the spinal cord." },
    ], "n-cards-3")}

    ${h("Blood brain barrier")}
    <p>It includes the <b>least permeable capillaries of the body</b> and does not allow harmful substances (like waste) to enter the brain. It is useless against some substances.</p>
    <div class="n-gate">
      <div class="n-gate-col" data-gate="stop"><h3>Kept out</h3><ul><li>Harmful substances, like waste</li></ul></div>
      <div class="n-gate-wall" aria-hidden="true"></div>
      <div class="n-gate-col" data-gate="pass"><h3>Gets through anyway</h3><ul><li>Fats and fat soluble molecules</li><li>Respiratory gases</li><li>Alcohol</li><li>Nicotine</li><li>Anesthesia</li></ul></div>
    </div>

    ${h("The spinal cord", "★ Starred")}
    ${cards([
      { t: "Length", d: "Extends from the <b>medulla oblongata to the region of T12</b>." },
      { t: "Cauda equina", d: "Below T12. A <b>collection of spinal nerves</b>." },
      { t: "Enlargements", d: "Occur in the <b>cervical and lumbar</b> regions." },
      { t: "Gray matter", d: "Routes sensory or motor pathways in order to respond to a stimulus. Mostly <b>cell bodies</b>." },
      { t: "White matter", d: "On the exterior. <b>Conduction tracts</b> of myelinated axons." },
      { t: "Central canal", d: "Filled with <b>cerebrospinal fluid</b>." },
    ], "n-cards-3")}
    <p>On the cross section your teacher also labeled the <b>ventral median fissure</b> (front) and the <b>dorsal median sulcus</b> (back). The meninges cover the cord, and nerves leave at the level of each vertebra.</p>
    ${cards([
      { tag: "Sensory", tone: "sensory", t: "Dorsal root", d: "Contains <b>sensory tracts</b>. Associated with the <b>dorsal root ganglia</b>, collections of cell bodies outside the central nervous system." },
      { tag: "Motor", tone: "motor", t: "Ventral root", d: "Contains <b>motor tracts</b>." },
    ], "n-cards-2")}
    ${hook("Sensory comes in the <b>back door</b> (dorsal root). Motor leaves by the <b>front door</b> (ventral root).")}`;

  // ---------- Chapter 6: peripheral & autonomic ----------
  const chPns = () => `
    ${h("What a nerve is", "On the test")}
    <p>The PNS is the nerves and ganglia outside the central nervous system. A <b>nerve is a bundle of neuron fibers</b>, and the fibers are bundled by connective tissue in three wrappers.</p>
    <div class="n-wraps">
      <div class="n-wrap" data-w="epi"><span><b>Epineurium</b> binds the fascicles together</span>
        <div class="n-wrap" data-w="peri"><span><b>Perineurium</b> binds a group of fibers into a fascicle</span>
          <div class="n-wrap" data-w="endo"><span><b>Endoneurium</b> surrounds each fiber</span></div>
        </div>
      </div>
    </div>
    ${hook("Read the prefixes from the inside out. <b>Endo</b> = within (one fiber), <b>peri</b> = around (a bundle), <b>epi</b> = upon (the whole nerve).")}
    ${cards([
      { t: "Mixed nerves", d: "Both <b>sensory and motor</b> fibers." },
      { tone: "sensory", t: "Afferent (sensory) nerves", d: "Carry impulses <b>toward the CNS</b>." },
      { tone: "motor", t: "Efferent (motor) nerves", d: "Carry impulses <b>away from the CNS</b>." },
    ], "n-cards-3")}

    ${h("Cranial and spinal nerves", "On the test")}
    <div class="n-bignums">
      <div><b>12</b><span>pairs of <strong>cranial nerves</strong>. They mostly serve the head and neck, are numbered front to back, and most are mixed (three are sensory only).</span></div>
      <div><b>31</b><span>pairs of <strong>spinal nerves</strong>, one pair at the level of each vertebra. Each is formed by the ventral and dorsal roots combining, and is named for the region it arises from.</span></div>
    </div>
    <p>Spinal nerves divide soon after leaving the spinal cord.</p>
    ${cards([
      { t: "Dorsal rami", d: "Serve the skin and muscles of the <b>posterior trunk</b>." },
      { t: "Ventral rami", d: "Form a complex of networks (<b>plexus</b>) for the <b>anterior</b>." },
    ], "n-cards-2")}

    ${h("Somatic vs autonomic", "★ Starred")}
    <p>The autonomic nervous system is the <b>involuntary</b> branch. It consists of <b>only motor nerves</b>.</p>
    ${compare([{ t: "Somatic", tone: "somatic" }, { t: "Autonomic", tone: "autonomic" }], [
      ["Control", "Voluntary", "Involuntary"],
      ["Nerves", "Motor neurons reach the target <b>directly</b>", "<b>Preganglionic and postganglionic</b> nerves before reaching the target"],
      ["Effector organs", "<b>Skeletal muscle</b>", "<b>Smooth muscle, cardiac muscle and glands</b>"],
      ["Neurotransmitters", "<b>Always acetylcholine</b>", "Acetylcholine, epinephrine or norepinephrine"],
    ])}

    ${h("Sympathetic vs parasympathetic")}
    ${compare([{ t: "Sympathetic", tone: "symp" }, { t: "Parasympathetic", tone: "para" }], [
      ["Nickname", "<b>\"Fight-or-flight\"</b>", "<b>Housekeeping</b> activities"],
      ["What it does", "Responds to an unusual stimulus. Increases heart rate, blood pressure, pupil dilation and breathing rate.", "Conserves energy. Maintains daily necessary body functions."],
      ["Originates from", "<b>T1 through L2</b>", "The <b>brain stem and S1 through S4</b>"],
      ["Ganglia", "At the <b>sympathetic trunk</b>, near the spinal cord. A short preganglionic neuron and a long postganglionic neuron carry the impulse to the effector.", "<b>Terminal ganglia</b>, at the effector organs"],
      ["Neurotransmitter at the effector", "<b>Norepinephrine and epinephrine</b>", "<b>Always acetylcholine</b>"],
      ["Remember it as", "The <b>E</b> division: exercise, excitement, emergency, embarrassment", "The <b>D</b> division: digestion, defecation, diuresis (urine production)"],
    ])}

    ${h("How the nervous system develops")}
    <ul class="n-list">
      <li>The nervous system is formed during the <b>first month</b> of embryonic development.</li>
      <li>Any <b>maternal infection</b> can have extremely harmful effects.</li>
      <li>The <b>hypothalamus</b> is one of the last areas of the brain to develop.</li>
      <li><b>No more neurons are formed after birth</b> (no mitosis), but growth and maturation continue for several years.</li>
      <li>The brain reaches its <b>maximum weight as a young adult</b>.</li>
    </ul>`;

  const BODY = { map: chMap, tissue: chTissue, impulse: chImpulse, brain: chBrain, cord: chCord, pns: chPns };

  // ---------- Guide screen ----------
  function render(app, chapterId, api) {
    const c = CH[chapterId] || CHAPTERS[0];
    const idx = CHAPTERS.indexOf(c), next = CHAPTERS[idx + 1];
    app.innerHTML = `
      <div class="n-guide" data-sec="${c.id}">
        <nav class="n-guide-nav" aria-label="Study guide chapters">
          <button class="btn btn-ghost n-back" data-home>← Home</button>
          <div class="n-guide-tabs">${CHAPTERS.map(x =>
            `<button class="n-tab" data-guide="${x.id}" data-sec="${x.id}" aria-current="${x.id === c.id ? "page" : "false"}"><span>${x.n}</span>${x.title}</button>`).join("")}</div>
        </nav>
        <header class="n-guide-head">
          <span class="n-guide-n">Chapter ${c.n} of ${CHAPTERS.length}</span>
          <h1>${c.title}</h1>
          <p>${c.blurb}</p>
        </header>
        <article class="n-article">${BODY[c.id]()}</article>
        <footer class="n-guide-foot">
          <div>
            <h2>Now make it stick</h2>
            <p class="muted">Reading feels like learning, but pulling it back out of your head is what makes it last.</p>
          </div>
          <div class="btn-row">
            <button class="btn" data-study="${c.first}">Study the diagrams</button>
            ${c.topic ? `<button class="btn btn-primary" data-quiz-topic="${c.topic}">Quiz me: 10 questions</button>` : ""}
            ${next ? `<button class="btn ${c.topic ? "" : "btn-primary"}" data-guide="${next.id}">Next: ${next.title} →</button>` : `<button class="btn" data-home>Back to home</button>`}
          </div>
        </footer>
      </div>`;

    const showOrg = id => {
      const box = app.querySelector("#n-org-detail");
      if (!box) return;
      box.innerHTML = orgDetail(id);
      box.dataset.tone = ORG[id].tone || "";
      app.querySelectorAll("[data-org]").forEach(b => b.setAttribute("aria-pressed", b.dataset.org === id));
    };
    showOrg("ns");

    app.onclick = e => {
      const t = e.target.closest("button");
      if (!t) return;
      if (t.hasAttribute("data-home")) return api.home();
      if (t.dataset.guide) return api.open(t.dataset.guide);
      if (t.dataset.study) return api.study(t.dataset.study);
      if (t.dataset.quizTopic) return api.quizTopic(t.dataset.quizTopic);
      if (t.dataset.org) return showOrg(t.dataset.org);
      if (t.dataset.step != null) {
        const box = app.querySelector("#n-stepper");
        box.innerHTML = stepperHTML(+t.dataset.step);
        const again = box.querySelector(".btn-primary");
        if (again) again.focus({ preventScroll: true });
      }
    };
  }

  window.UNIT_GUIDE = { heroHTML, homeHTML, render };
})();
