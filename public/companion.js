"use strict";
(() => {
  const $ = (selector) => document.querySelector(selector);
  const PLAN_KEY = "token.companion.plans.v1";
  const MATCH_KEY = "token.companion.matches.v1";
  const safeRead = (key) => {
    try {
      const parsed = JSON.parse(localStorage.getItem(key) || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };
  const plans = safeRead(PLAN_KEY);
  const matches = safeRead(MATCH_KEY);
  const persist = () => {
    try {
      localStorage.setItem(PLAN_KEY, JSON.stringify(plans));
      localStorage.setItem(MATCH_KEY, JSON.stringify(matches));
      return true;
    } catch {
      alert("Speichern ist in diesem Browser gerade nicht möglich. Prüfe die Website-Dateneinstellungen.");
      return false;
    }
  };
  const escapeText = (value) => String(value ?? "").slice(0, 500);
  const dateLabel = (value) => new Date(value).toLocaleString("de-DE", {
    day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit"
  });
  const makeEntry = (tag, title, lines, timestamp, deleteAction) => {
    const article = document.createElement("article");
    article.className = "saved-entry";
    const top = document.createElement("div");
    top.className = "saved-entry-top";
    const heading = document.createElement("strong");
    heading.textContent = title;
    const time = document.createElement("time");
    time.textContent = dateLabel(timestamp);
    top.append(heading, time);
    article.append(top);
    lines.filter(Boolean).forEach((line) => {
      const p = document.createElement("p");
      p.textContent = line;
      article.append(p);
    });
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "Eintrag löschen";
    button.dataset.action = deleteAction;
    button.dataset.id = tag;
    article.append(button);
    return article;
  };
  const render = () => {
    const planHost = $("#savedPlans");
    const matchHost = $("#savedMatches");
    planHost.replaceChildren();
    matchHost.replaceChildren();
    if (!plans.length) {
      const p = document.createElement("p"); p.className = "empty-state";
      p.textContent = "Noch keine Pläne gespeichert."; planHost.append(p);
    }
    if (!matches.length) {
      const p = document.createElement("p"); p.className = "empty-state";
      p.textContent = "Noch keine Matches gespeichert."; matchHost.append(p);
    }
    plans.slice().reverse().forEach((plan) => planHost.append(makeEntry(
      plan.id, plan.poi, [plan.strategy, plan.note], plan.createdAt, "delete-plan"
    )));
    matches.slice().reverse().slice(0, 12).forEach((match) => matchHost.append(makeEntry(
      match.id, match.result + " · " + match.eliminations + " Eliminierungen",
      [match.note], match.createdAt, "delete-match"
    )));
    const count = matches.length;
    const wins = matches.filter((m) => m.result === "Sieg").length;
    const elims = matches.reduce((sum, m) => sum + Number(m.eliminations || 0), 0);
    $("#journalMatches").textContent = count;
    $("#journalWins").textContent = wins;
    $("#journalElims").textContent = elims;
    $("#journalRate").textContent = count ? Math.round(wins / count * 100) + "%" : "0%";
    $("#planCount").textContent = plans.length + " Einträge";
    $("#matchCount").textContent = count + " Einträge";
  };
  $("#dropForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const poi = $("#poiInput").value.trim();
    if (!poi) return;
    plans.push({
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random(),
      poi: escapeText(poi),
      strategy: $("#dropStyle").value,
      note: escapeText($("#dropNote").value.trim()),
      createdAt: new Date().toISOString()
    });
    if (!persist()) { plans.pop(); return; }
    $("#dropForm").reset();
    $("#planFeedback").textContent = "Drop-Plan lokal gespeichert.";
    render();
  });
  $("#matchForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const raw = Number($("#elimsInput").value);
    if (!Number.isInteger(raw) || raw < 0 || raw > 50) {
      $("#matchFeedback").textContent = "Bitte eine Zahl von 0 bis 50 eingeben.";
      return;
    }
    matches.push({
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random(),
      result: $("#matchResult").value,
      eliminations: raw,
      note: escapeText($("#matchNote").value.trim()),
      createdAt: new Date().toISOString()
    });
    if (!persist()) { matches.pop(); return; }
    $("#matchForm").reset();
    $("#elimsInput").value = "0";
    $("#matchFeedback").textContent = "Match lokal gespeichert.";
    render();
  });
  document.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const collection = button.dataset.action === "delete-plan" ? plans : matches;
    const index = collection.findIndex((entry) => entry.id === button.dataset.id);
    if (index < 0) return;
    const removed = collection.splice(index, 1)[0];
    if (!persist()) collection.splice(index, 0, removed);
    render();
  });
  $("#exportJournal").addEventListener("click", () => {
    const data = {
      exportedAt: new Date().toISOString(),
      plans,
      matches
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], {type: "application/json"});
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "token-match-journal.json";
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  });
  $("#clearJournal").addEventListener("click", () => {
    if (!confirm("Alle gespeicherten Drop-Pläne und Match-Einträge in diesem Browser löschen?")) return;
    const oldPlans = plans.splice(0);
    const oldMatches = matches.splice(0);
    if (!persist()) {
      plans.push(...oldPlans);
      matches.push(...oldMatches);
    }
    render();
  });
  render();
})();
