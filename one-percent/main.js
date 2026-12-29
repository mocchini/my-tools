// ---- the end
function ending() {
  const left = Math.max(0.01, run.power), r = run
  const best = save.best == null || left > save.best
  if (best) save.best = left
  save.wins++
  keep()
  paintBar()
  stageEl.innerHTML = '<div class="chat"><div class="head">母</div><div class="bub you" style="top:76px">何時に帰るの？</div><div class="bub you" style="top:134px">もしもし</div><div class="bub me" style="top:196px">今から帰る</div></div>'
  const chat = $('.chat', stageEl)
  const alive = () => run === r
  const step = (ms, f) => setTimeout(() => alive() && f(), ms)
  step(900, () => {
    el('<span class="read" style="top:248px">既読</span>', chat)
    beep(700, 0.06)
  })
  step(2300, () => {
    el('<div class="bub you" style="top:276px">はーい</div>', chat)
    chime(784, 988)
  })
  step(3500, () => {
    el('<div class="bub you" style="top:334px">ところで アイス買ってき</div>', chat)
    beep(784, 0.1, 'triangle')
  })
  step(4900, () => {
    $('#pct').textContent = '0.00%'
    beep(300, 0.5, 'sawtooth', 0.07)
    over.innerHTML = '<div class="dead" style="background:#000"></div>'
  })
  step(6300, () => {
    stageEl.innerHTML = ''
    chime(523, 659, 784, 1047)
    const t = Math.floor(r.sec)
    over.innerHTML = `<div class="result"><h2>送信できました</h2><div class="big">${left.toFixed(2)}%</div><p style="margin:0">を残して、送れた。${best ? '<br>自己ベスト！' : ''}</p><dl><dt>かかった時間</dt><dd>${Math.floor(t / 60)}分${String(t % 60).padStart(2, '0')}秒</dd><dt>まちがえた回数</dt><dd>${r.miss}回</dd><dt>電池切れ</dt><dd>${r.falls}回</dd><dt>自己ベスト</dt><dd>${save.best.toFixed(2)}%</dd><dt>会った邪魔</dt><dd>${r.fresh ? '+' + r.fresh + '　' : ''}${known()} / ${games.length}</dd></dl><div class="foot"><button class="pill" id="again">${known() < games.length ? '別の邪魔で、もう一度' : 'もう一度送る'}</button><button class="pill sub" id="top">題名へもどる</button></div></div>`
    $('#again').onclick = start
    $('#top').onclick = title
  })
}

// ---- frame buttons
const muteIcon = () => ($('#mute').innerHTML = save.mute ? icons.off : icons.on)
muteIcon()
$('#quit').innerHTML = icons.home
$('#mute').onclick = () => {
  save.mute = !save.mute
  keep()
  muteIcon()
}
$('#quit').onclick = () => (ctx?.live ? pause() : title())
for (const t of ['gesturestart', 'contextmenu', 'dblclick']) document.addEventListener(t, (e) => e.preventDefault())
document.addEventListener('touchmove', (e) => e.target.closest?.('.book') || e.preventDefault(), { passive: false })
title()
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).catch(() => {})
