<p align="center"><img src="docs/media/banner.webp" width="100%" alt="The words Motion Max Glitch torn into cyan and red slices, then landing clean"></p>

# Motion Max Glitch

Turn your words and your own clips into glitch videos, made by [Claude Code](https://claude.com/claude-code) and rendered on your computer with [Node.js](https://nodejs.org), [FFmpeg](https://ffmpeg.org) and [Google Chrome](https://www.google.com/chrome/).

**English** · [Português](README.pt-BR.md)

<table>
  <tr>
    <td align="center"><img src="docs/media/starter.webp" width="230" alt="Vertical example in orange"></td>
    <td align="center"><img src="docs/media/pt-br.webp" width="230" alt="Vertical example in Portuguese, in purple"></td>
    <td align="center"><img src="docs/media/your-clip.webp" width="420" alt="Widescreen example with a filmed clip glitching under captions"></td>
  </tr>
  <tr>
    <td align="center"><a href="examples/starter/video.json">Vertical, orange</a></td>
    <td align="center"><a href="examples/pt-br/video.json">Portuguese, purple</a></td>
    <td align="center"><a href="examples/your-clip/video.json">A clip with captions, blue</a></td>
  </tr>
</table>

Every video above was made with this repo. The files are in [`examples/`](examples).

## ✨ What you get

- **Seven glitch scenes** to mix: titles, before and after, a word being measured, numbers, quick phrases, your own footage, and an ending.
- **Your brand:** your colour, your name, your language, your format (Reels, YouTube, square, 4:5).
- **Sound included:** hits, ticks and low thuds are generated for your video. You can add your own music.
- **No paid service needed.** Everything here renders on your computer. Claude Code itself needs its own account.

## 🚀 Quick Start

### 1. Install what it needs

You need Node.js 22 or newer, FFmpeg, Google Chrome, [Git](https://git-scm.com) and Claude Code.

**Mac**, with [Homebrew](https://brew.sh):

```bash
brew install node ffmpeg git
```

**Windows**, in PowerShell:

```powershell
winget install OpenJS.NodeJS.LTS Gyan.FFmpeg Git.Git Google.Chrome
```

**Linux:** install Node.js 22+, FFmpeg, Git and Chrome with your package manager.

> Tested on a Mac with Apple silicon. The commands are written for Windows and Linux too, but have not been tested there yet.

### 2. Install the skill

**Mac and Linux**

```bash
git clone https://github.com/mrguibbs/Motion-Max-Glitch.git ~/.claude/skills/motion-max-glitch
```

**Windows (PowerShell)**

```powershell
git clone https://github.com/mrguibbs/Motion-Max-Glitch.git "$HOME\.claude\skills\motion-max-glitch"
```

### 3. Check that everything is ready

```bash
node ~/.claude/skills/motion-max-glitch/glitch.mjs check
```

### 4. Ask for a video

Open Claude Code in any folder, start a new session, and write what you want:

```text
Use motion-max-glitch to make a 15 second vertical video about my coffee shop.
My colour is #00C2A8 and my name is @mycoffee. Show me the preview first.
```

Claude writes the scenes, shows you a preview picture, and gives you `final.mp4`.

## 💬 Prompts to copy

**With your own footage**

```text
Use motion-max-glitch on talking.mp4. Caption what I say, put a big glitch on
the most important word, and end with my name, @yourname. Keep my voice.
```

**An intro for YouTube**

```text
Use motion-max-glitch to make a 4 second 16:9 intro. Just my channel name and
one line: "Code, but calm". Use white and red.
```

**Before and after**

```text
Use motion-max-glitch to make a video that shows the boring way to do [thing],
then cuts to my way. Vertical, in Portuguese.
```

**Fix something**

```text
In scene 2 the text is too long. Make it three words and glitch on the last one.
```

## 🎬 How it works

<p align="center"><img src="docs/media/process.jpg" width="100%" alt="The four steps: write, look, draft, make"></p>

| Step | What happens | Command |
|---|---|---|
| 1. Write | Your idea becomes a list of scenes in `video.json` | `new my-video` |
| 2. Look | One picture with every scene, in seconds | `look my-video` |
| 3. Draft | A half-size video, to feel the timing | `draft my-video` |
| 4. Make | The final video with sound, `final.mp4` | `make my-video` |

## 🛠️ Use it without Claude

It also works by hand. From the skill's folder:

```bash
node glitch.mjs new my-video
```

Open `videos/my-video/video.json` in any text editor and change the words. Then:

```bash
node glitch.mjs look videos/my-video
```

```bash
node glitch.mjs make videos/my-video
```

## 🧩 The seven scenes

<p align="center"><img src="docs/media/scenes.jpg" width="100%" alt="One picture of each of the seven scenes"></p>

| Scene | Use it for |
|---|---|
| `title` | One big idea |
| `versus` | The boring version, then yours |
| `scan` | A word being measured, then a verdict |
| `number` | A number that jumps and lands |
| `words` | Short phrases, one after another |
| `clip` | Your own footage with captions and glitch hits |
| `end` | Your name and one line |

Every option is explained in [docs/SCENES.md](docs/SCENES.md). The colours, type and timing are in [docs/STYLE.md](docs/STYLE.md).

## 🧰 Tech Stack

- **Skill:** [Claude Code](https://claude.com/claude-code), through `SKILL.md`
- **Runs on:** [Node.js](https://nodejs.org) 22+, plain JavaScript modules, no packages to install
- **Animation:** [GSAP](https://gsap.com) 3.12.5 on the [motionmaxxing](https://github.com/Tejashmakwana/motionmaxxing) engine
- **Render:** [Google Chrome](https://www.google.com/chrome/) draws each frame, [FFmpeg](https://ffmpeg.org) makes the MP4
- **Font:** [Inter](https://rsms.me/inter/), included

## 📁 Project Structure

```text
Motion-Max-Glitch/
├── SKILL.md              # what Claude reads to use this skill
├── glitch.mjs            # the command: check, new, look, draft, make
├── glitch/               # the style
│   ├── glitch.js         # the seven scenes and the glitch effects
│   ├── glitch.css        # colours, type, light
│   └── sound.mjs         # generates the sound effects
├── examples/             # three videos you can copy
│   ├── starter/          # vertical, in English
│   ├── pt-br/            # vertical, in Portuguese
│   └── your-clip/        # widescreen, with a video clip
├── videos/               # your videos, never uploaded
├── docs/
│   ├── SCENES.md         # every scene and option
│   ├── STYLE.md          # the look, in numbers
│   └── media/            # images in this README and their sources
├── engine/               # motionmaxxing by Tejas Makwana
├── CHANGES.md            # what this edition adds and changes
├── LICENSE               # Apache-2.0
└── NOTICE                # credits
```

## 📜 Available Commands

```bash
node glitch.mjs check            # what is installed and what is missing
node glitch.mjs new my-video     # start a video
node glitch.mjs look  <folder>   # a picture of every scene
node glitch.mjs draft <folder>   # half-size video
node glitch.mjs make  <folder>   # final video with sound
```

## ⚙️ Environment Variables

None are required.

```env
CHROME_PATH=/path/to/chrome   # only if Chrome is installed somewhere unusual
```

## 🩹 If something goes wrong

| What you see | What to do |
|---|---|
| Claude doesn't use the skill | Start a new session and write "use motion-max-glitch" |
| `MISSING` in the check | Install that program, open a new terminal, and check again |
| `Google Chrome not found` | Set `CHROME_PATH` to where Chrome is |
| `video.json has a typo` | Usually a missing comma or quote. Ask Claude to fix it |
| Text is too small | Use fewer words, or split lines with `\|` |
| A face is cut off | Set `focus` in the clip scene: 0 left, 0.5 middle, 1 right |
| It is slow | Use `look` and `draft` while you work, and close heavy apps |

To update, run `git pull` in the skill's folder. To remove it, delete that folder.

## ⚠️ Flashing images

Glitch videos flash and jump. They can bother people who are sensitive to flashing light, and this tool has not been tested against a photosensitivity standard. Add a warning when it matters.

## 🙏 Credits

The engine is **[motionmaxxing](https://github.com/Tejashmakwana/motionmaxxing)** by **[Tejas Makwana](https://x.com/makwanatejas170)**, open source under Apache-2.0. If you like how this moves, give the original a star. The glitch style, scenes, sound and guides are by **[MrGuibbs](https://instagram.com/mrguibbs)**. See [CHANGES.md](CHANGES.md) for exactly what is new.

## 📄 License

[Apache-2.0](LICENSE). The videos you make are yours. GSAP, included in the engine, keeps its [own licence](https://gsap.com/standard-license), which has conditions for people who build visual animation tools. All notices are in [NOTICE](NOTICE) and [engine/NOTICE](engine/NOTICE).
