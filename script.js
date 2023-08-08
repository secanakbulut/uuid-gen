// uuid-gen
// v4 = 122 random bits + 4 version bits + 2 variant bits = 128 total
// v7 = 48-bit unix ms timestamp + 74 random bits + 4 version bits + 2 variant bits = 128 total

const els = {
  count: document.getElementById("count"),
  countVal: document.getElementById("countVal"),
  gen: document.getElementById("gen"),
  list: document.getElementById("list"),
  copyAll: document.getElementById("copyAll"),
  copied: document.getElementById("copied"),
  totalBits: document.getElementById("totalBits"),
  randBits: document.getElementById("randBits"),
  tsBits: document.getElementById("tsBits"),
  note: document.getElementById("note"),
  segBtns: document.querySelectorAll(".seg-btn"),
};

let version = 4;

function setVersion(v) {
  version = v;
  els.segBtns.forEach((b) => b.classList.toggle("active", Number(b.dataset.ver) === v));
  if (v === 4) {
    els.totalBits.textContent = "128";
    els.randBits.textContent = "122";
    els.tsBits.textContent = "0";
    els.note.textContent = "v4 is fully random, except for the 4 version bits and the 2 variant bits.";
  } else {
    els.totalBits.textContent = "128";
    els.randBits.textContent = "74";
    els.tsBits.textContent = "48";
    els.note.textContent = "v7 packs a 48-bit unix ms timestamp at the front, so ids sort by creation time.";
  }
}

els.segBtns.forEach((b) => b.addEventListener("click", () => setVersion(Number(b.dataset.ver))));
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

function uuidV7() {
  const b = new Uint8Array(16);
  crypto.getRandomValues(b);
  // 48-bit timestamp, big-endian, into bytes 0..5
  const ms = Date.now();
  // js bitwise is 32-bit so split into high and low
  const high = Math.floor(ms / 2 ** 32);
  const low = ms >>> 0;
  b[0] = (high >>> 8) & 0xff;
  b[1] = high & 0xff;
  b[2] = (low >>> 24) & 0xff;
  b[3] = (low >>> 16) & 0xff;
  b[4] = (low >>> 8) & 0xff;
  b[5] = low & 0xff;
  // version = 7
  b[6] = (b[6] & 0x0f) | 0x70;
  // variant = 10xx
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
  const fn = version === 4 ? uuidV4 : uuidV7;
  current = Array.from({ length: n }, fn);
  render(current);
});

els.copyAll.addEventListener("click", () => {
  if (current.length === 0) return flash("generate first");
  copyText(current.join("\n"), `copied ${current.length}`);
});

setVersion(4);
