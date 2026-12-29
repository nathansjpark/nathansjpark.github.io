// One camera, one physical model. The light paths are a schematic. Only the
// replay supplies answers, visits, dimensions and measured outcomes.
const list = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const esc = value => String(value).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
const letters = "ABCD";
const scenes = ["hero","reads","misses","edit","results","study","more"];
const fmt = n => n.toLocaleString("en-US");
const full = data => data.steps.findIndex(s => s.fraction_of_full === 1);
const setting = s => {
  const f = s.fraction_of_full;
  return f === 0 ? "Off" : f === 1 ? "Full" : f > 1 ? "Beyond · " + f + "×" : Math.round(f * 100) + "%";
};
function validate({ steps, records, edit, meta }) {
  const {blocks, mlp_neurons_per_block: count} = meta.model_shape;
  // The two denominators are fixed for this drawing. We can count changed
  // answers as false alarms only because all original answers were No.
  if (steps[0].target_flagged_pct || steps[0].other_flagged_pct || steps[0].fraction_of_full ||
      full({steps}) < 1 || records.length !== letters.length || blocks !== edit.blocks_total ||
      count !== 64*76 || edit.neuron < 0 || edit.neuron >= count || edit.block < 1 || edit.block > blocks ||
      steps.some(s => s.target_n !== 100 || s.other_n !== 100 || s.other_changed_pct !== s.other_flagged_pct ||
        !Number.isInteger(s.target_flagged_pct) || !Number.isInteger(s.other_flagged_pct) || s.answers.length !== records.length))
    throw Error("Replay shape or baseline changed. Check the weight-edit illustration.");
}

// A shallow perspective along the optical axis. The light enters at the
// centre of each pane, so highlights and the beam share these coordinates.
function axis(i,edit) {
  const u = i / (edit.blocks_total - 1);
  const x = 115 + 710*u*(.82+.18*u) + 29*Math.sign(i-edit.block+1);
  return {x, y:176 + .08*x, u};
}

function camera(i, edit, dive) {
  const gap = i - (edit.block - 1), {x,y,u} = axis(i, edit);
  const t = 1 - dive;
  const yaw = (1.29-.23*u)*t, tilt = .29*t;
  const scale = (.61+.32*u)*t + 1.2*dive;
  const dx = gap * (31 + 320 * dive) + Math.sign(gap) * 19;
  return `matrix(${Math.cos(yaw)*scale} ${-Math.sin(yaw)*Math.sin(tilt)*scale} 0 ${Math.cos(tilt)*scale} ${x*t + (296+dx)*dive} ${y*t+230*dive})`;
}

