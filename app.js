"use strict";
const $ = (id) => document.getElementById(id);
const canvas = $("canvas"),
  ctx = canvas.getContext("2d");
let source = document.createElement("canvas");
function landscape() {
  source.width = 1600;
  source.height = 1000;
  const g = source.getContext("2d"),
    sky = g.createLinearGradient(0, 0, 0, 880);
  sky.addColorStop(0, "#554490");
  sky.addColorStop(0.55, "#fe8880");
  sky.addColorStop(1, "#ffe896");
  g.fillStyle = sky;
  g.fillRect(0, 0, 1600, 1000);
  g.fillStyle = "#ffe6ac";
  g.beginPath();
  g.arc(1050, 455, 210, 0, 7);
  g.fill();
  for (let i = 1; i <= 85; i++) g.fillRect((i * 227) % 1600, (i * i * 13) % 330, 3, 3);
  ["#ac5471", "#803c61", "#512d58", "#271f3b"].forEach((color, i) => {
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(0, 1000);
    for (let x = 0; x <= 1600; x += 8)
      g.lineTo(
        x,
        440 +
          i * 132 +
          Math.sin(x / 240 + 4 * i) * 103 +
          Math.sin(x / 70 + i) * 36 +
          10 * Math.sin(x / 13),
      );
    g.lineTo(1600, 1000);
    g.fill();
  });
}
const filters = {
  Brightness: [100, 200],
  Contrast: [100, 200],
  Saturation: [100, 250],
  Grayscale: [0, 100],
  Sepia: [0, 100],
  Hue: [0, 360],
};
let state,
  historyStack = [];
const defaults = () => ({
  rotation: 0,
  flip: false,
  crop: 0,
  ...Object.fromEntries(Object.entries(filters).map(([key, [initial]]) => [key, initial])),
});
function stash() {
  historyStack.push({ ...state });
  if (historyStack.length > 40) historyStack.shift();
}
function draw() {
  const { width: w, height: h } = source,
    odd = state.rotation % 2,
    W = odd ? h : w,
    H = odd ? w : h;
  canvas.width = Math.max(1, Math.round(state.crop ? Math.min(W, H * state.crop) : W));
  canvas.height = Math.max(1, Math.round(state.crop ? Math.min(H, W / state.crop) : H));
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.scale(state.flip ? -1 : 1, 1);
  ctx.rotate((state.rotation * Math.PI) / 2);
  ctx.filter =
    "brightness(" +
    state.Brightness +
    "%) contrast(" +
    state.Contrast +
    "%) saturate(" +
    state.Saturation +
    "%) grayscale(" +
    state.Grayscale +
    "%) sepia(" +
    state.Sepia +
    "%) hue-rotate(" +
    state.Hue +
    "deg)";
  ctx.drawImage(source, -w / 2, -h / 2);
  $("size").textContent = canvas.width + " × " + canvas.height + " px";
  $("undo").disabled = !historyStack.length;
  $("crop").value = String(state.crop);
  for (const key in filters) {
    $(key).value = state[key];
    $(key + "Value").textContent = state[key] + (key === "Hue" ? "°" : "%");
  }
}
for (const [key, [, max]] of Object.entries(filters)) {
  const label = document.createElement("label");
  label.innerHTML =
    '<div class="spread">' +
    key +
    '<span id="' +
    key +
    'Value"></span></div><input id="' +
    key +
    '" type="range" max="' +
    max +
    '">';
  $("ranges").append(label);
  let adjusting = false;
  $(key).oninput = (e) => {
    if (!adjusting) stash();
    adjusting = true;
    state[key] = +e.target.value;
    draw();
  };
  $(key).onchange = () => (adjusting = false);
}
$("undo").onclick = () => {
  state = historyStack.pop();
  draw();
};
$("reset").onclick = () => {
  stash();
  state = defaults();
  draw();
};
$("rotate").onclick = () => {
  stash();
  state.rotation = (state.rotation + 1) % 4;
  draw();
};
$("flip").onclick = () => {
  stash();
  state.flip = !state.flip;
  draw();
};
$("crop").onchange = (e) => {
  stash();
  state.crop = +e.target.value;
  draw();
};
$("upload").onchange = async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type) || file.size > 30000000)
      throw Error();
    const bitmap = await createImageBitmap(file);
    if (
      bitmap.width * bitmap.height > 16000000 ||
      Math.max(bitmap.width, bitmap.height) > 10000
    ) {
      bitmap.close();
      throw Error();
    }
    source.close?.();
    source = bitmap;
    state = defaults();
    historyStack = [];
    $("name").textContent = file.name;
    draw();
    $("status").textContent = "Image loaded locally.";
  } catch {
    $("status").textContent = "Choose a PNG, JPEG or WebP up to 30 MB and 16 megapixels.";
  }
};
$("download").onclick = () =>
  canvas.toBlob((blob) => {
    const a = document.createElement("a");
    a.download = "PixelForge.png";
    a.href = URL.createObjectURL(blob);
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  });
landscape();
state = defaults();
draw();
