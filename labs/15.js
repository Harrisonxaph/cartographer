import { parse } from "./import.js";
import { lesson as personal, isSample, sample, analyse } from "./14.js";
import { fmt, vec } from "./math.js";
const tracks = [
  "Python programming",
  "Mathematics and linear algebra",
  "AI engineering",
  "Data interpretation",
];
const levels = [
  "Unfamiliar",
  "Recognition",
  "Understanding",
  "Prediction",
  "Application",
  "Diagnosis",
  "Independent implementation",
  "Transfer",
];
const prompts = {
  question:
    "What question can this dataset answer? Identify the source, units and feature order. Defend one omission.",
  calculation:
    "Show a distance calculation for two original rows. Explain your metric and scaling comparisons.",
  clusters:
    "How did changing the clustering setting affect membership? Explain one possible misleading grouping.",
  projection:
    "Defend your projection using the recorded loss. What would a viewer miss?",
  code: "Write Python to reproduce one comparison. Include input rows and a print call. This text is for review and never runs here.",
  debug:
    "Describe a bug, your prediction, the first divergent value and the repair.",
  explanation:
    "Explain your decision in everyday language. What evidence could change your mind?",
  transfer:
    "Adapt the approach to a different domain. What must change and why?",
  assistance:
    "Record any help or hints used. Identify what you implemented independently.",
};
export function snapshot(p, r) {
  return {
    settings: { ...p },
    features: r.fields,
    selected: r.source.X[p.id],
    neighbours: r.order.slice(0, 3),
    groups: r.groups,
    loss: r.loss,
    axes: r.axes,
  };
}
export function missing(records) {
  if (!records.length) return ["baseline"];
  const base = records[0].settings;
  const choices = [
    "metric",
    "scale",
    "map",
    base.method === "K-means" ? "k" : "eps",
  ];
  return choices.filter(
    (key) =>
      !records.some(
        ({ settings: s }) =>
          s[key] !== base[key] &&
          Object.keys(base).every((k) => k === key || base[k] === s[k]),
      ),
  );
}
export const lesson = {
  ...personal,
  question: "Can you defend your map?",
  lead: "Run an independent investigation. Load an unfamiliar dataset above the graph, then use the report below it. The sample is for rehearsal. Save a draft before leaving this page.",
  topic: "A fair comparison changes one thing",
  chartTitle: "Investigation bench",
  concept:
    "Use at least three meaningful features if available. Fix one observation. Capture a baseline below the graph. Note the original values and predict a neighbour. For each comparison change one control, capture, then restore the baseline. Keep the same rows and feature order.",
  try: "Compare ranking metric, scaling, projection and K or radius separately. Check distances, group membership and the fraction of variance omitted. Zero loss can occur with two features. Compare against a calculation you write yourself. Record mistakes and help honestly.",
  limits:
    "The report checks completeness of controlled runs. Only human review can assess your reasoning or Python. All rows are exploratory. Use Case 014 for import rules. Source data and report text are included in downloads. Keep them private. Removing the source clears this draft.",
  mount(api) {
    const host = document.getElementById("extension");
    host.innerHTML =
      '<section><div class="eyebrow">FIELD REPORT</div><h2>Independent investigation</h2><p>Load a new file via Local file &amp; features. Capture your starting configuration, then return to it between trials. Keep the same row selected. Changing source clears your report. This tab temporarily saves your report and source for reloads. Download a draft before closing the tab. Remove data clears the tab copy.</p><label>Restore a downloaded draft<input id="restoreDraft" type="file" accept=".json"></label><p id="draftStatus" role="status"></p><div class="controls"><button id="capture">Capture run</button><button id="baseline">Restore baseline</button><button id="undo">Undo last run</button></div><p id="needs" role="status"></p><pre id="runs"></pre><form id="report"></form></section>';
    const form = host.querySelector("form"),
      get = (id) => host.querySelector("#" + id);
    const inputs = {};
    for (const [key, prompt] of Object.entries(prompts)) {
      const label = document.createElement("label"),
        box = document.createElement("textarea");
      box.required = true;
      box.minLength = 10;
      box.maxLength = 5000;
      box.rows = key === "code" ? 7 : 3;
      box.id = "report-" + key;
      label.append(prompt, box);
      form.append(label);
      inputs[key] = box;
    }
    const heading = document.createElement("h3");
    heading.textContent = "Self-review · no automatic grades";
    form.append(heading);
    const ratings = tracks.map((name) => {
      const label = document.createElement("label"),
        select = document.createElement("select");
      select.add(new Option("Choose a level", ""));
      levels.forEach((s, i) =>
        select.add(new Option(i + " · " + s, String(i))),
      );
      select.required = true;
      label.append(name, select);
      form.append(label);
      return select;
    });
    form.insertAdjacentHTML(
      "beforeend",
      '<p>Reviewers should verify working code, diagnosis, explanation and transfer independently. A practice score cannot demonstrate independent implementation. This file includes your raw source.</p><div class="controls"><button type="button" id="draft">Download draft</button><button id="finish">Export investigation</button></div><p role="status" id="review"></p>',
    );
    let records = [];
    function update() {
      const left = missing(records);
      get("baseline").disabled = get("undo").disabled = !records.length;
      get("capture").disabled = isSample() || records.length >= 16;
      get("finish").disabled = !!left.length || isSample();
      get("needs").textContent = isSample()
        ? "Load your own observations to begin."
        : left.length
          ? "Still needed · " + left.join(" / ")
          : "Controlled comparisons recorded. Complete your explanation below.";
      get("runs").textContent = records
        .map((r, j) => {
          const s = r.settings;
          return (
            j +
            1 +
            " · " +
            s.metric +
            " / " +
            s.scale +
            " / " +
            s.map +
            " / " +
            s.method +
            " " +
            (s.method === "K-means"
              ? Math.min(s.k, r.groups.length)
              : s.eps / 10) +
            "\nRow " +
            (s.id + 1) +
            " " +
            vec(r.selected) +
            " → row " +
            (r.neighbours[0].i + 1) +
            " · gap " +
            fmt(r.neighbours[0].d) +
            " · group " +
            r.groups[s.id] +
            " · loss fraction " +
            fmt(r.loss)
          );
        })
        .join("\n");
    }
    get("capture").onclick = () => {
      records.push(snapshot(...api.read()));
      remember();
      update();
    };
    get("undo").onclick = () => {
      records.pop();
      remember();
      update();
    };
    get("baseline").onclick = () =>
      api.change(records[0].settings, "Restore baseline");
    const storageKey = "cartographer-report-015-v1";
    const status = get("draftStatus");
    function documentData(draft) {
      const [current, r] = api.read();
      return {
        version: 1,
        caseId: 15,
        draft,
        sample: isSample(),
        source: r.source,
        records,
        current,
        levels,
        answers: Object.fromEntries(
          Object.entries(inputs).map(([key, box]) => [key, box.value]),
        ),
        selfReview: Object.fromEntries(
          tracks.map((t, i) => [t, ratings[i].value]),
        ),
        review: "Pending independent review. Python was not executed.",
      };
    }
    function remember() {
      try {
        sessionStorage.setItem(storageKey, JSON.stringify(documentData(true)));
        status.textContent = "Draft saved in this tab.";
      } catch {
        status.textContent =
          "Tab storage unavailable. Download a draft before leaving.";
      }
    }
    form.addEventListener("input", remember);
    function save(draft) {
      const [p, r] = api.read();
      const answers = Object.fromEntries(
        Object.entries(inputs).map(([k, b]) => [k, b.value.trim()]),
      );
      if (
        !draft &&
        (isSample() ||
          missing(records).length ||
          Object.values(answers).some((v) => v.length < 10))
      ) {
        get("review").textContent =
          "Complete the comparisons and write at least ten non-space or internal characters in each answer.";
        return;
      }
      api.download(
        documentData(draft),
        draft ? "field-draft" : "investigation",
      );
      get("review").textContent =
        "Local export requested. Review the file before sharing.";
    }
    get("draft").onclick = () => save(true);
    form.onsubmit = (e) => {
      e.preventDefault();
      save(false);
    };
    const replace = personal.mount({
      ...api,
      onSource: () => {
        records = [];
        form.reset();
        status.textContent = "";
        try {
          sessionStorage.removeItem(storageKey);
        } catch {
          status.textContent = "Cannot access tab storage.";
        }
        get("review").textContent = "";
        update();
      },
    });
    function restore(d) {
      if (
        d.version !== 1 ||
        d.draft !== true ||
        (d.caseId !== undefined && d.caseId !== 15) ||
        typeof d.source?.raw !== "string" ||
        !Array.isArray(d.records) ||
        d.records.length > 16
      )
        throw Error();
      const source =
        d.sample === true ? sample : parse(d.source.raw, d.source.format);
      if (source === sample && d.records.length) throw Error();
      for (const key of Object.keys(inputs))
        if (typeof d.answers[key] !== "string" || d.answers[key].length > 5000)
          throw Error();
      for (const t of tracks)
        if (!["", ...levels.map((_, i) => String(i))].includes(d.selfReview[t]))
          throw Error();
      function validate(p) {
        api.validate(p);
        if (
          !source.X[p.id] ||
          source.names.filter((_, i) => p.mask & (1 << i)).length < 2
        )
          throw Error();
      }
      validate(d.current);
      // Recompute from the original rows instead of trusting imported results.
      const recovered = d.records.map(({ settings }) => {
        validate(settings);
        return snapshot(settings, analyse(source, settings));
      });
      replace(source);
      api.change(d.current);
      records = recovered;
      for (const [key, box] of Object.entries(inputs))
        box.value = d.answers[key];
      ratings.forEach((box, i) => (box.value = d.selfReview[tracks[i]]));
      update();
      remember();
      status.textContent = "Draft restored.";
    }
    get("restoreDraft").onchange = async (e) => {
      const file = e.target.files[0];
      e.target.value = "";
      if (!file) return;
      try {
        if (file.size > 2000000) throw Error();
        restore(JSON.parse(await file.text()));
      } catch {
        status.textContent =
          "Invalid investigation draft. Check the file and case.";
      }
    };
    try {
      const saved = sessionStorage.getItem(storageKey);
      if (saved) restore(JSON.parse(saved));
    } catch {
      status.textContent =
        "Could not recover this tab. Restore your downloaded draft.";
    }
    window.addEventListener("pagehide", () => {
      if (
        !isSample() ||
        Object.values(inputs).some((b) => b.value) ||
        ratings.some((b) => b.value)
      )
        remember();
    });
    update();
  },
};
