lessons = [['Keep the highest scores',
  'scores = [0.2, 0.9, 0.6]  # Illustrative cosines, not probabilities.\n'
  'ranked = sorted(scores, reverse=True)  # A named argument switches to descending order.\n'
  'print(ranked[:2])  # A slice starts at zero and stops before index two.'],
 ['Measure recall',
  'found = 2  # Count matches to the target list.\n'
  'relevant = 5  # This is the total number of labelled targets.\n'
  'print(found / relevant)  # Recall asks how many targets were recovered.']]

tasks = [['Predict',
  'What is recall for three out of four?',
  'Hits divided by targets.',
  '3 / 4.',
  '0.75',
  'A quarter went missing.'],
 ['Debug',
  'Sort from highest cosine down with reverse=True.',
  'Change the named argument.',
  'Use True.',
  's = [2, 1]\nprint(sorted(s, reverse=True))',
  '[2, 1] · Largest first.',
  's = [2, 1]\nprint(sorted(s, reverse=False))'],
 ['Independent Python',
  'Store [7, 3, 5] as ranked. Print the first two IDs using a slice without a start.',
  'Keep the colon.',
  'Stop before index two.',
  'ranked = [7, 3, 5]\nprint(ranked[:2])',
  '[7, 3] · IDs preserve rank order.'],
 ['Transfer',
  'Is a retrieved CV proof that someone is qualified?',
  'Retrieval finds related text.',
  'Answer yes or no.',
  'no',
  'Verify each claim.']]
