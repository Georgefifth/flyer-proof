import "@fontsource-variable/dm-sans";
import "@fontsource-variable/archivo";
import "./design/tokens.css";
import "./style.css";
import {
  createIcons,
  ScanLine,
  RotateCcw,
  Upload,
  Bike,
  Wrench,
  Undo2,
  Copy,
  ScanText,
  Info,
  LockKeyhole,
} from "lucide";
import { compare } from "./proof.js";
createIcons({
  icons: {
    ScanLine,
    RotateCcw,
    Upload,
    Bike,
    Wrench,
    Undo2,
    Copy,
    ScanText,
    Info,
    LockKeyhole,
  },
});
const get = (id) => document.getElementById(id);
const caption = get("caption"),
  source = get("source"),
  results = get("results"),
  preview = get("preview"),
  file = document.querySelector("input");
const history = [];
let exampleCaption;
let copyTimer;
let lastCheck;
function clearCopyStatus() {
  clearTimeout(copyTimer);
  get("copy").lastChild.textContent = "Copy caption";
}
function checkLength() {
  if (caption.value.length <= 12000 && source.value.length <= 12000)
    return true;
  results.textContent =
    "Your text is intact. Shorten each field to 12,000 characters or fewer before checking.";
  return false;
}
function clear() {
  clearCopyStatus();
  history.length = 0;
  results.replaceChildren();
  checkLength();
  get("undo").disabled = true;
  get("hint").hidden = false;
  get("copy").disabled = !caption.value.trim();
}
function reset() {
  if (preview.src) URL.revokeObjectURL(preview.src);
  preview.removeAttribute("src");
  preview.hidden = true;
  get("sample").hidden = get("poster").hidden = false;
  document.querySelector("details").open = false;
  source.value =
    "Community workshop\nBike Repair\nMarch 14\n2–4 PM\nCedar Hall · Room 204\nAccess requests: access@example.org";
  caption.value =
    "Join us for a bike repair workshop on March 14, 2–4 PM at Cedar Hall, Room 240. Bring your bike and learn how to fix a flat!";
  exampleCaption = caption.value;
  get("notice").textContent = "";
  clear();
}
function element(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}
function review() {
  clearCopyStatus();
  results.replaceChildren();
  get("undo").disabled = !history.length;
  if (!checkLength()) {
    results.focus();
    return;
  }
  const { findings, count } = compare(source.value, caption.value);
  let heading = count
    ? "No differences in the flyer details checked"
    : "No supported details found. Review flyer text.";
  if (findings.length)
    heading =
      findings.length +
      " " +
      (findings.length === 1 ? "detail" : "details") +
      " to review";
  if (!caption.value.trim()) heading = "Paste a caption to check.";
  results.append(element("h2", heading));
  if (count && caption.value.trim()) {
    const matched = count - findings.length;
    results.append(
      element(
        "p",
        matched + " of " + count + " flyer details found in the caption.",
      ),
    );
  }
  if (caption.value.trim())
    for (const item of findings) {
      const row = element("div", "");
      row.className = "issue";
      const info = element("div", "");
      info.append(
        element(
          "small",
          (item.current ? "Different " : "Missing ") + item.field,
        ),
        element(
          "div",
          item.current ? item.current + " → " + item.fact : item.fact,
        ),
      );
      row.append(info);
      if (item.ambiguous) row.append(element("small", "Check manually"));
      else {
        const button = element(
          "button",
          item.current
            ? "Use " + (item.field === "room" ? item.fact : item.field)
            : "Add " + item.field,
        );
        button.onclick = (event) => {
          // Layout can scroll a correction under the pointer during a double click.
          if (
            event.detail &&
            lastCheck &&
            event.timeStamp - lastCheck.timeStamp < 500 &&
            Math.hypot(
              event.clientX - lastCheck.clientX,
              event.clientY - lastCheck.clientY,
            ) < 8
          )
            return;
          if (event.detail > 1) return;
          history.push(caption.value);
          caption.value = item.updated;
          review();
        };
        row.append(button);
      }
      results.append(row);
    }
  results.focus({ preventScroll: true });
  results.scrollIntoView({ block: "nearest" });
}
get("check").onclick = (event) => {
  lastCheck = event.detail ? event : null;
  review();
};
get("reset").onclick = reset;
caption.oninput = source.oninput = clear;
get("undo").onclick = () => {
  caption.value = history.pop();
  review();
};
get("copy").onclick = async () => {
  try {
    const copied = caption.value;
    clearCopyStatus();
    await navigator.clipboard.writeText(copied);
    if (caption.value !== copied) return;
    get("copy").lastChild.textContent = "Copied";
    copyTimer = setTimeout(
      () => (get("copy").lastChild.textContent = "Copy caption"),
      1600,
    );
  } catch {
    caption.select();
    get("notice").textContent = "Copy the selected caption using your device.";
  }
};
get("upload").onclick = () => file.click();
file.onchange = async () => {
  const image = file.files[0];
  if (!image) return;
  file.value = "";
  const notice = get("notice");
  if (
    !["image/png", "image/jpeg"].includes(image.type) ||
    image.size > 10000000
  ) {
    notice.textContent = "Choose a PNG or JPG up to 10 MB.";
    return;
  }
  const url = URL.createObjectURL(image);
  const test = new Image();
  test.src = url;
  const controls = [
    get("upload"),
    get("check"),
    get("reset"),
    caption,
    source,
    get("copy"),
    get("undo"),
  ];
  const sample = !get("sample").hidden;
  const previous = controls.map((control) => control.disabled);
  controls.forEach((control) => (control.disabled = true));
  notice.textContent = "Reading flyer on this device…";
  let worker;
  try {
    await test.decode();
    if (test.naturalWidth * test.naturalHeight > 16000000) throw Error();
    const { createWorker } = await import("tesseract.js");
    worker = await createWorker("eng", 1, {
      workerPath: "/ocr/worker.min.js",
      corePath: "/ocr/tesseract-core-lstm.wasm.js",
      langPath: "/ocr",
      cacheMethod: "none",
    });
    const { data } = await worker.recognize(image);
    if (preview.src) URL.revokeObjectURL(preview.src);
    preview.src = url;
    preview.hidden = false;
    get("poster").hidden = get("sample").hidden = true;
    if (sample && caption.value === exampleCaption) caption.value = "";
    source.value = data.text.trim();
    document.querySelector("details").open = true;
    notice.textContent = source.value
      ? "Text read locally. Verify the transcription against your flyer."
      : "No text recognized. Enter flyer text below.";
  } catch {
    URL.revokeObjectURL(url);
    notice.textContent =
      "Could not read this image. Try a smaller, clear PNG or JPG.";
  } finally {
    worker?.terminate();
    controls.forEach((control, index) => (control.disabled = previous[index]));
    if (preview.src === url) clear();
  }
};
reset();
