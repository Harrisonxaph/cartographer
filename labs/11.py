lessons = [['Check overlap',
  'original = [2, 4]  # Two closest IDs in the full space.\n'
  'visible = [4, 7]  # Two closest IDs after projection.\n'
  'hits = 0  # Count common IDs.\n'
  'for item in original:  # Test one original neighbour at a time.\n'
  '    if item in visible:  # Here in checks membership.\n'
  '        hits = hits + 1  # Count a match only when the condition is true.\n'
  'print(hits / len(original))  # Divide by the requested neighbour count.']]

tasks = [['Predict',
  'Two original neighbours survive out of four. Type the fraction as a decimal.',
  'Divide hits by K.',
  '2 divided by 4.',
  '0.5',
  'Half of the local set survived.'],
 ['Debug',
  'Fix the divisor to use len(ids).',
  'Count neighbours.',
  'Use the length.',
  'ids = [1, 2]\nprint(1 / len(ids))',
  '0.5 · Use K rather than all rows.',
  'ids = [1, 2]\nprint(1 / 8)'],
 ['Independent Python',
  'Store [5, 6] as visible. Print whether 5 is in visible.',
  'Test membership.',
  'Use in.',
  'visible = [5, 6]\nprint(5 in visible)',
  'True · The ID survived.'],
 ['Transfer',
  'Can a large t-SNE gap alone prove two breeds are unrelated?',
  'Think about global gaps.',
  'Answer yes or no.',
  'no',
  'Inspect original measurements and independent evidence.']]
