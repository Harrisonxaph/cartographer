lessons = [['Read a sensor',
  'rows = [[1, 2], [3, 4]]  # Each inner pair holds one robot. Commas separate rows.\n'
  'robot = rows[1]  # Choose the second row, still a list.\n'
  'print(robot[0])  # Choose the first feature of that row.'],
 ['Count cells',
  'rows = [[1, 2], [3, 4]]  # The same two complete observations.\n'
  'height = len(rows)  # Count outer items.\n'
  'width = len(rows[0])  # Count entries in the first row. Other rows must match.\n'
  'print(height * width)  # Multiply to count stored values.']]

tasks = [['Predict',
  'How many values in 3 rows of 5?',
  'Multiply.',
  '3 times 5.',
  '15',
  'Each row has five values.'],
 ['Debug',
  'Print the second feature of the first robot.',
  'Select row zero.',
  'Then index one.',
  'rows = [[1, 2], [3, 4]]\nprint(rows[0][1])',
  '2 · Row comes first.',
  'rows = [[1, 2], [3, 4]]\nprint(rows[1][0])'],
 ['Independent Python',
  'Create rows containing [4, 5] then [6, 7]. Print the first feature of the second row.',
  'Nest both lists.',
  'Use two indexes.',
  'rows = [[4, 5], [6, 7]]\nprint(rows[1][0])',
  '6 · This selects one cell.'],
 ['Transfer',
  'A football table has 11 players and 10 statistics each. How many dimensions per player?',
  'Count statistics.',
  'Look at columns.',
  '10',
  'Each row has ten components.']]
