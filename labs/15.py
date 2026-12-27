lessons = [['Audit a comparison',
  'import math  # Use a trusted reference for Euclidean distance.\n'
  'a = [2, 3]  # First fictional sensor row.\n'
  'b = [5, 7]  # Match the same columns and units.\n'
  'gap = math.dist(a, b)  # Combine the squared differences and take their square root.\n'
  'print(gap)  # Compare with an unscaled experiment.'],
 ['Record a decision',
  'run = {"metric": "Euclidean", "gap": 5}  # Associate the result with a method using named keys.\n'
  'run["scale"] = "Raw"  # Add the missing transformation choice.\n'
  'print(run["metric"], run["scale"])  # Read both decisions back by key.']]

tasks = [['Predict',
  'Two of five neighbours survive. Give recall as a decimal.',
  'Divide matches by five.',
  'Use 2 / 5.',
  '0.4',
  'Most neighbours changed.'],
 ['Debug',
  'Print the recorded metric instead of the gap.',
  'Choose the correct key.',
  'Use "metric".',
  'run = {"metric": "Euclidean", "gap": 5}\nprint(run["metric"])',
  'Euclidean · Preserve the method.',
  'run = {"metric": "Euclidean", "gap": 5}\nprint(run["gap"])'],
 ['Independent Python',
  'Import math. Assign [1, 2] to a and [4, 6] to b. Print their distance with math.dist.',
  'Use four lines.',
  'Pass a then b.',
  'import math\na = [1, 2]\nb = [4, 6]\nprint(math.dist(a, b))',
  '5.0 · Check the units before drawing conclusions.'],
 ['Transfer',
  'Can role clusters alone justify a hiring decision?',
  'What evidence is missing?',
  'Answer yes or no.',
  'no',
  'Validate criteria and assess fairness separately.']]
