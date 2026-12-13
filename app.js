import { sample as trace, spans } from "./tracegarden/model.js";
import { sample as books, reconcile } from "./tallyline/model.js";
import { sample as queue, inspect } from "./relay/model.js";
import Papa from "papaparse";
const tools = [
  [
    "Tracegarden",
    "Explore OTLP traces. Find slow spans and isolate time spent outside child calls.",
    ["OTLP JSON"],
    [trace],
    spans,
    "service",
    "JavaScript · BigInt",
  ],
  [
    "Tallyline",
    "Compare two CSV ledgers. Review missing payments, duplicates and amount differences.",
    ["Books CSV", "Bank CSV"],
    books,
    reconcile,
    "status",
    "CSV · Fixed-point arithmetic",
  ],
  [
    "Relay",
    "Inspect a SQLite queue snapshot. Spot expired leases, retries and dead letters.",
    ["Snapshot JSON"],
    [queue],
    inspect,
    "condition",
    "Python · SQLite",
  ],
];
const $ = (s) => document.querySelector(s);
function el(tag, parent, text) {
  const node = document.createElement(tag);
  node.textContent = text ?? "";
  parent.append(node);
  return node;
}
const main = $("main");
function art(i) {
  return (
    '<svg aria-hidden="true" viewBox="0 0 320 180">' +
    Array.from({ length: 14 }, (_, j) => {
      const x = i === 0 ? 18 + j * 12 : i === 1 ? 25 + j * 20 : 160;
      return i === 2
        ? '<ellipse transform="rotate(' +
            j * 13 +
            ' 160 90)" cx="160" cy="90" rx="79" ry="34" stroke="currentColor" stroke-width="2" fill="none"/>'
        : '<rect rx="3" x="' +
            x +
            '" y="' +
            (i ? 90 - 65 * Math.sin(j * 0.48) ** 2 : 18 + j * 10.5) +
            '" width="' +
            (i ? 13 : 55 + Math.cos(j) * 32 + 45) +
            '" height="' +
            (i ? 72 + 55 * Math.sin(j * 0.48) ** 2 : 7) +
            '" fill="currentColor"/>';
    }).join("") +
    "</svg>"
  );
}
function render() {
  const i = tools.findIndex(
    (t) => t[0].toLowerCase() === location.hash.slice(1),
  );
  document.body.className = "theme" + i;
  if (i < 0) {
    main.innerHTML =
      "<small>ENGINEERING PORTFOLIO &nbsp; / &nbsp; 01—03</small><h1>Workbench<span>.</span></h1><p>Three tools for investigating systems and data. Try the samples or bring your own files. Processing stays in your browser.</p><section>" +
      tools
        .map(
          ([name, desc, , , , , stack], j) =>
            '<a class="theme' +
            j +
            '" href="#' +
            name.toLowerCase() +
            '"><div class="art">' +
            art(j) +
            "</div><article><small>0" +
            (j + 1) +
            " / " +
            stack +
            "</small><h2>" +
            name +
            " ↗</h2>" +
            desc +
            "</article></a>",
        )
        .join("") +
      "</section>";
    return;
  }
  const [name, desc, labels, samples, compute, group] = tools[i];
  main.innerHTML =
    '<a href="#">← All tools</a><h1>' +
    name +
    "</h1><p>" +
    desc +
    '</p><details><summary>Import files or paste data</summary><div id="inputs"></div><button id="run">Analyze</button> <button id="reset">Load sample</button></details><strong role="alert"></strong><aside><input type="search" placeholder="Search results" aria-label="Search results"><select aria-label="Filter"></select><button id="export">Export CSV</button></aside><div id="count"></div><div id="results"></div><p id="detail" aria-live="polite"></p><a href="https://github.com/huanghaiyss/career-portfolio/tree/main/' +
    name.toLowerCase() +
    '">Format & usage ↗</a>';
  const areas = labels.map((label) => {
    const box = el("div", $("#inputs"));
    el("b", box, label);
    const file = el("input", box);
    file.type = "file";
    file.setAttribute("aria-label", label + " file");
    const area = el("textarea", box);
    area.setAttribute("aria-label", label);
    file.onchange = async () => {
      const f = file.files[0];
      if (!f) return;
      try {
        if (f.size > 2000000) throw Error("File exceeds 2 MB");
        area.value = await f.text();
      } catch (e) {
        $("strong").textContent = e.message;
      } finally {
        file.value = "";
      }
    };
    return area;
  });
  const search = $("[type=search]"),
    select = $("select"),
    results = $("#results");
  let rows = [],
    visible = [],
    source;
  function draw() {
    visible = rows.filter(
      (row) =>
        (!select.value || row[group] === select.value) &&
        Object.values(row)
          .join(" ")
          .toLowerCase()
          .includes(search.value.toLowerCase()),
    );
    $("#count").textContent =
      source +
      " · " +
      visible.length +
      " of " +
      rows.length +
      " rows" +
      (i === 0
        ? " · milliseconds · select a span for details"
        : i === 1
          ? " · delta = bank − books"
          : " · seconds relative to snapshot");
    $("#export").disabled = !visible.length;
    results.replaceChildren();
    $("#detail").textContent = "";
    if (i === 0) {
      const scale = rows.reduce((n, r) => Math.max(n, r.offset + r.ms), 0) || 1;
      for (const r of visible) {
        const line = el("button", results);
        line.className = "line";
        el("span", line, (r.error ? "Error · " : "") + r.name);
        const bar = el("i", el("div", line));
        bar.style.marginLeft = (r.offset / scale) * 100 + "%";
        bar.style.width = (r.ms / scale) * 100 + "%";
        if (r.error) bar.style.background = "#b42e22";
        el("span", line, r.ms.toFixed(3));
        line.onclick = () =>
          ($("#detail").textContent =
            r.service +
            " · " +
            r.name +
            " · start +" +
            r.offset +
            " ms · self " +
            r.self +
            " ms · " +
            r.id);
      }
    } else if (visible.length) {
      const table = el("table", results);
      const tr = el("tr", table);
      Object.keys(visible[0]).forEach((k) => el("th", tr, k));
      for (const row of visible.slice(0, 500)) {
        const line = el("tr", table);
        Object.entries(row).forEach(
          ([k, v]) => (el("td", line, v).dataset.label = k),
        );
      }
      if (visible.length > 500)
        $("#detail").textContent =
          "Showing first 500. Export includes all filtered rows.";
    }
  }
  function analyze(sample) {
    $("strong").textContent = "";
    rows = [];
    source = sample ? "Synthetic sample" : "Imported";
    try {
      rows = compute(
        ...areas.map((a) => {
          if (a.value.length > 2000000) throw Error("Input too large");
          return a.value;
        }),
      );
    } catch (e) {
      $("strong").textContent = e.message;
      source = "Invalid input";
    }
    search.value = "";
    select.replaceChildren(new Option("All · " + group, ""));
    for (const value of new Set(rows.map((r) => r[group])))
      select.add(new Option(value, value));
    draw();
  }
  search.oninput = select.onchange = draw;
  $("#run").onclick = () => analyze(false);
  $("#reset").onclick = () => {
    areas.forEach((a, j) => (a.value = samples[j]));
    analyze(true);
  };
  $("#export").onclick = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([Papa.unparse(visible, { escapeFormulae: true })], {
        type: "text/csv",
      }),
    );
    a.download = name + ".csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  $("#reset").click();
}
window.onhashchange = render;
render();
