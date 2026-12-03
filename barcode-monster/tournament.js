'use strict';

const TOURNAMENT_FORMATS = { knockout: 'トーナメント戦', league: '総当たり戦' };
const TOURNAMENT_SIZES = [4, 8];
const OPEN_DIVISION = { kind: 'open', value: '', label: '無差別級' };

function tournamentEligible(monster, { kind, value }) {
  if (kind === 'open') return true;
  if (kind === 'species') return speciesFor(monster).id === value;
  return monster[kind] === value;
}

function shuffledEntrants(entrants, random) {
  const shuffled = [...entrants];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function tournamentPairings(entrants, round) {
  const matches = [];
  for (let i = 0; i < entrants.length; i += 2) {
    matches.push({ round, left: entrants[i], right: entrants[i + 1] });
  }
  return matches;
}

function leaguePairings(entrants) {
  const rotation = [...entrants];
  const matches = [];
  for (let round = 1; round < entrants.length; round++) {
    for (let i = 0; i < entrants.length / 2; i++) {
      const pair = [rotation[i], rotation[entrants.length - 1 - i]];
      const [left, right] = round % 2 ? pair : pair.reverse();
      matches.push({ round, left, right });
    }
    rotation.splice(1, 0, rotation.pop());
  }
  return matches;
}

function createTournament(player, format, division, size, reserved, seed) {
  if (!Object.hasOwn(TOURNAMENT_FORMATS, format) || !TOURNAMENT_SIZES.includes(size) ||
      !tournamentEligible(player, division)) {
    throw new Error('大会の出場条件を確認してください。');
  }
  const random = mulberry32(seed);
  const used = new Set([...reserved, player.jan]);
  const roster = [player.jan];
  for (let attempt = 0; roster.length < size && attempt < 20000; attempt++) {
    const jan = String(Math.floor(random() * 100000000)).padStart(8, '0');
    if (used.has(jan) || !tournamentEligible(generateMonster(jan), division)) continue;
    used.add(jan);
    roster.push(jan);
  }
  if (roster.length < size) throw new Error('対戦相手をそろえられませんでした。もう一度お試しください。');
  const entrants = shuffledEntrants(roster, random);
  const matches = format === 'league' ? leaguePairings(entrants) : tournamentPairings(entrants, 1);
  return { seed, player: player.jan, format, division, entrants, matches, played: 0 };
}

function tournamentStandings(run) {
  const standings = run.entrants.map(jan => ({ jan, played: 0, wins: 0, headToHead: 0 }));
  const byJan = new Map(standings.map(row => [row.jan, row]));
  for (const { left, right, winner } of run.matches.slice(0, run.played)) {
    byJan.get(left).played++;
    byJan.get(right).played++;
    byJan.get(winner).wins++;
  }
  if (run.played === run.matches.length) {
    for (const { left, right, winner } of run.matches) {
      if (byJan.get(left).wins === byJan.get(right).wins) byJan.get(winner).headToHead++;
    }
  }
  // 同点のままなら安定ソートで開幕前の抽選順を使う。
  return standings.sort((a, b) => b.wins - a.wins || b.headToHead - a.headToHead);
}

function playTournamentMatch(run, roster) {
  const match = run.matches[run.played];
  const random = mulberry32(hashSeed(`${run.seed}:${run.played}`));
  const { winner, log } = simulateBattle(roster.get(match.left), roster.get(match.right), random);
  match.winner = winner.jan;
  run.lastLog = log;
  run.played++;
  if (run.played < run.matches.length) return;
  if (run.format === 'league') {
    run.champion = tournamentStandings(run)[0].jan;
    return;
  }
  const winners = run.matches.filter(entry => entry.round === match.round).map(entry => entry.winner);
  if (winners.length === 1) run.champion = winners[0];
  else run.matches.push(...tournamentPairings(winners, match.round + 1));
}

function recordTournamentFinish(records, run) {
  const sections = ['tournament'];
  const previous = achievementProgress(records, sections);
  const totals = records.tournamentTotals ??= {};
  totals.completed = (totals.completed ?? 0) + 1;
  if (run.champion === run.player) {
    totals.wins = (totals.wins ?? 0) + 1;
    for (const key of [run.format, run.division.kind]) totals[key] = (totals[key] ?? 0) + 1;
  }
  run.earnedTitles = newlyEarnedTitles(previous, records, sections);
}

function tournament() {
  const records = loadPlayerRecords();
  if (records.tournament && !records.tournament.champion) showTournament(records.tournament);
  else tournamentSetup({ records });
}

function tournamentSetup({
  records = loadPlayerRecords(), preferredJan = currentJan, matches, back = battle
} = {}) {
  const heading = screenHeading('tournament', '新しい大会');
  const team = records.collection.map(row => summonMonster(row.jan)).filter(monster => !matches || matches(monster));
  if (!team.length) {
    page('battle', heading + emptyCollection());
    return;
  }
  const species = [...new Map(team.map(monster => {
    const entry = speciesFor(monster);
    return [entry.id, entry];
  })).values()].sort((a, b) => a.name.localeCompare(b.name, 'ja'));
  const groups = [
    ['レア度別', RARITY_TABLE.map(({ key, label }) => ({ kind: 'rarity', value: key, label: `${label}級` }))],
    ['属性統一戦', TYPES.map(value => ({ kind: 'type', value, label: `${value}属性統一戦` }))],
    ['種族統一戦', species.map(({ id, name }) => ({ kind: 'species', value: id, label: `${name}統一戦` }))]
  ].map(([label, options]) => [label,
    matches ? options.filter(division => team.some(monster => tournamentEligible(monster, division))) : options
  ]);
  const divisions = [OPEN_DIVISION, ...groups.flatMap(([, options]) => options)];
  const option = division => `<option value="${division.kind}:${division.value}">${division.label}</option>`;
  const active = records.tournament && !records.tournament.champion;
  page('battle', heading + `
    <form class="card game-panel" id="tournament-setup">
      <p>牧場の仲間1体で、同じ出場条件のCPUモンスターに挑みます。</p>
      <div class="tournament-fields">
        <label>対戦形式<select id="tournament-format">${Object.entries(TOURNAMENT_FORMATS).map(([key, label]) =>
          `<option value="${key}">${label}</option>`).join('')}</select></label>
        <label>出場数<select id="tournament-size">${TOURNAMENT_SIZES.map(size =>
          `<option value="${size}">${size}体</option>`).join('')}</select></label>
      </div>
      <label>出場ルール<select id="tournament-division">${option(OPEN_DIVISION)}${groups.map(([label, options]) =>
        `<optgroup label="${label}">${options.map(option).join('')}</optgroup>`).join('')}</select></label>
      <label>出場する仲間<select id="tournament-player" required></select></label>
      <p class="muted" id="tournament-eligible" role="status"></p>
      <p class="muted" id="tournament-format-note"></p>
      <p id="tournament-error" role="alert" hidden></p>
      <div class="actions game-actions"><button class="primary-btn" id="tournament-start">大会を開始</button>
      <button type="button" class="sub-btn" id="tournament-back">戻る</button>
      ${active ? '<button type="button" class="sub-btn" data-page="tournament">開催中の大会に戻る</button>' : ''}</div>
    </form>`);
  const format = $('tournament-format'), select = $('tournament-division'), player = $('tournament-player');
  const selectedDivision = () => divisions.find(({ kind, value }) => select.value === `${kind}:${value}`);
  let selectedJan = preferredJan;
  function updateEntrants() {
    const eligible = team.filter(monster => tournamentEligible(monster, selectedDivision()));
    player.innerHTML = optionsFor(eligible, selectedJan) || '<option value="">出場できる仲間がいません</option>';
    player.disabled = $('tournament-start').disabled = !eligible.length;
    $('tournament-eligible').textContent = `出場できる仲間 ${eligible.length}体`;
  }
  function updateFormat() {
    $('tournament-format-note').textContent = format.value === 'league'
      ? '全員と1回ずつ対戦します。勝数、同勝数の相手との対戦での勝数、開幕前の抽選順で順位を決めます。'
      : '勝ったモンスターが次のラウンドへ進み、決勝で優勝が決まります。';
  }
  select.onchange = updateEntrants;
  player.onchange = () => { selectedJan = player.value; };
  format.onchange = updateFormat;
  $('tournament-back').onclick = back;
  updateEntrants();
  updateFormat();
  $('tournament-setup').onsubmit = event => {
    event.preventDefault();
    const latest = loadPlayerRecords();
    const monster = team.find(entry => entry.jan === player.value);
    if (!monster || !latest.collection.some(row => row.jan === monster.jan)) return;
    if (latest.tournament && !latest.tournament.champion &&
        !window.confirm('開催中の大会を棄権して、新しい大会を始めますか？')) return;
    try {
      latest.tournament = createTournament(monster, format.value, selectedDivision(),
        Number($('tournament-size').value), latest.collection.map(row => row.jan),
        Math.floor(Math.random() * 0x100000000));
      savePlayerRecords(latest);
    } catch (error) {
      const message = $('tournament-error');
      message.hidden = false;
      message.textContent = error.message;
      return;
    }
    currentJan = monster.jan;
    showTournament(latest.tournament);
  };
}

function tournamentBracket(run, portrait, roundName, advanced) {
  const depth = Math.log2(run.entrants.length);
  const matchesByRound = Array.from({ length: depth }, (_, index) =>
    run.matches.filter(match => match.round === index + 1));
  const rows = Array.from({ length: depth + 1 }, (_, index) => {
    const level = depth - index;
    const slots = run.entrants.length / 2 ** level;
    const heading = level === depth ? '優勝' : roundName(level + 1);
    return `<div class="tournament-bracket-row" role="group" aria-label="${heading}">${Array.from({ length: slots }, (_, slot) => {
      const match = level ? matchesByRound[level - 1][slot] : null;
      const jan = level ? match?.winner : run.entrants[slot];
      const upcoming = matchesByRound[level]?.[Math.floor(slot / 2)];
      const state = !jan ? 'pending' : level === depth ? 'champion' :
        upcoming?.winner && upcoming.winner !== jan ? 'eliminated' : 'active';
      return `<div class="tournament-bracket-slot">
        <div class="tournament-bracket-card" data-state="${state}" ${match && match === advanced ? 'data-advanced' : ''}>
          ${jan ? portrait(jan) : `<span class="tournament-bracket-placeholder">${level === depth ? '優勝' : '勝者待ち'}</span>`}
        </div>
        ${level ? '<span class="tournament-bracket-connector" aria-hidden="true"></span>' : ''}
      </div>`;
    }).join('')}</div>`;
  }).join('');
  return `<section class="card game-panel tournament-board">
    <h3 id="bracket-heading">トーナメント表</h3>
    <div class="tournament-board-scroll" role="region" aria-labelledby="bracket-heading" tabindex="0">
      <div class="tournament-bracket" data-size="${run.entrants.length}">${rows}</div>
    </div>
  </section>`;
}

function tournamentMatrix(run, portrait) {
  const results = new Map();
  for (const { left, right, winner } of run.matches.slice(0, run.played)) {
    results.set(`${left}:${right}`, winner === left);
    results.set(`${right}:${left}`, winner === right);
  }
  const entries = run.entrants;
  return `<section class="card game-panel tournament-board">
    <h3 id="matrix-heading">対戦成績表</h3>
    <p class="muted" id="matrix-guide">行側から見た結果　◯ 勝ち　✕ 負け　· 未対戦</p>
    <div class="tournament-board-scroll" role="region" aria-labelledby="matrix-heading" tabindex="0">
      <table class="tournament-matrix" aria-labelledby="matrix-heading" aria-describedby="matrix-guide">
        <thead><tr><td class="muted tournament-matrix-corner">対戦</td>${entries.map(jan =>
          `<th scope="col">${portrait(jan)}</th>`).join('')}</tr></thead>
        <tbody>${entries.map(row => `<tr><th scope="row">${portrait(row)}</th>${entries.map(column => {
          if (row === column) return '<td data-result="same" aria-label="同じモンスター">—</td>';
          const won = results.get(`${row}:${column}`);
          if (won === undefined) return '<td data-result="pending" aria-label="未対戦">·</td>';
          return won ? '<td data-result="win" aria-label="勝ち">◯</td>' : '<td data-result="loss" aria-label="負け">✕</td>';
        }).join('')}</tr>`).join('')}</tbody>
      </table>
    </div>
  </section>`;
}

function showTournament(run, advanced) {
  const roster = new Map(run.entrants.map(jan => [jan, summonMonster(jan)]));
  const name = jan => roster.get(jan).name;
  const side = jan => jan === run.player ? 'あなた' : `CPU ${run.entrants.indexOf(jan) + 1}`;
  const label = jan => `${name(jan)} <small class="muted">(${side(jan)})</small>`;
  const portraits = new Map(run.entrants.map(jan => [jan, `
    <span class="tournament-portrait" ${jan === run.player ? 'data-player' : ''} title="${name(jan)}（${side(jan)}）">
      ${monsterSprite(roster.get(jan))}
      <span class="tournament-portrait-name">${name(jan)}</span><small>${side(jan)}</small>
    </span>`]));
  const portrait = jan => portraits.get(jan);
  const league = run.format === 'league';
  const total = league ? run.matches.length : run.entrants.length - 1;
  const roundName = round => {
    if (league) return `第${round}節`;
    return 2 ** round === run.entrants.length ? '決勝' : `第${round}回戦`;
  };
  const next = run.matches[run.played];
  const last = run.matches[run.played - 1];
  const board = league ? tournamentMatrix(run, portrait) : tournamentBracket(run, portrait, roundName, advanced);
  const standings = league ? `<section class="card game-panel tournament-standings"><h3>${run.champion ? '最終順位' : '暫定順位'}</h3>
    <table aria-label="総当たり戦の順位表"><thead><tr><th scope="col">順位</th><th scope="col">出場者</th>
    <th scope="col">勝</th><th scope="col">敗</th></tr></thead><tbody>${tournamentStandings(run).map((row, i) => `
      <tr><td>${i + 1}</td><th scope="row">${label(row.jan)}</th><td>${row.wins}</td><td>${row.played - row.wins}</td></tr>`).join('')}
    </tbody></table></section>` : '';
  page('battle', screenHeading('tournament', TOURNAMENT_FORMATS[run.format],
    `<p>${run.division.label} ・ ${run.entrants.length}体 ・ ${run.played} / ${total}試合終了</p>`) + `
    <section class="card game-panel tournament-status">
      <div class="tournament-feature">
        <div>
          <h3>${run.champion ? (run.champion === run.player ? '優勝おめでとう！' : '大会終了') : '次の試合'}</h3>
          <p>${run.champion ? `優勝 ${label(run.champion)}` : `${roundName(next.round)}　${label(next.left)} 対 ${label(next.right)}`}</p>
          <p class="muted">あなたの出場モンスター　${name(run.player)}</p>
        </div>
        <div class="tournament-art" aria-hidden="true">${monsterSprite(roster.get(run.champion ?? run.player))}</div>
      </div>
      ${run.earnedTitles?.length ? `<p class="achievement-notice" role="status">${achievementNotice(run.earnedTitles)}</p>` : ''}
      <p id="tournament-error" role="alert" hidden></p>
      <div class="actions game-actions">${run.champion
        ? '<button class="primary-btn" id="tournament-new">新しい大会</button><button class="sub-btn" data-page="achievements">実績を見る</button>'
        : '<button class="primary-btn" id="tournament-next">次の試合を進める</button><button class="sub-btn" id="tournament-all">残りの試合を進める</button>'}
      </div>
    </section>
    ${board}
    ${last ? `<details class="card game-panel tournament-round">
      <summary>直前の試合ログ　${name(last.left)} 対 ${name(last.right)}</summary>
      <ol class="tournament-log" id="tournament-log"></ol>
    </details>` : ''}
    ${standings}
    ${run.champion ? '' : '<button class="sub-btn" id="tournament-withdraw">大会を棄権する</button>'}`);
  if (last) {
    $('tournament-log').replaceChildren(...run.lastLog.map(line => {
      const item = document.createElement('li');
      item.textContent = line;
      return item;
    }));
  }
  if (run.champion) {
    $('tournament-new').onclick = () => tournamentSetup();
    return;
  }
  function update(action, animateWinner = false) {
    const records = loadPlayerRecords();
    const latest = records.tournament;
    if (latest?.seed !== run.seed || latest.played !== run.played) {
      tournament();
      return;
    }
    try {
      action(records, latest);
      savePlayerRecords(records);
    } catch {
      const message = $('tournament-error');
      message.hidden = false;
      message.textContent = '大会の進行を保存できませんでした。';
      return;
    }
    if (records.tournament) {
      const scroll = screenEl.querySelector('.tournament-board-scroll').scrollLeft;
      showTournament(latest, animateWinner ? latest.matches[latest.played - 1] : undefined);
      screenEl.querySelector('.tournament-board-scroll').scrollLeft = scroll;
    } else tournament();
  }
  function play(all) {
    update((records, latest) => {
      do {
        playTournamentMatch(latest, roster);
      } while (all && !latest.champion);
      if (latest.champion) recordTournamentFinish(records, latest);
    }, !all);
  }
  $('tournament-next').onclick = () => play(false);
  $('tournament-all').onclick = () => play(true);
  $('tournament-withdraw').onclick = () => {
    if (window.confirm('この大会を棄権しますか？')) update(records => { delete records.tournament; });
  };
}
