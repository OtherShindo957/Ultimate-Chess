// Local identities. Owner proof is pinned to the private encrypted file.
let identity = "",
  slot = "uc01",
  owner = false;
const ownerDigest =
  "21ac5fe3bc32b1522f525bbb7da8d3e3ff52e33bd27499e11ff84f40891b2662";
const hex = (b) =>
  Array.from(new Uint8Array(b), (v) => v.toString(16).padStart(2, "0")).join(
    "",
  );
async function passwordBytes(pass, salt) {
  const source = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(pass),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  return crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations: 600000, hash: "SHA-256" },
    source,
    256,
  );
}
function accounts() {
  if (phase !== "home") return;
  if (identity)
    return modal(
      "Account",
      banner() +
        "<p>Progress stays in this browser.</p>" +
        btn("Sign out", "switchProfile('')"),
    );
  modal(
    "Account",
    '<p>New accounts start with a copy of your guest progress on this device. Sign in again after reopening the game.</p><form id=login><label>Username<input id=loginName autocomplete=username maxlength=20 required></label><label>Password<input type=password id=loginPassword autocomplete=current-password maxlength=128 required></label><details id=ownerPanel><summary>Owner file</summary>First Shindo sign-in on this browser only.<input id=keyfile type=file accept=".ucowner"></details><p id=loginNote role=status></p><button class=primary>Sign in</button> <button value=create>Create account</button></form>',
  );
  $("#loginName").oninput = (e) => {
    $("#ownerPanel").open =
      e.target.value.trim().toLowerCase() === "shindo" &&
      !localStorage.getItem("uc.owner");
  };
  $("#login").onsubmit = (e) => {
    e.preventDefault();
    authenticate(e.submitter?.value === "create");
  };
}
async function authenticate(create) {
  const note = $("#loginNote"),
    form = $("#login"),
    name = $("#loginName").value.trim(),
    id = name.toLowerCase(),
    pass = $("#loginPassword").value,
    authKey = "uc.auth." + id;
  if (!/^[a-z0-9_]{3,20}$/i.test(name) || pass.length < 8) {
    note.textContent =
      "Use 3–20 letters, digits or underscores and at least 8 password characters.";
    return;
  }
  if (!crypto.subtle) {
    note.textContent = "Open the HTTPS site to sign in.";
    return;
  }
  if (form.dataset.busy) return;
  form.dataset.busy = "1";
  note.textContent = "Checking…";
  try {
    let display = name;
    if (id === "shindo") {
      if (create) throw Error("That name is reserved. Use Sign in.");
      const file = $("#keyfile").files[0];
      if (file && file.size > 2048)
        throw Error("Choose the original owner file.");
      const data = file
        ? new Uint8Array(await file.arrayBuffer())
        : Uint8Array.from(atob(localStorage.getItem("uc.owner") || ""), (x) =>
            x.charCodeAt(0),
          );
      if (hex(await crypto.subtle.digest("SHA-256", data)) !== ownerDigest)
        throw Error("Choose your private .ucowner file.");
      const key = await crypto.subtle.importKey(
        "raw",
        await passwordBytes(pass, data.slice(0, 16)),
        "AES-GCM",
        false,
        ["decrypt"],
      );
      const decrypted = await crypto.subtle.decrypt(
        { name: "AES-GCM", iv: data.slice(16, 28) },
        key,
        data.slice(28),
      );
      const proof = JSON.parse(new TextDecoder().decode(decrypted));
      if (proof.name !== "Shindo" || proof.password !== pass) throw 0;
      display = proof.name;
      localStorage.setItem("uc.owner", btoa(String.fromCharCode(...data)));
    } else {
      let record = JSON.parse(localStorage.getItem(authKey) || "null");
      if (create && record)
        throw Error("That username is taken on this browser.");
      if (!record && !create)
        throw Error("No account with this name on this device.");
      let salt = record
        ? Uint8Array.from(record.salt)
        : crypto.getRandomValues(new Uint8Array(16));
      const digest = hex(await passwordBytes(pass, salt));
      if (create) {
        if (localStorage.getItem(authKey)) throw Error("Name already in use.");
        localStorage.setItem(
          authKey,
          JSON.stringify({ name, salt: [...salt], digest }),
        );
      } else {
        if (record.digest !== digest) throw 0;
        display = record.name;
      }
    }
    if (form.isConnected && dialog.open) {
      form.reset();
      switchProfile(display, create);
    }
  } catch (e) {
    note.textContent =
      e?.constructor === Error
        ? e.message
        : "Sign-in failed. Check the password and file.";
  } finally {
    delete form.dataset.busy;
  }
}
function switchProfile(name, copy = false) {
  save();
  identity = name;
  owner = name === "Shindo";
  slot = name ? "uc.save." + name.toLowerCase() : "uc01";
  const fresh = {
    xp: 0,
    history: [],
    ratings: {},
    scenes: [],
    stars: {},
    presets: [],
    best: 0,
  };
  D = {
    ...fresh,
    ...(copy
      ? structuredClone(D)
      : JSON.parse(localStorage.getItem(slot) || "{}")),
  };
  S = D.settings = { ...defaults, ...D.settings };
  if (name) S.name = name;
  if (owner && !D.banner) D.banner = "Crown";
  save();
  home();
}
const banners = {
  Dusk: [0, "#583866", "#ffd993"],
  Lagoon: [0, "#14506b", "#91fff1"],
  Ember: [50, "#813347", "#ffd887"],
  Grove: [150, "#154e40", "#d9f896"],
  Aurora: [300, "#352d82", "#f0b9ff"],
  Crown: [Infinity, "#4e255b", "#ffd35b"],
};
const allowedBanner = (k) =>
  Object.hasOwn(banners, k) && (owner || D.xp >= banners[k][0]);
