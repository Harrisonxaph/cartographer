export const start = Object.freeze([2, 3, 5, 7]);
export const validPoint = (p) =>
  Array.isArray(p) &&
  p.length === 4 &&
  p.every((x, i) => Number.isInteger(x) && x >= 0 && x <= (i % 2 ? 7 : 10));
export const fmt = (x) => String(Number(x.toFixed(3)));
export function measure(p) {
  if (!validPoint(p)) throw new RangeError("Invalid coordinates");
  const [a, b, c, d] = p,
    x = c - a,
    y = d - b,
    s = x * x + y * y;
  return { x, y, s, direct: Math.sqrt(s), grid: Math.abs(x) + Math.abs(y) };
}
export function trace(p, example) {
  const [a, b, c, d] = p,
    { x, y, s, direct, grid } = measure(p);
  const steps = [],
    lines = [];
  let vars = [],
    output = "";
  function add(line, comment, variable) {
    if (variable) vars.push(variable);
    steps.push({ line, comment, values: vars.join("\n"), output });
  }
  function print(line, name, value) {
    lines.push("print(" + name + ")");
    output =
      fmt(value) + (Number.isInteger(value) && example !== 1 ? ".0" : "");
    add(
      line,
      "print shows " +
        name +
        ". Without this call the value would still be stored, but nothing would appear in output.",
    );
  }
  let intro;
  if (example < 2) {
    intro =
      "Read from the top. Python evaluates the expression to the right of =, then stores the result under the name on the left. Try swapping the endpoints above to see negative changes.";
    lines.push("dx = " + c + " - " + a, "dy = " + d + " - " + b);
    add(
      0,
      "Finish east minus start east gives " +
        x +
        " m. Reversing the subtraction flips the sign of any nonzero move.",
      "dx · int = " + x,
    );
    add(
      1,
      "Repeat for north. The result " +
        y +
        " is a whole number, called an integer. Both changes are needed before the next calculation.",
      "dy · int = " + y,
    );
    if (example === 0) {
      lines.push("area = dx ** 2 + dy ** 2", "distance = area ** 0.5");
      add(
        2,
        "** raises a number to a power. Python squares each change before adding. " +
          x * x +
          " + " +
          y * y +
          " = " +
          s +
          " square metres. This is the area of a square on the diagonal.",
        "area · int = " + s,
      );
      add(
        3,
        "The power 0.5 means square root. It converts the squared distance back to metres. A fractional power gives a float, a number that can include decimals.",
        "distance · float = " + fmt(direct),
      );
      print(4, "distance", direct);
    } else {
      lines.push("route = abs(dx) + abs(dy)");
      add(
        2,
        "abs is a built-in function. Each pair of parentheses passes it a signed change. Add the returned lengths " +
          Math.abs(x) +
          " and " +
          Math.abs(y) +
          ". Without abs, opposite signs could cancel.",
        "route · int = " + grid,
      );
      print(3, "route", grid);
    }
  } else if (example === 2) {
    intro =
      "A function packages instructions for reuse. A parameter is a temporary name in its definition. An argument is a value supplied when calling it. Watch how execution jumps into the function and comes back.";
    lines.push(
      "def length(x, y):",
      "    total = x ** 2 + y ** 2",
      "    return total ** 0.5",
      "trip = length(" + x + ", " + y + ")",
    );
    add(
      0,
      "def defines length. Parentheses list two parameters separated by a comma. The colon starts the body. Four spaces group the next two lines. They wait until the call.",
      "length · function",
    );
    add(
      3,
      "Back at the left edge, call length with the two signed changes. Python binds the first argument to x and the second to y.",
      "x · int = " + x + "\ny · int = " + y,
    );
    add(
      1,
      "Inside the function, square both inputs and add. total is local, so it only exists during this call.",
      "total · int = " + s,
    );
    add(
      2,
      "return sends the root back to the caller. Removing return would give the caller None instead of a length.",
      "Return · float = " + fmt(direct),
    );
    vars = vars.slice(0, 1);
    add(
      3,
      "Resume the unfinished assignment. The local names are gone. trip keeps the result for later use.",
      "trip · float = " + fmt(direct),
    );
    print(4, "trip", direct);
  } else {
    intro =
      "A module groups reusable Python tools. The standard library comes with Python. math.dist uses the same Euclidean rule you built by hand. It accepts two equally long coordinate sequences and returns a float.";
    lines.push(
      "import math",
      "a = [" + a + ", " + b + "]",
      "b = [" + c + ", " + d + "]",
      "trip = math.dist(a, b)",
    );
    add(
      0,
      "import makes the math module available by name. Without it, Python cannot look up math in this example.",
      "math · module",
    );
    add(
      1,
      "Square brackets build a list. A comma separates east from north. Position zero is east.",
      "a · list = " + lines[1].slice(4),
    );
    add(
      2,
      "Build the second list in the same order. Reversing just one list would mix axes.",
      "b · list = " + lines[2].slice(4),
    );
    add(
      3,
      "The dot selects dist from math. Pass a and b as arguments. The library handles subtraction, squares and the root. It cannot decide whether a straight route is allowed.",
      "trip · float = " + fmt(direct),
    );
    print(4, "trip", direct);
  }
  return { intro, lines, steps };
}
export const tasks = [
  [
    "Predict a sign",
    "Start at 8 m east and finish at 2 m east. Type dx, including its sign.",
    "Subtract start from finish.",
    "Move six squares west.",
    "-6",
    "West gives a negative sign.",
  ],
  [
    "Calculate a route",
    "A robot moves 6 m east and 8 m north. Type its direct distance in metres, as a number.",
    "Square each change first.",
    "Find the square root of 36 + 64.",
    "10",
    "The root of 100 is 10.",
  ],
  [
    "Fix the cancellation",
    "The starter gives zero for a trip 3 m west and 3 m north. Keep dx and dy. Repair the last line using abs on each change.",
    "A westward step still costs distance.",
    "Wrap each name separately in abs(...).",
    "dx = -3\ndy = 3\nroute = abs(dx) + abs(dy)",
    "The grid trip costs 6 m.",
    "dx = -3\ndy = 3\nroute = dx + dy",
  ],
  [
    "Write a function",
    "From scratch define grid(x, y). On the next line return the sum of the absolute values of x then y using abs. Use four spaces. On the last line assign the result of calling grid with -2 and 5 to trip.",
    "Start with def and end the header with a colon.",
    "Indent return. Move back to the left edge for trip.",
    "def grid(x, y):\n    return abs(x) + abs(y)\ntrip = grid(-2, 5)",
    "The function sends 7 back to trip.",
  ],
  [
    "Transfer to football",
    "Two fictional players are at [1, 2] and [4, 6] metres. Import math, assign those lists to a then b, then assign their direct distance to gap using math.dist(a, b). Use four lines.",
    "A gap across open grass uses the straight path.",
    "Put import math before any call.",
    "import math\na = [1, 2]\nb = [4, 6]\ngap = math.dist(a, b)",
    "The changes are 3 and 4, so the gap is 5 m.",
  ],
  [
    "Choose a metric",
    "A robot can only move in perpendicular aisles. At [0, 0] it can visit bay A at [3, 3] or B at [5, 0]. Assume clear aisles. Type A or B for the shorter trip.",
    "Use grid distance.",
    "Compare 3 + 3 with 5 + 0.",
    "B",
    "B costs 5 m along the aisles. A costs 6 m even though it is closer directly.",
  ],
];
// Compare required token sequences and indentation. Never evaluate learner source.
export function check(i, answer) {
  const expected = tasks[i][4];
  if (i < 2 || i === 5)
    return answer.trim().toUpperCase() === expected ? "" : tasks[i][2];
  const lines = answer.trimEnd().split("\n"),
    goal = expected.split("\n");
  const tokens = (line) =>
    (line.match(/[a-zA-Z_]+|[0-9]+|[^ \t]/g) || []).join(" ");
  for (let j = 0; j < goal.length; j++) {
    const prefix = "Line " + (j + 1) + " · ";
    const line = lines[j] || "";
    if (line.match(/^\s*/)[0] !== goal[j].match(/^\s*/)[0])
      return (
        prefix +
        "Check indentation. Only the function body moves four spaces right."
      );
    if (tokens(line) !== tokens(goal[j]))
      return (
        prefix +
        [
          [],
          [],
          [
            "Keep the signed horizontal change.",
            "Keep the vertical change.",
            "Check both lengths. For example, abs(-1) gives 1.",
          ],
          [
            "Check def, parameter names and the colon.",
            "Return two positive lengths added together.",
            "Check the assignment and argument signs.",
          ],
          [
            "Bring the module into scope.",
            "Check the first ordered pair.",
            "Check the second ordered pair.",
            "Choose the direct distance function from math.",
          ],
        ][i][j]
      );
  }
  return lines.length === goal.length
    ? ""
    : "Check for extra lines at the end.";
}
