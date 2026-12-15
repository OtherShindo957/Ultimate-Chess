let declinedReview = false,
  timeline = [],
  analyst,
  analysisURL,
  reviewIndex = 0,
  reports = [];
function stopReview() {
  analyst?.terminate();
  analyst = null;
}
dialog.addEventListener("close", () => {
  if (!dialog.open) stopReview();
});
function review() {
  stopReview();
  reviewIndex = 0;
  reports = [];
  modal(
    "Move review",
    "<div id=report></div>" +
      row(
        btn("Previous", "stepReview(-1)") +
          btn("Next", "stepReview(1)") +
          btn("Next mistake", "stepReview(0)"),
      ) +
      "<p class=sub>Quick estimate using material and the opponent’s best immediate reply. A deeper search may disagree.</p>",
  );
  analysisURL ??= workerURL(
    atob(engine) +
      "\n" +
      analyzeGame.toString() +
      "\nonmessage=e=>analyzeGame(e.data)",
  );
  let w = (analyst = new Worker(analysisURL));
  w.onmessage = ({ data }) => {
    if (w !== analyst) return;
    reports.push(data);
    paintReview();
    if (reports.length === timeline.length) stopReview();
  };
  w.postMessage(timeline);
  paintReview();
}
function analyzeGame(items) {
  for (let { position: b, move: m } of items) {
    const t = b.t;
    function grade(x) {
      let pos = apply(b, x),
        replies = moves(pos);
      if (!replies.length) return check(pos, -t) ? 10000 : 0;
      if (dead(pos)) return 0;
      let worst = Infinity;
      for (let r of replies) {
        let after = apply(pos, r),
          value = t * score(after);
        if (check(after, t) && !moves(after).length) value = -10000;
        worst = Math.min(worst, value);
      }
      return worst;
    }
    const list = moves(b);
    let best = m,
      high = -Infinity,
      actual = grade(m);
    for (let x of list) {
      let v = grade(x);
      if (v > high) {
        high = v;
        best = x;
      }
    }
    let loss = Math.max(0, high - actual);
    postMessage({
      best,
      loss,
      label:
        actual === 10000
          ? "Checkmate"
          : loss < 0.08
            ? "Best"
            : loss < 0.65
              ? "Good"
              : loss < 1.8
                ? "Inaccuracy"
                : loss < 3.5
                  ? "Mistake"
                  : "Blunder",
    });
  }
}
function stepReview(d) {
  if (d)
    reviewIndex = Math.max(0, Math.min(timeline.length - 1, reviewIndex + d));
  else {
    const i = reports.findIndex((r, i) => i > reviewIndex && r.loss >= 1.8);
    if (i < 0) {
      $("#reviewNote").textContent =
        reports.length === timeline.length
          ? "No more mistakes found."
          : "Still reviewing later moves.";
      return;
    }
    reviewIndex = i;
  }
  paintReview();
}
function moveLabel([i, j, z]) {
  return (
    sq(i) + (z === -1 ? " + " : " → ") + sq(j) + (z > 0 ? " = " + names[z] : "")
  );
}
function paintReview() {
  if (!$("#report")) return;
  const { position: b, move: m } = timeline[reviewIndex],
    r = reports[reviewIndex];
  $("#report").innerHTML =
    "<small>Move " +
    (reviewIndex + 1) +
    " / " +
    timeline.length +
    " · " +
    color(b.t) +
    " · " +
    reports.length +
    " checked</small><h3>" +
    moveLabel(m) +
    " · " +
    (r ? r.label : "Checking…") +
    "</h3><div class=diagram>" +
    b.b
      .map(
        (p, i) =>
          '<div class="' +
          (m.slice(0, 2).includes(i)
            ? "played"
            : r?.best.slice(0, 2).includes(i)
              ? "better"
              : "") +
          '" style="background:' +
          ((X(i) + Y(i)) % 2 ? "#af796c" : "#f0cf96") +
          '">' +
          (p ? pic(p) : "") +
          "</div>",
      )
      .join("") +
    "</div><p id=reviewNote>" +
    (r
      ? r.loss < 0.08
        ? "Your move tied the top result."
        : "Consider " +
          moveLabel(r.best) +
          (r.loss > 1000
            ? " · Checkmate threat"
            : " · about " + r.loss.toFixed(1) + " pawns better")
      : "Evaluating this position…") +
    "</p>";
}