function banner() {
  let k = allowedBanner(D.banner) ? D.banner : "Dusk",
    [, bg, fg] = banners[k],
    icon = owner ? 20 : [1, 2, 3, 4, 5, 6].includes(D.emblem) ? D.emblem : 2;
  return (
    '<div class=flag style="--cloth:' +
    bg +
    ";--trim:" +
    fg +
    '">' +
    pic(icon) +
    "<div>" +
    esc(identity || S.name) +
    (owner ? " ◆ Owner" : "") +
    "<span class=sub>Level " +
    (1 + Math.floor(D.xp / 100)) +
    " · " +
    (D.xp % 100) +
    ' / 100 XP</span><progress max=100 value="' +
    (D.xp % 100) +
    '"></progress></div></div>'
  );
}
function tailor() {
  modal(
    "Player banner",
    banner() +
      row(
        Object.keys(banners)
          .filter((k) => k !== "Crown" || owner)
          .map((k) =>
            allowedBanner(k)
              ? btn(
                  k,
                  "D.banner='" + k + "';customize()",
                  D.banner === k ? "active" : "",
                )
              : "<small>" + k + " · " + banners[k][0] + " XP</small>",
          )
          .join(""),
      ) +
      (owner
        ? ""
        : "<h3>Emblem</h3>" +
          row(
            [1, 2, 3, 4, 5, 6]
              .map((p) => btn(names[p], "D.emblem=" + p + ";customize()"))
              .join(""),
          )),
  );
}
function customize() {
  save();
  home();
  tailor();
}
function dateKey() {
  return new Date().toISOString().slice(0, 10);
}
function awardMatch(result) {
  const day = dateKey();
  if (D.day !== day) {
    D.day = day;
    D.daily = {};
  }
  D.daily ??= {};
  D.streak = result === "Win" ? (Number(D.streak) || 0) + 1 : 0;
  D.record = Math.max(Number(D.record) || 0, D.streak);
  let earned =
    historyLog.length >= 2 || result === "Win"
      ? result === "Win"
        ? 40
        : 15
      : 0;
  if (historyLog.length >= 6 && !D.daily.play) {
    D.daily.play = true;
    earned += 25;
  }
  if (result === "Win" && historyLog.length >= 6 && !D.daily.win) {
    D.daily.win = true;
    earned += 40;
  }
  if (
    mode === 0 &&
    historyLog.length >= 6 &&
    prepLog.some((x) => !x[2]) &&
    !D.daily.fuse
  ) {
    D.daily.fuse = true;
    earned += 20;
  }
  D.xp += earned;
  return earned;
}
function missions() {
  const today = D.day === dateKey() ? D.daily || {} : {};
  return (
    "<h3>Today · extra XP</h3>" +
    [
      ["play", "Finish a match", 25],
      ["fuse", "Finish with a fused army", 20],
      ["win", "Win a match", 40],
    ]
      .map(([id, label, n]) => (today[id] ? "◆ " : "◇ ") + label + " +" + n)
      .join("<br>") +
    "<p>At least six moves per game. Resets at midnight UTC.</p>Win streak " +
    (Number(D.streak) || 0) +
    " · Best " +
    (Number(D.record) || 0)
  );
}
