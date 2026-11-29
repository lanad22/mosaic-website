// ===== NEWS =====
// To add news, put a new entry in this list (order doesn't matter, newest shows first).
//   date:  "YYYY-MM-DD"
//   event: true  -> shows a countdown and an "Add to calendar" button until the day passes
const NEWS = [
  {
    date: "2026-12-03",
    title: "Student Showcase",
    text: "The five students from our comic literacy course at Cardinal Academy will present the stories and comics they made with MOSAIC. Everyone is welcome.",
    where: "Time and location to be announced",
    event: true
  }
];

(function () {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const fmt = d => d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  function icsLink(n) {
    const d = n.date.replace(/-/g, "");
    const next = new Date(n.date + "T00:00:00"); next.setDate(next.getDate() + 1);
    const d2 = [next.getFullYear(), String(next.getMonth() + 1).padStart(2, "0"), String(next.getDate()).padStart(2, "0")].join("");
    const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//MOSAIC//EN", "BEGIN:VEVENT",
      "UID:" + d + "-" + n.title.replace(/\W+/g, "") + "@mosaic",
      "DTSTART;VALUE=DATE:" + d, "DTEND;VALUE=DATE:" + d2,
      "SUMMARY:MOSAIC " + n.title, "DESCRIPTION:" + n.text.replace(/[,;]/g, "\\$&"),
      "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    return "data:text/calendar;charset=utf-8," + encodeURIComponent(ics);
  }

  // Each item: a date tile (month, day, weekday), the details, and for upcoming
  // events an "Add to calendar" button.
  function render(n) {
    const d = new Date(n.date + "T00:00:00");
    const days = Math.round((d - today) / 86400000);
    const upcoming = n.event && days >= 0;
    const status = !n.event ? ""
      : days > 1 ? `In ${days} days`
      : days === 1 ? "Tomorrow"
      : days === 0 ? "Today"
      : "Past event";
    const month = d.toLocaleDateString("en-US", { month: "short" });
    const weekday = d.toLocaleDateString("en-US", { weekday: "short" });
    return `<article class="news ${upcoming ? "upcoming" : ""}">
        <div class="news-when" aria-hidden="true">
          <span class="m">${month}</span><span class="d">${d.getDate()}</span><span class="w">${weekday}</span>
        </div>
        <div class="news-body">
          <p class="news-status"><span class="sr-only">${fmt(d)}${status ? ". " : ""}</span>${status}</p>
          <h3>${esc(n.title)}</h3>
          <p class="text">${esc(n.text)}</p>
          ${n.where ? `<p class="meta">${esc(n.where)}</p>` : ""}
        </div>
        ${upcoming ? `<a class="btn" href="${icsLink(n)}" download="mosaic-${n.date}.ics">Add to calendar</a>` : ""}
      </article>`;
  }

  const sorted = NEWS.slice().sort((a, b) => b.date.localeCompare(a.date));
  // data-news="N" shows the newest N items; data-news="all" shows everything.
  document.querySelectorAll("[data-news]").forEach(el => {
    const limit = parseInt(el.getAttribute("data-news"), 10) || sorted.length;
    el.innerHTML = sorted.slice(0, limit).map(render).join("") || "<p class='muted'>No news yet.</p>";
  });
})();
