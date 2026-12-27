lessons = [['Count neighbours',
  'count = 0  # Begin with no matches.\n'
  'for gap in [0, 1, 2]:  # Zero is the distance to the point itself.\n'
  '    if gap <= 1:  # Less than or equal includes the edge. A colon starts a condition.\n'
  '        count = count + 1  # Two indent levels mean both the loop and the test apply.\n'
  'print(count)  # Print once after the loop.'],
 ['Core test',
  'size = 2  # Count includes the centre.\n'
  'minimum = 3  # Choose the threshold separately.\n'
  'print(size >= minimum)  # Greater than or equal returns a Boolean. False still allows a border.']]

tasks = [['Predict',
  'At radius 1 how many gaps in [0, 1, 2] count?',
  'Include zero.',
  'Include the edge.',
  '2',
  'Both 0 and 1 count.'],
 ['Debug',
  'Include the exact boundary using <=.',
  'Check the comparison.',
  'Add equality.',
  'gap = 1\nprint(gap <= 1)',
  'True · The circle includes its edge.',
  'gap = 1\nprint(gap < 1)'],
 ['Independent Python',
  'Set count to 4. Print the test for at least 3.',
  'Use a comparison.',
  'Use >=.',
  'count = 4\nprint(count >= 3)',
  'True · This point is core.'],
 ['Transfer',
  'A quiet star lies outside every core radius and is not core. What label does it get?',
  'It cannot be border.',
  'Use the grey category.',
  'noise',
  'A different radius could change this.']]
