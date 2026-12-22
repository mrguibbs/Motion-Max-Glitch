# Scenes

A video is a `video.json` file: a format, a colour and a list of scenes. They play in order.

```json
{
  "format": "9:16",
  "lang": "en",
  "theme": { "accent": "#FF6A3D" },
  "music": "song.mp3",
  "scenes": [
    { "type": "title", "text": "Your video|looks|flat", "accent": "flat" },
    { "type": "end", "name": "@yourname", "line": "Make yours today" }
  ]
}
```

## Settings for the whole video

| Name | What it does | If you leave it out |
|---|---|---|
| `format` | `9:16`, `16:9`, `1:1`, `4:5`, or a size such as `1600x500` | `9:16` |
| `theme.accent` | Your main colour | `#FF6A3D` |
| `theme.ink`, `theme.ground` | Text and background colours | light on near black |
| `music` | An audio file in the same folder. Use music you have the rights to | no music |
| `lang`, `locale` | Language of the page and of the number format (`pt-BR` writes 2.000) | `en`, `en-US` |
| `seed` | Any number. Change it to get different glitches | `20260` |
| `effects` | Volume of the sound effects, 0 to 1. Used when no clip has sound | `1` |

## The seven scenes

Every scene also takes `seconds`. Without it, the length comes from how long the text takes to read.
In `text`, `before` and `after`, a `|` starts a new line. `accent` is the word that gets your colour (its whole line lights up).

| Type | Use it for | Needs | Can have |
|---|---|---|---|
| `title` | One big idea | `text` | `accent` |
| `versus` | Boring version, then the cut | `before`, `after` | `accent` |
| `scan` | A word being measured, then a verdict | `word` | `labels` (up to 4), `verdict` |
| `number` | A number that jumps and lands | `value` | `prefix`, `suffix`, `label` |
| `words` | Short phrases, one after another | `text` (here `\|` starts a new phrase) | `accent` |
| `clip` | Your own footage | `file` | see below |
| `end` | Your name and one line | `name` | `line` |

The lines and angles in `scan` are measured from the letters on screen. The labels and verdict are your own words.

## Using your own footage

Put the clip in the same folder as `video.json`.

```json
{
  "type": "clip",
  "file": "me-talking.mp4",
  "start": 2,
  "seconds": 6,
  "glitches": [1.4, 3.8],
  "captions": [
    { "at": 0.2, "text": "This is a normal caption" },
    { "at": 3.8, "text": "This one hits", "accent": "hits", "big": true }
  ]
}
```

| Name | What it does |
|---|---|
| `start`, `seconds` | Which part of the clip to use. Without `seconds`, up to 20 seconds |
| `focus` | When the sides are cropped: `0` keeps the left, `0.5` the middle, `1` the right |
| `glitches` | Moments to glitch, in seconds from the start of the scene |
| `captions` | `at` is in seconds from the start of the scene. `big` adds a full glitch hit |
| `mute` | `true` removes the clip's own sound |

The clip keeps its own sound. Music and effects get quieter underneath it. Clips are cropped to fill the frame, so check the preview for faces near the edge.
