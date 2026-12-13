import { inspect, sample } from "./model.js";
import { $, esc, input, csv, read } from "../ui.js";
function simulation() {
  const { jobs } = JSON.parse(sample),
    events = [];
  let at = 100;
  return async (action, key, value) => {
    if (action === "snapshot") return { jobs, at };
    if (action === "history") return events;
    if (action === "advance") return (at += 61);
    function change(job, state, delay = 0) {
      Object.assign(job, { state, due: at + delay });
      events.unshift({ job: job.id, time: at, state });
    }
    if (action === "put") {
      if (jobs.some((j) => j.id === key)) throw Error("Duplicate ID");
      const job = { id: key, attempts: 0 };
      jobs.push(job);
      change(job, "ready");
      return;
    }
    if (action === "claim") {
      for (const j of jobs)
        if (j.state === "leased" && j.due <= at && j.attempts >= 3)
          change(j, "dead");
      const job = jobs
        .filter((j) => ["ready", "leased"].includes(j.state) && j.due <= at)
        .sort((a, b) => a.due - b.due || a.id.localeCompare(b.id))[0];
      if (!job) return null;
      change(job, "leased", 60);
      job.attempts++;
      return { id: job.id, lease: job.attempts };
    }
    const job = jobs.find((j) => j.id === key);
    if (
      !job ||
      job.state !== "leased" ||
      job.attempts !== value ||
      job.due <= at
    )
      throw Error("Missing or stale lease");
    if (action === "ack") change(job, "done");
    else if (job.attempts === 3) change(job, "dead");
    else change(job, "ready", 2 ** job.attempts);
  };
}
async function api(action, key, value) {
  const response = await fetch("/api", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action, key, value }),
  });
  const result = await response.json();
  if (!response.ok) throw Error(result.error);
  return result;
}
export function relay() {
  const live = location.origin === "http://127.0.0.1:8765";
  const call = live ? api : simulation(),
    leases = new Map();
  const root = $("#stage");
  root.innerHTML = `<small>03 / JOB CONTROL</small><h1>Relay</h1><p class="mode">${live ? "LOCAL API · SQLite · real time" : "SIMULATION · in memory · synthetic clock"}</p>
 ${live ? "" : "<p>For persistent jobs run <code>npm run build</code> then <code>python3 -m relay.server</code> and open the printed URL.</p>"}
 <div class="tools"><input id="job" aria-label="Job ID" placeholder="Job ID"><button id="put">Enqueue</button><button class="primary" id="race">Race 2 claims</button><button id="refresh">${live ? "Refresh" : "+61 seconds"}</button></div>
 <strong id="error" role=alert></strong><div id="status" role=status></div><section id="board"></section><h3>Event stream</h3><div id="events"></div>
 <details><summary>Inspect a saved snapshot separately</summary>${input("JSON", "snapshot")}<button id="run">Inspect</button><button id="export" disabled>Export CSV</button><pre></pre></details>`;
  $("#snapshot").value = sample;
  $("#snapshot").oninput = () => {
    $("#export").disabled = true;
    $("pre").textContent = "";
  };
  $("[type=file]").onchange = async (e) => {
    const file = e.target.files[0];
    $("#snapshot").oninput();
    if (file && file.size <= 2000000) $("#snapshot").value = await file.text();
    else $("#snapshot").value = "";
  };
  $("#run").onclick = () => {
    try {
      const rows = inspect(read("snapshot"));
      $("pre").textContent = JSON.stringify(rows, null, 2);
      $("#export").disabled = !rows.length;
      $("#export").onclick = () => csv("snapshot", rows);
    } catch (e) {
      $("pre").textContent = e.message;
    }
  };
  async function update(work) {
    if (root.inert) return;
    root.inert = true;
    $("#error").textContent = "";
    try {
      if (work) await work();
      const snapshot = await call("snapshot"),
        events = await call("history");
      if (!root.isConnected) return;
      const jobs = inspect(JSON.stringify(snapshot));
      $("#board").innerHTML = ["ready", "leased", "done", "dead"]
        .map((state) => {
          const group = jobs.filter((j) => j.state === state);
          return `<section><small>${state} / ${group.length}</small>${group.map((j) => `<article><b>${esc(j.id)}</b><p>${j.condition} · ${j.attempts}/3</p>${j.secondsFromSnapshot > 0 ? j.secondsFromSnapshot + "s left" : ""}${j.condition === "Active" && leases.has(j.id) ? `<div><button data-id="${esc(j.id)}">Ack</button><button data-id="${esc(j.id)}">Fail</button></div>` : ""}</article>`).join("") || "<p>Empty</p>"}</section>`;
        })
        .join("");
      $("#board")
        .querySelectorAll("button")
        .forEach(
          (b) =>
            (b.onclick = () =>
              update(async () => {
                const id = b.dataset.id;
                await call(b.textContent.toLowerCase(), id, leases.get(id));
                leases.delete(id);
              })),
        );
      $("#events").innerHTML =
        events
          .slice(0, 20)
          .map(
            (e) =>
              `<div>${e.time.toFixed(1)} &nbsp; ${esc(e.job)} → ${e.state}</div>`,
          )
          .join("") || "Enqueue a job to begin";
    } catch (e) {
      if (root.isConnected) $("#error").textContent = e.message;
    } finally {
      root.inert = false;
    }
  }
  $("#put").onclick = () =>
    update(async () => {
      const key = $("#job").value.trim();
      if (!key) throw Error("Enter a job ID");
      await call("put", key, key);
    });
  $("#race").onclick = () =>
    update(async () => {
      const results = await Promise.allSettled([call("claim"), call("claim")]);
      if (root.isConnected)
        $("#status").textContent = results
          .map(({ value, reason }, i) => {
            if (value) leases.set(value.id, value.lease);
            return (
              "Worker " +
              (i + 1) +
              " → " +
              (value?.id ?? reason?.message ?? "idle")
            );
          })
          .join("   /   ");
    });
  $("#refresh").onclick = () => update(live ? null : () => call("advance"));
  update();
}
