import { createServer } from "node:http";

const PORT = process.env.PORT || 80;
const PROJECT_NAME = process.env.PROJECT_NAME || "(no PROJECT_NAME set)";
const ENVIRONMENT_ID = process.env.ENVIRONMENT_ID || "(no ENVIRONMENT_ID set)";
const BOOTED_AT = new Date().toISOString();

const AGENTS = [
  {
    name: "Gilfoyle",
    role: "Infrastructure Provisioning",
    status: "LIVE",
    statusClass: "live",
    quote:
      "Provisions and tears down AWS environments on request. Judges your architecture silently. You are looking at his work right now.",
  },
  {
    name: "Jared",
    role: "Monitoring Agent",
    status: "ROADMAP",
    statusClass: "roadmap",
    quote:
      "Watches CloudWatch and cost anomalies so finance doesn't discover a $4,000 NAT gateway bill by accident.",
  },
  {
    name: "Dinesh",
    role: "Cost Optimization Agent",
    status: "ROADMAP",
    statusClass: "roadmap",
    quote:
      "Right-sizes instances automatically. Will absolutely find a way to mention his stack was cheaper than Gilfoyle's.",
  },
  {
    name: "Richard",
    role: "Architecture Review Agent",
    status: "ROADMAP",
    statusClass: "roadmap",
    quote:
      "Reviews design decisions and has a quiet, well-documented panic attack about technical debt on your behalf.",
  },
  {
    name: "Big Head",
    role: "??? Agent",
    status: "SOMEHOW STILL EMPLOYED",
    statusClass: "bighead",
    quote:
      "Does not appear to do anything. Gets promoted anyway. Nobody has figured out how. Nobody wants to be the one to ask.",
  },
];

function agentCard(agent) {
  return `
        <div class="card">
          <div class="card-top">
            <span class="card-name">${agent.name}</span>
            <span class="badge badge-${agent.statusClass}">${agent.status}</span>
          </div>
          <div class="card-role">${agent.role}</div>
          <p class="card-quote">&ldquo;${agent.quote}&rdquo;</p>
        </div>`;
}

