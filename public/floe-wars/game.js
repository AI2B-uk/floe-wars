// Copyright (c) 2026 AI2B
// SPDX-License-Identifier: MIT

const $ = (s) => document.getElementById(s),
  c = $("ice"),
  g = c.getContext("2d"),
  m = $("modal"),
  colors = ["#65eaff", "#ff91b4"],
  animals = [
    "Pip the penguin",
    "Flick the fox",
    "Bramble the bear",
    "Mochi the panda",
    "Bean the bunny",
    "Nori the cat",
  ],
  maps = [
    "Shuffle",
    "Big Freeze",
    "Bumper Bay",
    "Thin Ice",
    "Chaos Cove",
    "Pinball Peaks",
  ],
  D = Math.hypot;
function portrait(i) {
  let coat = ["#193554", "#ff9855", "#b47850", "#fff", "#e2bfff", "#97aabd"][i],
    ear = i == 3 ? "#192944" : coat;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-36 -36 72 72">${[-1, 1].map((k) => `<g transform="scale(${k} 1)">${i === 0 ? "" : i === 1 || i === 5 ? `<path fill="${ear}" d="M8 -16L25 -31 25 0Z"/><path fill="#ffb5ae" d="M15 -16L22 -25 22 -10Z"/>` : `<ellipse cx="16" cy="-18" rx="10" ry="${i === 4 ? 18 : 10}" fill="${ear}"/><ellipse cx="16" cy="-19" rx="5" ry="${i === 4 ? 12 : 5}" fill="#ffb7ae"/>`}</g>`).join("")}
<ellipse rx="26" ry="25" cy="3" fill="${coat}"/><ellipse cy="11" rx="19" ry="14" fill="#fff7ed"/>
${[-9, 9].map((x) => `<ellipse cx="${x}" rx="10" ry="11" fill="${i === 3 ? "#192944" : i === 0 ? "white" : coat}"/><circle cx="${x}" r="4" fill="#08132a"/><circle cx="${x + 1}" cy="-1" r="1.6" fill="white"/><ellipse cx="${x * 1.8}" cy="8" rx="4" ry="2" fill="#ff9b9b"/>`).join("")}
<path d="M-5 7 Q0 4 5 7L0 12Z" fill="${i ? "#14263e" : "orange"}"/><path d="M-6 13Q0 18 6 13" stroke="#18243b" fill="none" stroke-width="2"/></svg>`;
}
const sprites = animals.map((_, i) => {
  let img = new Image();
  img.src = "data:image/svg+xml," + encodeURIComponent(portrait(i));
  return img;
});
let names = ["Player 1", "Player 2"],
  skin = [0, 1],
  goal = 3,
  choice = 0,
  map = 1,
  score = [0, 0],
  first = 0,
  t = 0,
  round = 1,
  n = 0,
  R = 238,
  U = [],
  B = [],
  ready = [1, 1],
  armed = false,
  drag,
  phase = "aim",
  historyFrames = [],
  view = null,
  frame = 0,
  fx = [],
  outcome = "",
  before,
  wr = 0;
