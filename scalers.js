export const original = Object.freeze({
  docks: Object.freeze([Object.freeze([1, 0]), Object.freeze([0, 2])]),
  method: 0,
  weight: 1,
  outlier: false,
});
export const methods = ["Raw", "Min-max", "Standardised"];
export const fmt = (n) => String(Number(n.toFixed(4)));
export const display = (n) => (+fmt(n) === n ? "" : "≈ ") + fmt(n);
export const pair = (p) => "[" + p.map(fmt).join(", ") + "]";
const valid = (v) =>
  Array.isArray(v) &&
  v.length === 2 &&
  Array.from(v).every((n) => Number.isInteger(n) && n >= 0 && n <= 6);
export function validate(p) {
  if (
    !p ||
    !Array.isArray(p.docks) ||
    p.docks.length !== 2 ||
    !valid(p.docks[0]) ||
    !valid(p.docks[1]) ||
    ![0, 1, 2].includes(p.method) ||
    !Number.isInteger(p.weight * 2) ||
    typeof p.weight !== "number" ||
    p.weight < 0 ||
    p.weight > 6 ||
    typeof p.outlier !== "boolean"
  )
    throw new RangeError("Invalid experiment");
}
export function statistics(column) {
  if (
    !Array.isArray(column) ||
    !column.length ||
    !Array.from(column).every(Number.isFinite)
  )
    throw new RangeError("A finite column is required");
  const min = Math.min(...column),
    max = Math.max(...column),
    mean = column.reduce((a, b) => a + b, 0) / column.length;
  const squares = column.map((v) => (v - mean) ** 2);
  const variance = squares.reduce((a, b) => a + b, 0) / column.length;
  return {
    min,
    max,
    mean,
    range: max - min,
    squares,
    variance,
    std: Math.sqrt(variance),
  };
}
function transform(value, stats, method) {
  if (method === 0) return value;
  const shift = method === 1 ? stats.min : stats.mean,
    denominator = method === 1 ? stats.range : stats.std;
  return denominator ? (value - shift) / denominator : 0;
}
export function analyse(p) {
  validate(p);
  const rows = [[0, 0], ...p.docks];
  if (p.outlier) rows.push([20, 0]);
  return [1, 100].map((factor) => {
    const raw = rows.map(([x, y]) => [factor * x, y]);
    const stats = [0, 1].map((j) => statistics(raw.map((row) => row[j])));
    const scaled = raw.map((row) =>
      row.map((v, j) => transform(v, stats[j], p.method)),
    );
    const gaps = scaled
      .slice(1, 3)
      .map((row) => row.map((v, j) => v - scaled[0][j]));
    const scores = gaps.map(([x, y]) => Math.sqrt(p.weight * x ** 2 + y ** 2));
    const winner =
      Math.abs(scores[0] - scores[1]) <= 1e-10
        ? "Tie"
        : scores[0] < scores[1]
          ? "A"
          : "B";
    return { raw, stats, scaled, gaps, scores, winner };
  });
}
export function trace(p, example) {
  const [, mixed] = analyse(p),
    column = mixed.raw.map((row) => row[0]),
    stats = mixed.stats[0];
  const lines = [],
    steps = [],
    memory = {};
  let intro;
  function step(line, comment, focus = "", output = "") {
    steps.push({
      line,
      comment,
      focus,
      output,
      values: Object.entries(memory)
        .map(
          ([k, [type, v]]) =>
            k + " · " + type + " = " + (Array.isArray(v) ? pair(v) : fmt(v)),
        )
        .join("\n"),
    });
  }
  function add(code, comment, name, value, type = "int", focus = "") {
    if (name) memory[name] = [type, value];
    step(lines.push(code) - 1, comment, focus || name + " → " + fmt(value));
  }
  function print(name, value) {
    step(
      lines.push("print(" + name + ")") - 1,
      "Display the result. Without print, the variable remains stored but nothing appears in output.",
      name + " → " + display(value),
      fmt(value),
    );
  }
  if (example === 0) {
    intro =
      "Start with dock A. Convert only east from metres to centimetres. Keep north unchanged. This demonstration uses raw numbers and equal weights even when the controls above use a scaler.";
    const [x, y] = p.docks[0],
      distance = Math.sqrt((100 * x) ** 2 + y ** 2);
    add("east = " + x, "Store the horizontal distance in metres.", "east", x);
    add(
      "north = " + y,
      "Store the other measurement in metres as well.",
      "north",
      y,
    );
    add(
      "cm = east * 100",
      "Multiply by 100 because one metre contains 100 centimetres. Only the numerical representation changes.",
      "cm",
      x * 100,
    );
    add(
      "total = cm ** 2 + north ** 2",
      "Square and add. This mixes units. Replace cm with east to restore a physical calculation in metres.",
      "total",
      (100 * x) ** 2 + y ** 2,
      "int",
      (100 * x) ** 2 + " + " + y ** 2,
    );
    add(
      "score = total ** 0.5",
      "The root is a numerical score. It cannot be labelled metres because the inputs used different units.",
      "score",
      distance,
      "float",
    );
    print("score", distance);
  } else if (example === 1 || example === 2) {
    const n = column.length;
    intro =
      example === 1
        ? "Inspect east in centimetres, ordered Q, A, B and optional O. Find the extremes before scaling A. This example always uses min-max."
        : "Use the whole displayed east column in centimetres as the population. Follow how each row contributes to the running total. This example always computes population spread.";
    add(
      "east = " + pair(column),
      "Build one ordered list. Q is at index 0 and dock A is at index 1.",
      "east",
      column,
      "list",
      pair(column),
    );
    if (example === 1) {
      add(
        "low = min(east)",
        "min reads the list and returns its smallest entry.",
        "low",
        stats.min,
      );
      add(
        "high = max(east)",
        "max returns the largest entry. An outlier can move this endpoint.",
        "high",
        stats.max,
      );
      add(
        "span = high - low",
        "Subtract the lower limit to obtain the range.",
        "span",
        stats.range,
      );
      add(
        "scaled = 0",
        "Use zero as the result for an observed constant column.",
        "scaled",
        0,
      );
      step(
        lines.push("if span > 0:") - 1,
        stats.range
          ? "The range is positive. Run the indented division."
          : "Skip division by zero. Every observed east value is the same.",
        stats.range ? "True" : "False",
      );
      const code = "    scaled = (east[1] - low) / span";
      if (stats.range)
        add(
          code,
          "Subtract first, then divide. The parentheses keep the subtraction together.",
          "scaled",
          (column[1] - stats.min) / stats.range,
          "float",
        );
      else lines.push(code);
      print("scaled", stats.range ? (column[1] - stats.min) / stats.range : 0);
    } else {
      add(
        "count = len(east)",
        "len counts the entries, including zero and any duplicate measurements.",
        "count",
        n,
      );
      add(
        "mean = sum(east) / count",
        "sum adds the entries. Divide by the count to obtain their arithmetic mean.",
        "mean",
        stats.mean,
        "float",
      );
      add(
        "total = 0",
        "Start the running sum of squared differences once, before the loop.",
        "total",
        0,
      );
      lines.push(
        "for x in east:",
        "    gap = x - mean",
        "    total = total + gap ** 2",
      );
      let total = 0;
      column.forEach((v, i) => {
        memory.x = ["int", v];
        step(
          4,
          "Iteration " +
            (i + 1) +
            " · read the next entry into x. The colon starts the repeated instructions.",
          "east[" + i + "] → " + v,
        );
        memory.gap = ["float", v - stats.mean];
        step(
          5,
          "Subtract the mean. A negative gap means below average.",
          v + " − " + fmt(stats.mean),
        );
        const old = total;
        total += stats.squares[i];
        memory.total = ["float", total];
        step(
          6,
          "Square this gap, then add it to the previous total. Without squaring, signed gaps would cancel.",
          fmt(old) + " + " + fmt(stats.squares[i]),
        );
      });
      step(
        4,
        "The list is exhausted. Continue outside the indented block.",
        "All " + n + " rows visited",
      );
      add(
        "variance = total / count",
        "Divide by the entire population size. This gives the mean squared gap.",
        "variance",
        stats.variance,
        "float",
      );
      add(
        "sd = variance ** 0.5",
        "Take the square root to return to the original unit, centimetres.",
        "sd",
        stats.std,
        "float",
      );
      print("sd", stats.std);
    }
  } else {
    intro =
      "Use the current east weight with A’s raw metre coordinates. Set the experiment to Raw to compare this result with the first panel. Weighting changes the contribution of the squared gap.";
    const [x, y] = p.docks[0],
      weighted = p.weight * x * x,
      score = Math.sqrt(weighted + y * y);
    add(
      "dx = " + x,
      "The robot starts at zero, so the east gap is A’s east coordinate.",
      "dx",
      x,
    );
    add("dy = " + y, "Read the corresponding north gap.", "dy", y);
    add(
      "weight = " + p.weight.toFixed(1),
      "The decimal point makes this a float. Weight 1 leaves the squared gap unchanged.",
      "weight",
      p.weight,
      "float",
    );
    add(
      "part = weight * dx ** 2",
      "Square before multiplying by weight. Squaring the weight too would produce a different rule.",
      "part",
      weighted,
      "float",
    );
    add(
      "score = (part + dy ** 2) ** 0.5",
      "Add the north contribution and take the root of the whole sum.",
      "score",
      score,
      "float",
    );
    print("score", score);
  }
  return { intro, lines, steps };
}
export const tasks = [
  [
    "Predict the closest dock",
    "With the original docks and raw equal weights, which dock wins when only east is converted to cm? Enter A or B.",
    "Compare the raw mixed scores.",
    "A scores 100. B scores 2.",
    "B",
    "B has the smaller mixed score even though A is physically nearer.",
  ],
  [
    "Calculate the mean",
    "A rover records [2, 4, 6]. Enter the mean.",
    "Add the three entries.",
    "Divide 12 by the number of entries.",
    "4",
    "The gaps from 4 are −2, 0 and 2.",
  ],
  [
    "Standardise a reading",
    "A sensor reports 6. The mean is 10 and the population standard deviation is 2. Enter the standardised value.",
    "Subtract the mean before dividing.",
    "The signed gap is −4.",
    "-2",
    "The reading lies two standard deviations below the mean.",
  ],
  [
    "Fix the range",
    "The starter adds the extremes. Repair the span assignment using max and min. Leave the other lines alone.",
    "The range is a difference.",
    "Subtract the smallest from the largest.",
    "data = [2, 5, 8]\nspan = max(data) - min(data)\nprint(span)",
    "The range is 6.",
    "data = [2, 5, 8]\nspan = max(data) + min(data)\nprint(span)",
  ],
  [
    "Write a scaler",
    "From scratch, store [2, 5, 8] in data. Assign the minimum to low and maximum to high using min and max. Assign high minus low to span. Set scaled to 0. If span is greater than 0, assign (data[1] - low) / span to scaled with four spaces of indentation. Print scaled outside the block.",
    "Use one assignment per line. Index 1 is the middle measurement.",
    "Use if span > 0: then indent only the division.",
    "data = [2, 5, 8]\nlow = min(data)\nhigh = max(data)\nspan = high - low\nscaled = 0\nif span > 0:\n    scaled = (data[1] - low) / span\nprint(scaled)",
    "The middle value sits halfway between the extremes.",
  ],
  [
    "Transfer to football",
    "A coach wants the actual straight-line distance of a pass. East is in cm and north in m. Type convert to use a shared unit or scale to independently min-max both axes.",
    "Which option keeps one metre equal in both directions?",
    "Physical length requires compatible units.",
    "convert",
    "Convert east to metres first. Independent scaling can distort pitch geometry.",
  ],
];
export function check(i, answer) {
  const goal = tasks[i][4];
  if (i !== 3 && i !== 4)
    return answer.trim().toLowerCase() === goal.toLowerCase()
      ? ""
      : tasks[i][2];
  const tokens = (s) => (s.match(/[a-zA-Z_]+|[0-9]+|[^ \t]/g) || []).join(" ");
  const lines = answer.trimEnd().split("\n"),
    target = goal.split("\n");
  for (let j = 0; j < target.length; j++) {
    const actual = lines[j] || "",
      prefix = "Line " + (j + 1) + " · ";
    if (actual.match(/^\s*/)[0] !== target[j].match(/^\s*/)[0])
      return (
        prefix + "Indent only the division inside the if block by four spaces."
      );
    if (tokens(actual) !== tokens(target[j]))
      return (
        prefix +
        (i === 3
          ? [
              "Keep the original data.",
              "Check which operation gives the range.",
              "Display span.",
            ]
          : [
              "Check the ordered list.",
              "Find the minimum.",
              "Find the maximum.",
              "Subtract the extremes.",
              "Set a safe default.",
              "Check the positive range test and colon.",
              "Group the subtraction before division.",
              "Display the final scaled value.",
            ])[j]
      );
  }
  return lines.length === target.length
    ? ""
    : "Check the extra lines at the end.";
}
