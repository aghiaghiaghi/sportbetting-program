// Renders the CR8TIFIED explainer videos to MP4 (1080x1920, 30fps).
// Usage:
//   node render.js                 -> render all 10 videos into ./out
//   node render.js 3 7             -> render only videos 3 and 7
//   node render.js --preview 2     -> save still frames of video 2 for checking
const { chromium } = require("playwright");
const { spawn } = require("child_process");
const path = require("path");
const fs = require("fs");

const FPS = 30;
const OUT = path.join(__dirname, "out");
const PAGE = "file://" + path.join(__dirname, "video.html");

async function openVideo(browser, id) {
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  await page.goto(`${PAGE}#${id}`, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  const info = await page.evaluate(() => ({ total: window.TOTAL, name: window.VNAME }));
  return { page, ...info };
}

async function render(browser, id) {
  const { page, total, name } = await openVideo(browser, id);
  const file = path.join(OUT, name + ".mp4");
  const ff = spawn("ffmpeg", [
    "-y", "-loglevel", "error",
    "-f", "image2pipe", "-framerate", String(FPS), "-i", "-",
    "-f", "lavfi", "-i", "anullsrc=channel_layout=stereo:sample_rate=44100",
    "-shortest", "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p",
    "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", file,
  ], { stdio: ["pipe", "inherit", "inherit"] });
  const frames = Math.round(total * FPS);
  for (let f = 0; f < frames; f++) {
    await page.evaluate(t => window.renderAt(t), f / FPS);
    const buf = await page.screenshot({ type: "jpeg", quality: 92 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once("drain", r));
  }
  ff.stdin.end();
  await new Promise((res, rej) => ff.on("close", c => (c ? rej(new Error("ffmpeg " + c)) : res())));
  await page.close();
  console.log(`done ${name} (${total.toFixed(1)}s)`);
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const args = process.argv.slice(2);
  const browser = await chromium.launch();
  if (args[0] === "--preview") {
    const id = +args[1] || 1;
    const { page, total, name } = await openVideo(browser, id);
    const dir = args[2] || path.join(OUT, "preview");
    fs.mkdirSync(dir, { recursive: true });
    for (let t = 0, i = 0; t < total; t += 1, i++) {
      await page.evaluate(x => window.renderAt(x), t);
      await page.screenshot({ path: path.join(dir, `${name}-${String(i).padStart(2, "0")}.jpg`), type: "jpeg", quality: 70 });
    }
    console.log("preview frames in", dir);
  } else {
    const ids = args.length ? args.map(Number) : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const queue = [...ids];
    const workers = Array.from({ length: 3 }, async () => {
      while (queue.length) await render(browser, queue.shift());
    });
    await Promise.all(workers);
  }
  await browser.close();
})();
