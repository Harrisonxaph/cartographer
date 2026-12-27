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