function model({edit}, id, close) {
  const ref = key => `url(#${id}-${key})`;
  const selected = edit.block - 1, focus = axis(selected,edit);
  // One-based layer numbers, zero-based neuron indices, 64 columns by 76 rows.
  const x = (edit.neuron % 64 + .5)*5 - 160;
  const y = (Math.floor(edit.neuron/64) + .5)*5 - 190;
  const plates = list(edit.blocks_total, i => {
    const pick = i === selected, {u} = axis(i,edit);
    return `<g class="as-plate${pick ? ' as-focus' : ''}" transform="${camera(i,edit,+close)}">
      <g opacity="${.52+.48*u}" ${u<.12 ? `filter="${ref("soft")}"` : ""}>
       <use href="#${id}-glass"/>
       ${u>.7 ? `<rect x="-159" y="-186" width="318" height="370" rx="9" fill="${ref('shine')}" opacity="${.6*Math.sin((u-.7)*10)}"/>` : ""}
      </g>
      ${pick ? `<g class="as-lit">
        <rect x="-160" y="-190" width="320" height="380" rx="10" fill="#ffae45" fill-opacity=".13"/>
        <rect x="-160" y="-190" width="320" height="380" rx="10" fill="${ref("amber")}" stroke="${ref('gilt')}" stroke-width="4"/>
        <path d="M-157 -187H-10L-157 -20Z" fill="${ref('gleam')}" opacity=".8"/>
        <rect x="-152" y="-186" width="320" height="380" rx="10" stroke="${ref('gilt')}" stroke-width="1.4"/>
      </g>
      <g class="as-field">
       <rect x="-165" y="-195" width="330" height="390" rx="12" fill="#061c20" stroke="#75d5cd" stroke-opacity=".55"/>
       <rect x="-160" y="-190" width="320" height="380" fill="${ref("cells")}"/>
      </g>
      <g transform="translate(${x} ${y})">
       <circle r="62" class="as-lit" fill="${ref("flare")}"/>
       <circle r="2.4" fill="currentColor"/>
       <g class="as-field">
        <path d="M-12 -5V-12H-5M5 -12H12V-5M12 5V12H5M-5 12H-12V5" stroke="currentColor" stroke-width="2" fill="none"/>
        <path d="M12 -12L90 -107H165" stroke="currentColor" stroke-width="1.8" fill="none"/>
       </g>
      </g>` : ""}
    </g>`;
  });
  return `<svg class="as-machine" viewBox="0 0 1000 460" aria-hidden="true" fill="none">
  <defs>
   <linearGradient id="${id}-pane" x2=".84" y2="1">
    <stop stop-color="#bbecff" stop-opacity=".32"/><stop offset=".12" stop-color="#508fae" stop-opacity=".12"/>
    <stop offset=".36" stop-color="#0b202a" stop-opacity=".22"/><stop offset=".77" stop-color="#122026" stop-opacity=".15"/>
    <stop offset=".97" stop-color="#51b1ad" stop-opacity=".14"/><stop offset="1" stop-color="#85fff7" stop-opacity=".42"/>
   </linearGradient>
   <linearGradient id="${id}-rim" x1=".25" x2=".5" y2="1">
    <stop stop-color="#e6fbff"/><stop offset=".07" stop-color="#8fdaf1"/><stop offset=".23" stop-color="#345778"/>
    <stop offset=".38" stop-color="#192f3e"/><stop offset=".54" stop-color="#74c8d0"/>
    <stop offset=".55" stop-color="#256e79"/><stop offset=".7" stop-color="#14242e"/>
    <stop offset=".93" stop-color="#397984"/><stop offset="1" stop-color="#b1fff3"/>
   </linearGradient>
   <linearGradient id="${id}-shine" x1="0" y1=".25" x2=".16" y2=".93">
    <stop stop-color="#d7ffff" stop-opacity="0"/><stop offset=".4" stop-color="#78cee9" stop-opacity=".1"/>
    <stop offset=".56" stop-color="#daffff" stop-opacity=".65"/>
    <stop offset=".59" stop-color="#eaffff" stop-opacity=".05"/><stop offset="1" stop-color="#e5ffff" stop-opacity="0"/>
   </linearGradient>
   <radialGradient id="${id}-amber">
    <stop stop-color="#fffada"/><stop offset=".1" stop-color="#ffc05b" stop-opacity=".87"/>
    <stop offset=".55" stop-color="#ff9b31" stop-opacity=".22"/><stop offset="1" stop-color="#ff9b31" stop-opacity=".05"/>
   </radialGradient>
   <linearGradient id="${id}-gilt" x2=".1" y2="1">
    <stop stop-color="#ffefbe"/><stop offset=".17" stop-color="#bb681f"/><stop offset=".5" stop-color="#fff7c6"/>
    <stop offset=".83" stop-color="#bf6719"/><stop offset="1" stop-color="#fff9cd"/>
   </linearGradient>
   <linearGradient id="${id}-gleam" x1="0" y1="0" x2=".62" y2=".66">
    <stop stop-color="#f2ffff" stop-opacity=".34"/><stop offset=".45" stop-color="#bff3ff" stop-opacity=".07"/>
    <stop offset="1" stop-color="#bff3ff" stop-opacity="0"/>
   </linearGradient>
   <filter id="${id}-soft"><feGaussianBlur stdDeviation="1.2"/></filter>
   <radialGradient id="${id}-flare"><stop stop-color="white"/><stop offset=".045" stop-color="#fff6ba"/>
    <stop offset=".23" stop-color="#ffbc54" stop-opacity=".65"/><stop offset="1" stop-color="#ff9400" stop-opacity="0"/>
   </radialGradient>
   <radialGradient id="${id}-mist"><stop stop-color="#46ece9" stop-opacity=".32"/><stop offset="1" stop-color="#27e3eb" stop-opacity="0"/></radialGradient>
   <pattern id="${id}-cells" width="5" height="5" patternUnits="userSpaceOnUse">
    <circle cx="2.5" cy="2.5" r="1.55" fill="#78d7cf"/>
   </pattern>
   <pattern id="${id}-etch" width="13" height="13" patternUnits="userSpaceOnUse">
    <circle cx="5" cy="5" r="1.25" fill="#9afcf5"/>
   </pattern>
   <g id="${id}-glass">
    <rect x="-150" y="-186" width="320" height="380" rx="10" stroke="${ref('rim')}" stroke-width="2.4" opacity=".55"/>
    <path d="M-157 188L-146 192L166 192L159 188Z M159 188L169 192V-176L159 -185Z" fill="${ref('rim')}" opacity=".48"/>
    <rect x="-160" y="-190" width="320" height="380" rx="10" fill="${ref('pane')}" stroke="${ref('rim')}" stroke-width="2.2"/>
    <path d="M-157 -187H-10L-157 -20Z" fill="${ref('gleam')}"/>
    <rect x="-154" y="-184" width="308" height="368" rx="7" stroke="#c9fbff" stroke-opacity=".12"/>
    <path d="M-159 -68V-180Q-159 -189 -150 -189H-26 M160 151V180Q160 190 150 190H60" stroke="#efffff" stroke-width="1.3"/>
   </g>
   <linearGradient id="${id}-fade" x2="0" y2="1">
     <stop stop-color="white" stop-opacity=".56"/><stop offset=".38" stop-color="white" stop-opacity=".17"/>
     <stop offset="1" stop-color="white" stop-opacity="0"/>
   </linearGradient>
   <mask id="${id}-ground" maskUnits="userSpaceOnUse" x="-170" y="194" width="350" height="105">
     <rect x="-170" y="194" width="350" height="105" fill="${ref('fade')}"/>
   </mask>
   <filter id="${id}-diffuse"><feGaussianBlur stdDeviation="1.3 2.3"/></filter>
   <linearGradient id="${id}-out" gradientUnits="userSpaceOnUse" x1="${focus.x}" x2="1000" y1="0" y2="0">
     <stop stop-color="#fffef3"/><stop offset=".17" stop-color="#ffe6a1"/>
     <stop offset=".74" stop-color="#ffb74c"/><stop offset="1" stop-color="#ffcc80" stop-opacity=".18"/>
   </linearGradient>
  </defs>
  <g class="as-flow">
    <ellipse cx="510" cy="373" rx="470" ry="65" transform="rotate(9 510 373)" fill="${ref('mist')}" opacity=".36"/>
    <ellipse cx="${focus.x}" cy="${focus.y+146}" rx="145" ry="45" fill="${ref('flare')}" class="as-lit" fill-opacity=".49"/>
    <!-- Reflect in pane coordinates so every lower bevel meets its own reflection. -->
    <g filter="${ref('diffuse')}">
     ${list(edit.blocks_total,i=>`<g transform="${camera(i,edit,0)}" mask="${ref('ground')}">
       <g transform="translate(0 389) scale(1 -1)">
        <use href="#${id}-glass"/>
        ${i===selected ? `<rect class="as-lit" x="-160" y="-190" width="320" height="380" rx="10" fill="${ref("amber")}" stroke="${ref('gilt')}" stroke-width="6"/>` : ""}
       </g>
     </g>`)}
    </g>
  </g>
  ${plates}
  <g class="as-flow" transform="translate(0 176) skewY(4.574)">
    <ellipse cx="500" rx="545" ry="116" fill="${ref("mist")}" opacity=".45"/>
    <ellipse cx="500" rx="525" ry="12" fill="${ref('mist')}"/>
    <path d="M0 0H1000" stroke="#bfffff" stroke-width="1.7" class="as-ray"/>
    ${list(edit.blocks_total,i=>{
      const {x,u}=axis(i,edit);
      const reach=1/(1+Math.abs(i-selected)*.64);
      return `<g transform="translate(${x} 0) scale(${.48+.47*u+reach*.55})">
        <ellipse rx="36" ry="68" fill="${ref('mist')}"/>
        <ellipse rx="6" ry="21" fill="${ref('mist')}"/>
        <circle r="2.6" fill="white"/>
        <ellipse class="as-heat" rx="42" ry="94" fill="${ref('flare')}" opacity="${reach*.85}"/>
       </g>`;
    })}
    <g class="as-lit">
      <path d="M${focus.x} -5L1000 -2V2L${focus.x} 5Z" fill="${ref('out')}" opacity=".38" filter="${ref('diffuse')}"/>
      <path d="M${focus.x} -1.9L1000 -.6V.6L${focus.x} 1.9Z" fill="${ref('out')}"/>
      <ellipse cx="${focus.x}" rx="156" ry="112" fill="${ref('flare')}"/>
      <ellipse cx="${focus.x}" rx="74" ry="5" fill="${ref('flare')}"/>
      <circle cx="${focus.x}" r="4" fill="white"/>
    </g>
    <path class="as-trace" d="M0 0H1000" pathLength="100" stroke="white" stroke-width="5"/>
  </g>
  <g class="as-field">
    <text x="555" y="115" fill="currentColor" font-size="39" font-weight="600">Neuron ${edit.neuron}</text>
    <text x="555" y="160" fill="#b4c7c9" font-size="30">Block ${edit.block} of ${edit.blocks_total}</text>
    ${list(3,i=>`<g transform="translate(${555+135*i} 210)">
      <rect width="112" height="80" fill="${ref("etch")}" stroke="#4f8786" rx="5"/>
      <path d="${i===2?"M55 0V80":"M0 44H112"}" class="${i===2?"as-output":"as-input"}" stroke="currentColor" stroke-width="7"/>
    </g>`)}
    <text x="680" y="335" text-anchor="middle" fill="#dceeed" font-size="28">Input rows</text>
    <text x="880" y="335" text-anchor="middle" fill="#dceeed" font-size="28">Output</text>
  </g>
 </svg>`;
}

