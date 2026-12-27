export function lesson(name, [x, y], two) {
  const k = name.toLowerCase().replace(" ", "_"),
    list = "[" + x + ", " + y + "]";
  const weight = "weight = " + x;
  if (!two)
    return {
      lines: [weight, "print(weight)"],
      steps: [
        [
          0,
          "Read " +
            x +
            " first. This whole number is an integer, called int in Python.",
          "",
          0,
        ],
        [
          0,
          "= assigns the number to a name. Now weight gives us the horizontal position.",
          "weight · int = " + x,
          0,
        ],
        [
          1,
          "print looks up the name inside parentheses and shows its value. Python prints a number. The browser draws the dot.",
          "weight · int = " + x,
          0,
          String(x),
        ],
      ],
    };
  let memory = k + " · list = " + list,
    first = memory + "\nweight · int = " + x,
    both = first + "\nheight · int = " + y;
  return {
    lines: [
      k + " = " + list,
      "weight = " + k + "[0]",
      "height = " + k + "[1]",
      "print(weight)",
      "print(height)",
    ],
    steps: [
      [
        0,
        "Square brackets build a list. A comma separates the two values.",
        "",
        -1,
      ],
      [
        0,
        "Store " +
          x +
          " first and " +
          y +
          " second. Keeping this order tells us which measurement is which.",
        "Temporary list " + list,
        -1,
      ],
      [
        0,
        "Give the ordered list the name " +
          k +
          ". Without this assignment the next line cannot find it.",
        memory,
        -1,
      ],
      [
        1,
        "[0] selects the first item, " +
          x +
          ". Index zero means no steps from the start.",
        memory,
        0,
      ],
      [
        1,
        "Assign that item to weight. It sets the horizontal coordinate.",
        first,
        0,
      ],
      [
        2,
        "[1] moves one place from the start to select " +
          y +
          ". Using zero again would reuse weight.",
        first,
        1,
      ],
      [
        2,
        "Assign this second integer to height. Now the pair locates the animal on both axes.",
        both,
        1,
      ],
      [
        3,
        "Call print with weight. The first output is in kilograms.",
        both,
        0,
        String(x),
      ],
      [
        4,
        "Print height in centimetres on a new line. The browser plots the pair. Python alone only printed it.",
        both,
        1,
        x + "\n" + y,
      ],
    ],
  };
}
export const tasks = [
  [
    "Assign a number",
    "A fictional fox weighs 8 kg. Create weight and print it on the next line.",
    "Use = to name a whole number.|Put the name inside print(...).",
    "weight = 8\nprint(weight)",
  ],
  [
    "Predict an index",
    "cat = [5, 25] then print(cat[1]). Type just the number you expect.",
    "Count from zero.|Move one place from 5.",
    "25",
  ],
  [
    "Repair a bug",
    "The starter prints weight. Repair the index to print height instead.",
    "Compare the units of the two entries.|Height is second, one move from the start.",
    "indie = [30, 55]\nprint(indie[1])",
    "indie = [30, 55]\nprint(indie[0])",
  ],
  [
    "Build a list",
    "From scratch, store a fictional dog’s 18 kg and 42 cm in dog, weight first. Assign the second item to height using an index. Print height.",
    "Start with a list in brackets.|Use dog[1] on the right of =.",
    "dog = [18, 42]\nheight = dog[1]\nprint(height)",
  ],
  [
    "Transfer to planets",
    "Fictional planets Luma and Ryn have radius in thousands of km and moon count, in that order. Luma has radius 6 and 2 moons. Ryn has radius 9 and 4 moons. Create lists luma then ryn. Print Luma’s moon count then Ryn’s radius directly by indexing, one print per line.",
    "Replace the animal features with radius and moons.|The first output uses index 1. The next uses index 0.",
    "luma = [6, 2]\nryn = [9, 4]\nprint(luma[1])\nprint(ryn[0])",
  ],
];
// Parse a closed exercise grammar. Compare instruction structure, never evaluate source.
function parse(line) {
  let m = line
    .trim()
    .match(/^(?:([a-z_]+)\s*=\s*(.+)|print\s*\(\s*(.+?)\s*\))$/);
  if (!m) return [];
  let expr = m[2] ?? m[3],
    parts = expr.match(
      /^(?:([a-z_]+)(?:\s*\[\s*(\d)\s*\])?|\[\s*(\d+)\s*,\s*(\d+)\s*,?\s*\]|(\d+))$/,
    );
  return parts ? [m[1] || "print", ...parts.slice(1)] : [];
}
export function check(i, answer) {
  if (i === 1)
    return answer.trim() === "25"
      ? ""
      : "Start at 5 (index 0). Try one step to the right.";
  let lines = answer.split("\n").filter((l) => l.trim()),
    target = tasks[i][3].split("\n");
  for (let j = 0; j < target.length; j++) {
    if (/^\s/.test(lines[j] || ""))
      return (
        "Line " +
        (j + 1) +
        " · Start at the left edge. These instructions need no indentation."
      );
    let actual = parse(lines[j] || ""),
      expected = parse(target[j]);
    let diff = expected.findIndex((v, k) => actual[k] !== v);
    if (diff >= 0)
      return (
        "Line " +
        (j + 1) +
        " · " +
        (!actual.length
          ? "Try a single assignment or print call like print(x)."
          : diff === 0
            ? "Check which name to assign or whether to print."
            : diff === 2
              ? "Check the index. In [3, 7], index 0 selects 3."
              : diff >= 3
                ? "Check the numbers and feature order."
                : "Check the name you are reading.")
      );
  }
  return lines.length === target.length
    ? ""
    : "Remove the extra instruction after line " + target.length + ".";
}
