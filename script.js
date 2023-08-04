// uuid-gen
// v4 = 122 random bits + 4 version bits + 2 variant bits = 128 total

const els = {
  count: document.getElementById("count"),
  countVal: document.getElementById("countVal"),
  gen: document.getElementById("gen"),
  list: document.getElementById("list"),
  copyAll: document.getElementById("copyAll"),
  copied: document.getElementById("copied"),
};

els.count.addEventListener("input", () => (els.countVal.textContent = els.count.value));

function toHex(byte) {
  return byte.toString(16).padStart(2, "0");
}

function formatUuid(bytes) {
  // 8-4-4-4-12
  const h = Array.from(bytes, toHex).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20, 32)}`;
}

function uuidV4() {
  const b = new Uint8Array(16);
  crypto.getRandomValues(b);
  // version = 4 in the high nibble of byte 6
  b[6] = (b[6] & 0x0f) | 0x40;
  // variant = 10xx in the high bits of byte 8
  b[8] = (b[8] & 0x3f) | 0x80;
  return formatUuid(b);
}

function flash(msg) {
  els.copied.textContent = msg;
  clearTimeout(flash._t);
  flash._t = setTimeout(() => (els.copied.textContent = ""), 1400);
}

function copyText(text, msg) {
  navigator.clipboard.writeText(text).then(
    () => flash(msg || "copied"),
    () => flash("could not copy")
  );
}

function render(uuids) {
  els.list.innerHTML = "";
  if (uuids.length === 0) {
    const li = document.createElement("li");
    li.className = "empty";
    li.textContent = "nothing yet";
    els.list.appendChild(li);
    return;
  }
  uuids.forEach((u) => {
    const li = document.createElement("li");
    const span = document.createElement("span");
    span.className = "uuid-text";
    span.textContent = u;
    const btn = document.createElement("button");
    btn.className = "copy-one";
    btn.textContent = "copy";
    btn.addEventListener("click", () => copyText(u, "copied one"));
    li.appendChild(span);
    li.appendChild(btn);
    els.list.appendChild(li);
  });
}

let current = [];

els.gen.addEventListener("click", () => {
  const n = Number(els.count.value);
  current = Array.from({ length: n }, uuidV4);
  render(current);
});

els.copyAll.addEventListener("click", () => {
  if (current.length === 0) return flash("generate first");
  copyText(current.join("\n"), `copied ${current.length}`);
});