function renderPage() {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${PROJECT_NAME} — provisioned by gilfoyle</title>
<style>
  :root {
    --ground: #0c0f14;
    --surface: #161b23;
    --surface-2: #1c232d;
    --rule: #2a3340;
    --ink: #dce3ea;
    --ink-dim: #8a97a6;
    --ink-faint: #4d5967;
    --signal: #c9a44c;
    --signal-dim: #5b4a26;
    --alert: #a8503f;
    --alert-dim: #4a2921;
    --mono: "SF Mono", "IBM Plex Mono", "JetBrains Mono", ui-monospace, Menlo, Consolas, monospace;
    --sans: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
  }

  /* This page commits to one visual world — a terminal session. A "light
     mode" terminal would undermine the entire concept, so unlike most
     pages, this one deliberately does not adapt to prefers-color-scheme. */

  * { box-sizing: border-box; }
  html { color-scheme: dark; }
  body {
    margin: 0;
    background: var(--ground);
    color: var(--ink);
    font-family: var(--sans);
    font-size: 15px;
    line-height: 1.6;
    text-rendering: optimizeLegibility;
  }
  a { color: var(--signal); }
  ::selection { background: var(--signal-dim); color: var(--ink); }

  .wrap { max-width: 760px; margin: 0 auto; padding: 0 24px 90px; }

  header.top {
    border-bottom: 1px solid var(--rule);
    padding: 16px 24px;
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    font-family: var(--mono);
  }
  .wordmark { font-weight: 700; letter-spacing: -0.01em; color: var(--ink); font-size: 14px; }
  .wordmark::before { content: "> "; color: var(--signal); }
  .top-tag { color: var(--ink-faint); font-size: 12px; }

  /* --- boot sequence + hero -------------------------------------------- */
  .boot {
    font-family: var(--mono);
    font-size: 13px;
    color: var(--ink-dim);
    padding: 40px 0 0;
    white-space: pre-wrap;
  }
  .boot .ok { color: var(--signal); }
  .boot .cursor {
    display: inline-block;
    width: 7px; height: 14px;
    background: var(--signal);
    margin-left: 2px;
    vertical-align: -2px;
    animation: blink 1s steps(1) infinite;
  }
  @media (prefers-reduced-motion: reduce) {
    .boot .cursor { animation: none; }
  }
  @keyframes blink { 50% { opacity: 0; } }

  .hero {
    padding: 28px 0 40px;
    opacity: 0;
    transform: translateY(6px);
  }
  .hero.revealed {
    opacity: 1;
    transform: none;
    transition: opacity 0.5s ease, transform 0.5s ease;
  }
  .hero h1 {
    font-family: var(--mono);
    font-size: clamp(26px, 5.4vw, 40px);
    font-weight: 700;
    letter-spacing: -0.02em;
    line-height: 1.2;
    margin: 0 0 14px;
    text-wrap: balance;
  }
  .hero .sub { color: var(--ink-dim); max-width: 52ch; margin: 0; }

  .statusline {
    margin-top: 32px;
    background: var(--surface);
    border: 1px solid var(--rule);
    border-radius: 4px;
    font-family: var(--mono);
    font-size: 12.5px;
    overflow: hidden;
  }
  .statusline .sl-head {
    padding: 8px 14px;
    border-bottom: 1px solid var(--rule);
    color: var(--ink-faint);
  }
  .statusline .sl-head .prompt-sign { color: var(--signal); }
  .statusline dl { margin: 0; padding: 10px 14px; }
  .statusline .row { display: flex; gap: 10px; padding: 3px 0; }
  .statusline .row dt { color: var(--ink-faint); min-width: 130px; }
  .statusline .row dd { margin: 0; color: var(--ink); font-variant-numeric: tabular-nums; word-break: break-all; }
  .statusline .row dt::before { content: "● "; color: var(--signal); }

  /* --- sections ---------------------------------------------------------- */
  section { margin-top: 56px; }
  .prompt {
    font-family: var(--mono);
    font-size: 13px;
    color: var(--ink-faint);
    margin: 0 0 18px;
    padding-bottom: 10px;
    border-bottom: 1px solid var(--rule);
  }
  .prompt .prompt-sign { color: var(--signal); margin-right: 6px; }
  .prompt .cmd { color: var(--ink); }
  h2 {
    font-family: var(--sans);
    font-size: 19px;
    font-weight: 650;
    margin: 0 0 4px;
    text-wrap: balance;
  }

  .bullets { list-style: none; margin: 18px 0 0; padding: 0; display: grid; gap: 12px; }
  .bullets li {
    background: var(--surface);
    border: 1px solid var(--rule);
    border-radius: 6px;
    padding: 14px 16px;
    display: flex;
    gap: 13px;
    align-items: flex-start;
  }
  .bullets .glyph {
    font-family: var(--mono);
    color: var(--signal);
    font-weight: 700;
    padding-top: 1px;
  }
  .bullets b { color: var(--ink); font-weight: 650; }
  .bullets span.desc { color: var(--ink-dim); font-size: 13.5px; }

  .flow {
    margin-top: 18px;
    display: flex;
    flex-direction: column;
    gap: 0;
  }
  .flow .step {
    display: flex;
    align-items: baseline;
    gap: 14px;
    padding: 10px 0;
    border-bottom: 1px solid var(--rule);
    font-family: var(--mono);
    font-size: 13.5px;
  }
  .flow .step:last-child { border-bottom: none; }
  .flow .step .idx { color: var(--ink-faint); min-width: 18px; }
  .flow .step .body { color: var(--ink); }
  .flow .step .body .dim { color: var(--ink-dim); font-family: var(--sans); font-size: 13px; }

  .cards { margin-top: 18px; display: grid; grid-template-columns: repeat(auto-fit, minmax(215px, 1fr)); gap: 12px; }
  .card { background: var(--surface); border: 1px solid var(--rule); border-radius: 6px; padding: 16px; }
  .card-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; margin-bottom: 3px; }
  .card-name { font-weight: 650; font-size: 15px; }
  .card-role { font-family: var(--mono); font-size: 10.5px; color: var(--ink-faint); text-transform: uppercase; letter-spacing: 0.07em; margin-bottom: 10px; }
  .card-quote { font-size: 13px; color: var(--ink-dim); margin: 0; }
  .badge { font-family: var(--mono); font-size: 9.5px; padding: 3px 7px; border-radius: 3px; white-space: nowrap; letter-spacing: 0.02em; }
  .badge-live { background: rgba(201,164,76,0.12); color: var(--signal); border: 1px solid var(--signal-dim); }
  .badge-roadmap { background: var(--surface-2); color: var(--ink-dim); border: 1px solid var(--rule); }
  .badge-bighead { background: var(--alert-dim); color: #d99c8f; border: 1px solid var(--alert); }

  footer {
    margin-top: 64px;
    padding-top: 20px;
    border-top: 1px solid var(--rule);
    color: var(--ink-faint);
    font-size: 12px;
    font-family: var(--mono);
  }
  footer p { margin: 4px 0; }
</style>
</head>
<body>
  <header class="top">
    <div class="wordmark">gilfoyle</div>
    <div class="top-tag">infra, provisioned on request</div>
  </header>

  <div class="wrap">
    <pre class="boot" id="boot"></pre>

    <section class="hero" id="hero">
      <h1>This page exists because someone asked in Slack.</h1>
      <p class="sub">No ticket. No platform-team queue. No multi-tenant SaaS bill. One message to
        <strong>@gilfoyle</strong>, and a few minutes.</p>

      <div class="statusline">
        <div class="sl-head"><span class="prompt-sign">$</span> gilfoyle status</div>
        <dl>
          <div class="row"><dt>project</dt><dd>${PROJECT_NAME}</dd></div>
          <div class="row"><dt>environment_id</dt><dd>${ENVIRONMENT_ID}</dd></div>
          <div class="row"><dt>container_booted</dt><dd>${BOOTED_AT}</dd></div>
        </dl>
      </div>
    </section>

    <section>
      <div class="prompt"><span class="prompt-sign">$</span> <span class="cmd">cat WHY_THIS_MATTERS.md</span></div>
      <h2>Why this matters, for the business</h2>
      <ul class="bullets">
        <li><span class="glyph">01</span><div><b>No waiting on infra.</b> <span class="desc">Slack message in, running URL out, in minutes — not a ticket that sits in the platform team's backlog for two weeks.</span></div></li>
        <li><span class="glyph">02</span><div><b>No multi-tenant SaaS tax.</b> <span class="desc">This runs in our own AWS account. No Railway/Render/Heroku markup, no noisy neighbors, no "surprise, you're on the Team plan now."</span></div></li>
        <li><span class="glyph">03</span><div><b>Auto-teardown, by default.</b> <span class="desc">Demo environments self-destruct on a TTL. Nothing quietly bills the company for six months because a tab stayed open.</span></div></li>
        <li><span class="glyph">04</span><div><b>It actually asks questions.</b> <span class="desc">Database? Region? Expecting real traffic? Gilfoyle interviews you instead of handing you a form to misfill.</span></div></li>
      </ul>
    </section>

    <section>
      <div class="prompt"><span class="prompt-sign">$</span> <span class="cmd">history | tail -5</span></div>
      <h2>How this page got here</h2>
      <div class="flow">
        <div class="step"><span class="idx">497</span><span class="body">department has an idea <span class="dim">— a real one, worth trying</span></span></div>
        <div class="step"><span class="idx">498</span><span class="body">pings @gilfoyle in slack <span class="dim">— no form, just a sentence</span></span></div>
        <div class="step"><span class="idx">499</span><span class="body">infra spins up <span class="dim">— vpc, ecs, alb, ~4 min</span></span></div>
        <div class="step"><span class="idx">500</span><span class="body">git push triggers ci/cd <span class="dim">— image builds, service deploys</span></span></div>
        <div class="step"><span class="idx">501</span><span class="body">you're looking at it <span class="dim">— this exact page</span></span></div>
      </div>
    </section>

    <section>
      <div class="prompt"><span class="prompt-sign">$</span> <span class="cmd">ps aux --future</span></div>
      <h2>Coming to the platform</h2>
      <div class="cards">
        ${AGENTS.map(agentCard).join("")}
      </div>
    </section>

    <footer>
      <p>Deployed by gilfoyle · project <b>${PROJECT_NAME}</b> · env <b>${ENVIRONMENT_ID}</b></p>
      <p>Not affiliated with HBO's Silicon Valley. We just have good taste.</p>
    </footer>
  </div>

  <script>
    (function () {
      var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      var bootEl = document.getElementById("boot");
      var heroEl = document.getElementById("hero");
      // Each line types its "plain" text character by character; "html" (if
      // present) is appended whole afterward so a tag never gets sliced
      // mid-attribute during the animation.
      var lines = [
        { plain: "$ ssh gilfoyle@infra" },
        { plain: "Connecting... authenticated as ${PROJECT_NAME}." },
        { plain: "Environment ${ENVIRONMENT_ID}: ", html: '<span class="ok">healthy</span>.' }
      ];

      function reveal() {
        heroEl.classList.add("revealed");
      }

      if (reduced) {
        bootEl.innerHTML = lines.map(function (l) { return l.plain + (l.html || ""); }).join("\\n");
        reveal();
        return;
      }

      var out = "";
      var li = 0, ci = 0;
      function tick() {
        if (li >= lines.length) {
          var cursor = bootEl.querySelector(".cursor");
          if (cursor) cursor.remove();
          reveal();
          return;
        }
        var line = lines[li];
        if (ci <= line.plain.length) {
          bootEl.innerHTML = out + line.plain.slice(0, ci) + '<span class="cursor"></span>';
          ci += 3;
          setTimeout(tick, 8);
        } else {
          out += line.plain + (line.html || "") + "\\n";
          li += 1;
          ci = 0;
          setTimeout(tick, 220);
        }
      }
      tick();
    })();
  </script>
</body>
</html>`;
}

createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
  res.end(renderPage());
}).listen(PORT, () => {
  console.log(`gilfoyle-demo-app listening on port ${PORT} (project=${PROJECT_NAME}, env=${ENVIRONMENT_ID})`);
});
