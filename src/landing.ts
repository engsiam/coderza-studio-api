import { Controller, Get, Header } from '@nestjs/common';
import { ApiExcludeController } from '@nestjs/swagger';
import { Public } from './common/decorators';

/** Premium landing page served at GET / (outside the /api prefix). */
@ApiExcludeController()
@Controller()
export class LandingController {
  @Public()
  @Get()
  @Header('Content-Type', 'text/html; charset=utf-8')
  index(): string {
    return LANDING_HTML;
  }
}

const LANDING_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Coderza Studio API — Project &amp; Client Management Backend</title>
<meta name="description" content="Production-style NestJS + TypeScript backend for a digital studio: JWT auth with refresh rotation, RBAC, projects, tasks, clients, notifications, uploads, Swagger. Built by Md. Shohrab Hossain, INFINISOFT TECHNOLOGY.">
<style>
  :root{--ink:#10131a;--paper:#f7f5f0;--card:#ffffff;--line:#e4e0d6;--accent:#c2410c;--accent2:#0f766e;--muted:#5b6068;--code:#141821;--codeink:#e8e6df}
  *{box-sizing:border-box;margin:0;padding:0}
  body{font-family:Georgia,'Times New Roman',serif;background:var(--paper);color:var(--ink);line-height:1.55}
  .sans,button,input,table,.tag,.btn{font-family:-apple-system,'Segoe UI',Helvetica,Arial,sans-serif}
  header{border-bottom:3px double var(--ink);padding:18px 24px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px}
  .brand{font-size:22px;font-weight:bold;letter-spacing:.5px}
  .brand span{color:var(--accent)}
  nav a{color:var(--ink);text-decoration:none;margin-left:20px;font-size:14px}
  nav a:hover{color:var(--accent);text-decoration:underline}
  main{max-width:1060px;margin:0 auto;padding:0 24px 70px}
  .hero{padding:64px 0 40px;border-bottom:1px solid var(--line)}
  .kicker{font-family:-apple-system,sans-serif;font-size:12px;letter-spacing:3px;text-transform:uppercase;color:var(--accent);margin-bottom:16px}
  h1{font-size:clamp(36px,6vw,62px);line-height:1.08;font-weight:normal}
  h1 em{color:var(--accent)}
  .lede{font-size:19px;color:#33373f;max-width:720px;margin-top:20px}
  .cta{margin-top:30px;display:flex;gap:12px;flex-wrap:wrap}
  .btn{display:inline-block;padding:12px 22px;border:1.5px solid var(--ink);color:var(--ink);text-decoration:none;font-size:15px;background:transparent;cursor:pointer}
  .btn.primary{background:var(--ink);color:#fff}
  .btn:hover{background:var(--accent);border-color:var(--accent);color:#fff}
  section{padding:44px 0 8px}
  h2{font-size:30px;font-weight:normal;margin-bottom:8px}
  h2 .no{color:var(--accent);font-size:18px;vertical-align:super;margin-right:8px}
  .sub{color:var(--muted);max-width:720px;margin-bottom:24px}
  .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px}
  .card{background:var(--card);border:1px solid var(--line);border-top:3px solid var(--ink);padding:20px}
  .card h3{font-size:18px;margin-bottom:8px;font-weight:normal}
  .card p{font-size:15px;color:#3c4048}
  .tag{display:inline-block;font-size:11px;letter-spacing:1px;text-transform:uppercase;border:1px solid var(--line);padding:3px 9px;margin:0 6px 8px 0;background:#fff}
  table{width:100%;border-collapse:collapse;background:#fff;border:1px solid var(--line);font-size:14px}
  th,td{text-align:left;padding:10px 14px;border-bottom:1px solid var(--line)}
  th{background:#efece4;font-size:12px;letter-spacing:1px;text-transform:uppercase}
  code{font-family:'SF Mono',Consolas,monospace;font-size:13px;background:#efece4;padding:1px 6px}
  .method{font-weight:bold;color:var(--accent2)}
  .method.post{color:var(--accent)}
  .console{background:var(--code);color:var(--codeink);padding:22px;margin-top:18px}
  .console h3{font-family:-apple-system,sans-serif;font-size:14px;letter-spacing:2px;text-transform:uppercase;color:#f0b429;margin-bottom:14px}
  .console .row{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px}
  .console button{background:transparent;color:var(--codeink);border:1px solid #4a5064;padding:9px 16px;font-size:14px;cursor:pointer}
  .console button:hover{border-color:#f0b429;color:#f0b429}
  pre{font-family:'SF Mono',Consolas,monospace;font-size:12.5px;line-height:1.5;white-space:pre-wrap;word-break:break-word;max-height:340px;overflow:auto;color:#c9e7c5}
  .tokenbox{background:var(--card);border:1.5px solid var(--ink);border-top:4px solid var(--accent);padding:22px;margin-top:26px;max-width:760px}
  .tokenbox h3{font-size:20px;font-weight:normal;margin-bottom:6px}
  .tokenbox p{font-size:15px;color:#3c4048;margin-bottom:14px}
  .tokenbox .row{display:flex;gap:10px;flex-wrap:wrap;align-items:center}
  .tokenbox button{font-family:-apple-system,'Segoe UI',Helvetica,Arial,sans-serif;padding:12px 22px;border:1.5px solid var(--accent);background:var(--accent);color:#fff;font-size:15px;cursor:pointer}
  .tokenbox button:hover{background:var(--ink);border-color:var(--ink)}
  .tokenbox button:disabled{opacity:.55;cursor:wait}
  .tokenbox button.ghost{background:transparent;color:var(--ink);border-color:var(--ink)}
  .tokenbox button.ghost:hover{background:var(--ink);color:#fff}
  .tokenval{display:none;margin-top:14px;background:var(--code);color:#c9e7c5;font-family:'SF Mono',Consolas,monospace;font-size:12.5px;line-height:1.5;padding:14px;word-break:break-all}
  .tokenmsg{font-family:-apple-system,sans-serif;font-size:14px;color:var(--accent2)}
  .tokenmsg.err{color:var(--accent)}
  .arch{font-family:'SF Mono',Consolas,monospace;font-size:13px;background:#fff;border:1px solid var(--line);padding:20px;overflow-x:auto;white-space:pre;line-height:1.6}
  footer{border-top:3px double var(--ink);padding:26px 24px;text-align:center;font-size:15px}
  footer a{color:var(--accent)}
  @media(max-width:640px){nav a{margin-left:12px}th:nth-child(3),td:nth-child(3){display:none}}
</style>
</head>
<body>
<header>
  <div class="brand">CODERZA<span>.</span>STUDIO API</div>
  <nav class="sans">
    <a href="#try">Live demo</a><a href="#endpoints">Endpoints</a>
    <a href="#architecture">Architecture</a><a href="/api/docs">Swagger</a>
    <a href="/api/health">Health</a>
  </nav>
</header>
<main>
  <div class="hero">
    <p class="kicker">Backend showcase &middot; NestJS + TypeScript</p>
    <h1>The operating system<br>for a <em>digital studio</em>,<br>as a clean REST API.</h1>
    <p class="lede">Projects, tasks, clients, team members, notifications and file uploads —
    secured with JWT access tokens, rotating refresh tokens and role-based access control.
    Validated DTOs, pagination, search, filtering, rate limiting and OpenAPI docs included.</p>
    <div class="cta">
      <a class="btn primary" href="/api/docs">Open Swagger docs</a>
      <a class="btn" href="#try">Try the live API</a>
      <a class="btn" href="/api/health">GET /api/health</a>
    </div>
    <div class="tokenbox">
      <h3>Testing in Swagger? Get a demo token</h3>
      <p>One click logs you in as the demo admin (<code>admin@coderza.demo</code>) and shows a
      ready-to-use JWT. Copy it, then paste it in
      <a href="/api/docs" style="color:var(--accent)">Swagger &rarr; Authorize</a> to unlock every endpoint.</p>
      <div class="row">
        <button id="tokenBtn" onclick="getDemoToken()">Get Demo Token</button>
        <button id="copyBtn" class="ghost" onclick="copyDemoToken()" style="display:none">Copy token</button>
        <span id="tokenMsg" class="tokenmsg"></span>
      </div>
      <div id="tokenVal" class="tokenval"></div>
    </div>
  </div>

  <section id="try">
    <h2><span class="no">01</span>Try it live</h2>
    <p class="sub">These buttons call the real API running on this deployment. Log in with a demo
    account, then fetch protected resources with the issued token.</p>
    <table>
      <tr><th>Role</th><th>Email</th><th>Password</th><th>Can do</th></tr>
      <tr><td>Admin</td><td><code>admin@coderza.demo</code></td><td><code>Admin@123</code></td><td>Everything, incl. user management</td></tr>
      <tr><td>Manager</td><td><code>manager@coderza.demo</code></td><td><code>Manager@123</code></td><td>Clients, projects, tasks, notifications</td></tr>
      <tr><td>Member</td><td><code>member@coderza.demo</code></td><td><code>Member@123</code></td><td>Own tasks, uploads, notifications</td></tr>
      <tr><td>Client</td><td><code>client@coderza.demo</code></td><td><code>Client@123</code></td><td>Read-only project visibility</td></tr>
    </table>
    <div class="console">
      <h3>Live console</h3>
      <div class="row">
        <button onclick="demoLogin()">1. Login as admin</button>
        <button onclick="demoGet('/api/tasks?limit=3&amp;sortBy=createdAt')">2. GET /api/tasks</button>
        <button onclick="demoGet('/api/projects?status=active')">GET active projects</button>
        <button onclick="demoGet('/api/stats')">GET /api/stats</button>
        <button onclick="demoGet('/api/health',true)">GET /api/health</button>
      </div>
      <pre id="out">Press “Login as admin” to begin…</pre>
    </div>
  </section>

  <section>
    <h2><span class="no">02</span>What is inside</h2>
    <p class="sub">Production habits, not tutorial shortcuts.</p>
    <div class="grid">
      <div class="card"><h3>Auth done properly</h3><p>Short-lived JWT access tokens (15 min), rotating refresh tokens stored hashed server-side, bcrypt password hashing, logout revocation.</p></div>
      <div class="card"><h3>Role-based access</h3><p>Admin / manager / member / client guards on every route. Members can only move their own tasks; clients are read-only.</p></div>
      <div class="card"><h3>Validated inputs</h3><p>class-validator DTOs with whitelist stripping, a uniform error envelope, helmet headers, CORS and rate limiting.</p></div>
      <div class="card"><h3>Real list endpoints</h3><p>Pagination, free-text search, field filters and sorting on every collection — with proper <code>meta</code> in each response.</p></div>
      <div class="card"><h3>Notifications &amp; uploads</h3><p>Task assignment and project changes notify members in-app. Multipart uploads are size/type checked with stored metadata.</p></div>
      <div class="card"><h3>Documented &amp; tested</h3><p>Swagger/OpenAPI at <code>/api/docs</code>, Jest unit tests and supertest end-to-end tests for auth, RBAC and pagination.</p></div>
    </div>
    <p style="margin-top:20px">
      <span class="tag">NestJS 10</span><span class="tag">TypeScript</span><span class="tag">JWT + RBAC</span>
      <span class="tag">class-validator</span><span class="tag">Swagger</span><span class="tag">Prisma schema</span>
      <span class="tag">PostgreSQL-ready</span><span class="tag">Docker</span><span class="tag">Jest + supertest</span>
      <span class="tag">Vercel serverless</span>
    </p>
  </section>

  <section id="endpoints">
    <h2><span class="no">03</span>Endpoints</h2>
    <p class="sub">Full interactive reference with schemas and “try it out” lives in
    <a href="/api/docs" style="color:var(--accent)">Swagger</a>.</p>
    <table>
      <tr><th>Method</th><th>Path</th><th>Purpose</th></tr>
      <tr><td class="method post">POST</td><td><code>/api/auth/register</code> · <code>/login</code> · <code>/refresh</code> · <code>/logout</code></td><td>Account + token lifecycle</td></tr>
      <tr><td class="method">GET</td><td><code>/api/auth/me</code></td><td>Current user</td></tr>
      <tr><td class="method">GET/POST/PATCH/DELETE</td><td><code>/api/users</code></td><td>Team members (admin/manager)</td></tr>
      <tr><td class="method">GET/POST/PATCH/DELETE</td><td><code>/api/clients</code></td><td>Client directory</td></tr>
      <tr><td class="method">GET/POST/PATCH/DELETE</td><td><code>/api/projects</code></td><td>Projects with progress %</td></tr>
      <tr><td class="method">GET/POST/PATCH/DELETE</td><td><code>/api/tasks</code></td><td>Tasks, filters, assignment notifications</td></tr>
      <tr><td class="method">GET/PATCH/POST</td><td><code>/api/notifications</code></td><td>In-app notifications</td></tr>
      <tr><td class="method post">POST</td><td><code>/api/files/upload</code></td><td>Multipart upload (5 MB, type-checked)</td></tr>
      <tr><td class="method">GET</td><td><code>/api/stats</code> · <code>/api/health</code> · <code>/api/docs</code></td><td>Aggregates, liveness, OpenAPI</td></tr>
    </table>
  </section>

  <section id="architecture">
    <h2><span class="no">04</span>Architecture</h2>
    <p class="sub">The live demo runs on a seeded in-memory repository so it works with zero
    configuration; the same repository interface is backed by PostgreSQL through Prisma in
    production (schema + docker-compose ship with the code).</p>
    <div class="arch">Client ──HTTPS──▶ Vercel serverless ──▶ NestJS (Express adapter)
                                          ├─ helmet · CORS · rate limit
                                          ├─ JwtAuthGuard ─▶ RolesGuard (RBAC)
                                          ├─ ValidationPipe (DTO whitelist)
                                          ├─ LoggingInterceptor · ExceptionFilter
                                          └─ Modules: Auth · Users · Clients
                                                      Projects · Tasks
                                                      Notifications · Files
                                                           │
                                              StudioRepository interface
                                                ├─ In-memory seeded store (demo)
                                                └─ Prisma ─▶ PostgreSQL (production)</div>
  </section>
</main>
<footer>
  Built by <strong>Md. Shohrab Hossain</strong> · INFINISOFT TECHNOLOGY ·
  <a href="https://infinisoftech.com">infinisoftech.com</a> ·
  Coderza Studio API v1.0.0
</footer>
<script>
  var token = null;
  function show(label, data) {
    document.getElementById('out').textContent = label + '\\n' + JSON.stringify(data, null, 2).slice(0, 2600);
  }
  async function demoLogin() {
    var res = await fetch('/api/auth/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@coderza.demo', password: 'Admin@123' })
    });
    var data = await res.json();
    token = data.accessToken;
    show('POST /api/auth/login → ' + res.status + ' (access token stored for next calls)', {
      user: data.user, tokenType: data.tokenType, expiresIn: data.expiresIn,
      accessToken: token ? token.slice(0, 42) + '…' : null
    });
  }
  async function getDemoToken() {
    var btn = document.getElementById('tokenBtn');
    var msg = document.getElementById('tokenMsg');
    var box = document.getElementById('tokenVal');
    var copyBtn = document.getElementById('copyBtn');
    btn.disabled = true; btn.textContent = 'Getting token…';
    msg.className = 'tokenmsg'; msg.textContent = '';
    try {
      var res = await fetch('/api/auth/login', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'admin@coderza.demo', password: 'Admin@123' })
      });
      var data = await res.json();
      if (!res.ok || !data.accessToken) { throw new Error('Login failed (' + res.status + ')'); }
      token = data.accessToken;
      box.textContent = token;
      box.style.display = 'block';
      copyBtn.style.display = 'inline-block';
      msg.textContent = 'Token ready (valid 15 min) — copy it and paste in Swagger → Authorize.';
      btn.textContent = 'Get a fresh token';
    } catch (e) {
      msg.className = 'tokenmsg err';
      msg.textContent = 'Could not get a token — the demo may be waking up. Wait a few seconds and try again.';
      btn.textContent = 'Get Demo Token';
    } finally {
      btn.disabled = false;
    }
  }
  async function copyDemoToken() {
    var msg = document.getElementById('tokenMsg');
    try {
      await navigator.clipboard.writeText(token);
      msg.className = 'tokenmsg';
      msg.textContent = 'Copied! Now open Swagger → Authorize and paste it.';
    } catch (e) {
      var range = document.createRange();
      range.selectNodeContents(document.getElementById('tokenVal'));
      var sel = window.getSelection();
      sel.removeAllRanges(); sel.addRange(range);
      msg.className = 'tokenmsg';
      msg.textContent = 'Token selected — press Ctrl+C, then paste in Swagger → Authorize.';
    }
  }
  async function demoGet(path, isPublic) {
    if (!token && !isPublic) { await demoLogin(); }
    var res = await fetch(path, { headers: token ? { Authorization: 'Bearer ' + token } : {} });
    show('GET ' + path + ' → ' + res.status, await res.json());
  }
</script>
</body>
</html>`;