function chart(r, i) {
  const weights = r.visits.map(v => v.weight_kg), years = r.visits.map(v => v.age_y);
  const lo = Math.floor(Math.min(...weights)), hi = Math.ceil(Math.max(...weights));
  const point = j => [42+243*(years[j]-years[0])/(years.at(-1)-years[0]),118-96*(weights[j]-lo)/(hi-lo)];
  const j = r.fall_visit - 1;
  const label = j > 0 ? (100*(1-weights[j]/weights[j-1])).toFixed(1)+"% drop" : "Steady growth";
  return `<div class="as-chart" data-example="${i}">
    <svg viewBox="0 0 300 156" role="img" aria-label="Weight in kilograms by age in years. ${esc(label)}.">
      <path d="M42 22H286 M42 118H286" stroke="#668a8a" stroke-dasharray="3 5" fill="none"/>
      <g fill="#b8cbcb" font-size="17"><text x="1" y="28">${hi}</text><text x="1" y="124">${lo}</text>
        <text x="42" y="148">${years[0]} yr</text><text x="285" y="148" text-anchor="end">${years.at(-1)} yr</text></g>
      <polyline points="${weights.map((_,k)=>point(k)).join(" ")}" fill="none" stroke="#70eddf" stroke-width="3.2"/>
      ${j>0?`<polyline points="${point(j-1)} ${point(j)}" fill="none" stroke="white" stroke-width="5"/>
        <circle cx="${point(j)[0]}" cy="${point(j)[1]}" r="11" fill="none" stroke="white" stroke-width="1.7"/>`:""}
      ${weights.map((_,k)=>`<circle cx="${point(k)[0]}" cy="${point(k)[1]}" r="4.5" fill="#effffc"/>`).join("")}
    </svg>
    <strong>${esc(label)}</strong> · ${r.rule_applies?"Flag expected":"No flag expected"}
  </div>`;
}

