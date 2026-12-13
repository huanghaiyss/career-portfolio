import { $ } from "./ui.js";
import { trace } from "./tracegarden/view.js";
import { tally } from "./tallyline/view.js";
import { relay } from "./relay/view.js";
const tools = { tracegarden: trace, tallyline: tally, relay };
function route() {
  const key = location.hash.slice(1);
  const active = Object.hasOwn(tools, key);
  document.body.className = active ? key : "home";
  $("main").innerHTML = `<nav>${Object.keys(tools)
    .map(
      (k, i) =>
        `<a href="#${k}" ${k === key ? 'aria-current="page"' : ""}>0${i + 1} / ${k[0].toUpperCase() + k.slice(1)}</a>`,
    )
    .join("")}</nav><div id="stage"></div>`;
  if (active) tools[key]();
  else {
    $("#stage").innerHTML =
      `<section class="hero"><div><small>HUANGHAIYSS &nbsp; / &nbsp; SOFTWARE PORTFOLIO</small><h1>Where did the<br><em>420 ms</em> go?</h1><p>Explore a slow checkout, reconcile conflicting payments or race two workers for one job. Three tools I built around failures you can reproduce.</p><a class="primary" href="#tracegarden">Open Tracegarden ↗</a></div><article id="preview"></article></section>
 <a class="project" href="#tallyline"><small>02 / DATA</small><b>Tallyline</b><span>Resolve a duplicate €90 payment</span> ↗</a>
 <a class="project" href="#relay"><small>03 / SYSTEMS</small><b>Relay</b><span>Recover a failed job with SQLite</span> ↗</a>`;
    trace(true);
  }
  document.title =
    (active ? $("h1").textContent : "Workbench") + " · huanghaiyss";
  $("main").tabIndex = -1;
  $("main").focus();
  scrollTo(0, 0);
}
window.onhashchange = route;
route();
