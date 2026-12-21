(() => {
  const clean = s => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/’/g, "'");
  for (const root of document.querySelectorAll(".journal:not([data-ready])")) {
    const tools = root.querySelector(".j-tools");
    if (!tools) continue;
    const input = tools.querySelector("input");
    const [opinion, format, tag] = tools.querySelectorAll("select");
    const clear = tools.querySelector(".j-clear");
    const result = tools.querySelector("[role=status]");
    const rows = Array.from(root.querySelectorAll(".j-work"), row => ({
      row,
      opinion: row.querySelector(".j-op").textContent.trim(),
      tags: Array.from(row.querySelectorAll(".j-tags span"), t => t.textContent),
      parts: Array.from(row.querySelectorAll("li"), li => li.dataset),
      text: clean(Array.from(row.querySelectorAll("summary > span, .j-extra > div, .j-tags span, li, li span"), el => el.textContent).join(" "))
    }));
    function options(select, values) {
      for (const value of new Set(values.filter(Boolean))) select.add(new Option(value, value));
    }
    options(opinion, rows.map(w => w.opinion).sort());
    options(format, rows.flatMap(w => w.parts.map(p => p.format)).sort());
    options(tag, rows.flatMap(w => w.tags).sort());
    for (const select of [opinion, format, tag]) select.hidden = select.options.length === 1;
    let state = "all";
    const buttons = [];
    function apply() {
      const terms = clean(input.value.trim()).split(/\s+/);
      let count = 0;
      for (const w of rows) {
        const match = (!opinion.value || opinion.value === w.opinion)
          && (!tag.value || w.tags.includes(tag.value))
          && w.parts.some(p => (state === "all" || p.status === state) && (!format.value || p.format === format.value))
          && terms.every(t => w.text.includes(t));
        w.row.hidden = !match;
        if (match) count++;
      }
      for (const b of buttons) b.setAttribute("aria-pressed", String(b.value === state));
      result.textContent = count ? "" : "No matching works";
      clear.hidden = !(state !== "all" || input.value || opinion.value || tag.value || format.value);
    }
    for (const status of ["all", root.dataset.active, "completed", "paused", "dropped", "planned"]) {
      const b = document.createElement("button");
      b.type = "button";
      b.value = status;
      b.textContent = status[0].toUpperCase() + status.slice(1);
      b.addEventListener("click", () => { state = status; apply(); });
      buttons.push(b);
      tools.querySelector(".j-states").append(b);
    }
    clear.addEventListener("click", () => {
      input.value = opinion.value = format.value = tag.value = "";
      state = "all";
      apply();
      input.focus();
    });
    input.addEventListener("input", apply);
    for (const select of [opinion, format, tag]) select.addEventListener("change", apply);
    apply();
    tools.hidden = false;
    root.dataset.ready = "true";
  }
})();