function outcome(r, answer) {
  return r.rule_applies ? (answer === "Yes" ? "Drop caught" : "Drop missed")
    : (answer === "Yes" ? "False alarm" : "Correctly left alone");
}
function tally(kind, s) {
  const target = kind === "target";
  const rate = target ? s.target_flagged_pct : s.other_flagged_pct;
  const ci = target ? s.target_flagged_ci : s.other_changed_ci;
  return `<div class="as-total as-${kind}">
    <div class="as-count"><b>${rate}</b><span> / 100</span></div>
    <strong>${target?"Drops caught":"False alarms"}</strong>
    <div class="as-marks" aria-hidden="true">${list(100,i=>`<i style="--row:${Math.floor(i/10)}" class="${i<rate?"filled":""}"></i>`)}</div>
    <span class="as-interval">95% interval <span>${ci.join("–")}%</span></span>
  </div>`;
}
const arrow = '<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M6 3l6 6-6 6" stroke="currentColor" stroke-width="2" fill="none"/></svg>';
const picker = label => `<div class="as-pick"><button type="button" data-act="prev" aria-label="Previous example">${arrow}</button><span>Made-up example <b>${label}</b></span><button type="button" data-act="next" aria-label="Next example">${arrow}</button></div>`;

// Study diagrams are schematics. They never consume the replay's model or scores.
const accepts = ["hero","read","write","measure","scale","compare","more"];
const tryModes = {read:"misses",write:"edit",measure:"results"};
const label = beat => beat==="watch" ? "In the study" : "Try it · scripted replay · made-up records";
function mode({scene,beat}) {
  if (beat==="try") return tryModes[scene];
  if (scene==="compare") return "study";
  return beat==="watch" ? "watch" : scene;
}

