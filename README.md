# Happy Birthday, Suru! 🎀

A personalised, interactive birthday website — HTML + CSS + vanilla JavaScript only.

## How to use it

1. **Add Suru's real photo**
   - Replace `assets/suru.jpg` with her photograph (same filename, any portrait photo works best).
   - Keep the filename exactly `suru.jpg`. No code change needed.
   - The photo is shown with `object-fit: cover`, centred on her face, so it won't be stretched or cut awkwardly.
   - If the file is missing, a soft monogram placeholder shows instead — the page never breaks.

2. **Music (optional)**
   - Drop a file named `assets/birthday-music.mp3` into `assets/` and it will play when the music toggle is on.
   - If there is no mp3, the page plays a soft built-in Happy Birthday melody instead. Nothing breaks.

3. **Run it**
   - Double-click `index.html`, or serve it locally:
     ```
     cd birthday-card
     python3 -m http.server 8000
     ```
     then open http://localhost:8000

## The experience (in order)

1. Welcome screen — "Hey, Suru!" — no message visible yet.
2. Tap **🎂 HAPPY BIRTHDAY, SURU! 🎂** — balloons rise, glitter falls, confetti bursts, birds fly, music starts.
3. Her photograph reveals with a fade + scale.
4. The message appears one sentence at a time, with a **Read all message** button to skip.
5. Tap the cake / candles to blow them out — "May all your wishes come true! ✨"
6. **MAKE A WISH ✨** — shooting star + wish message.
7. Final screen — "Made with a little love, just for you. 💗" + replay button.

## Project structure

```
birthday-card/
  index.html
  style.css
  script.js
  README.md
  assets/
    suru.jpg              ← replace with Suru's real photo
    birthday-music.mp3    ← optional, add your own
```
