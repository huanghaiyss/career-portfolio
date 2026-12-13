import { sample } from "./model.js";
import { parse, review, decide, fields } from "./review.js";
import { $, esc, bind, read, input, csv } from "../ui.js";
export function tally() {
  const ids = ["Books", "Bank"];
  $("#stage").innerHTML =
    `<small>02 / PAYMENT RECONCILIATION</small><h1>Tallyline</h1>
 <details><summary>Import & map CSV columns · synthetic example loaded</summary><div class="pair">${ids.map((id) => `<section>${input(id, id)}<div id="${id}Map"></div></section>`).join("")}</div><button id="run">Compare ledgers</button></details>
 <strong id="error" role=alert></strong><div id="workspace"></div>`;
  ids.forEach((id, i) => ($("#" + id).value = sample[i]));
  let rows,
    filter = "All",
    page = 0;
  function map() {
    $("#workspace").replaceChildren();
    $("#error").textContent = "";
    for (const id of ids) {
      const target = $("#" + id + "Map");
      try {
        const { header } = parse(read(id));
        target.innerHTML = fields
          .map((field, i) => {
            const found = header.findIndex(
              (h) => h.toLowerCase().trim() === field,
            );
            return `<label>${field}<select>${header.map((h, j) => `<option value="${j}" ${j === (found < 0 ? i : found) ? "selected" : ""}>${j + 1}. ${esc(h)}</option>`).join("")}</select></label>`;
          })
          .join("");
        target.onchange = () => $("#workspace").replaceChildren();
      } catch (e) {
        target.textContent = e.message;
      }
    }
  }
  function list() {
    const matches = rows.filter(
      (r) => filter === "All" || r.status === filter || r.decision === filter,
    );
    $("#list").innerHTML =
      matches
        .slice(page * 50, page * 50 + 50)
        .map(
          (r, i) =>
            `<button data-row="${i}"><b>${esc(r.reference)}</b> · ${r.currency}<br>${r.status} / ${r.decision}</button>`,
        )
        .join("") || "No records in this view";
    $("#prev").disabled = !page;
    $("#next").disabled = (page + 1) * 50 >= matches.length;
    $("#case").replaceChildren();
    function select(i) {
      const r = matches[page * 50 + i];
      $("#list [aria-pressed=true]")?.setAttribute("aria-pressed", "false");
      $("#list").children[i].setAttribute("aria-pressed", "true");
      $("#case").innerHTML =
        `<small>${r.status} / ${r.currency}</small><h2>${esc(r.reference)}</h2><div class="pair">${[r.books, r.bank].map((amount, j) => `<section>${ids[j]} · records ${r[j ? "bankRows" : "bookRows"] || "—"}<h3>${amount || "—"}</h3></section>`).join("")}</div>
 <p>Bank − books &nbsp; <b>${r.delta || "No unique pair"}</b></p>
 ${r.status === "Matched" ? "Automatic match" : `<label>Review note<textarea id="note">${esc(r.note)}</textarea></label><div class="tools">${["Verified", "Investigate", "Pending"].map((d) => `<button>${d}</button>`).join("")}</div><p role="status" id="feedback"></p>`}`;
      $("#case")
        .querySelectorAll("button")
        .forEach(
          (b) =>
            (b.onclick = () => {
              try {
                decide(r, b.textContent, $("#note").value);
                if (
                  filter === "Pending" &&
                  page &&
                  page * 50 >= matches.length - 1
                )
                  page--;
                list();
                if (filter !== "Pending") {
                  select(i);
                  $("#feedback").textContent = "Saved · " + r.decision;
                }
              } catch (e) {
                $("#feedback").textContent = e.message;
              }
            }),
        );
    }
    $("#list")
      .querySelectorAll("button")
      .forEach((b, i) => (b.onclick = () => select(i)));
    if (matches.length) {
      select(
        Math.max(
          0,
          matches
            .slice(page * 50, page * 50 + 50)
            .findIndex((r) => r.status === "Ambiguous"),
        ),
      );
      const el = $("#list [aria-pressed=true]");
      $("#list").scrollTop = el.offsetTop;
    }
  }
  function run() {
    try {
      rows = review(
        ids.map((id) => parse(read(id))),
        ids.map((id) =>
          Array.from($("#" + id + "Map").querySelectorAll("select"), (s) =>
            Number(s.value),
          ),
        ),
      );
      page = 0;
      filter = "All";
      $("#workspace").innerHTML =
        `<div class="tools"><b>${rows.length} references</b><select aria-label="View" id="filter">${["All", "Pending", ...new Set(rows.map((r) => r.status))].map((s) => `<option>${s}</option>`).join("")}</select><button id="export">Export all + notes ↓</button></div><div id="legend">${[...new Set(rows.map((r) => r.status))].map((s, i) => `<span style="border-color:hsl(${160 + i * 48} 46% 42%)">${s} · ${rows.filter((r) => r.status === s).length}</span>`).join("")}</div><div class="ratio" aria-hidden="true">${[...new Set(rows.map((r) => r.status))].map((s, i) => `<i style="flex:${rows.filter((r) => r.status === s).length};background:hsl(${160 + i * 48} 46% 42%)"></i>`).join("")}</div><div class="desk"><div><div id="list"></div><button id="prev">Previous</button><button id="next">Next</button></div><article id="case"></article></div>`;
      $("#filter").onchange = (e) => {
        page = 0;
        filter = e.target.value;
        list();
      };
      $("#prev").onclick = () => {
        page--;
        list();
      };
      $("#next").onclick = () => {
        page++;
        list();
      };
      $("#export").onclick = () => csv("review", rows);
      $("#error").textContent = "";
      $("details").open = false;
      list();
    } catch (e) {
      $("#error").textContent = e.message;
    }
  }
  bind(map);
  map();
  $("#run").onclick = run;
  run();
}
