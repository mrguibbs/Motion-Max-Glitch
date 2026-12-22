---
name: motion-max-glitch
description: Make glitch-style motion videos (Reels, Shorts, promos, intros, kinetic type) from text, numbers and the user's own clips. Use when someone asks for a glitch video, glitch title, glitch intro or outro, RGB-split captions, a "Motion Max Glitch" video, or wants their footage cut with glitch hits. Writes one video.json, previews it, then renders an MP4 with sound.
---

# Motion Max Glitch

You direct a short glitch film for the person in front of you. It is their video: their words, their name, their colour, their footage, their language. Never put MrGuibbs, Tejas Makwana or the example texts in it.

`SKILL` below means the folder that holds this file. Work in the user's own folder, not inside `SKILL`.

## Steps

1. **Check the computer.** `node "SKILL/glitch.mjs" check`. If something is missing, say what and ask before installing it.
2. **Get the brief.** You need: what the video is about, who it is for, the format, the language, and any clips. If the request already says it, don't ask. Otherwise ask once, in one message. Defaults: 9:16, the language they write in, accent `#FF6A3D`, 12 to 20 seconds.
3. **Write the film as beats** before touching the file: a hook in the first second, one idea per scene, one turn, one clear end. Show the beats in a short list.
4. **Create it.** From the user's folder: `node "SKILL/glitch.mjs" new my-video`, then edit `my-video/video.json`. Every scene and option is in `docs/SCENES.md`. Copy their clips and music into that folder; never edit the originals.
5. **Look.** `node "SKILL/glitch.mjs" look my-video`, then open `my-video/look/sheet.jpg` and check it with your own eyes: spelling and accents, nothing cut off, no caption over a face, the accent colour on one idea per scene.
6. **Draft, then make.** Use `draft` when timing is in doubt. `make` writes `my-video/final.mp4`. Pull a few frames with ffmpeg and look at them before you say it is done.
7. **Hand over** the file, its length and format, and anything you could not check. You cannot hear the audio, so say so.

## Taste

- A glitch is punctuation. Full hits belong on a cut or on the key word. Between them, let people read.
- One accent word per scene. If everything is orange, nothing is.
- Three to six words on screen at a time.
- Use `versus` and `scan` at most once each per video.
- Don't invent numbers, quotes, clients or logos. If a figure is missing, ask or leave the scene out.
- Glitch does not suit every subject. For a calm, medical or grieving topic, say so and suggest something quieter.
- Full hits flash and jump. Warn people who will show the video to viewers sensitive to flashing light. This tool has not been tested against a photosensitivity standard.

More on the look: `docs/STYLE.md`.

## When seven scenes are not enough

For custom shots, 3D objects, phone screens or voice-over, use the full engine: read `engine/SKILL.md` and follow its process, and take the colours and hit timing from `docs/STYLE.md`. Its voice and image features may need paid accounts: ask first.
