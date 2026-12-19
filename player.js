"use strict";

// These are editorial chapter marks in the rendered films.
const films = [
  { id:"corner", title:"The blind turn", frames:630,
    text:"A walker stops behind a pillar. The robot edges forward, finds the walker and waits. When they move again, it passes on the outside and turns the camera back.",
    marks:[[4.07,"Occlusion"],[5.93,"Reacquire"],[9.80,"Chase"],[15.97,"Profile"],[18.83,"Front"]] },
  { id:"orbit", title:"Half orbit", frames:470,
    text:"The walker comes to a stop. The robot traces an arc from behind to the front while the gimbal anticipates how quickly the line of sight will change.",
    marks:[[3.77,"Stop"],[4.17,"Enter orbit"],[10.2,"Profile"],[15.13,"Settle"]] },
  { id:"pass", title:"Moving pass", frames:480,
    text:"The subject keeps walking. The robot takes the outside of the turn, draws alongside and moves ahead while the lens stays on the walker.",
    marks:[[4.47,"Turn"],[8.7,"Chase"],[11.1,"Profile"],[13.83,"Front"]] },
  { id:"follow", title:"Rear follow", frames:480,
    text:"The walk is identical to Moving pass. This time the robot matches the walker’s pace from behind. Compare the two films at the exit of the turn.",
    marks:[[4.47,"Turn"],[6.53,"Round the corner"],[10.4,"Match pace"]] },
  { id:"stop", title:"Stop in hiding", frames:390,
    text:"The walker remains behind the pillar. The robot rolls far enough to regain a view, slows down and holds a full-body shot from roughly three metres away.",
    marks:[[4.10,"Occlusion"],[4.90,"Stop"],[6,"Reacquire"],[11.3,"Hold"]] },
  { id:"pace", title:"Stop and go", frames:300,
    text:"A short walk with two stops in a straight corridor. Watch the wheels change direction while the gimbal keeps the subject in frame.",
    marks:[[.87,"Follow"],[2.67,"First stop"],[5.33,"Resume"],[7.8,"Second stop"]] }
];

const el = id => document.getElementById(id);
const camera = el("camera"), outside = el("outside"), pair = [camera, outside];
const player = el("player"), scrub = el("scrub");
const pad = n => String(n).padStart(2, "0");
const clock = n => pad(Math.floor(n/60)) + ":" + pad(Math.floor(n%60));
const media = (film, view) => "media/" + film.id + "-" + view;
let selected = 0, running = false, sequence = 0, rate = 1;
const lengthSec = () => films[selected].frames / 30;

function drawTime(t) {
  const seconds = Math.min(t, lengthSec());
  el("now").textContent = clock(seconds);
  scrub.value = seconds;
  scrub.style.setProperty("--pos", (100 * seconds / lengthSec()) + "%");
  const marks = films[selected].marks;
  Array.from(el("chapters").children).forEach((b, i) => {
    const current = seconds + .005 >= marks[i][0] && (i+1 === marks.length || seconds + .005 < marks[i+1][0]);
    b.setAttribute("aria-current", String(current));
  });
}

function seek(t) {
  t = Math.max(0, Math.min(t, lengthSec()));
  pair.forEach(v => { v.currentTime = t; });
  drawTime(t);
}

function state(active) {
  running = active;
  player.dataset.state = active ? "playing" : "paused";
  el("play").setAttribute("aria-label", active ? "Pause" : "Play");
  el("surface").setAttribute("aria-label", active ? "Pause film" : "Play film");
}

function halt() {
  sequence++;
  state(false);
  pair.forEach(v => v.pause());
}

