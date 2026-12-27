lessons = [['Move a depot',
  'east = [1, 3]  # Collect the x values in one group.\n'
  'total = sum(east)  # Add both values before dividing.\n'
  'centre = total / len(east)  # Divide by the number of sites. The slash produces a float.\n'
  'print(centre)  # The new centre sits halfway between the sites.'],
 ['Measure spread',
  'cost = 0  # Initialise once. Inside the loop this would erase earlier costs.\n'
  'for gap in [2, 1]:  # Visit each distance in the team.\n'
  '    cost = cost + gap ** 2  # Square the gap first and add it to the previous total.\n'
  'print(cost)  # The unindented line runs after the loop.']]

tasks = [['Predict',
  'Mean of 2 and 8?',
  'Add both.',
  'Divide 10 by two.',
  '5',
  'The centre need not be a site.'],
 ['Debug',
  'Fix the divisor using len.',
  'Count sites.',
  'Use len(x).',
  'x = [1, 3]\nprint(sum(x) / len(x))',
  '2.0 · Each row counts once.',
  'x = [1, 3]\nprint(sum(x) / 3)'],
 ['Independent Python',
  'Store [2, 4, 6] in y and print its mean using sum and len.',
  'Divide the total.',
  'Use len(y).',
  'y = [2, 4, 6]\nprint(sum(y) / len(y))',
  '4.0 · This is the north coordinate.'],
 ['Transfer',
  'Do position clusters prove footballers share a playing role?',
  'Only position was measured.',
  'Answer yes or no.',
  'no',
  'A role needs independent evidence.']]
