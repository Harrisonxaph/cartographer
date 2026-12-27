# Plot contract

In CSS pixels with panel width W and height H, horizontal position is 42 + (W − 76)x/60. The number line sits at 0.56H. The plane uses H − 48 − (H − 92)y/60 to make positive y point up. Invert these maps on drag, round to a whole unit and clamp to [0,60]. Scale differs by axis and viewport. Dashed guides read coordinates. Solid leaders connect labels. No decorative observations.

Amber rings indicate selection, violet marks other rows, cyan identifies axes. Use native buttons with names and units, direct inputs, table selection and arrow keys. Capture touch only on points. Allow page zoom and normal scrolling elsewhere. Honour system and local reduced motion. Dense labels can be omitted. Never jitter the observations.

M3 requires orbit, pan, pinch, reset, projection switch and equivalent accessible controls. Batch points in GPU buffers, cap pixel ratio and memory, pause idle rendering, recover from context loss and retain 2D and table alternatives. Later projections need original-space inspection and loss metrics.

## Distance Laboratory

Use a 360 × 264 SVG with equal scales. Map east to 30 + 30 × east and north to 222 − 30 × north. Each 30-unit square represents one metre per side. Percentage-positioned 44 px controls share the SVG aspect ratio. Drag displacement snaps in world units. The solid line is the selected rule. The dashed comparison spans the same endpoints. Omit labels on short segments, preserve numeric readings and omit the right-angle mark on degenerate triangles. The small execution diagram traces the moves separately from the map.

## Vector camera

The display frame is right-handed in east, north and up. Rotate the horizontal pair by yaw then resolve forward and up using elevation. Negate the screen vertical component for browser coordinates. Orthographic scale is proportional to the reciprocal of the rounded-up maximum position magnitude, with a two-metre minimum extent. Perspective multiplies this scale by eye distance divided by eye distance plus depth. Eye distance is four times the extent, beyond the bounded data and grid. The grid auto-fits when moves change. Its spacing always stands for one metre.

Only the 3D surface captures camera gestures. One contact orbits. Two contacts pan by the change in midpoint and zoom by the separation ratio. Clamp elevation, pan and zoom. Restore the initial camera without touching observations. The flat view excludes height from computation. The position table is authoritative even when markers overlap or move outside the viewport. The SVG renderer does not allocate a WebGL context. Rebuild paths after page restoration and resize. Reserve GPU batching and context recovery tests for a future dense renderer.

## Similarity diagram

Map the origin to the centre, east right and north up. Use one scale for both axes. The raw grid spans −6 to 6 m per axis, with a dashed 2 m reference circle. Dragging a tip uses pointer displacement divided by pixels per metre, snapped to integers and clamped. Arrow keys move one metre. A dashed segment connects the two raw endpoints. Draw the smaller angle only when defined.

In the unit view a radius represents one unitless length. Hide each undefined direction and show its status in text. Keep raw edits in the table so dragging a unit vector never silently changes magnitude. Show the original endpoint gap in metres for comparison. Overlapping markers remain accessible via the inputs. No perspective or dimensionality reduction is involved.

## Scaling comparison

Use equal map spacing for physical east and north in metres. Render map coordinates as (74 + 26x, 172 − 26y) within a 310 × 208 SVG view box. Never move a physical marker when changing numerical units. The optional distant reference lies outside the map. A shared-position note identifies coincident rows, with all coordinates retained in the table.

Each chart independently maps zero to the left edge and its maximum score to the right edge. When both scores vanish, draw two zero-width bars. Compare lengths within one chart only. Print every score and mark the nearest or a tie in text. Raw metre scores carry m only at equal weights. Respect reduced motion. Provide input, transformed value and statistic tables for nonvisual inspection.

Field labs use a single Canvas per map and deterministic shared observation indices. A resize triggers a redraw at up to twice CSS resolution. The gold ring identifies selection. Colour is supplemented by text, row IDs and inspectable tables. The nearest screen point within 19 pixels wins a tap. Coincident points may obscure each other, so use the observation selector to reach every row. The 3D views use orthographic camera transforms. Screen coordinates are never used as scientific distances.
