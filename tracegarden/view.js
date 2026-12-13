import { spans, sample } from "./model.js";
import { $, esc, input, read, bind, csv } from "../ui.js";
const ms = (n) => Number(n.toFixed(6)) + " ms";
export function trace(preview = false) {
  let rows = spans(sample),
    selected,
    zoom = 1;
  const root = $(preview ? "#preview" : "#stage");
  root.innerHTML = `${
    preview
      ? "<small>LIVE TRACE &nbsp; / &nbsp; SYNTHETIC · SELECT A SPAN</small>"
      : `<small>01 / DISTRIBUTED TRACING</small><h1>Tracegarden</h1><details><summary>Import OTLP JSON · synthetic example loaded</summary>${input("Trace", "source")}<button id="run">Analyze</button></details><strong role=alert id="error"></strong>
 <div class="tools"><input id="search" type="search" aria-label="Find span" placeholder="Name, service or ID"><select id="service" aria-label="Service"></select><button id="slow">Longest self</button><button id="fault">Next error</button><label>Zoom <select id="zoom"><option value="1">1×</option><option value="2">2×</option><option value="4">4×</option></select></label><button id="export">Export CSV</button></div>`
  }
 <div id="chart"></div><div id="detail" aria-live="polite"></div>`;
  function choose(i, jump = false) {
    selected = i;
    const r = rows[i];
    const line = $("#span" + i);
    root
      .querySelector("[aria-pressed=true]")
      ?.setAttribute("aria-pressed", "false");
    line.setAttribute("aria-pressed", "true");
    if (jump)
      line
        .querySelector("i")
        .scrollIntoView({ block: "nearest", inline: "center" });
    $("#detail").innerHTML =
      `<b>${esc(r.service)} / ${esc(r.name)}</b> · ${ms(r.ms)} total · ${ms(r.self)} self
 ${r.error ? `<p class="bad">Error · ${esc(r.message || "No message")}</p>` : ""}
 ${preview ? "" : `<p>Start +${ms(r.offset)} · Direct children cover ${ms(r.ms - r.self)}</p><code>${esc(r.id)}</code>`}`;
  }
  function draw() {
    const end = Math.max(...rows.map((r) => r.offset + r.ms));
    const scale = 100 / (end || 1);
    $("#chart").innerHTML =
      `<div style="width:${zoom * 100}%"><div class="axis"><span>${rows.length} spans</span>0 <span>${ms(end / 2)}</span>${ms(end)}</div>` +
      rows
        .map(
          (r, i) =>
            `<button id="span${i}" class="line" aria-pressed="false"><span>${r.error ? "⚠ " : ""}${esc(r.name)}</span><u><i style="left:${r.offset * scale}%;width:${r.ms * scale}%;background:var(--${r.error ? "red" : ["purple", "blue", "green"][i % 3]})"></i></u></button>`,
        )
        .join("") +
      "</div>";
    root
      .querySelectorAll(".line")
      .forEach((b, i) => (b.onclick = () => choose(i)));
    choose(
      selected ??
        rows.reduce((best, r, i) => (r.self > rows[best].self ? i : best), 0),
    );
  }
  function reset() {
    draw();
    if (preview) return;
    $("#search").value = "";
    $("#export").disabled = false;
    $("#service").innerHTML =
      '<option value="">All services</option>' +
      [...new Set(rows.map((r) => r.service))]
        .map((s) => `<option>${esc(s)}</option>`)
        .join("");
  }
  function filter() {
    if (preview) return;
    const query = $("#search").value.toLowerCase(),
      service = $("#service").value;
    let first = -1;
    rows.forEach((r, i) => {
      const show =
        (!service || service === r.service) &&
        [r.id, r.service, r.name].some((s) => s.toLowerCase().includes(query));
      $("#span" + i).hidden = !show;
      if (show && first < 0) first = i;
    });
    $("#export").disabled = first < 0;
    if (first < 0) $("#detail").textContent = "No matching spans";
    else choose(first);
  }
  reset();
  if (preview) return;
  $("#search").oninput = filter;
  $("#service").onchange = filter;
  $("#source").value = sample;
  $("#slow").onclick = () => {
    reset();
    choose(
      rows.reduce((best, r, i) => (r.self > rows[best].self ? i : best), 0),
      true,
    );
  };
  $("#fault").onclick = () => {
    reset();
    for (let n = 1; n <= rows.length; n++) {
      const i = (selected + n) % rows.length;
      if (rows[i].error) return choose(i, true);
    }
    $("#detail").textContent = "No errors in this trace";
  };
  $("#zoom").onchange = (e) => {
    zoom = Number(e.target.value);
    const index = selected;
    draw();
    filter();
    if (!$("#span" + index).hidden) choose(index, true);
  };
  $("#export").onclick = () =>
    csv(
      "trace",
      rows.filter((_, i) => !$("#span" + i).hidden),
    );
  bind(() => {
    $("#chart").innerHTML = "";
    $("#detail").textContent = "Analyze to refresh";
    $(".tools").hidden = true;
  });
  $("#run").onclick = () => {
    try {
      rows = spans(read("source"));
      selected = null;
      reset();
      $("#export").disabled = false;
      $(".tools").hidden = false;
      $("#error").textContent = "";
      $("details").open = false;
    } catch (e) {
      $("#error").textContent = e.message;
    }
  };
}
