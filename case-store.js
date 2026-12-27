const $ = (id) => document.getElementById(id),
  put = (id, v) => ($(id).textContent = v);
export function caseStore({
  name,
  number,
  state,
  tasks,
  check,
  validate,
  validSelection,
  examples = 4,
  refresh,
}) {
  const key = "cartographer-" + name + "-v1";
  const index = (x, n) => Number.isInteger(x) && x >= 0 && x < n;
  function restore(s, local = false) {
    // Legacy local records already live under a case-specific key.
    // Unidentified files cannot distinguish the two investigation labs.
    if (s?.caseId !== name && !(local && s?.caseId === undefined))
      throw Error();
    const each = (arr, test) =>
      Array.isArray(arr) && arr.length === tasks.length && arr.every(test);
    if (
      s?.version !== 1 ||
      !validSelection(s) ||
      !index(s.example, examples) ||
      !index(s.task, tasks.length) ||
      !each(s.answers, (x) => typeof x === "string" && x.length <= 1500) ||
      !each(s.help, (x) => index(x, 4)) ||
      !Array.isArray(s.guided) ||
      !s.guided.every((i) => index(i, examples)) ||
      !Array.isArray(s.attempts) ||
      !s.attempts.every(
        (a) =>
          index(a.task, tasks.length) &&
          typeof a.answer === "string" &&
          typeof a.assisted === "boolean" &&
          typeof a.ok === "boolean",
      ) ||
      !Array.isArray(s.history)
    )
      throw Error();
    // Retain attempts under revised grading rules, without stale credit.
    s.attempts = s.attempts.map((a) => ({
      ...a,
      ok: !check(a.task, a.answer),
    }));
    validate(s.p);
    for (const h of s.history) {
      if (typeof h.label !== "string") throw Error();
      validate(h.before);
      validate(h.after);
    }
    for (const k of Object.keys(state)) state[k] = s[k];
  }
  try {
    restore(JSON.parse(localStorage.getItem(key)), true);
  } catch {}
  function save() {
    try {
      localStorage.setItem(key, JSON.stringify({ ...state, caseId: name }));
      put("status", "Saved on this device.");
    } catch {
      put("status", "Storage unavailable. Export to keep your work.");
    }
  }
  $("save").onclick = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify({ ...state, caseId: name })], {
        type: "application/json",
      }),
    );
    a.download = `${name}-v1.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  };
  $("load").onchange = async (e) => {
    try {
      restore(JSON.parse(await e.target.files[0].text()));
      refresh();
      put("message", `Case ${number} restored.`);
    } catch {
      put(
        "message",
        `Invalid Case ${number} file. No changes made. Choose a backup exported from this case with its case ID.`,
      );
    }
    e.target.value = "";
  };
  return save;
}