function popup(html) {
  m.innerHTML = html;
  if (!m.open) m.showModal();
}
m.oncancel = (e) => e.preventDefault();
function lobby() {
  popup(
    "<small>AI2B Arcade &nbsp; / &nbsp; 02 players</small><h2>FLOE <b>WARS</b></h2><p>Pick your crew. Knock the other team into the sea.</p><section>" +
      [0, 1]
        .map(
          (i) =>
            `<div class=team><small>${i ? "Coral" : "Glacier"}</small><button aria-label="Previous animal player ${i + 1}" id=l${i}>‹</button><span class=face id=f${i}></span><button aria-label="Next animal player ${i + 1}" id=r${i}>›</button><strong id=animal${i}></strong><input aria-label="Player ${i + 1} name" maxlength=14 id=name${i}></div>`,
        )
        .join("") +
      '</section><select id=arena aria-label="Arena">' +
      maps.map((x) => "<option>" + x + "</option>").join("") +
      '</select> <select id=goal aria-label="Match length"><option value=1>Quick duel</option><option value=3>First to 3</option><option value=5>First to 5</option></select><br><button class=go id=start>Play now →</button>',
  );
  for (let i of [0, 1]) {
    let pick = (d) => {
      skin[i] = (skin[i] + d + 6) % 6;
      $("f" + i).innerHTML = portrait(skin[i]);
      $("animal" + i).textContent = animals[skin[i]];
    };
    pick(0);
    $("name" + i).value = names[i];
    $("l" + i).onclick = () => pick(-1);
    $("r" + i).onclick = () => pick(1);
  }
  $("arena").selectedIndex = choice;
  $("goal").value = goal;
  $("start").onclick = () => {
    names = [0, 1].map(
      (i) => $("name" + i).value.trim() || "Player " + (i + 1),
    );
    choice = $("arena").selectedIndex;
    goal = +$("goal").value;
    first = Math.random() < 0.5 ? 0 : 1;
    match();
  };
}
function match() {
  score = [0, 0];
  round = 1;
  reset();
}
function reset() {
  m.close();
  map = choice || 1 + ((map + Math.floor(Math.random() * 4)) % 5);
  R = map === 3 ? 210 : 238;
  B = [
    [],
    [],
    [
      [-64, -88],
      [64, 88],
      [-64, 88],
      [64, -88],
    ],
    [],
    [
      [0, 0],
      [-115, 105],
      [115, -105],
    ],
    [
      [0, 120],
      [0, -120],
      [100, 0],
      [-100, 0],
    ],
  ][map].map(([x, y]) => ({ x: x + 500, y: y + 270 }));
  U = [];
  let jitter = Math.random() * 36 - 18;
  for (let a of [0, 1])
    for (let j of [-1, 0, 1])
      U.push({
        x: 500 + (a ? 1 : -1) * (j ? 210 : 255),
        y: 270 + j * 112 + (a ? jitter : -jitter),
        a,
        v: 0,
        w: 0,
      });
  n = 0;
  t = first;
  ready = [1, 1];
  armed = false;
  drag = null;
  phase = "aim";
  historyFrames = [];
  view = null;
  fx = [];
  outcome = "";
  ui();
}
const count = (a) => U.filter((u) => u.a === a).length;
function ui() {
  for (let i of [0, 1]) {
    let el = $(i ? "pink" : "blue");
    el.style.color = colors[i];
    el.className = t === i ? "active" : "";
    el.textContent =
      names[i] +
      "   ·   " +
      score[i] +
      "   " +
      "●".repeat(count(i)) +
      (ready[i] ? " ⚡" : "");
  }
  $("status").textContent = view
    ? "Instant replay"
    : phase === "aim"
      ? names[t] + " to shoot"
      : phase === "end"
        ? "Round over"
        : phase === "shrink"
          ? "Ice breaking!"
          : "Sliding…";
  $("boost").disabled = !ready[t] || phase !== "aim" || !!view;
  $("boost").textContent = !ready[t]
    ? "Boost used"
    : armed
      ? "⚡ Armed"
      : "⚡ Super slide";
  $("boost").setAttribute("aria-pressed", armed);
  $("replay").disabled = !historyFrames.length || phase !== "aim" || !!view;
  $("tip").textContent =
    outcome || "Drag backwards to aim · Release to fire · Esc cancels";
}
function dot(x, y, r, col, s = 1) {
  g.beginPath();
  g.ellipse(x, y, r * s, r, 0, 0, 7);
  g.fillStyle = col;
  g.fill();
}
function txt(s, x, y, col = "#deffff", size = 15) {
  g.fillStyle = col;
  g.font = "bold " + size + "px system-ui";
  g.textAlign = "center";
  g.fillText(s, x, y);
}
function aim() {
  let x = drag.u.x - drag.x,
    y = drag.u.y - drag.y,
    d = D(x, y) || 1,
    p = Math.min(1, d / 132),
    k = (p * (armed ? 24 : 16)) / d;
  return [x * k, y * k, p];
}
function draw(now) {
  let [r, crew] = view || [R, U];
  g.fillStyle = "#0a3958";
  g.fillRect(0, 0, 1000, 540);
  for (let i = 0; i < 150; i++)
    dot(
      ((i * 167) % 1000) + 6 * Math.sin(now / 1600 + i),
      (i * 89) % 540,
      1 + (i % 3),
      "#80fafa25",
      4,
    );
  for (let [dr, dy, col] of [
    [16, 2, "#8efefe18"],
    [8, 3, "#8efefe25"],
    [0, 9, "#458cbb"],
    [0, 4, "#82d8ef"],
    [0, 0, "white"],
    [-5, 0, "#abe2f4"],
    [-24, 0, "#ceeffb"],
  ])
    dot(500, 270, r + dr, col, 1.62);
  txt("❄", 500, 295, "#addff2", 80);
  for (let b of B) {
    dot(b.x, b.y + 4, 26, "#477ca4");
    dot(b.x, b.y, 26, "#163257");
    dot(b.x, b.y, 20, "#ffd472");
    txt("✦", b.x, b.y + 7, "#825415", 22);
  }
  if (drag) {
    let [x, y, p] = aim(),
      u = drag.u;
    for (let i = 1; i < 42; i++) {
      let k = (1 - 0.976 ** i) / 0.024,
        X = u.x + k * x,
        Y = u.y + k * y;
      if (
        D((X - 500) / 1.62, Y - 270) > r ||
        B.some((b) => D(b.x - X, b.y - Y) < 49) ||
        U.some((b) => u !== b && D(b.x - X, b.y - Y) < 46)
      ) {
        dot(X, Y, 7, "#ff5858");
        break;
      }
      if (i % 3 === 1) dot(X, Y, 3, "#154672");
    }
    txt(Math.round(p * 100) + "%", u.x, u.y - 38, "#122546", 18);
  }
  for (let u of crew) {
    let { x, y, a } = u;
    dot(x, y + 5, 24, "#19568155");
    if (!view && phase === "aim" && a === t)
      dot(x, y, 30 + Math.sin(now / 200) * 2, armed ? "#ffb32b" : "white");
    dot(x, y, 25, "#15264b");
    dot(x, y, 22, colors[a]);
    g.drawImage(sprites[skin[a]], x - 23, y - 23, 46, 46);
  }
  for (let p of fx) dot(p.x, p.y, p.life / 6, "#ffffffbb");
  txt(maps[map], 85, 29);
  txt("R" + round + "  /  First to " + goal, 910, 29);
  txt(
    view
      ? "REPLAY"
      : n >= 12
        ? "SUDDEN DEATH"
        : "Shot " + (n + (phase === "aim" ? 1 : 0)),
    90,
    515,
  );
}
function point(e) {
  let b = c.getBoundingClientRect();
  return {
    x: ((e.clientX - b.left) * 1000) / b.width,
    y: ((e.clientY - b.top) * 540) / b.height,
  };
}
c.onpointerdown = (e) => {
  if (view || phase !== "aim" || drag || e.button) return;
  let p = point(e),
    u = U.find((q) => q.a === t && D(q.x - p.x, q.y - p.y) < 31);
  if (u) {
    drag = { u, ...p };
    c.setPointerCapture(e.pointerId);
  }
};
c.onpointermove = (e) => {
  if (drag) Object.assign(drag, point(e));
};
c.onpointercancel = () => (drag = null);
document.onkeydown = (e) => {
  if (e.key === "Escape") {
    drag = null;
    armed = false;
    ui();
  }
};
c.onpointerup = (e) => {
  if (!drag) return;
  Object.assign(drag, point(e));
  let [v, w, p] = aim(),
    u = drag.u;
  drag = null;
  if (p < 0.08) return;
  before = [count(0), count(1)];
  historyFrames = [];
  u.v = v;
  u.w = w;
  if (armed) ready[t] = 0;
  armed = false;
  phase = "moving";
  n++;
  outcome = "";
  ui();
};
function edge() {
  U = U.filter((u) => {
    if (D((u.x - 500) / 1.62, u.y - 270) <= R) return true;
    for (let i = 0; i < 16; i++)
      fx.push({
        x: u.x,
        y: u.y,
        v: Math.random() * 9 - 4.5,
        w: Math.random() * 9 - 5,
        life: 26,
      });
    return false;
  });
}
function step() {
  if (m.open) return;
  if (view) {
    if (++frame >= historyFrames.length) {
      view = null;
      ui();
      if (phase === "end") result();
    } else view = historyFrames[frame];
    return;
  }
  fx = fx.filter((p) => {
    p.x += p.v;
    p.y += p.w;
    p.w += 0.16;
    return --p.life;
  });
  if (phase === "aim" || phase === "end") return;
  historyFrames.push([R, U.map(({ x, y, a }) => ({ x, y, a }))]);
  if (phase === "shrink") {
    R--;
    edge();
    if (--wr <= 0) finish();
    return;
  }
  for (let k = 0; k < 3; k++) {
    for (let u of U) {
      u.x += u.v / 3;
      u.y += u.w / 3;
    }
    for (let [i, u] of U.entries())
      for (let b of [...B, ...U.slice(i + 1)]) {
        let fixed = b.a === undefined,
          x = u.x - b.x,
          y = u.y - b.y,
          d = D(x, y),
          over = (fixed ? 49 : 46) - d;
        if (over <= 0) continue;
        if (!d) {
          x = 1;
          y = 0;
        } else {
          x /= d;
          y /= d;
        }
        let h = over * (fixed ? 1 : 0.5),
          f =
            Math.min(0, (u.v - (b.v || 0)) * x + (u.w - (b.w || 0)) * y) *
            (fixed ? 2 : 0.96);
        u.x += x * h;
        u.y += y * h;
        u.v -= x * f;
        u.w -= y * f;
        if (!fixed) {
          b.x -= x * h;
          b.y -= y * h;
          b.v += x * f;
          b.w += y * f;
        }
      }
    edge();
  }
  for (let u of U) {
    u.v *= 0.976;
    u.w *= 0.976;
    if (D(u.v, u.w) < 0.17) u.v = u.w = 0;
  }
  if (U.every((u) => !u.v && !u.w)) {
    if (count(0) && count(1) && n % 2 === 0 && R > 36) {
      wr = Math.min(R - 36, n >= 12 ? 32 : map === 3 ? 20 : 14);
      phase = "shrink";
      ui();
    } else finish();
  }
}
function finish() {
  historyFrames.push([R, U.map((u) => ({ ...u }))]);
  let hits = before[1 - t] - count(1 - t),
    loss = before[t] - count(t);
  outcome =
    hits > 1
      ? "Double knockout!"
      : hits && loss
        ? "Trading blows!"
        : hits
          ? "Direct hit!"
          : loss
            ? "Own goal!"
            : "";
  if (!count(0) || !count(1)) {
    phase = "end";
    if (U.length) score[U[0].a]++;
    ui();
    result();
    return;
  }
  t = 1 - t;
  phase = "aim";
  ui();
}
function result() {
  let win = score.includes(goal);
  popup(
    "<small id=medal></small><h2 id=winner></h2><p id=summary></p><button class=go id=next></button><button id=again>↶ Replay</button><button id=edit>Teams</button>",
  );
  $("medal").textContent = win ? "Champion" : "Round " + round;
  $("winner").textContent = U.length
    ? names[U[0].a] + " wins!"
    : "Everyone went swimming!";
  $("summary").textContent =
    names[0] +
    "  " +
    score[0] +
    "  •  " +
    score[1] +
    "  " +
    names[1] +
    "   /   " +
    n +
    " shots";
  $("next").textContent = win ? "Rematch" : "Next round";
  $("next").onclick = () => {
    first = 1 - first;
    if (win) match();
    else {
      round++;
      reset();
    }
  };
  $("again").onclick = replay;
  $("edit").onclick = lobby;
}
function replay() {
  m.close();
  drag = null;
  frame = 0;
  view = historyFrames[0];
  fx = [];
  ui();
}
$("replay").onclick = replay;
$("boost").onclick = () => {
  armed = !armed;
  ui();
};
$("change").onclick = () => {
  drag = null;
  popup(
    "<h2>End this match?</h2><p>Your score will reset.</p><button id=keep>Keep playing</button><button id=leave>Change teams</button>",
  );
  $("keep").onclick = () => m.close();
  $("leave").onclick = lobby;
};
$("rules").onclick = () => {
  drag = null;
  popup(
    "<h2>Stay on the ice</h2><p>Take turns dragging a glowing animal backwards. Pull further for more speed. The dotted guide shows the start of your shot. Red marks a predicted collision or drop.</p><p>Gold bumpers reflect shots. Each side has one super slide per round. All animals play equally.</p><p>The ice shrinks every two shots, faster after twelve. Last team standing scores a point. If everyone falls in, nobody scores.</p><button class=go id=back>Resume</button>",
  );
  $("back").onclick = () => m.close();
};
let last = 0,
  acc = 0;
function loop(time) {
  acc += Math.min(90, time - last);
  last = time;
  while (acc >= 1000 / 60) {
    step();
    acc -= 1000 / 60;
  }
  draw(time);
  requestAnimationFrame(loop);
}
reset();
lobby();
requestAnimationFrame(loop);