function play() {
  if (running) return;
  if (camera.ended || camera.currentTime >= lengthSec() - .01) seek(0);
  el("issue").hidden = true;
  state(true);
  const ticket = ++sequence;
  Promise.all(pair.map(v => {
    v.playbackRate = rate;
    return v.play();
  })).then(() => {
    if (ticket !== sequence) return;
    function tick() {
      if (!running || ticket !== sequence) return;
      const t = camera.currentTime;
      const drift = t - outside.currentTime;
      if (!camera.seeking && !outside.seeking && outside.readyState >= 2) {
        if (Math.abs(drift) > .095) outside.currentTime = t;
        else if (!outside.ended) outside.playbackRate = rate * (Math.abs(drift) < .02 ? 1 : 1 + drift);
      }
      drawTime(t);
      requestAnimationFrame(tick);
    }
    tick();
  }).catch(() => {
    if (ticket === sequence) {
      halt();
      el("issue").hidden = false;
    }
  });
}

function choose(i, start) {
  halt();
  const f = films[i];
  selected = i;
  el("issue").hidden = true;
  if (start) {
    pair.forEach(v => {
      const stem = media(f,v.id);
      v.poster = stem + ".webp";
      v.src = stem + ".mp4";
      v.load();
    });
  }
  el("takeNo").textContent = "TAKE " + pad(i+1);
  el("title").textContent = f.title;
  el("synopsis").textContent = f.text;
  el("total").textContent = clock(Math.round(lengthSec()));
  el("direct").href = camera.src;
  scrub.max = lengthSec();
  el("chapters").replaceChildren(...f.marks.map(([seconds, label]) => {
    const b = document.createElement("button");
    const m = document.createElement("span");
    m.className = "marker";
    m.textContent = seconds.toFixed(2) + "s";
    b.append(m, label);
    b.addEventListener("click", () => { seek(seconds); play(); });
    return b;
  }));
  Array.from(el("films").children).forEach((b,k) => {
    b.setAttribute("aria-current",String(k === i));
    b.querySelector(".duration").textContent = pad(k+1) + "  /  " + clock(Math.round(films[k].frames/30));
  });
  drawTime(0);
  if (start) play();
}

async function fullScreen() {
  if (document.fullscreenElement) return document.exitFullscreen();
  if (player.classList.contains("full")) return player.classList.remove("full");
  try { await player.requestFullscreen(); }
  catch { player.classList.add("full"); }
}

films.forEach((f,i) => {
  const b = document.createElement("button");
  b.className = "shot";
  const img = new Image();
  img.alt = "";
  img.src = media(f, ["outside","camera","outside","camera","outside","outside"][i]) + ".webp";
  const title = document.createElement("span");
  title.innerHTML = '<span class="name"></span><span class="duration"></span>';
  title.firstChild.textContent = f.title;
  b.append(img, title);
  b.addEventListener("click",() => {
    choose(i, true);
    if (player.getBoundingClientRect().top < 0) player.scrollIntoView({block:"center"});
  });
  el("films").append(b);
});
document.querySelectorAll("[data-angle]").forEach(b => {
  b.addEventListener("click",() => {
    player.dataset.view = b.dataset.angle;
    for (const choice of b.parentElement.children) choice.setAttribute("aria-pressed", String(b === choice));
  });
});

const toggle = () => running ? halt() : play();
el("play").onclick = el("surface").onclick = toggle;
el("expand").onclick = fullScreen;
el("rate").onclick = () => {
  rate = rate === 1 ? .5 : rate === .5 ? 1.5 : 1;
  pair.forEach(v => { v.playbackRate = rate; });
  el("rate").textContent = rate + "×";
};
scrub.oninput = () => seek(Number(scrub.value));
scrub.onchange = () => { if (camera.readyState === 0) play(); };
camera.onended = () => { halt(); drawTime(lengthSec()); };
player.onkeydown = e => {
  if (e.target !== player) return;
  if (e.key === " ") toggle();
  else if (e.key === "ArrowLeft") seek(camera.currentTime-2);
  else if (e.key === "ArrowRight") seek(camera.currentTime+2);
  else if (e.key.toLowerCase() === "f") fullScreen();
  else return;
  e.preventDefault();
};
document.addEventListener("keydown", e => {
  if (e.key === "Escape") player.classList.remove("full");
});
document.addEventListener("visibilitychange", () => { if (document.hidden) halt(); });
choose(0, false);