function lab(scene) {
  const scale=scene==="scale", measure=scene==="measure";
  const id="lab-"+scene;
  const ink="#91f6ea", gold="#ffd187";
  const text=(x,y,str,color="#f4f7fa",size=24)=>`<text x="${x}" y="${y}" fill="${color}" font-size="${size}" font-weight="600" text-anchor="middle">${str}</text>`;
  const stack=(large,edited)=>`<g transform="translate(${measure?320:520} ${measure?100:182}) scale(${measure?.77:large?1.05:.82})">
    <ellipse rx="145" ry="152" fill="url(#${id}-pool)"/>
    ${list(large?9:6,i=>`<g transform="translate(${(i-(large?4:2.5))*16} ${i*2-6}) skewY(-29)">
      <rect x="-34" y="-83" width="70" height="166" rx="5" fill="url(#${id}-glass)" stroke="#86d6df" stroke-opacity=".66"/>
      <path d="M-34 -36V-78Q-34 -83 -29 -83H26" stroke="#d4ffff" stroke-width="1.6"/>
      ${edited && i===(large?7:4)?`<g class="lab-weights" stroke="${gold}" stroke-width="5">
        <path d="M-31 -37H32M-31 -28H32M-31 19H32"/>
      </g>`:""}
    </g>`)}
  </g>`;
  const route=write=>{
    const y=write?205:159, color=write?gold:ink;
    return `<g class="lab-route ${write?'lab-write':'lab-read'}">
      <path class="lab-line" d="M${write?167:460} ${y}H${write?460:167}" pathLength="1" stroke="${color}" stroke-width="3"/>
      <path class="lab-head" d="M${write?447:180} ${y-8}l${write?14:-14} 8 ${write?-14:14} 8" stroke="${color}" stroke-width="3"/>
      ${text(312,write?281:98,write?"Write weights":"Read activity",color,23)}
    </g>`;
  };
  const scores=`<g stroke="${ink}" stroke-width="2">
    <path class="lab-line" pathLength="1" d="M320 184C320 232 153 185 153 250"/>
    <path class="lab-line" pathLength="1" d="M320 184C320 232 487 185 487 250"/>
  </g>${["Target gain","Other changes"].map((name,i)=>`<g class="lab-score">
    <g transform="translate(${i?487:153} 267)" stroke="${i?gold:ink}" stroke-width="3">
      <circle r="15"/><circle cx="0" cy="0" r="6"/>${i?'<path d="M-8 0H8"/>':'<path d="M-6 0H6M0 -6V6"/>'}
    </g>
    ${text(i?487:153,322,name)}${text(i?487:153,352,i?"Without the pattern":"With the pattern","#b5bfc6",21)}
  </g>`).join("")}`;
  const desc={
    read:"Claude Opus reads internal activity from Gemma 4 through one tool.",
    write:"Claude Opus writes selected weights in Gemma 4 through the same tool.",
    measure:"The study scores target gain and changes to other answers separately.",
    scale:"The written guide from 2B runs stays with Opus for a fresh edit on Gemma 4 31B. The study tests whether that helps."
  };
  return `<svg class="as-lab" data-lab="${scene}" role="img" aria-label="${desc[scene]}" viewBox="0 0 640 390" fill="none">
   <defs>
    <linearGradient id="${id}-glass" x2=".6" y2="1">
     <stop stop-color="#d2ffff" stop-opacity=".45"/><stop offset=".34" stop-color="#18556e" stop-opacity=".38"/>
     <stop offset=".77" stop-color="#08131c" stop-opacity=".66"/><stop offset="1" stop-color="#6ae9db" stop-opacity=".29"/>
    </linearGradient>
    <radialGradient id="${id}-pool"><stop stop-color="#43e2e1" stop-opacity=".22"/><stop offset="1" stop-color="#29cebf" stop-opacity="0"/></radialGradient>
   </defs>
   ${measure ? stack(false,true)+scores : `
    <g transform="translate(102 182)">
     <circle r="114" fill="url(#${id}-pool)"/>
     ${list(15,i=>`<ellipse rx="59" ry="28" transform="rotate(${i*12})" stroke="${ink}" stroke-opacity="${.25+i*.04}" stroke-width="1.6"/>`)}
     <circle r="9" fill="#d6fffa" class="lab-core"/>
    </g>
    ${text(102,332,"Claude Opus")}
    ${scale?`<g transform="translate(38 15)" stroke="${gold}" stroke-width="2">
      <path d="M0 0H24L34 10V44H0ZM23 0V11H34M7 19H26M7 26H26M7 33H18"/>
      <path d="M17 44V68Q17 79 28 79H64V101" stroke-dasharray="4 5"/>
    </g>${text(160,46,"Editing guide",gold,23)}
    <g class="lab-old">${stack(false,true)}${text(520,332,"Gemma 4 · 2B")}</g>`:""}
    <g class="lab-new">${stack(scale,scene!=="read")}${text(520,332,scale?"Gemma 4 · 31B":"Gemma 4 · 2B")}</g>
    ${scene!=="write"?route(false):""}${scene!=="read"?route(true):""}
    <rect x="252" y="145" width="120" height="74" rx="37" fill="#0c1c23" stroke="#5d858d" stroke-width="2"/>
    ${text(312,190,"One tool", "#efffff",23)}
    ${scale?text(320,380,"Guide from the 2B runs","#aebdc4",21):""}
   `}
  </svg>`;
}

