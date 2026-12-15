let pc,
  channel,
  host,
  offset = 0,
  socket,
  reconnecting = false,
  remoteArmy,
  locked = false,
  sentBegin = false,
  remoteBegin = false,
  seq = 0,
  packets = [],
  room = "",
  latency = 0;
function networkFields() {
  return (
    field("signal", "Signal WS URL") +
    field("stun", "STUN URL") +
    field("turn", "TURN URL") +
    field("user", "TURN user") +
    "<label>TURN password<input id=secret type=password></label>"
  );
}
function disconnect() {
  if (channel) channel.onclose = null;
  channel?.close();
  pc?.close();
  socket?.close();
  channel = pc = socket = null;
  offset = 0;
}
function network(re = false) {
  reconnecting = re;
  modal(
    re ? "Reconnect" : "Peer duel",
    "<p id=net>Host creates an offer. Guest pastes it, presses Answer and returns the generated code. Host pastes the answer and presses Apply.</p><details><summary>Connection settings</summary>" +
      networkFields() +
      '</details><textarea id=exchange placeholder="Offer or answer" rows=3></textarea>' +
      row(
        (!re || host ? btn("Offer", "connect(true)") : "") +
          (!re || !host ? btn("Answer", "connect(false)") : "") +
          btn("Copy", 'navigator.clipboard.writeText($("#exchange").value)') +
          btn("Apply", "applyAnswer()"),
      ) +
      '<h3>Optional signaling</h3><input id=room placeholder="Room code" value="' +
      esc(room) +
      '">' +
      row(
        btn("Create invite", "signal(true)") +
          btn("Join room", "signal(false)"),
      ),
  );
}
function netNote(s) {
  if ($("#net")) $("#net").textContent = s;
}
async function signal(h) {
  try {
    if (!/^wss?:\/\//.test(S.signal)) throw Error("Set a signaling URL first.");
    room = h ? crypto.randomUUID().replaceAll("-", "") : $("#room").value;
    if (!/^[a-z0-9]{8,64}$/i.test(room)) throw Error("Invalid room");
    $("#room").value = room;
    let ws = new WebSocket(S.signal);
    ws.onopen = () => {
      socket = ws;
      ws.send(JSON.stringify({ room }));
      if (h) {
        $("#exchange").value =
          location.href.split("#")[0] +
          "#join=" +
          room +
          "&server=" +
          encodeURIComponent(S.signal);
        netNote("Send this invite link or room code. Waiting for guest…");
      }
    };
    ws.onmessage = (e) => {
      if (e.data === "ready" && h) connect(true, true);
      else if (e.data !== "ready")
        h ? applyAnswer(e.data) : connect(false, true, e.data);
    };
    ws.onerror = () => netNote("Signal unavailable. Use manual exchange.");
  } catch (e) {
    netNote(e.message);
  }
}
function decodePeer(s, t) {
  if (s.length > 100000) throw Error("Code too long");
  let d = JSON.parse(atob(s));
  if (d.type !== t || typeof d.sdp !== "string") throw Error("Wrong code");
  return d;
}
async function applyAnswer(s = $("#exchange").value) {
  try {
    await pc.setRemoteDescription(decodePeer(s, "answer"));
    netNote("Connecting…");
  } catch (e) {
    netNote(e.message);
  }
}
async function connect(h, auto = false, code = $("#exchange").value) {
  try {
    if (reconnecting && h !== host) throw Error("Reuse the original host");
    if (channel) channel.onclose = null;
    pc?.close();
    host = h;
    netNote("Collecting routes…");
    let iceServers = [];
    if (S.stun) iceServers.push({ urls: S.stun });
    if (S.turn)
      iceServers.push({
        urls: S.turn,
        username: S.user,
        credential: $("#secret").value,
      });
    let c = (pc = new RTCPeerConnection({ iceServers }));
    if (h) wire(c.createDataChannel("chess", { ordered: true }));
    else {
      c.ondatachannel = (e) => wire(e.channel);
      await c.setRemoteDescription(decodePeer(code, "offer"));
    }
    await c.setLocalDescription(
      h ? await c.createOffer() : await c.createAnswer(),
    );
    await new Promise((resolve) => {
      c.onicegatheringstatechange = () => {
        if (c.iceGatheringState === "complete") resolve();
      };
      setTimeout(resolve, 4200);
    });
    if (c !== pc || !$("#exchange") || channel?.readyState === "open") return;
    if (!c.localDescription.sdp.includes("a=candidate:")) {
      netNote(
        "No available ICE routes. Check STUN or add a TURN relay and retry.",
      );
      return;
    }
    let out = btoa(JSON.stringify(c.localDescription));
    if (auto) socket.send(out);
    else $("#exchange").value = out;
    netNote(
      h
        ? "Offer ready. Paste the answer here."
        : "Answer ready. Return it to the host.",
    );
  } catch (e) {
    netNote(e.message);
  }
}
function send(o) {
  if (channel?.readyState === "open") channel.send(JSON.stringify(o));
}
function hash() {
  let h = 17;
  for (let c of JSON.stringify(g)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}
function syncError() {
  channel?.close();
  advice = "Desynchronized · reconnect to replay";
  if (g) render();
}
function wire(ch) {
  channel = ch;
  ch.onopen = () => {
    dialog.close();
    tick = Date.now();
    if (reconnecting) {
      advice = "Reconnected";
      if (phase === "play") render();
      if (!host) send({ resume: seq, hash: hash() });
      return;
    }
    if (host) newMatch();
  };
  ch.onmessage = (e) => {
    try {
      if (typeof e.data !== "string" || e.data.length > 32768) throw 0;
      receive(JSON.parse(e.data));
    } catch {
      syncError();
    }
  };
  ch.onclose = () => {
    if (type === 4 && g && phase !== "home") {
      advice = "Disconnected · use Reconnect";
      if (phase === "play" || phase === "done") render();
      else if (phase !== "menu") {
        phase = "menu";
        main.innerHTML =
          "<section>Disconnected during setup. " +
          btn("New connection", "setup(4,mode)") +
          "</section>";
      }
    }
  };
}
function resetNet() {
  locked = sentBegin = remoteBegin = false;
  remoteArmy = null;
  seq = 0;
  packets = [];
}
function newMatch() {
  resetNet();
  send({ init: mode, r: ruleFromSettings(), rating: rating(mode, true).r });
  start(mode, 4);
}
function ruleFromSettings() {
  return {
    minutes: S.minutes,
    limit: S.limit,
    prep: S.prep,
    speed: S.speed,
    seed: S.seed,
  };
}
function netReady() {
  if (locked) return;
  locked = true;
  send({ army: prepLog });
  phase = "waiting";
  advice = "Waiting for opponent";
  if (remoteArmy) merge();
  else main.innerHTML = "<section>Army locked · waiting for opponent</section>";
}
function merge() {
  for (let i = 0; i < 64; i++)
    if (remoteArmy[i] * side < 0 || (i ^ (side > 0 ? 0 : 56)) < 16)
      g.b[i] = remoteArmy[i];
  advice = "";
  reveal();
}
function netBegin() {
  if (sentBegin) return;
  sentBegin = true;
  send({ begin: true });
  if (remoteBegin) battle();
  else {
    advice = "Waiting for opponent";
    render();
  }
}
function netMove(m) {
  if (channel?.readyState !== "open") return;
  if (host) authorize(m, 1);
  else send({ request: m, seq });
}
function validMove(m, t) {
  return (
    phase === "play" &&
    Array.isArray(m) &&
    m.length === 3 &&
    m.every(Number.isInteger) &&
    (g.rt || t === g.t) &&
    available(t).some((a) => String(a) === String(m))
  );
}
function authorize(m, t) {
  if (!validMove(m, t)) return;
  let packet = {
    move: m,
    n: ++seq,
    time: Date.now(),
    before: hash(),
    clocks: [...clocks],
  };
  commit(m, packet.time);
  packet.after = hash();
  packets.push(packet);
  send(packet);
}
function rematch() {
  send({ again: true });
  advice = "Rematch offered";
  render();
}
function receive(d) {
  if (!d || typeof d !== "object") throw 0;
  if (d.ping && Number.isFinite(d.ping))
    return send({
      pong: d.ping,
      time: Date.now(),
      clocks: host ? clocks : null,
    });
  if (Number.isFinite(d.pong) && Number.isFinite(d.time)) {
    latency = Date.now() - d.pong;
    if (!host) {
      offset = d.time - Date.now() + latency / 2;
      if (validClocks(d.clocks)) clocks = d.clocks;
    }
    return;
  }
  if (
    !host &&
    [0, 1, 2, 4, 5].includes(d.init) &&
    ["menu", "done"].includes(phase)
  ) {
    let r = d.r;
    if (!validRules(r)) throw 0;
    resetNet();
    peerRating = bounded(d.rating);
    send({ rating: rating(d.init, true).r });
    return start(d.init, 4, r);
  }
  if (type !== 4) return;
  if (d.rating && host) {
    target = bounded(d.rating);
    return;
  }
  if (host && Number.isInteger(d.resume)) {
    if (
      d.resume < 0 ||
      d.resume > seq ||
      d.hash !== (d.resume === seq ? hash() : packets[d.resume].before)
    )
      throw 0;
    for (let p of packets.slice(d.resume)) send(p);
    advice = "Reconnected";
    render();
    return;
  }
  if (d.army && ["prep", "waiting"].includes(phase) && !remoteArmy) {
    remoteArmy = army(d.army, -side);
    if (locked) merge();
    return;
  }
  if (d.begin && phase === "reveal") {
    remoteBegin = true;
    if (sentBegin) battle();
    return;
  }
  if (d.request && host && (g.rt || d.seq === seq))
    return authorize(d.request, -1);
  if (d.move && !host && d.n > seq) {
    if (
      phase !== "play" ||
      !Array.isArray(d.move) ||
      d.move.length !== 3 ||
      d.move.some((x) => !Number.isInteger(x))
    )
      throw 0;
    if (
      d.n !== seq + 1 ||
      d.before !== hash() ||
      !Number.isSafeInteger(d.time) ||
      !validClocks(d.clocks)
    )
      throw 0;
    let m = d.move,
      t = sg(g.b[m[0]]);
    if (
      !Array.isArray(m) ||
      !m.every(Number.isInteger) ||
      (!g.rt && t !== g.t) ||
      g.cool[m[0]] > d.time ||
      !moves(g, t).some((a) => String(a) === String(m))
    )
      throw 0;
    clocks = d.clocks;
    seq++;
    commit(m, d.time);
    if (hash() !== d.after) throw 0;
    return;
  }
  if (d.resign && phase === "play") finish(side, "Resignation");
  if (!host && d.timeout === g.t && rule.minutes) finish(-g.t, "Time");
  if (d.draw && phase === "play" && confirm("Accept draw?")) {
    send({ accepted: true });
    finish(0, "Agreement");
  }
  if (d.accepted && advice === "Draw offered") finish(0, "Agreement");
  if (d.again && over && confirm("Rematch?"))
    host ? newMatch() : send({ yes: true });
  if (d.yes && host && over && advice === "Rematch offered") newMatch();
}
setInterval(() => {
  if (channel?.readyState === "open") {
    send({ ping: Date.now() });
    if ($("#ping"))
      $("#ping").textContent = color(side) + " · " + latency + " ms · #" + seq;
  }
}, 1300);
