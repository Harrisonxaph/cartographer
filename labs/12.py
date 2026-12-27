lessons = [['Pool one column',
  'pieces = [2, 4]  # Illustrative values for one component from two tokens.\n'
  'average = sum(pieces) / len(pieces)  # Pool just this column.\n'
  'print(average)  # Repeat across all columns before normalising.'],
 ['Make a unit vector',
  'import math  # Load standard numerical tools.\n'
  'row = [3, 4]  # A teaching pair, separate from the model.\n'
  'length = math.hypot(row[0], row[1])  # Take the square root of the sum of squares.\n'
  'print(row[0] / length, row[1] / length)  # Divide both by the same nonzero length.']]

tasks = [['Predict',
  'Mean of token values 2 and 4?',
  'Add the entries.',
  'Divide by two.',
  '3',
  'One pooled component.'],
 ['Debug',
  'Fix the divisor to average token values.',
  'Count pieces.',
  'Use len(v).',
  'v = [2, 4]\nprint(sum(v) / len(v))',
  '3.0 · Each token counts once.',
  'v = [2, 4]\nprint(sum(v) / 3)'],
 ['Independent Python',
  'Store [3, 4] as v. Print its first component divided by length 5.',
  'Use index zero.',
  'Divide with /.',
  'v = [3, 4]\nprint(v[0] / 5)',
  '0.6 · This component belongs to the unit vector.'],
 ['Transfer',
  'Does a near match between two candidate profiles verify qualifications?',
  'Similarity measures learned patterns.',
  'Answer yes or no.',
  'no',
  'Check source evidence.']]
