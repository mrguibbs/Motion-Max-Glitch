# What is new compared with the original

This repo builds on [motionmaxxing](https://github.com/Tejashmakwana/motionmaxxing) by Tejas Makwana (Apache-2.0).

## Added by Motion Max Glitch

- `glitch/`: seven ready-made glitch scenes, the glitch effects and a sound generator. The style grew out of the original's banner film.
- `glitch.mjs`: one command to create, preview and render a video from a `video.json`.
- `SKILL.md`, `README.md`, `README.pt-BR.md`, `docs/`, `examples/`: written for this edition.

## Changed in `engine/`

- `engine/scripts/_cdp.mjs`: Chrome now waits until every layer is painted before a frame is captured. Without it, text could vanish for a frame on a busy computer.

## Left out of `engine/`

- `README.md`, `install.sh`, `.gitignore` and `docs/media/` (the original's own demo films). See them in the [original repo](https://github.com/Tejashmakwana/motionmaxxing).
