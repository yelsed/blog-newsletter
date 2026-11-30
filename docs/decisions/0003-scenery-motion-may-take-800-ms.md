# Scenery motion may take 800 ms

Status: accepted by the owner on 2026-11-30, while planning the homepage build.

The motion baseline in the owner's frontend principles says every transition is short (under 300 ms for almost everything), animates only `transform` and `opacity`, and becomes a crossfade under reduced motion. The approved homepage design has motion that does not fit: a swallow that flies in from the edge of the screen, cats that walk in, and blocks that appear through steps of ordered dither drawn with a mask.

The owner chose to keep that motion and bound it, instead of holding the baseline strict (which would remove the dither steps) or leaving it unbounded.

## The rule

Scenery is motion that plays once when something first comes on screen and answers nothing the visitor did: an arrival or a reveal.

- Scenery may take up to 800 ms and may animate a mask.
- It never blocks reading, a click or the keyboard. The content is in the page and reachable before and during it.
- Under reduced motion it is skipped whole: the content is simply there.
- Feedback keeps the baseline: buttons, the menu, the form, the language toggle and anything else that answers the visitor stay under 300 ms on `transform` and `opacity`.

The ceiling is a named value in the motion configuration, and a test fails when a scenery duration exceeds it.

## Not decided here

The design also has small motion that loops while it is on screen: the swallow floating a few pixels, a flag waving under the pointer, the blinking status square. The owner did not rule on those. The build treats them as ambient: small, paused under reduced motion, and never the only carrier of information. That reading is the builder's, and the owner can overrule it in review.
