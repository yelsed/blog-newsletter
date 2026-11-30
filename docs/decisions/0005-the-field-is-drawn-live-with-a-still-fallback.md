# The field is drawn live, with a still fallback

Status: decided while building slice 1 of the homepage, 2026-11-30. Which of the two a phone gets by default is still open; see the end.

The homepage stands in a field of ordered dither. The approved design draws it with two fragment shaders: one for the ground, on a canvas that lies in the page and scrolls with it, and one for the sky, on a strip fixed above the horizon. The test browser drew it at a few frames a second, which says nothing about a real phone.

## The decision

- The shaders ship as they were approved, unchanged, in `frontend/lib/field/shaders.ts`. The ground shader already samples the shadow mask, although nothing fills that mask until slice 2. That is on purpose: a measurement now costs what the finished field will cost.
- Where the shaders cannot run, the same sums are worked out once per cell on the processor (`frontend/lib/field/still.ts`): one moment (midday), a flat horizon, no shadows, no drifting clouds. It is painted again only when the window, the horizon or the sun changes.
- The still field can be asked for with `?veld=stil`, and `?veld=meten` shows the time a frame takes. Both exist so the two can be compared on a real phone.
- While only the clouds move, the live field is drawn once in 100 ms, not every frame. Scrolling, resizing and moving the sun draw at once.
- Under reduced motion the live field keeps its clouds still and is drawn only when the visitor scrolls, resizes or moves the sun.
- The page does not need either. It is rendered on the server and reads in full without JavaScript, on a flat field color.
- The horizon stays flat in this slice. The roller that turns the field over at the horizon comes with slice 2.

One sentence of the build plan is corrected here: it speaks of one canvas. There are two, as in the design, because the sky stays in place while the ground scrolls.

## Still open

Whether a small screen gets the live field by default. That needs the frame time and the Lighthouse score from the owner's phone. If the live field misses the budget there, the still field becomes the default for narrow windows and the live one starts on the first touch.
