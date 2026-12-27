lessons = [['Select features',
  'row = [2, 6, 40]  # Speed, lift and battery in source order.\n'
  'pair = [row[0], row[2]]  # Keep the first and last by index.\n'
  'print(pair)  # Lift was omitted without changing the source.'],
 ['Scale a column',
  'values = [2, 4, 6]  # Start with raw speeds.\n'
  'span = max(values) - min(values)  # Subtract smallest from largest.\n'
  'if span > 0:  # Skip division for a constant column.\n'
  '    print((values[1] - min(values)) / span)  # Centre at the minimum before dividing.']]

tasks = [['Predict',
  'Range score of 4 between 2 and 6?',
  'Subtract 2.',
  'Divide by 4.',
  '0.5',
  'Halfway through the span.'],
 ['Debug',
  'Keep speed and battery in that order.',
  'Omit lift.',
  'Battery has index 2.',
  'row = [2, 6, 40]\nprint([row[0], row[2]])',
  '[2, 40] · Use source order.',
  'row = [2, 6, 40]\nprint([row[0], row[1]])'],
 ['Independent Python',
  'Set values to [3, 8, 4]. Print the span with max and min.',
  'Largest minus smallest.',
  'Call both on values.',
  'values = [3, 8, 4]\nprint(max(values) - min(values))',
  '5 · The span is nonzero.'],
 ['Transfer',
  'Does equal word count guarantee equal document meaning?',
  'Counts omit the words themselves.',
  'Answer yes or no.',
  'no',
  'Choose features to suit the question.']]
