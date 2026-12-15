let broker = null,
  waitingTimer,
  roomLink = "",
  peerGeneration = 0;
function closeLobby() {
  clearTimeout(waitingTimer);
  peerGeneration++;
  if (channel) channel.onclose = null;
  channel?.close();
  channel = null;
  broker?.destroy();
  broker = null;
  pc?.close();
  pc = null;
  if (socket) {
    socket.onmessage = socket.onopen = socket.onerror = null;
    socket.close();
    socket = null;
  }
}
function network(re = false) {
  reconnecting = re;
  const canHost = !re || host,
    canJoin = !re || !host;
  modal(
    re ? "Reconnect" : "Play online",
    "<p id=net role=status>" +
      (re
        ? "Keep both game tabs open. The same host creates a fresh room."
        : "One player creates a room. The other enters the code.") +
      "</p>" +
      (canHost ? btn("Create room", "easyRoom(true)", "primary") : "") +
      "<div id=invite hidden><h3 id=pin></h3>" +
      row(
        btn("Copy code", "copyRoom(false)") +
          btn("Copy link", "copyRoom(true)"),
      ) +
      "</div>" +
      (canJoin
        ? '<label>Room code <input id=room maxlength=6 autocomplete=off autocapitalize=characters placeholder="ABC123" value="' +
          esc(/^[A-Z0-9]{6}$/.test(room) ? room : "") +
          '"></label>' +
          btn("Join room", "easyRoom(false)", "learn")
        : "<input hidden id=room>") +
      "<p class=sub>Uses PeerJS for introductions. Share codes only with a friend. Your password stays on this device.</p>" +
      '<details><summary>Other ways to connect</summary><p>Manual exchange works without a room service. Send an offer, return the answer, then apply it on the host.</p><textarea id=exchange rows=3 placeholder="Offer or answer"></textarea>' +
      row(
        (canHost ? btn("Make offer", "connect(true)") : "") +
          (canJoin ? btn("Answer offer", "connect(false)") : "") +
          btn("Copy", "copyText($('#exchange').value)") +
          (canHost ? btn("Apply answer", "applyAnswer()") : ""),
      ) +
      networkFields() +
      '<label>Private server code<input id=wsroom maxlength=64 value="' +
      esc(room) +
      '"></label>' +
      row(
        (canHost ? btn("Host on server", "signal(true)") : "") +
          (canJoin ? btn("Join on server", "signal(false)") : ""),
      ) +
      "</details>",
  );
  const node = $("#net");
  dialog.addEventListener(
    "close",
    () => {
      if (node.isConnected && channel?.readyState !== "open" && !dialog.open)
        closeLobby();
    },
    { once: true },
  );
  $("#room").onkeydown = (e) => {
    if (e.key === "Enter" && canJoin) easyRoom(false);
  };
}
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    netNote("Copied. Send it to your friend.");
  } catch {
    let t = $("#exchange");
    if (t) {
      t.parentElement.open = true;
      t.value = text;
      t.focus();
      t.select();
      netNote("Select and copy the text below.");
    }
  }
}
function copyRoom(link) {
  copyText(link ? roomLink : room);
}
function easyRoom(h) {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const id = h
    ? Array.from(
        crypto.getRandomValues(new Uint8Array(6)),
        (x) => alphabet[x % 32],
      ).join("")
    : $("#room").value.toUpperCase().trim();
  if (!/^[A-Z0-9]{6}$/.test(id))
    return netNote("Enter the six characters your friend sent.");
  if (reconnecting && host !== h) return;
  closeLobby();
  const generation = peerGeneration;
  host = h;
  room = id;
  $("#invite").hidden = true;
  netNote(h ? "Creating your room…" : "Looking for your friend…");
  const iceServers = S.stun ? [{ urls: S.stun }] : [];
  if (S.turn)
    iceServers.push({
      urls: S.turn,
      username: S.user,
      credential: $("#secret").value,
    });
  let accepted = false;
  const fail = (msg) => {
    if (generation !== peerGeneration || channel?.readyState === "open") return;
    closeLobby();
    if ($("#invite")) $("#invite").hidden = true;
    netNote(msg);
  };
  try {
    let peer = (broker = new Peer(h ? "uc02-" + room : undefined, {
      config: { iceServers },
    }));
    const timeout = () =>
      fail(
        "Couldn’t connect. Check the code, try manual exchange or configure TURN.",
      );
    waitingTimer = setTimeout(timeout, 20000);
    peer.on("error", (err) =>
      fail(
        err.type === "peer-unavailable"
          ? "Room not found. Check the code or ask for a new one."
          : err.type === "unavailable-id"
            ? "Room taken. Create another room."
            : "Room service unavailable. Try manual exchange below.",
      ),
    );
    function attach(c) {
      if (
        accepted ||
        generation !== peerGeneration ||
        (c.metadata?.protocol !== "uc02" && h)
      ) {
        c.close();
        return;
      }
      accepted = true;
      clearTimeout(waitingTimer);
      waitingTimer = setTimeout(timeout, 23000);
      netNote("Connecting your boards…");
      let adapter = {
        readyState: "connecting",
        send: (s) => c.send(s),
        close: () => c.close(),
      };
      wire(adapter);
      c.on("data", (data) => {
        if (channel === adapter) adapter.onmessage({ data });
      });
      c.on("close", () => {
        adapter.readyState = "closed";
        if (channel === adapter) adapter.onclose?.();
      });
      c.on("error", timeout);
      c.on("open", () => {
        if (generation !== peerGeneration) return c.close();
        clearTimeout(waitingTimer);
        adapter.readyState = "open";
        adapter.onopen();
      });
    }
    peer.on("connection", (c) => (h ? attach(c) : c.close()));
    peer.on("open", () => {
      if (generation !== peerGeneration) return;
      if (!h)
        return attach(
          peer.connect("uc02-" + room, {
            serialization: "raw",
            reliable: true,
            metadata: { protocol: "uc02" },
          }),
        );
      clearTimeout(waitingTimer);
      waitingTimer = setTimeout(
        () => fail("Invite expired. Create a new room."),
        300000,
      );
      roomLink =
        (location.protocol === "file:"
          ? "https://othershindo957.github.io/Ultimate-Chess/"
          : location.href.split("#")[0]) +
        "#join=" +
        room;
      $("#pin").textContent = room;
      $("#invite").hidden = false;
      netNote("Waiting for your friend. This code lasts five minutes.");
    });
  } catch {
    fail("Check your connection settings or use manual exchange.");
  }
}
function openInvite() {
  let invite = new URLSearchParams(location.hash.slice(1));
  if (!invite.has("join")) return;
  room = invite.get("join").toUpperCase();
  if (!/^[A-Z0-9]{6,64}$/.test(room)) return;
  setup(4);
  network();
  if (invite.has("server")) {
    room = invite.get("join");
    $("#wsroom").value = room;
    $("#exchange").parentElement.open = true;
    netNote(
      "Check the server address with your friend before joining. " +
        invite.get("server"),
    );
  } else netNote("Your friend invited you. Press Join room to connect.");
}
