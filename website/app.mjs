const $ = (id) => document.getElementById(id);
let data,
  current,
  block = 233,
  order = 0,
  step = 0,
  timer = null,
  notes = {},
  saved = "",
  notesPersistent = true;
const sessionValues = new Map();
const storage = {
  get(key) {
    if (sessionValues.has(key)) return sessionValues.get(key);
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, value);
      sessionValues.delete(key);
      return true;
    } catch {
      sessionValues.set(key, value);
      return false;
    }
  },
};
const ns = "http://www.w3.org/2000/svg";
function svgNode(tag, attrs = {}, text) {
  const n = document.createElementNS(ns, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
  if (text !== undefined) n.textContent = text;
  return n;
}
function stop() {
  clearInterval(timer);
  timer = null;
  $("play").textContent = "Replay this order";
  $("play").setAttribute("aria-pressed", "false");
  $("play").hidden = matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function key() {
  return block + ":" + order;
}
function loadNote() {
  saved = notes[key()] || "";
  $("note").value = saved;
  $("note-status").textContent = notesPersistent
    ? "Save before changing blocks or orders. Unsaved text is discarded."
    : "Saved notes are kept in this tab only. Export before closing or reloading; browser storage is unavailable.";
}
function drawChart() {
  const source = data.selected.find((r) => r.block === 233);
  const svg = svgNode("svg", {
    viewBox: "0 0 720 155",
    role: "img",
    "aria-label":
      "Block 233 retained counts in twelve registered orders: " +
      source.orders.map((r) => r.count).join(", "),
  });
  for (const y of [35, 70, 105])
    svg.append(
      svgNode("line", { x1: 15, x2: 705, y1: y, y2: y, class: "chart-grid" }),
    );
  for (let i = 0; i < 12; i++) {
    const g = svgNode("g");
    const n = source.orders[i].count,
      x = 25 + i * 58,
      h = n * 8;
    g.append(
      svgNode("rect", {
        x,
        y: 110 - h,
        width: 30,
        height: h,
        class: "chart-bar" + (i === order ? " active" : ""),
      }),
    );
    g.append(
      svgNode(
        "text",
        {
          x: x + 15,
          y: 102 - h,
          "text-anchor": "middle",
          "font-size": 26,
          class: "chart-label",
        },
        n,
      ),
    );
    g.append(
      svgNode(
        "text",
        {
          x: x + 15,
          y: 142,
          "text-anchor": "middle",
          "font-size": 24,
          class: "chart-label",
        },
        i + 1,
      ),
    );
    svg.append(g);
  }
  const surface = document.createElement("div");
  surface.className = "chart-surface";
  surface.append(svg);
  $("order-chart").replaceChildren(surface);
}
function pairFigure() {
  const host = $("pair-figure");
  host.replaceChildren();
  if (!current.asymmetry) {
    const p = document.createElement("p");
    p.className = "small";
    p.textContent = "No directional mismatch was found in this source block.";
    host.append(p);
    return;
  }
  const [a, b] = current.asymmetry;
  const left = current.tuples[a],
    right = current.tuples[b];
  const svg = svgNode("svg", {
    viewBox: "0 0 520 250",
    role: "img",
    "aria-label": `One asymmetric pair: ${left[0]} to ${right[0]} matches; the reverse does not. Both have value ${left[1]} and type ${left[2]}.`,
  });
  svg.append(
    svgNode("rect", {
      x: 8,
      y: 90,
      width: 220,
      height: 65,
      rx: 4,
      class: "pair-node",
    }),
    svgNode("rect", {
      x: 292,
      y: 90,
      width: 220,
      height: 65,
      rx: 4,
      class: "pair-node",
    }),
  );
  svg.append(
    svgNode(
      "text",
      {
        x: 118,
        y: 131,
        "text-anchor": "middle",
        "font-size": 30,
        class: "pair-text",
      },
      left[0],
    ),
    svgNode(
      "text",
      {
        x: 402,
        y: 131,
        "text-anchor": "middle",
        "font-size": 30,
        class: "pair-text",
      },
      right[0],
    ),
  );
  svg.append(
    svgNode("path", {
      d: "M170 85 C190 18 335 18 355 85",
      class: "pair-arrow",
    }),
    svgNode("path", { d: "M345 72 L355 85 L360 68", class: "pair-arrow" }),
    svgNode(
      "text",
      {
        x: 260,
        y: 27,
        "text-anchor": "middle",
        "font-size": 27,
        class: "pair-text",
      },
      "Match",
    ),
  );
  svg.append(
    svgNode("path", {
      d: "M355 162 C335 224 190 224 170 162",
      class: "pair-arrow",
    }),
    svgNode("path", { d: "M163 179 L170 162 L182 174", class: "pair-arrow" }),
    svgNode(
      "text",
      {
        x: 260,
        y: 239,
        "text-anchor": "middle",
        "font-size": 27,
        class: "pair-text",
      },
      "No match",
    ),
  );
  const p = document.createElement("p");
  p.className = "small";
  p.textContent = `One asymmetric pair in this block. Same value ${left[1]}, same relation ${left[2]}; arrow means current row compared with an earlier row. This is a matcher decision, not a factual truth label.`;
  host.append(svg, p);
}
function paintStep() {
  const record = current.orders[order],
    id = record.order[step];
  document
    .querySelectorAll(".tuple")
    .forEach((b, i) => b.setAttribute("aria-current", String(i === step)));
  $("step").textContent = current.rows
    ? `Highlighted position ${step + 1} of ${current.rows}`
    : "Empty source placeholder";
  if (id === undefined) {
    $("why").textContent =
      "This source block has no extracted tuples. It remains in the census, with a retained count of zero.";
    return;
  }
  const tuple = current.tuples[id];
  const prior = record.order.slice(0, step);
  const match = prior.find((j) => current.match_rows[id][j] === "1");
  $("why").textContent =
    match === undefined
      ? `Source row ${id + 1}, ${tuple[0]} / ${tuple[1]} / ${tuple[2]}, has no matching earlier row under the original directional rule. It is retained.`
      : `Source row ${id + 1}, ${tuple[0]} / ${tuple[1]} / ${tuple[2]}, matches earlier source row ${match + 1} (${current.tuples[match].join(" / ")}). It is discarded. That earlier row is checked even if it was itself discarded.`;
}
function render() {
  current = data.selected.find((r) => r.block === block);
  if (!current) throw Error("Missing source excerpt");
  const record = current.orders[order];
  $("block").value = String(block);
  $("shuffle").value = order >= 4 ? String(order) : "";
  document
    .querySelectorAll("#fixed-orders button")
    .forEach((b, i) => b.setAttribute("aria-pressed", String(i === order)));
  $("count").textContent = record.count + " / " + current.rows;
  $("exact").textContent = record.exact_count;
  $("scope").textContent =
    `Block ${block} · ${data.orders[order]}. Registered retained-count range: ${current.min_count}–${current.max_count}. No factual correctness label is implied.`;
  $("source-id").textContent = `Source block ${block}`;
  $("tuples").replaceChildren();
  const retained = new Set(record.retained);
  record.order.forEach((id, position) => {
    const tuple = current.tuples[id],
      li = document.createElement("li"),
      button = document.createElement("button");
    button.className = "tuple" + (retained.has(id) ? "" : " discarded");
    button.type = "button";
    for (const [className, text] of [
      ["index", String(id + 1)],
      ["entity", tuple[0]],
      ["value", tuple[1]],
      ["relation", tuple[2]],
      ["state", retained.has(id) ? "Retained" : "Discarded"],
    ]) {
      const span = document.createElement("span");
      span.className = className;
      span.textContent = text;
      button.append(span);
    }
    button.setAttribute(
      "aria-label",
      `Position ${position + 1}, source row ${id + 1}: ${tuple.join(", ")}. ${retained.has(id) ? "Retained" : "Discarded"}`,
    );
    button.onclick = () => {
      stop();
      step = position;
      paintStep();
    };
    li.append(button);
    $("tuples").append(li);
  });
  $("play").disabled = $("next").disabled = current.rows === 0;
  step = Math.min(step, Math.max(0, current.rows - 1));
  pairFigure();
  paintStep();
  drawChart();
  loadNote();
  $("export-status").textContent = "";
  $("order-table").innerHTML =
    '<div role="region" tabindex="0" aria-label="All twelve saved counts"><table><caption>Completed saved counts; exact equality is an invariance control, not an accuracy winner</caption><thead><tr><th>Order</th><th>Original matcher</th><th>Exact strings</th></tr></thead><tbody>' +
    current.orders
      .map(
        (r, i) =>
          `<tr><td>${data.orders[i]}</td><td>${r.count}</td><td>${r.exact_count}</td></tr>`,
      )
      .join("") +
    "</tbody></table></div>";
  const url = new URL(location.href);
  url.searchParams.set("block", block);
  url.searchParams.set("order", order);
  history.replaceState(null, "", url);
}
function selectOrder(value) {
  stop();
  order = value;
  step = 0;
  render();
}
for (let i = 0; i < 4; i++) {
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = ["Original", "Reverse", "A to Z", "Z to A"][i];
  b.onclick = () => selectOrder(i);
  $("fixed-orders").append(b);
}
for (let i = 4; i < 12; i++) {
  const option = document.createElement("option");
  option.value = String(i);
  option.textContent = "Shuffle " + (i - 3);
  $("shuffle").append(option);
}
$("shuffle").onchange = () => {
  if ($("shuffle").value !== "") selectOrder(Number($("shuffle").value));
};
$("block").onchange = () => {
  stop();
  block = Number($("block").value);
  step = 0;
  render();
};
$("next").onclick = () => {
  stop();
  if (!current || !current.rows) return;
  step = (step + 1) % current.rows;
  paintStep();
};
$("play").onclick = () => {
  if (!current || !current.rows) return;
  if (timer) {
    stop();
    return;
  }
  step = 0;
  paintStep();
  if (
    matchMedia("(prefers-reduced-motion: reduce)").matches ||
    current.rows < 2
  )
    return;
  $("play").textContent = "Stop replay";
  $("play").setAttribute("aria-pressed", "true");
  timer = setInterval(() => {
    step++;
    paintStep();
    if (step === current.rows - 1) stop();
  }, 650);
};
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stop();
});
new IntersectionObserver((entries) => {
  if (!entries[0].isIntersecting) stop();
}).observe($("desk"));
try {
  notes = JSON.parse(storage.get("alias-order-notes") || "{}");
  if (!notes || typeof notes !== "object" || Array.isArray(notes)) notes = {};
} catch {
  notes = {};
}
$("note-form").onsubmit = (e) => {
  e.preventDefault();
  stop();
  notes = { ...notes, [key()]: $("note").value };
  saved = $("note").value;
  notesPersistent = storage.set("alias-order-notes", JSON.stringify(notes));
  $("note-status").textContent = notesPersistent
    ? "Saved for this block and order."
    : "Saved notes are kept in this tab only. Export before closing or reloading; browser storage is unavailable.";
};
$("cancel").onclick = () => {
  stop();
  $("note").value = saved;
  $("note-status").textContent = notesPersistent
    ? "Unsaved changes discarded."
    : "Unsaved changes discarded. Saved notes remain in this tab only; export before closing or reloading.";
};
$("export").onclick = () => {
  stop();
  if (!data || !current || $("app").hidden) return;
  const receipt = {
    schema: "alias-order-v1",
    study_url: location.href,
    repository: "https://github.com/Harsh23Kashyap/alias-order",
    source_paper: "https://aclanthology.org/D17-1239/",
    protocol_commit: data.protocol_commit,
    protocol_sha256: data.protocol_sha256,
    input_provenance: data.source,
    scope:
      "Selected factual tuple excerpt and saved metric output; no new extraction or factual accuracy claim",
    block: current,
    order_index: order,
    order_name: data.orders[order],
    highlighted_position: step,
    saved_note: saved,
  };
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(receipt, null, 2) + "\n"], {
      type: "application/json",
    }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = `alias-order-B${block}-O${order + 1}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  $("export-status").textContent =
    "Your browser should download a JSON file with this block, the selected order and your saved note.";
};
function preferences() {
  const dark = storage.get("alias-order-theme") === "dark";
  const large = storage.get("alias-order-font") === "large";
  document.body.classList.toggle("dark", dark);
  document.body.classList.toggle("larger", large);
  document.documentElement.style.setProperty(
    "--font-scale",
    large ? "1.2" : "1",
  );
  $("theme").textContent = dark ? "Light view" : "Dark view";
  $("font").textContent = large ? "Standard text" : "Larger text";
  $("theme").setAttribute("aria-pressed", String(dark));
  $("font").setAttribute("aria-pressed", String(large));
}
$("theme").onclick = () => {
  storage.set(
    "alias-order-theme",
    document.body.classList.contains("dark") ? "light" : "dark",
  );
  preferences();
};
$("font").onclick = () => {
  storage.set(
    "alias-order-font",
    document.body.classList.contains("larger") ? "standard" : "large",
  );
  preferences();
};
function availability(ready) {
  for (const control of document.querySelectorAll(
    "#app button,#app select,#app textarea",
  ))
    control.disabled = !ready;
}
preferences();
matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", stop);
async function load() {
  stop();
  availability(false);
  data = current = undefined;
  $("finding").textContent = "Loading saved results…";
  $("loading").hidden = false;
  $("error").hidden = true;
  $("app").hidden = true;
  $("order-chart").hidden = false;
  const placeholder = document.createElement("div");
  placeholder.className = "chart-placeholder";
  placeholder.textContent = "Loading saved order counts…";
  $("order-chart").replaceChildren(placeholder);
  $("census").replaceChildren();
  try {
    const response = await fetch("data.json");
    if (!response.ok) throw Error(response.status);
    data = await response.json();
    if (
      data.summary.blocks !== 729 ||
      data.selected.length !== 16 ||
      data.blocks.length !== 729 ||
      !data.selected.some((r) => r.block === 233)
    )
      throw Error("Incomplete evidence");
    $("block").replaceChildren();
    for (const r of data.selected) {
      const option = document.createElement("option");
      option.value = r.block;
      option.textContent = `Block ${r.block} · ${r.min_count}–${r.max_count} retained`;
      $("block").append(option);
    }
    const params = new URLSearchParams(location.search);
    const b = Number(params.get("block")),
      o = Number(params.get("order"));
    if (data.selected.some((r) => r.block === b)) block = b;
    if (params.has("order") && Number.isInteger(o) && o >= 0 && o < 12)
      order = o;
    $("finding").textContent =
      `One of ${data.summary.blocks} source blocks changed its retained count across twelve registered orders. The other ${data.summary.blocks - 1} were stable under those orders. No new factual-accuracy result is claimed.`;
    $("census").innerHTML =
      "<table><caption>All source-file blocks; 8 empty placeholders are retained</caption><thead><tr><th>Block</th><th>Rows</th><th>Minimum retained</th><th>Maximum retained</th><th>Range</th></tr></thead><tbody>" +
      data.blocks
        .map(
          (r) =>
            `<tr><td>${r.block}</td><td>${r.rows}</td><td>${r.min_count}</td><td>${r.max_count}</td><td>${r.range}</td></tr>`,
        )
        .join("") +
      "</tbody></table>";
    availability(true);
    render();
    $("app").hidden = false;
    $("order-chart").hidden = false;
  } catch {
    stop();
    availability(false);
    data = current = undefined;
    placeholder.textContent =
      "Saved counts are unavailable. Try loading them again below.";
    $("app").hidden = true;
    $("error").hidden = false;
    $("census").replaceChildren();
    $("finding").textContent =
      "Saved results are unavailable. Try again to use the inspector.";
  } finally {
    $("loading").hidden = true;
  }
}
$("retry").onclick = load;
load();
