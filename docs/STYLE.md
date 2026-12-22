# The look

What makes it read as Motion Max Glitch, and how to keep it when you build something custom.

## Colour

| Role | Value |
|---|---|
| Background | `#06070A`, with a cold light from the top left and your accent glowing low on the right |
| Text | white to grey, like brushed steel |
| Accent | yours. One idea per scene |
| Tears | cyan `#37D6FF`, red `#FF3A55`, pale `#E6EAF2`, only during a hit |

## Type

Inter, very bold, tight, as large as the frame allows. Three to six words at a time. The "boring" half of a `versus` is the one exception: small, grey Times.

## A hit

A full hit lasts 8 frames at 30 frames per second, held two frames at a time so it feels stepped, not smooth.

1. **Tear:** two or three slices of the text jump sideways in cyan, red and white.
2. **Blocks:** rectangles on a grid scatter over the frame, 14 at first, then fewer.
3. **Flash:** a pale flash of 2 frames, only on a cut.
4. **Clean:** it stops completely. The text is sharp and still enough to read.

On footage, the red and blue channels also split apart and strips of the picture slide sideways.

## Rhythm

- Full hit: on a cut, on the key word, and just before leaving a scene.
- Small twitch: one line, 2 frames, about once a second in between.
- Text lands in about 13 frames, fast at first, then settles.

## Always the same film

Glitches come from a numbered seed, not from chance, so the same `video.json` gives the same glitches every time. Change `seed` for a new set.
