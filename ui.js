import Papa from "papaparse";
export const $ = (s) => document.querySelector(s);
export const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
export function csv(name, rows) {
  const a = document.createElement("a");
  a.download = name + ".csv";
  a.href = URL.createObjectURL(
    new Blob([Papa.unparse(rows, { escapeFormulae: true })], {
      type: "text/csv",
    }),
  );
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
export function input(label, id) {
  return `<label>${label}<input type=file data-for="${id}"></label><textarea id="${id}" aria-label="${label} text" spellcheck=false></textarea>`;
}
export function bind(onChange) {
  for (const el of document.querySelectorAll("textarea")) el.oninput = onChange;
  for (const el of document.querySelectorAll("[type=file]"))
    el.onchange = async () => {
      const file = el.files[0];
      if (!file) return;
      const box = $("#" + el.dataset.for);
      box.value = "";
      onChange();
      try {
        if (file.size > 2000000) throw Error("File exceeds 2 MB");
        box.value = await file.text();
        if (box.isConnected) onChange();
      } catch (e) {
        $("#error").textContent = e.message;
      }
    };
}
export function read(id) {
  const text = $("#" + id).value;
  if (text.length > 2000000) throw Error("Limit 2 million characters");
  return text;
}
