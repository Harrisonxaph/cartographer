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
  function restore(s) {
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
          a.ok === !check(a.task, a.answer),
      ) ||
      !Array.isArray(s.history)
    )
      throw Error();
    validate(s.p);
    for (const h of s.history) {
      if (typeof h.label !== "string") throw Error();
      validate(h.before);
      validate(h.after);
    }
    for (const k of Object.keys(state)) state[k] = s[k];
  }
  try {
    restore(JSON.parse(localStorage.getItem(key)));
  } catch {}
  function save() {
    try {
      localStorage.setItem(key, JSON.stringify(state));
      put("status", "Saved on this device.");
    } catch {
      put("status", "Storage unavailable. Export to keep your work.");
    }
  }
  $("save").onclick = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify(state)], { type: "application/json" }),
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
      put("message", `Invalid Case ${number} file. No changes made.`);
    }
    e.target.value = "";
  };
  return save;
}