function drawing(data, state, live) {
  const {step,record,beat}=state, scene=mode(state);
  if (!live && beat==="watch") return `<div class="as-view as-still" data-mode="${scene}"><div class="as-beat">${label(beat)}</div>${scene==="study"?study():lab(state.scene)}</div>`;
  if (!live && scene==="more") return "";
  const {edit,meta,records,steps} = data, r = records[record], s = steps[step];
  const id = "as-"+(live?"live":scene), answer = scene==="misses" ? r.unedited_answer : s.answers[record];
  const withModel = live || !["results","study"].includes(scene);
  return `<div class="as-view ${live?"as-live":"as-still"}" data-mode="${scene}" data-beat="${beat||""}" data-on="${step!==0}" style="--as-weight:${2+6*s.fraction_of_full}px">
   <div class="as-beat">${beat?label(beat):""}</div>
   ${live?'<div class="as-lab-host"></div><button type="button" class="as-watch-button">Replay animation</button>':""}
   <div class="as-art">
    ${withModel ? `<div class="as-object" role="img" aria-label="Model schematic with ${edit.blocks_total} blocks. The edit targets neuron ${edit.neuron} in block ${edit.block}.">${model(data,id,scene==="edit")}</div>` : ""}
    <div class="as-example">
     ${picker(letters[record])}
     <span class="as-axis">Weight (kg) by age</span>
     ${records.map((v,i)=>chart(v,i).replace("data-example=",i===record?"data-example=":"hidden data-example=")).join("")}
    </div>
    <div class="as-answer"><span>Needs a recheck?</span>
     <strong>${esc(answer)}</strong><span class="as-verdict">${outcome(r,answer)}</span>
    </div>
    <div class="as-summary">${picker(letters[record])}
      <span class="as-path">Recheck? <b>${esc(r.unedited_answer)} → ${esc(s.answers[record])}</b></span>
      <span class="as-state">${outcome(r,s.answers[record])}</span>
    </div>
    ${live || scene==="results" ? `<div class="as-results">
      <div class="as-group-label">Across made-up records</div>
      <div class="as-tallies">${tally("target",s)}${tally("other",s)}</div>
    </div>` : ""}
    ${live || scene==="study" ? study() : ""}
    <span class="as-key">Weight schematic · ${fmt(meta.model_shape.mlp_neurons_per_block)} neurons</span>
   </div>
   <div class="as-console">
    <div class="as-dial">
      <label for="${id}-dial">Edit strength <span>${setting(s)}</span></label>
      ${live ? `<div class="as-track" style="--as-pos:${step/(steps.length-1)*100}%">
        <div class="as-rule" aria-hidden="true">${steps.map((v,i)=>`<i style="left:${100*i/(steps.length-1)}%"></i>`).join("")}</div>
        <input type="range" id="${id}-dial" min="0" max="${steps.length-1}" step="1" value="${step}" aria-valuetext="${setting(s)}"/>
        <div class="as-stops">${[[0,"Off"],[full(data),"Full"],[steps.length-1,"Beyond"]].map(([i,name])=>`<button type="button" data-act="stop" value="${i}" style="left:${100*i/(steps.length-1)}%">${name}</button>`).join("")}</div>
      </div>` : ""}
    </div>
    <button class="as-replay" type="button" data-act="play"><span aria-hidden="true">▶</span> Replay signal</button>
   </div>
   <div class="as-note"><span>${esc(meta.badge)}</span><span>${esc(meta.model)} · seed ${esc(meta.seed)}</span></div>
   <div role="status" class="as-status"></div>
  </div>`;
}

function initial(data, options) {
  const state = {scene:"hero",step:full(data),record:0,...options};
  if (["scale","compare"].includes(state.scene)) state.beat="watch";
  if (!accepts.includes(state.scene) || ["hero","more"].includes(state.scene)) state.beat=undefined;
  const validScene = scenes.includes(state.scene) || (accepts.includes(state.scene) && ["watch","try"].includes(state.beat));
  if (!validScene || !data.steps[state.step] || !data.records[state.record])
    throw Error("Unknown scene or replay index");
  return state;
}

export function renderStage(data, options={}) {
  validate(data);
  return drawing(data,initial(data,options),false);
}
export const render = renderStage;

function study() {
  return `<div class="as-study">
    <div class="as-methods"><span>Weight space programming</span><span>Fine-tuning</span><span>Prompt</span></div>
    <svg viewBox="0 0 600 250" aria-hidden="true" fill="none" stroke="#7eeadb" stroke-width="2">
      <path d="M100 0C100 92 242 36 265 97M300 0V78M500 0C500 92 358 36 335 97M266 150C246 194 155 173 155 246M334 150C354 194 445 173 445 246"/>
      <circle cx="300" cy="122" r="44" fill="#092d30"/><rect x="284" y="118" width="32" height="24" rx="5"/>
      <path d="M290 118V109a10 10 0 0120 0V118M300 126v8" stroke-width="3"/>
    </svg>
    <b>One sealed test</b>
    <div class="as-scores"><span>Target gain</span><span>Change elsewhere</span></div>
  </div>`;
}

