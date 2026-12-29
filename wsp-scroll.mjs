// Scroll steps for the pinned-stage story. Native scrolling only: each scene, as it crosses the middle of the
// viewport, tells the stage which scene is current. The stage keeps the reader's own choices (dial, record).
export function run(stage, { root = document, fullStep } = {}) {
  const scenes = [...root.querySelectorAll(".wsp-scene[data-scene]")];
  let current = null, step = fullStep;   // current is "scene" or "scene/beat"
  root.addEventListener("wsp-change", e => { step = e.detail.step; });   // the reader's own dial setting
  const go = el => {
    const scene = el.dataset.scene, beat = el.dataset.beat, key = beat ? scene + "/" + beat : scene;
    if (key === current) return;
    current = key;
    const state = beat ? { scene, beat } : { scene };
    // The results headline is about full strength. A reader who left the dial at Off would land on "0 / 100"
    // beneath it, so arriving at results with the edit off turns it back to full; any other setting is kept.
    if ((scene === "results" || scene === "measure") && step === 0 && fullStep != null) { step = fullStep; stage.set({ ...state, step }); }
    else stage.set(state);                                    // scene and beat only, so step and record are retained
    document.documentElement.dataset.wspScene = scene;        // hooks for the layout styles
    if (beat) document.documentElement.dataset.wspBeat = beat; else delete document.documentElement.dataset.wspBeat;
    scenes.forEach(s => s.toggleAttribute("data-active", s === el));
  };
  if (!("IntersectionObserver" in window)) return go(scenes[0]);
  const seen = new Map();
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => seen.set(e.target, e.isIntersecting));
    const hit = scenes.filter(s => seen.get(s)).pop();        // the last scene overlapping the middle band
    if (hit) go(hit);
  }, { rootMargin: "-45% 0px -45% 0px" });
  scenes.forEach(s => io.observe(s));
  go(scenes[0]);
}
