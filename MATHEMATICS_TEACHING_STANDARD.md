# Mathematical conventions

Begin with a measurement and physical motion. Use one positive axis for mass in kg (called weight here). In a pair [30, 55], x is 30 kg and y is 55 cm. Moving one unit right changes only the first number. Reversing the entries produces [55, 30] under the same schema. The different meaning comes from the order.

Teach each symbol verbally before formulas. Work tiny examples by hand, trace ordinary Python, compare a library implementation only after its inputs and objective make sense. Compare like units. A difference of 2 kg does not imply a difference of 2 cm. Never interpret screen pixels as physical distance.

For later cases introduce signed differences, absolute values, powers, roots, magnitude and direction before similarity. State denominator conventions for variance. Separate sample and population statistics. Keep full computation precision and round labels only. Define undefined cases explicitly. Fit transformations on training rows only in predictive experiments. Label exploration separately.

## Case 002

Subtract start from finish on each axis. A signed move can be negative, a length cannot. For signed moves 3 and 4, absolute values sum to 7 m along perpendicular roads. The sum of squares is 25 square metres. Its nonnegative root gives 5 m across flat open ground. Reversing endpoints negates both changes and preserves both distances. Agreement occurs exactly when at least one move is zero. A smaller length means closer under the chosen rule. It establishes neither identity nor safety.

## Case 003

Distinguish a position measured from the origin from a displacement between positions. A component is a signed distance along one named axis. Add moves head to tail. Subtract the turn position from the finish to recover the second move. With the example inputs, [3, 1] + [−1, 3] gives [2, 4], length √20 m. Including the third component gives [2, 4, 3], length √29 m. Compute path length as the sum of individual magnitudes. Use equal units and explain why cancellation can give zero net length after a nonzero trip. Camera rotation and projection never change the measured components.

## Case 004

Use two nonzero displacements with the same axis order and units. For A = [3, 0] and B = [3, 4], matching products are 9 and 0 square metres. Their sum is 9. The lengths are 3 and 5 metres. Divide 9 by 15 to obtain a unitless cosine of 0.6. The smaller angle is about 53.13 degrees and the end gap is 4 metres. Independently check with unit directions [1, 0] and [0.6, 0.8].

Positive stretching preserves heading. Negation reverses it. Zero dot product implies perpendicularity only when both vectors have nonzero length. Never substitute zero cosine for an absent direction. Compute with full precision and round display only. In this bounded integer domain detect exact parallelism by equal cross products, then clamp floating cosine into [−1, 1] before inverse cosine. Do not apply exact equality indiscriminately to measured floats.
