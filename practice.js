// A deliberately bounded token comparison for the practice templates.
// Keep multi-character operators and decimal literals indivisible.
export function tokens(line) {
  return (
    line.match(/"[^"]*"|'[^']*'|\d+\.\d+|\w+|<=|>=|==|!=|\*\*|\/\/|[^ \t]/g) ||
    []
  )
    .map((t) =>
      t.startsWith("'") && !t.includes('"') ? '"' + t.slice(1, -1) + '"' : t,
    )
    .join(" ");
}
