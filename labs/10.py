lessons = [['Centre the widths',
  'widths = [2, 6]  # Start with measurements in metres.\n'
  'middle = sum(widths) / len(widths)  # Compute the mean once.\n'
  'for x in widths:  # Read each width in turn.\n'
  '    print(x - middle)  # The offsets balance around zero.'],
 ['Keep the horizontal axis',
  'x = 3  # Already centred.\n'
  'y = 4  # Vertical offset.\n'
  'score = x * 1 + y * 0  # Multiply by the components of a horizontal unit arrow.\n'
  'loss = y ** 2  # Only the vertical offset is lost here.\n'
  'print(score, loss)  # Print retained coordinate and squared residual.']]

tasks = [['Predict',
  'Squared loss when a shadow misses by 3?',
  'Square the gap.',
  'Multiply 3 by 3.',
  '9',
  'Loss uses squared units.'],
 ['Debug',
  'Subtract the mean 4 to centre a width.',
  'Use subtraction.',
  'Keep x first.',
  'x = 2\nprint(x - 4)',
  '-2 · Below average gives a negative sign.',
  'x = 2\nprint(x + 4)'],
 ['Independent Python',
  'Store [-2, 2] as z. Print population variance using each squared entry and dividing their sum by 2.',
  'Square each indexed value.',
  'Use ** 2 and group the sum.',
  'z = [-2, 2]\nprint((z[0] ** 2 + z[1] ** 2) / 2)',
  '4.0 · These offsets already have mean zero.'],
 ['Transfer',
  'Does covariance prove training caused better football scores?',
  'Consider other variables.',
  'Answer yes or no.',
  'no',
  'Selection effects could influence both.']]
