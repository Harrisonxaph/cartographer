# Animal schema v1

Stable zero-based row IDs follow the table. The name is metadata. Each frozen pair stores whole kg then whole cm. Values are invented for teaching, including Indie's measurements.

|ID|Animal|kg|cm|
|---|---|---:|---:|
|0|Indie|30|55|
|1|Labrador|32|57|
|2|Cat|5|25|
|3|Rabbit|2|20|
|4|Border Collie|20|50|

A separate mutable experiment accepts integers 0 through 60 inclusive on both axes. Zero is a plotting boundary, not a biological claim. Reject blanks, fractions, negatives, nonfinite values, missing rows and extra dimensions. Identical pairs remain separate IDs selectable in the table. Hiding height preserves it. Reset restores source values. Edits record row, action and ordered pairs. No random generator, scaling, training or projection is used.

Future datasets must declare schema, units, source licence, transformations and seeds. Reject empty inputs and incompatible lengths, report missing values and duplicates by row. Set explicit policies for zero variance, undefined directions, ties, overflow and display rounding. Keep raw, transformed, learned, projected and pixel values separate.

## Lunar survey v1

The hypothetical flat survey uses [rover east, rover north, base east, base north] in metres, originally [2, 3, 5, 7]. East ranges from 0 to 10 and north from 0 to 7, inclusive integers. Reject other dimensions and invalid values. Coincident endpoints are meaningful. Distance zero preserves both labels. No randomness, projection, obstacle, terrain or learned feature is involved. Record before and after arrays on each changed position.

## Survey drone v1

The two fictional moves are [3, 1, 2] and [−1, 3, 1] metres in east, north, up order. Each input must be an integer from −4 through 4. Both arrays retain three entries in storage. Computation selects the first two or all three consistently. Reject missing, nonfinite and unequal-length operands. The derived finish can exceed the editable bounds. Home, turn and finish keep distinct identities at coincident positions. There is no random sampling or learned representation.

Return home replaces the active components of the second move with the negatives of the first. In 2D this cancels horizontal motion only. A retained vertical component can reappear when switching to 3D.

## Football passes v1

A and B are fictional straight-line displacements from one origin, originally [3, 0] and [3, 4]. Each pair holds east then north in integer metres from −6 through 6. Reject missing, unequal, fractional, nonfinite and out-of-range entries. No random seed, inferred metadata, terrain, athlete performance or model training applies.

Same way sets B to twice A when it fits, otherwise to A. Right angle rotates A by 90 degrees. Opposite negates A. All three require nonzero A. Zero B remains available. Keep the immutable example, current metres, unit directions, score and screen positions distinct. If a length is zero, its unit vector, pair angle and cosine are undefined. Endpoint distance remains meaningful. Identical passes remain separately editable.