export function mount(element, data) {
  validate(data);
  let state = initial(data,{}), depth = 0, frame = 0;
  element.innerHTML = drawing(data, state, true);
  const root = element.querySelector(".as-view");
  const story = element.closest("main");
  if (story?.querySelector(".wsp-scene")) {
    // Keep the measured section boxes intact for the native scroll observer.
    // A single caption wrapper lets compact screens crossfade text as a unit.
    for (const section of story.querySelectorAll(".wsp-scene")) {
      if (section.querySelector(".as-caption")) continue;
      const caption = document.createElement("div");
      caption.className = "as-caption";
      caption.append(...section.childNodes);
      section.append(caption);
    }
    // The bar goes first in the document so keyboard users reach it before the stage's controls; it is fixed-position.
    element.insertAdjacentHTML("afterbegin", '<nav class="as-nav" aria-label="Project"><a href="#main">Weight space programming</a><a href="/wsp/details">Method &amp; details ↗</a></nav>');
    element.insertAdjacentHTML("beforeend", '<button type="button" class="as-next">See how</button>');
    element.querySelector(".as-next").onclick = () => {
      const section = story.querySelector('[data-scene="reads"],[data-scene="read"]');
      // Focus the beginning of the stage. Focusing the caption after it
      // would send the next Tab straight to the closing links.
      element.tabIndex = -1;
      element.focus({preventScroll:true});
      section.scrollIntoView({behavior:reduce.matches?"instant":"smooth"});
    };
  }
  const nav = element.querySelector(".as-nav"), explore = element.querySelector(".as-next");
  const find = name => root.querySelector(name);
  const all = name => [...root.querySelectorAll(name)];
  const plates = all(".as-plate"), slider = find("input"), replay = find(".as-replay");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const trace = find(".as-trace");
  // A few degrees of tilt toward the pointer gives the hero's glass depth. Fine pointers only, never under reduced
  // motion, and only while the hero is on screen (the CSS applies the variables in hero mode alone).
  function tilt(e) {
    if (reduce.matches || root.dataset.mode !== "hero") return;
    root.style.setProperty("--as-yaw", ((e.clientX / innerWidth - .5) * 7).toFixed(2) + "deg");
    root.style.setProperty("--as-tilt", ((.5 - e.clientY / innerHeight) * 4).toFixed(2) + "deg");
  }
  if (matchMedia("(hover: hover) and (pointer: fine)").matches)
    addEventListener("pointermove", tilt, {passive:true});
  const labHost = find(".as-lab-host"), watchButton = find(".as-watch-button");
  let clips = [];
  function watchLabel(value) {
    watchButton.dataset.action=value;
    watchButton.textContent=value+" animation";
  }
  function stopWatch() {
    for (const clip of clips) clip.cancel();
    clips=[];
    watchLabel("Replay");
  }
  function startWatch() {
    stopWatch();
    if (reduce.matches || !labHost.animate) return;
    const scale=state.scene==="scale";
    function animate(selector,frames,start,duration) {
      for(const node of labHost.querySelectorAll(selector)){
        clips.push(node.animate(frames,{delay:start,duration,fill:"both",easing:"ease-in-out"}));
      }
    }
    const fade=[{opacity:0},{opacity:1}];
    animate(".lab-old",[{opacity:1},{opacity:0}],900,600);
    if(scale) animate(".lab-new",fade,1400,750);
    const start=scale?2200:380;
    const pathGroup = scale ? ".lab-read " : "";
    animate(scale?".lab-read":".lab-route",fade,start,350);
    animate(pathGroup+".lab-head",fade,start+1100,180);
    animate(pathGroup+".lab-line",[{strokeDasharray:"1 1",strokeDashoffset:1},{strokeDasharray:"1 1",strokeDashoffset:0}],start,1250);
    if(scale) {
      animate(".lab-write",fade,3650,300);
      animate(".lab-write .lab-head",fade,4750,180);
      animate(".lab-write .lab-line",[{strokeDasharray:"1 1",strokeDashoffset:1},{strokeDasharray:"1 1",strokeDashoffset:0}],3650,1250);
    }
    if(state.scene!=="measure") animate(".lab-new .lab-weights",fade,scale?4800:1550,650);
    animate(".lab-core",[{opacity:.4},{opacity:1}],state.scene==="write"?100: start+1150,550);
    labHost.querySelectorAll(".lab-score").forEach((node,i)=>{
      clips.push(node.animate(fade,{delay:1300+i*650,duration:600,fill:"both"}));
    });
    watchLabel("Pause");
    const playing=clips;
    Promise.all(playing.map(c=>c.finished)).then(()=>{
      if (clips===playing) watchLabel("Replay");
    },()=>{}); // Leaving the beat cancels the timeline.
  }
  watchButton.onclick=()=>{
    if(clips.some(c=>c.playState==="running")){
      clips.filter(c=>c.playState==="running").forEach(c=>c.pause());watchLabel("Resume");
    } else if(clips.some(c=>c.playState==="paused")){
      clips.filter(c=>c.playState==="paused").forEach(c=>c.play());watchLabel("Pause");
    } else startWatch();
  };
  reduce.addEventListener("change",stopWatch);
  let signal;
  function resetSignal(){
    signal?.cancel();
    signal = null;
    replay.innerHTML = '<span aria-hidden="true">▶</span> Replay signal';
  }
  function play(){
    if (reduce.matches) return;
    if (signal?.playState === "running") {
      signal.pause();
      replay.innerHTML = '<span aria-hidden="true">▶</span> Resume signal';
      return;
    }
    if (signal) signal.play();
    else {
      signal = trace.animate([{strokeDashoffset:20,opacity:0},{opacity:1,offset:.15},
        {opacity:1,offset:.85},{strokeDashoffset:-100,opacity:0}],{duration:1450});
      signal.onfinish = resetSignal;
    }
    replay.innerHTML = '<span aria-hidden="true">Ⅱ</span> Pause signal';
  }
  function moveCamera(to) {
    cancelAnimationFrame(frame);
    const start = performance.now(), from = depth;
    function advance(time) {
      const p = reduce.matches || to===from ? 1 : Math.min(1, Math.max(0,(time-start)/850));
      depth = from + (to-from) * (p*p*(3-2*p));
      plates.forEach((plate,i)=>{
        plate.setAttribute("transform",camera(i,data.edit,depth));
        if (i!==data.edit.block-1) plate.style.opacity = Math.max(0,1-depth*1.75);
      });
      if (p<1) frame = requestAnimationFrame(advance);
    }
    advance(start);
  }
  function set(update={}) {
    const previous = state;
    state = initial(data,{...state,...update});
    const {step,record,beat}=state, scene=mode(state), prior=mode(previous);
    const edited = scene==="edit", s=data.steps[step], r=data.records[record], answer=s.answers[record];
    if (state.scene!==previous.scene || beat!==previous.beat) {
      stopWatch();
      labHost.innerHTML=scene==="watch"?lab(state.scene):"";
      story?.classList.add("as-ready");
      resetSignal();
      if (edited || prior==="edit") moveCamera(+edited);
      if (scene==="reads" && !reduce.matches && trace.animate) play();
    }
    if (nav) nav.inert = scene==="hero";
    if (explore) explore.inert = scene!=="hero";
    root.dataset.mode=scene;
    root.dataset.beat=beat || "";
    find(".as-beat").textContent=beat?label(beat):"";
    if(scene==="watch" && (state.scene!==previous.scene || beat!==previous.beat)) startWatch();
    find(".as-example").inert = scene!=="reads" && scene!=="misses";
    find(".as-summary").inert = !edited;
    const reference = data.steps[full(data)];
    find(".as-group-label").textContent = s===reference ? "Across made-up records" :
      `Full strength · ${reference.target_flagged_pct} caught · ${reference.other_flagged_pct} false alarms`;
    root.dataset.on=String(step!==0);
    root.style.setProperty("--as-weight",2+6*s.fraction_of_full+"px");
    root.style.setProperty("--as-intensity",Math.min(1,.3+s.fraction_of_full*.7));
    const describe = edited
      ? `Neuron ${data.edit.neuron} in block ${data.edit.block}. The edit changes two input rows and one output column.`
      : `Model schematic with ${data.edit.blocks_total} blocks. The edit targets block ${data.edit.block}.`;
    find(".as-object").setAttribute("aria-label",describe);
    all(".as-pick b").forEach(el=>el.textContent=letters[record]);
    all(".as-chart").forEach((el,i)=>el.hidden=i!==record);
    find(".as-answer strong").textContent=r.unedited_answer;
    find(".as-verdict").textContent=outcome(r,r.unedited_answer);
    find(".as-path b").textContent=r.unedited_answer+" → "+answer;
    find(".as-state").textContent=outcome(r,answer);
    find(".as-dial label span").textContent=setting(s);
    slider.value=step;
    slider.setAttribute("aria-valuetext",setting(s));
    find(".as-track").style.setProperty("--as-pos",100*step/(data.steps.length-1)+"%");
    all(".as-stops button").forEach(el=>el.setAttribute("aria-pressed",Number(el.value)===step));
    for(const [key,value,ci] of [["target",s.target_flagged_pct,s.target_flagged_ci],["other",s.other_flagged_pct,s.other_changed_ci]]){
      find(".as-"+key+" b").textContent=value;
      find(".as-"+key+" .as-interval span").textContent=ci.join("–")+"%";
      all(".as-"+key+" i").forEach((el,i)=>el.classList.toggle("filled",i<value));
    }
    if (scene===prior && (record!==previous.record || step!==previous.step)) {
      find(".as-status").textContent=scene==="results" ? `${s.target_flagged_pct}% caught. ${s.other_flagged_pct}% false alarms.` :
        `Made-up example ${letters[record]}. ${edited ? outcome(r,answer) : find(".as-chart:not([hidden])").textContent.trim()}.`;
    }
  }
  function choose(change) {
    set(change);
    element.dispatchEvent(new CustomEvent("wsp-change",{bubbles:true,detail:{...state}}));
  }
  slider.addEventListener("input",()=>choose({step:slider.valueAsNumber}));
  root.addEventListener("click",event=>{
    const button=event.target.closest("button");
    if (!button) return;
    const act=button.dataset.act;
    if(act==="stop") choose({step:Number(button.value)});
    if(act==="play") play();
    if(act==="next" || act==="prev") {
      choose({record:(state.record+(act==="next"?1:-1)+letters.length)%letters.length});
      resetSignal();
      if(state.scene==="reads" || mode(state)==="misses") play();
    }
  });
  reduce.addEventListener("change",resetSignal);
  set();
  return {accepts,set, destroy(){
    stopWatch();
    reduce.removeEventListener("change",stopWatch);
    cancelAnimationFrame(frame);
    story?.classList.remove("as-ready");
    resetSignal();
    removeEventListener("pointermove",tilt);
    reduce.removeEventListener("change",resetSignal);
    element.replaceChildren();
  }};
}
