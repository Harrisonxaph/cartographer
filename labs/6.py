lessons=[
('Read a dictionary', '''robot = {"role": "Scout", "hours": 3}  # Curly brackets build a dictionary. A colon connects each text key to a value. A comma separates the entries.
role = robot["role"]  # Use a key inside square brackets to look up its value. Without quotes Python would look for a variable.
print(role)  # Display the role. Changing the key to hours retrieves an integer instead.'''),
('Rank distances', '''def gap(x):  # Define a reusable function with a temporary input x. The indented line waits for a call.
    return abs(x - 3)  # Send the absolute distance from position 3 back to the caller.
scores = []  # Start an empty list once, outside the loop.
for x in [7, 2, 5]:  # Take each position in order. The colon starts the repeated block.
    scores.append(gap(x))  # Call gap first. When it returns, append stores that one distance.
ranked = sorted(scores)  # sorted returns a new list in increasing order. Skipping this would keep arrival order.
print(ranked)  # Display all three ranked distances.'''),
('Vote and average', '''roles = ["Scout", "Carrier", "Scout"]  # Keep the three nearest labels.
votes = roles.count("Scout")  # The count method counts exact matches. The other role has one vote.
hours = [2, 5, 3]  # Keep the same rows in the same order.
estimate = sum(hours) / len(hours)  # Divide the total by the number of neighbours. This predicts a number rather than a label.
print(votes, estimate)  # A comma supplies two arguments to print.''')]
tasks=[
['Vote','The three nearest roles are Scout, Scout and Carrier. Type the predicted role.','Count each role.','Which has two votes?','Scout','Two votes beat one.'],
['Debug ranking','Repair the second line to sort the scores before selecting index zero.','Call sorted on scores.','Store its result in ranked.','scores = [4, 1, 2]\nranked = sorted(scores)\nprint(ranked[0])','1 · The smallest distance comes first.','scores = [4, 1, 2]\nranked = scores\nprint(ranked[0])'],
['Independent regression','Store [4, 6, 8] as hours. Assign sum divided by len of hours to estimate. Print estimate.','Use sum(hours) and len(hours).','Divide with a single slash.','hours = [4, 6, 8]\nestimate = sum(hours) / len(hours)\nprint(estimate)','6.0 · Mean battery life is six hours.'],
['Transfer','Predicting the number of goals in a match from similar matches is classification or regression?','Is the target a numerical amount?','An average can be fractional.','regression','The target is a count.']]
