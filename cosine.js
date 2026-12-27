export const original = Object.freeze([
  Object.freeze([3, 0]),
  Object.freeze([3, 4]),
]);
export const fmt = (x) => String(Number(x.toFixed(3)));
export const display = (x) =>
  x === null ? "Undefined" : (Number(fmt(x)) === x ? "" : "≈ ") + fmt(x);
export const pair = (v) =>
  v ? "[" + v.map(fmt).join(", ") + "]" : "Undefined";
export function compare(p) {
  const valid = (v) =>
    Array.isArray(v) &&
    v.length === 2 &&
    Array.from(v).every((n) => Number.isInteger(n) && Math.abs(n) <= 6);
  if (!Array.isArray(p) || p.length !== 2 || !valid(p[0]) || !valid(p[1]))
    throw new RangeError("Two ordered integer pairs required");
  const [a, b] = p;
  const products = a.map((n, i) => n * b[i] || 0),
    dot = products[0] + products[1];
  const squares = p.map(([x, y]) => x * x + y * y),
    lengths = squares.map(Math.sqrt);
  const units = p.map((v, i) =>
    lengths[i] ? v.map((n) => n / lengths[i]) : null,
  );
  const gap = Math.hypot(a[0] - b[0], a[1] - b[1]);
  const divisor = lengths[0] * lengths[1];
  // With bounded integer inputs the determinant detects collinearity exactly.
  const parallel = a[0] * b[1] === a[1] * b[0];
  const score = !divisor
    ? null
    : parallel
      ? Math.sign(dot)
      : Math.max(-1, Math.min(1, dot / divisor));
  const angle = score === null ? null : (Math.acos(score) * 180) / Math.PI;
  return { products, dot, squares, lengths, units, gap, divisor, score, angle };
}
export function trace(p, example) {
  const [a, b] = p,
    { products, dot, squares, lengths, units, divisor, score } = compare(p);
  const steps = [],
    lines = [],
    variables = {};
  let intro;
  const store = (key, type, value) => (variables[key] = type + " = " + value);
  function line(code, comment, focus = "", output = "") {
    const index = lines.push(code) - 1;
    steps.push({
      line: index,
      comment,
      focus,
      output,
      values: Object.entries(variables)
        .map(([k, v]) => k + " · " + v)
        .join("\n"),
    });
  }
  const print = (key, value) =>
    line(
      "print(" + key + ")",
      "Display " +
        key +
        ". Removing this line keeps the variable but leaves output empty.",
      key + " → " + value,
      value,
    );
  if (example === 0) {
    intro =
      "Start with ordinary Python. Read matching positions, multiply each pair, then add. Multiplying two Python lists directly would raise TypeError.";
    store("a", "list", pair(a));
    line(
      "a = " + pair(a),
      "Store pass A as a list, east first.",
      "A " + pair(a),
    );
    store("b", "list", pair(b));
    line(
      "b = " + pair(b),
      "Keep the same order for B. Reversing it would pair different axes.",
      "B " + pair(b),
    );
    for (const [i, name] of ["east", "north"].entries()) {
      store(name, "int", products[i]);
      line(
        name + " = a[" + i + "] * b[" + i + "]",
        "Index " +
          i +
          " selects " +
          name +
          " from each list. The single star multiplies these integers.",
        a[i] + " × (" + b[i] + ") = " + products[i],
      );
    }
    store("dot", "int", dot);
    line(
      "dot = east + north",
      "Sum both products to get one integer. Stopping before this addition would leave two numbers.",
      products.join(" + ") + " = " + dot,
    );
    print("dot", String(dot));
  } else if (example === 1) {
    intro =
      "Normalise A by hand. Keep None if A has no direction. The indented line runs only when the length is positive. Try setting both components of A to zero.";
    store("a", "list", pair(a));
    line("a = " + pair(a), "Use the first pass only.", "A " + pair(a));
    store("total", "int", squares[0]);
    line(
      "total = a[0] ** 2 + a[1] ** 2",
      "Square both entries before adding. A negative entry also makes a positive square.",
      squares[0] + " m²",
    );
    store("size", "float", fmt(lengths[0]));
    line(
      "size = total ** 0.5",
      "Raising to the power 0.5 gives the nonnegative square root.",
      "‖A‖ = " + display(lengths[0]),
    );
    store("unit", "NoneType", "None");
    line(
      "unit = None",
      "Start with no answer. This name will still exist if Python skips the division.",
      "unit → None",
    );
    line(
      "if size > 0:",
      lengths[0]
        ? "The comparison is True. Enter the indented block."
        : "The comparison is False. Skip the division to avoid ZeroDivisionError.",
      fmt(lengths[0]) + " > 0 → " + (lengths[0] ? "True" : "False"),
    );
    const division = "    unit = [a[0]/size, a[1]/size]";
    if (units[0]) {
      store("unit", "list", pair(units[0]));
      line(
        division,
        "Divide each entry by the same length. The resulting list represents one unit in A’s direction.",
        pair(units[0]),
      );
    } else lines.push(division);
    print("unit", units[0] ? pair(units[0]) : "None");
  } else {
    intro =
      example === 2
        ? "NumPy is a Python library for numerical arrays. An array stores numbers in order and applies arithmetic across entries. Vectorised operations save manual loops. They still depend on matching shapes and feature order."
        : "NumPy can calculate cosine from a dot product and two lengths. A guard avoids dividing by zero. The same formula works on longer vectors with matching components.";
    store("np", "module", "numpy");
    line(
      "import numpy as np",
      "import loads the library. as gives it the short local name np. Without the import, np would be unknown.",
      "numpy → np",
    );
    p.forEach((v, i) => {
      const name = i ? "b" : "a";
      store(name, "ndarray", pair(v));
      line(
        name + " = np.array(" + pair(v) + ")",
        "The dot selects array from np. Pass the list in parentheses to build a one-dimensional array.",
        "Shape (2,) · " + pair(v),
      );
    });
    if (example === 2) {
      store("parts", "ndarray", pair(products));
      line(
        "parts = a * b",
        "Array multiplication pairs entries at matching indexes. It returns another array, not the sum.",
        pair(products),
      );
      store("dot", "int64", dot);
      line(
        "dot = np.dot(a, b)",
        "np.dot accepts both arrays and returns the sum of those products for these one-dimensional inputs.",
        products.join(" + ") + " = " + dot,
      );
      print("dot", String(dot));
    } else {
      for (const [i, name] of ["a", "b"].entries()) {
        store("len_" + name, "float64", fmt(lengths[i]));
        line(
          "len_" + name + " = np.linalg.norm(" + name + ")",
          "linalg is the linear algebra part of NumPy. norm takes the square root of the sum of squares for this vector.",
          "√" + squares[i] + " = " + fmt(lengths[i]),
        );
      }
      store("scale", "float64", fmt(divisor));
      line(
        "scale = len_a * len_b",
        "Multiply the lengths. The result is zero if either pass is still.",
        display(divisor),
      );
      store("score", "NoneType", "None");
      line(
        "score = None",
        "Use None for an undefined score. Zero would incorrectly suggest a right angle.",
        "score → None",
      );
      line(
        "if scale > 0:",
        divisor
          ? "Both vectors have a direction. Enter the indented block."
          : "Skip the division. At least one vector has no direction.",
        fmt(divisor) + " > 0 → " + (divisor ? "True" : "False"),
      );
      const division = "    score = np.dot(a, b) / scale";
      if (divisor) {
        store("score", "float64", fmt(score));
        line(
          division,
          "Divide the dot product by the product of lengths. The units cancel.",
          dot + " ÷ " + fmt(divisor) + " → " + display(score),
        );
      } else lines.push(division);
      print("score", score === null ? "None" : fmt(score));
    }
  }
  return { intro, lines, steps };
}
export const tasks = [
  [
    "Predict direction",
    "A is [2, 1] and B is [6, 3]. Enter the cosine.",
    "Does the direction change?",
    "B is three times A.",
    "1",
    "The lengths differ but the headings match.",
  ],
  [
    "Calculate a dot product",
    "Find the dot product of [2, -3] and [4, 1]. Enter a number.",
    "Multiply before adding.",
    "Add 8 and −3.",
    "5",
    "The negative north product reduces the total.",
  ],
  [
    "Diagnose a zero vector",
    "A is [0, 0]. Enter the Python value used for its missing unit vector.",
    "A length of zero prevents division.",
    "Use the special value for no result.",
    "None",
    "No direction exists. Zero cosine would mean perpendicular directions.",
  ],
  [
    "Repair the array calculation",
    "Keep the arrays. Fix the final assignment so dot holds one number using np.dot with a then b.",
    "The single star gives two results.",
    "Use the function that adds the products.",
    "import numpy as np\na = np.array([3, 0])\nb = np.array([3, 4])\ndot = np.dot(a, b)",
    "The dot product is 9.",
    "import numpy as np\na = np.array([3, 0])\nb = np.array([3, 4])\ndot = a * b",
  ],
  [
    "Write ordinary Python",
    "Create lists a = [2, 3] and b = [4, -1]. On separate lines compute east and north by multiplying matching indexes, a first. Assign their sum to dot, east first. Print dot.",
    "Use bracket indexes 0 and 1.",
    "Use a[0] * b[0] for east.",
    "a = [2, 3]\nb = [4, -1]\neast = a[0] * b[0]\nnorth = a[1] * b[1]\ndot = east + north\nprint(dot)",
    "8 + (−3) gives 5.",
  ],
  [
    "Transfer to space",
    "A spacecraft needs the heading [1, 0]. Burn A is [6, 0] and burn B is [1, 1]. Ignore fuel and distance. Type A or B for the closer heading.",
    "Compare direction only.",
    "Which burn points due east?",
    "A",
    "A is aligned even though B ends nearer the requested endpoint.",
  ],
];
export function check(i, answer) {
  const goal = tasks[i][4];
  if (i !== 3 && i !== 4) return answer.trim() === goal ? "" : tasks[i][2];
  const tokens = (s) => (s.match(/[a-zA-Z_]+|[0-9]+|[^ \t]/g) || []).join(" ");
  const lines = answer.trimEnd().split("\n"),
    target = goal.split("\n");
  for (let j = 0; j < target.length; j++) {
    const actual = lines[j] || "",
      prefix = "Line " + (j + 1) + " · ";
    if (/^\s/.test(actual))
      return (
        prefix + "Start at the left edge. There is no block in this program."
      );
    if (tokens(actual) !== tokens(target[j]))
      return (
        prefix +
        (i === 3
          ? [
              "Keep the import.",
              "Keep array a.",
              "Keep array b.",
              "Use the dot product function for one number.",
            ]
          : [
              "Check list a.",
              "Check list b and the negative sign.",
              "Multiply the two east entries.",
              "Use index 1 twice for north.",
              "Add the two products.",
              "Display the stored sum.",
            ])[j]
      );
  }
  return lines.length === target.length
    ? ""
    : "Check the extra lines after the requested instructions.";
}
