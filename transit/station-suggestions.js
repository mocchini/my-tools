"use strict";

function searchKey(text) {
  return text.normalize("NFKC").trim().toLowerCase().replace(/[ァ-ヶ]/g,
    char => String.fromCharCode(char.charCodeAt(0) - 0x60));
}

const stationIndex = (typeof stationDirectory === "undefined" ? [] : stationDirectory)
  .map(([name, reading, prefecture]) => ({
    name, reading, prefecture, key: searchKey(name), kana: searchKey(reading)
  }));
const stationValues = new Map();
const nameCounts = new Map();
for (const station of stationIndex) {
  nameCounts.set(station.name, (nameCounts.get(station.name) || 0) + 1);
}
for (const station of stationIndex) {
  station.value = nameCounts.get(station.name) > 1
    ? station.name + "（" + station.prefecture + "）" : station.name;
  stationValues.set(station.value, station);
}

function stationMatches(text) {
  const query = searchKey(text);
  if ([...query].length < 2) return [];
  const exact = [], prefix = [];
  for (const station of stationIndex) {
    if (station.key === query || station.kana === query) exact.push(station);
    else if (prefix.length < 5 && (station.key.startsWith(query) || station.kana.startsWith(query))) {
      prefix.push(station);
    }
  }
  return exact.concat(prefix).slice(0, 5);
}

function attachStationSuggestions(input, list) {
  let active = -1;
  let matches = [];
  function close() {
    active = -1;
    list.hidden = true;
    list.replaceChildren();
    input.setAttribute("aria-expanded", "false");
    input.removeAttribute("aria-activedescendant");
  }
  function choose(index) {
    input.value = matches[index].value;
    input.dispatchEvent(new Event("input", { bubbles: true }));
    close();
  }
  function show() {
    close();
    matches = stationMatches(input.value);
    if (!matches.length) return;
    for (const [index, station] of matches.entries()) {
      const option = document.createElement("li");
      option.id = list.id + "-" + index;
      option.setAttribute("role", "option");
      option.setAttribute("aria-selected", "false");
      const region = document.createElement("small");
      region.textContent = station.prefecture;
      option.append(station.name, region);
      option.onmousedown = event => event.preventDefault();
      option.onclick = () => choose(index);
      list.append(option);
    }
    list.hidden = false;
    input.setAttribute("aria-expanded", "true");
  }
  input.addEventListener("input", show);
  input.addEventListener("focus", show);
  input.addEventListener("blur", close);
  input.addEventListener("keydown", event => {
    if (event.isComposing || event.keyCode === 229) return;
    if (event.key === "Escape" && !list.hidden) {
      event.preventDefault();
      close();
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      if (list.hidden) show();
      if (list.hidden) return;
      event.preventDefault();
      const direction = event.key === "ArrowDown" ? 1 : -1;
      active = active < 0 && direction < 0 ? matches.length - 1 :
        (active + direction + matches.length) % matches.length;
      for (const [index, option] of Array.from(list.children).entries()) {
        option.setAttribute("aria-selected", index === active);
      }
      input.setAttribute("aria-activedescendant", list.children[active].id);
    } else if (event.key === "Enter" && !list.hidden && active >= 0) {
      event.preventDefault();
      choose(active);
    }
  });
}

for (const field of ["from", "to", "via"]) {
  attachStationSuggestions(document.getElementById(field), document.getElementById(field + "-choices"));
}
