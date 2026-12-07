'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { URL } = require('url');
const { execFile, spawn } = require('child_process');

const PORT = 1337;
const HOST = '0.0.0.0';
const BRAND_LOGO = 'LΞΞ7ΞÐ™';
const VERSION = '1.33.007.77*_testphase-001[ALPHA]';
const RELEASE_TARGET = '1.33.007.77* (Jan 2027 Full Public Release)';

const CSGO_CFG_DIR = 'C:\\Program Files (x86)\\Steam\\steamapps\\common\\Counter-Strike Global Offensive\\game\\csgo\\cfg';
const USER_OPTIONS_CFG = path.join(CSGO_CFG_DIR, 'user', 'user_options.cfg');
const ENGINE_PS1 = 'C:\\Users\\BAZE²\\Desktop\\LEETED_Setup_v1.33.7.77\\resources\\app\\scripts\\LEETED_Engine.ps1';
const CLEAN_START_PS1 = 'C:\\DEVKiTZ\\04_SYSTEM\\startup\\dkz-cs2-clean-start.ps1';
const STRESS_TEST_PS1 = 'C:\\DEVKiTZ\\01_PROJECTS\\LEETED_R14_STAGING\\STRESS_TEST_R14_CFG.ps1';
const SERVER_PICKER_EXE = 'C:\\Users\\BAZE²\\Desktop\\CS2-ProGaming-Optimizer\\assets\\CS2ServerPicker.exe';

let sessionCwd = fs.existsSync('C:\\DEVKiTZ') ? 'C:\\DEVKiTZ' : process.cwd();

const DUCKDB_CATALOG = [
  { id: 'CFG-00', cat: 'CFG', key: '999 Hz / fps_max 999 (143 Hz Optional)', val: '-freq 999 +fps_max 999', unit: 'Hz/FPS', tier: 'PRO', desc: '999 Hz & fps_max 999 als aktiver LΞΞ7ΞÐ™ Standard (opt_freq_mode_999); 143 Hz optional auswaehlbar (opt_freq_mode_143).' },
  { id: 'GPU-01', cat: 'GPU', key: 'NVIDIA Profile Inspector (BIG Clan / se0rFPS)', val: 'leeted-bigclan-cs2.nip', unit: 'NIP XML', tier: 'PRO', desc: 'BIG Clan Low-Latency Profil (Uncapped 999 FPS, Low Latency On, Pre-Rendered 1, Power Max Perf, Turing/RTX Auto-Tune).' },
  { id: 'CFG-01', cat: 'CFG', key: 'sensitivity / y_scale', val: '0.33 / SPACE 0.405 / FIRE 0.25 / Y 1.5', unit: 'Ratio', tier: 'R14', desc: 'R14 Linear-Skala: Idle=0.33, SPACE=0.405, Schuss=0.25, Y-Scale permanent 1.5 (+vol 0.33 / -vol 0.22).' },
  { id: 'CFG-02', cat: 'CFG', key: 'EINFG (INS)', val: '+r14_ins_refresh', unit: 'Bind', tier: 'R14', desc: 'Halten = Konsole AUF mit LΞΞ7ΞÐ™ ASCII-Keymap (kein Re-Bind); Loslassen = Konsole ZU + R14_REFRESH.cfg (<8ms).' },
  { id: 'CFG-03', cat: 'CFG', key: 'POS1 (HOME)', val: '+r14_pos1_faceit', unit: 'Bind', tier: 'R14', desc: '-faceit Darstellung (echte Namen, Spielerfotos, Farbenrand) + Scoreboard + callvote.' },
  { id: 'CFG-04', cat: 'CFG', key: 'Taste H / ALT+H', val: 'Viewmodel / HUD-Farbe', unit: 'Bind', tier: 'R14', desc: 'H wechselt Viewmodel (User -> Proview -> Trillview); ALT+H schaltet HUD-Farbe.' },
  { id: 'CFG-05', cat: 'CFG', key: 'Taste 3 / 4 + Wheel', val: '+r14_nade3 / +r14_nade4', unit: 'Bind', tier: 'R14', desc: '3 = Non-Damage (Flash/Smoke/Decoy); 4 = Damage (HE/Molo Fix); Halten + Scroll = Cycle.' },
  { id: 'CFG-06', cat: 'CFG', key: 'Taste R / MWheelUp', val: '+r14_reload_radar / +mwup_reload', unit: 'Bind', tier: 'R14', desc: 'R halten = lautloses Reload + +radarzoom; MWheelUp = Reload mit aktueller Waffe in der Hand.' },
  { id: 'CFG-07', cat: 'CFG', key: 'CAPSLOCK + Wheel / G', val: '+dropbomb / +r14_g_menu', unit: 'Bind', tier: 'R14', desc: 'CAPS halten + Wheel wirft einzelne Granaten; CAPS+G/ALT+CAPS = Waffe droppen; G/SPACE+G = Graffiti.' },
  { id: 'CFG-08', cat: 'CFG', key: 'Taste N / ALT+B / B+SPACE', val: '+r14_n_jump_mode / Swap', unit: 'Bind', tier: 'R14', desc: 'N: Duckjump <-> Silent Jump (1 Action/Event) + Konsole-Hold; ALT+B: Jump-Mode; B halten+SPACE tauscht B & SPACE live.' },
  { id: 'CFG-09', cat: 'CFG', key: 'SPACE + 2x SHIFT', val: 'Sneak-Latch (historisch)', unit: 'Bind', tier: 'R14', desc: 'Historischer Doppelklick-Sneak-Latch in SPACE (dauerhaft Schleichen bis naechster SHIFT-Druck; 1x SHIFT resettet).' },
  { id: 'CFG-10', cat: 'CFG', key: 'Q / SPACE+Q Messer / E Tuer & Defuse', val: '+qyq / +use_buy / +cmalt', unit: 'Bind', tier: 'R14', desc: 'Q=Pistole (+MWUp=Lock); SPACE+Q=Messer-Rennen Latch (+E=Pistole-Latch); E+W/SHIFT=Nur +use Tueren (0ms Schussbereit); E-Defuse=1.Flash->2.Decoy->3.Smoke; ALT=Donate.' },
  { id: 'CFG-11', cat: 'CFG', key: 'ALT+V', val: 'clutch_mode_toggle', unit: 'Bind', tier: 'R14', desc: 'Nativer CS2 Voice-Clutch Fix ohne legacy -voice_key Reset.' },
  { id: 'CFG-12', cat: 'PRIVACY', key: 'cl_crosshair_friendly_warning', val: '0', unit: 'Convar', tier: 'LOCK', desc: 'Deaktiviert Fadenkreuz-Warnung auf Mitspielern/Freunden; cl_show_observer_crosshair 0.' },
  { id: 'CFG-13', cat: 'AUDIO', key: 'snd_mute_losefocus', val: 'false', unit: 'Convar', tier: 'LOCK', desc: 'Ton bleibt aktiv wenn CS2 minimiert oder fokusslos ist (Alt-Tab Matchready).' },
  { id: 'CFG-14', cat: 'CFG', key: 'Debug-Modus & 3-Part Start-Konsole', val: 'debug / opt_debug_mode_0', unit: 'Console', tier: 'R14', desc: 'Standard sauber (nur User/Echos/Teamsay); Befehl debug schaltet Laufzeit-Logs AN/AUS; Start-Screen: LΞΞ7ΞÐ™ ASCII + Keymap + Funktions-Board.' },
  { id: 'GPU-01', cat: 'GPU', key: 'NVIDIA Reflex (r_low_latency)', val: '2 (EIN + BOOST · 0.00ms Sleep)', unit: 'Dropdown', tier: 'SYS', desc: 'ULTIMATE Standard=2 (EIN+BOOST mit engine_low_latency_sleep_after_client_tick=false); 1=EIN; 0=AUS.' },
  { id: 'GPU-02', cat: 'GPU', key: 'Spielerkontrast (r_player_visibility_mode)', val: '1 (ULTIMATE EIN) / 0', unit: 'Dropdown', tier: 'SYS', desc: '1=EIN (ULTIMATE Kontrast-Boost in dunklen Ecken), 0=AUS (LAN-Kanten).' },
  { id: 'GPU-03', cat: 'GPU', key: 'NVIDIA & CS2 ULTIMATE Preset', val: 'ULTIMATE @ 999 Hz', unit: 'Preset', tier: 'PRO', desc: 'PowerMizer Max Performance, EnableLowLatencyMode=1, EnableGR535=0, CMAA2, Schatten Sehr Hoch + Alle, Anisotrop 4x, HDR Qualitaet.' },
  { id: 'NET-01', cat: 'NET', key: 'TCP-Optimizer 1:1 & MTU', val: 'Eth=1460 · VPN=1420', unit: 'Bytes', tier: 'SYS', desc: 'CTCP CongestionProvider=5, AutoTuning=3, ECN=1, TcpAckFrequency=1, TCPNoDelay=1.' },
  { id: 'NET-02', cat: 'NET', key: 'Live-TTL Kalibrierung', val: '64 - MedianHops', unit: 'TTL', tier: 'SYS', desc: 'Asynchroner 5-Target Ping-Sweep auf auswaehlbarem Netzwerkadapter/IP.' },
  { id: 'NET-03', cat: 'NET', key: 'CS2 Rate & Buffer', val: '98304 / 0-Tick', unit: 'B/s', tier: 'PRO', desc: 'LOW=98304 Anti-Bloat Standard · cl_net_buffer_ticks=0 · AFD=65536.' },
  { id: 'KRN-01', cat: 'KERNEL', key: 'NtSetTimerResolution + Standby Purge', val: '0.50 ms', unit: 'NT-Syscall', tier: 'PRO', desc: 'NT-Kernel Timer Lock + NtSetSystemInformation Standby-List Purge.' },
  { id: 'KRN-02', cat: 'MOUSE', key: 'CPLMouseFix + SPI_SETMOUSE', val: '[0, 0, 0] 1:1', unit: 'Kernel', tier: 'PRO', desc: 'SmoothMouseX/Y Linear Hex-Kurven + Win32 RAM Watchdog gegen Beschleunigung.' },
  { id: 'SYS-01', cat: 'GAMEMODE', key: 'GAME MODE (Explorer & Browser Kill)', val: 'Whitelist Protected', unit: 'Mode', tier: 'PRO', desc: 'Beendet explorer.exe + Browser mit Autostart-/Dev-/Steam-/CS2-Whitelist + Overlay Exit.' },
  { id: 'APP-01', cat: 'COMMS', key: 'Discord PiP / TeamSpeak / Server Picker', val: 'Live Integration', unit: 'Tool', tier: 'UI', desc: 'Always-On-Top Discord PiP (Minimiert auf X), TS3 Start/Install, CS2 Server Picker.' },
  { id: 'APP-02', cat: 'DEV', key: 'LEETERM[DEV-CMD] ESC Entwicklerkonsole', val: 'cmd.exe Bridge (:1337)', unit: 'Shell', tier: 'R14', desc: 'ESC oeffnet unten im Fensterboden einen aufziehbaren Split-Drawer verbunden mit lokaler cmd.exe (Landing, GameMode, Taktik).' },
  { id: 'TAC-01', cat: 'TAKTIK', key: 'LΞΞ7ΞÐ™ Taktik-Board v2.0', val: '7 Active Maps', unit: 'Board', tier: 'R14', desc: 'Mirage, Inferno, Nuke, Ancient, Anubis, Dust2, Train · Canvas, setpos, Economy, Timer.' }
];

const REG_CACHE = { ts: 0, data: null };

function isLoopback(req) {
  const addr = String((req && req.socket && req.socket.remoteAddress) || '');
  return addr === '127.0.0.1' || addr === '::1' || addr === '::ffff:127.0.0.1';
}

function getLanIp() {
  const ifaces = os.networkInterfaces();
  let preferred = '';
  for (const name of Object.keys(ifaces)) {
    for (const net of ifaces[name] || []) {
      if (net.family === 'IPv4' && !net.internal) {
        if (net.address.startsWith('192.168.')) return net.address;
        if (!preferred) preferred = net.address;
      }
    }
  }
  return preferred || '192.168.2.69';
}

function readRegistrySnapshot(forceFresh) {
  return new Promise((resolve) => {
    const now = Date.now();
    if (!forceFresh && REG_CACHE.data && now - REG_CACHE.ts < 2500) {
      return resolve(REG_CACHE.data);
    }
    const psCmd = '$r = Get-ItemProperty "HKCU:\\Software\\LEETED\\Netcode" -ErrorAction SilentlyContinue; if ($r) { $r | Select-Object RatePreset,RateValue,TargetMtu,CustomTTL,LaunchThreads,Pinned,LockedLaunchOptions,TargetFreq,LockedResolution,LockedDisplayMode,LockedVideoPreset,PlayerContrast,ReflexMode,DebugMode,CalibAdapter,GameModeActive,NpiApplied,NpiProfile | ConvertTo-Json -Compress } else { "{}" }';
    execFile('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', psCmd], { timeout: 2500, windowsHide: true }, (err, stdout) => {
      let parsed = {};
      if (!err && stdout) {
        try { parsed = JSON.parse(stdout.trim() || '{}'); } catch (_) { parsed = {}; }
      }
      REG_CACHE.ts = Date.now();
      REG_CACHE.data = parsed;
      resolve(parsed);
    });
  });
}

function queryDuckCatalog(rawQuery) {
  const q = String(rawQuery || '').trim();
  const rows = DUCKDB_CATALOG;
  if (!q || q === '*' || q.toUpperCase() === 'SELECT *') {
    return rows;
  }
  const whereMatch = q.match(/where\s+(.+)$/i);
  if (whereMatch) {
    const clause = whereMatch[1];
    const eqMatch = clause.match(/([a-z_]+)\s*=\s*['"]?([a-zA-Z0-9_\-.*]+)['"]?/i);
    if (eqMatch) {
      const col = eqMatch[1].toLowerCase();
      const val = eqMatch[2].toLowerCase();
      return rows.filter((r) => String(r[col] || '').toLowerCase() === val);
    }
    const likeMatch = clause.match(/([a-z_]+)\s+like\s+['"]%?([^%'"]+)%?['"]/i);
    if (likeMatch) {
      const col = likeMatch[1].toLowerCase();
      const val = likeMatch[2].toLowerCase();
      return rows.filter((r) => String(r[col] || '').toLowerCase().includes(val));
    }
  }
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  return rows.filter((r) => {
    const hay = `${r.id} ${r.cat} ${r.key} ${r.val} ${r.tier} ${r.desc}`.toLowerCase();
    return terms.every((t) => hay.includes(t));
  });
}

function executeLocalCmd(rawCmd) {
  return new Promise((resolve) => {
    const cmdText = String(rawCmd || '').trim();
    if (!cmdText) {
      return resolve({ ok: true, cwd: sessionCwd, exitCode: 0, stdout: '', stderr: '', elapsedMs: 0 });
    }
    const t0 = performance.now();
    const marker = '__L3373D_CWD__=';
    const wrapped = `chcp 65001 >nul & ${cmdText} & echo. & echo ${marker}%CD%`;
    execFile(
      'cmd.exe',
      ['/d', '/s', '/c', wrapped],
      {
        cwd: fs.existsSync(sessionCwd) ? sessionCwd : 'C:\\',
        timeout: 15000,
        maxBuffer: 1024 * 1024,
        windowsHide: true,
        encoding: 'utf8'
      },
      (err, stdout, stderr) => {
        let outStr = String(stdout || '');
        const errStr = String(stderr || '');
        const lines = outStr.split(/\r?\n/);
        const kept = [];
        for (const ln of lines) {
          if (ln.startsWith(marker)) {
            const candidate = ln.slice(marker.length).trim();
            if (candidate && fs.existsSync(candidate)) {
              sessionCwd = candidate;
            }
          } else {
            kept.push(ln);
          }
        }
        outStr = kept.join('\n').replace(/\n+$/, '');
        const exitCode = err && typeof err.code === 'number' ? err.code : (err ? 1 : 0);
        const elapsedMs = Math.round((performance.now() - t0) * 100) / 100;
        resolve({
          ok: !err || exitCode === 0,
          cwd: sessionCwd,
          exitCode,
          stdout: outStr,
          stderr: errStr.trim(),
          timedOut: Boolean(err && err.killed),
          elapsedMs
        });
      }
    );
  });
}

function openNativeCmdWindow() {
  const startDir = fs.existsSync(sessionCwd) ? sessionCwd : 'C:\\DEVKiTZ';
  spawn(
    'cmd.exe',
    ['/c', 'start', `${BRAND_LOGO} DEV CONSOLE`, 'cmd.exe', '/k', `cd /d "${startDir}" && echo ${BRAND_LOGO} R14 PRO DEV CONSOLE [VERBUNDEN MIT LEETERM :1337]`],
    { detached: true, stdio: 'ignore', windowsHide: true }
  ).unref();
  return { ok: true, cwd: startDir, msg: `Lokale cmd.exe geoeffnet in ${startDir}` };
}

function updateLiveSettings(payload) {
  return new Promise((resolve) => {
    const p = payload || {};
    readRegistrySnapshot(true).then((reg) => {
      const targetFreq = Number(p.targetFreq) === 143 ? 143 : (Number(p.targetFreq) === 999 ? 999 : (Number(reg.TargetFreq) === 143 ? 143 : 999));
      const allowedPresets = ['ULTIMATE', 'LEETED', 'STD', 'BOOST'];
      const videoPreset = allowedPresets.includes(String(p.videoPreset || '').toUpperCase())
        ? String(p.videoPreset).toUpperCase()
        : (reg.LockedVideoPreset || 'ULTIMATE');
      const reflexMode = [0, 1, 2].includes(Number(p.reflexMode))
        ? Number(p.reflexMode)
        : (videoPreset === 'ULTIMATE' && p.reflexMode === undefined ? 2 : (typeof reg.ReflexMode === 'number' ? reg.ReflexMode : 2));
      const playerContrast = [0, 1].includes(Number(p.playerContrast))
        ? Number(p.playerContrast)
        : (videoPreset === 'ULTIMATE' && p.playerContrast === undefined ? 1 : (typeof reg.PlayerContrast === 'number' ? reg.PlayerContrast : 1));
      const debugMode = [0, 1].includes(Number(p.debugMode))
        ? Number(p.debugMode)
        : (typeof reg.DebugMode === 'number' ? reg.DebugMode : 0);
      const threads = Number(reg.LaunchThreads) > 0 ? Number(reg.LaunchThreads) : 12;
      const launchOptions = `-high -threads ${threads} -novid -freq ${targetFreq} +fps_max 999 +exec valve.rc`;

      // Update DebugMode in user_options.cfg (UTF-8 WITHOUT BOM!)
      try {
        if (fs.existsSync(USER_OPTIONS_CFG)) {
          let uTxt = fs.readFileSync(USER_OPTIONS_CFG, 'utf8').replace(/^\uFEFF/, '');
          uTxt = uTxt.replace(/^opt_debug_mode_[01]\s*$/m, `opt_debug_mode_${debugMode}`);
          uTxt = uTxt.replace(/^opt_freq_mode_(?:999|143)\s*$/m, `opt_freq_mode_${targetFreq}`);
          fs.writeFileSync(USER_OPTIONS_CFG, Buffer.from(uTxt, 'utf8'));
        }
      } catch (_) {}

      const psArgs = [
        '-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', ENGINE_PS1,
        '-Mode', 'video_launch_set',
        '-VideoPreset', videoPreset,
        '-TargetFreq', String(targetFreq),
        '-ReflexMode', String(reflexMode),
        '-PlayerContrast', String(playerContrast),
        '-LaunchOptions', launchOptions
      ];
      execFile('powershell.exe', psArgs, { timeout: 10000, windowsHide: true }, () => {
        execFile(
          'powershell.exe',
          ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', `Set-ItemProperty -Path "HKCU:\\Software\\LEETED\\Netcode" -Name "DebugMode" -Value ${debugMode} -Type DWord -Force`],
          { timeout: 2500, windowsHide: true },
          async () => {
            REG_CACHE.ts = 0;
            const updated = await readRegistrySnapshot(true);
            resolve({
              ok: true,
              settings: {
                targetFreq,
                videoPreset,
                reflexMode,
                playerContrast,
                debugMode,
                launchOptions: updated.LockedLaunchOptions || launchOptions
              }
            });
          }
        );
      });
    });
  });
}

function runStandaloneAction(action, payload) {
  if (action === 'teamspeak') {
    spawn('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', ENGINE_PS1, '-Mode', 'teamspeak_action'], { detached: true, stdio: 'ignore', windowsHide: true }).unref();
    return { ok: true, msg: 'TeamSpeak action triggered' };
  }
  if (action === 'server_picker') {
    if (fs.existsSync(SERVER_PICKER_EXE)) {
      spawn(SERVER_PICKER_EXE, [], { detached: true, stdio: 'ignore' }).unref();
      return { ok: true, msg: 'CS2ServerPicker launched' };
    }
    return { ok: false, msg: 'CS2ServerPicker.exe not found' };
  }
  if (action === 'cs2_clean') {
    spawn('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', CLEAN_START_PS1], { detached: true, stdio: 'ignore' }).unref();
    return { ok: true, msg: 'Clean & CS2 Start (730) launched' };
  }
  if (action === 'npi_open') {
    spawn('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', ENGINE_PS1, '-Mode', 'npi_open'], { detached: true, stdio: 'ignore', windowsHide: true }).unref();
    return { ok: true, msg: 'NVIDIA Profile Inspector (BIG Clan / 999 FPS) opened' };
  }
  if (action === 'npi_apply') {
    spawn('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', ENGINE_PS1, '-Mode', 'npi_apply'], { detached: true, stdio: 'ignore', windowsHide: true }).unref();
    return { ok: true, msg: 'NVIDIA Profile Inspector BIG Clan / 999 FPS profile applied' };
  }
  if (action === 'gamemode') {
    if (payload && payload.active && payload.withCs2 && fs.existsSync(CLEAN_START_PS1)) {
      spawn('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', CLEAN_START_PS1, '-GameMode'], { detached: true, stdio: 'ignore' }).unref();
      return { ok: true, msg: 'GAME MODE + CS2 (App 730) clean launch started' };
    }
    const mode = payload && payload.active ? 'gamemode_on' : 'gamemode_off';
    spawn('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', ENGINE_PS1, '-Mode', mode], { detached: true, stdio: 'ignore', windowsHide: true }).unref();
    return { ok: true, msg: `Engine ${mode} triggered` };
  }
  if (action === 'discord_pip') {
    spawn('cmd.exe', ['/c', 'start', '', 'https://discord.com/app'], { detached: true, stdio: 'ignore', windowsHide: true }).unref();
    return { ok: true, msg: 'Discord opened in default handler (use Electron app for always-on-top PiP)' };
  }
  return { ok: false, msg: 'Unknown standalone action' };
}

function sendJson(res, code, data) {
  res.writeHead(code, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  });
  res.end(JSON.stringify(data));
}

function parseJsonBody(req) {
  return new Promise((resolve) => {
    const chunks = [];
    let size = 0;
    req.on('data', (c) => {
      size += c.length;
      if (size <= 1048576) chunks.push(c);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8').trim();
        resolve(raw ? JSON.parse(raw) : {});
      } catch (_) {
        resolve({});
      }
    });
  });
}

function mimeFor(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.html') return 'text/html; charset=utf-8';
  if (ext === '.js') return 'application/javascript; charset=utf-8';
  if (ext === '.css') return 'text/css; charset=utf-8';
  if (ext === '.json') return 'application/json; charset=utf-8';
  if (ext === '.svg') return 'image/svg+xml';
  if (ext === '.png') return 'image/png';
  return 'application/octet-stream';
}

function resolveStaticFile(webRoot, pathname) {
  const cleanRel = pathname === '/' ? 'index.html' : decodeURIComponent(pathname).replace(/^\/+/, '');
  if (cleanRel.includes('..')) return null;
  const primary = path.join(webRoot, cleanRel);
  if (fs.existsSync(primary) && fs.statSync(primary).isFile()) return primary;
  if (cleanRel === 'taktik.html') {
    const cs2Taktik = path.join(CSGO_CFG_DIR, 'taktik.html');
    if (fs.existsSync(cs2Taktik)) return cs2Taktik;
  }
  const rendererFallback = path.join(__dirname, '..', 'renderer', cleanRel);
  if (fs.existsSync(rendererFallback) && fs.statSync(rendererFallback).isFile()) return rendererFallback;
  const fallback = path.join(__dirname, cleanRel);
  if (fs.existsSync(fallback) && fs.statSync(fallback).isFile()) return fallback;
  return null;
}

function startServer(opts = {}) {
  const webRoot = opts.webRoot && fs.existsSync(opts.webRoot)
    ? opts.webRoot
    : (fs.existsSync('C:\\DEVKiTZ\\01_PROJECTS\\LEETERM_WEB_TM') ? 'C:\\DEVKiTZ\\01_PROJECTS\\LEETERM_WEB_TM' : __dirname);
  const port = opts.port || PORT;

  return new Promise((resolve) => {
    const server = http.createServer(async (req, res) => {
      const reqUrl = new URL(req.url || '/', `http://127.0.0.1:${port}`);
      const pathname = reqUrl.pathname;

      if (req.method === 'OPTIONS') {
        return sendJson(res, 200, { ok: true });
      }

      if (pathname === '/api/status' && req.method === 'GET') {
        const reg = await readRegistrySnapshot(reqUrl.searchParams.get('fresh') === '1');
        const lanIp = getLanIp();
        const fq = Number(reg.TargetFreq) === 143 ? 143 : 999;
        return sendJson(res, 200, {
          ok: true,
          brand: `${BRAND_LOGO} · LEETERM[WEB]™*`,
          logo: BRAND_LOGO,
          version: VERSION,
          releaseTarget: RELEASE_TARGET,
          port,
          loopback: isLoopback(req),
          cwd: sessionCwd,
          urls: {
            local: `http://127.0.0.1:${port}`,
            lan: `http://${lanIp}:${port}`,
            taktik: `http://${lanIp}:${port}/taktik.html`,
            gamemode: `http://${lanIp}:${port}/gamemode.html`,
            github: 'https://github.com/7IKED/LEETERM-WEB-TM',
            r14Repo: 'https://github.com/7IKED/LEETED-R14-PRO',
            brandRepo: 'https://github.com/7IKED/LEETED-BRAND-SUITE'
          },
          settings: {
            ratePreset: reg.RatePreset || 'LOW',
            rateValue: reg.RateValue || 98304,
            targetMtu: reg.TargetMtu || 1460,
            vpnMtu: 1420,
            customTtl: reg.CustomTTL || 58,
            launchThreads: reg.LaunchThreads || 12,
            targetFreq: fq,
            launchOptions: reg.LockedLaunchOptions || `-high -threads 12 -novid -freq ${fq} +fps_max 999 +exec valve.rc`,
            resolution: reg.LockedResolution || '1280x960',
            displayMode: reg.LockedDisplayMode || 'FULL',
            videoPreset: reg.LockedVideoPreset || 'ULTIMATE',
            playerContrast: typeof reg.PlayerContrast === 'number' ? reg.PlayerContrast : 1,
            reflexMode: typeof reg.ReflexMode === 'number' ? reg.ReflexMode : 2,
            debugMode: typeof reg.DebugMode === 'number' ? reg.DebugMode : 0,
            calibAdapter: reg.CalibAdapter || 'AUTO',
            gameModeActive: reg.GameModeActive === 1,
            npiApplied: reg.NpiApplied === 1,
            npiProfile: reg.NpiProfile || 'BIG_CLAN_999FPS'
          },
          catalogCount: DUCKDB_CATALOG.length,
          timestamp: new Date().toISOString()
        });
      }

      if (pathname === '/api/duckdb' && req.method === 'GET') {
        const t0 = performance.now();
        const q = reqUrl.searchParams.get('q') || '';
        const rows = queryDuckCatalog(q);
        const elapsedMs = Math.round((performance.now() - t0) * 100) / 100;
        return sendJson(res, 200, {
          ok: true,
          engine: 'DuckDB-Columnar/LEETERM',
          query: q,
          elapsedMs,
          count: rows.length,
          rows
        });
      }

      if (pathname === '/api/cmd' && req.method === 'POST') {
        if (!isLoopback(req)) {
          return sendJson(res, 403, { ok: false, error: 'Loopback only (127.0.0.1 / ::1): Lokale cmd.exe ist aus Sicherheitsgruenden fuer LAN gesperrt.' });
        }
        const body = await parseJsonBody(req);
        if (body.cmd === '__stress_test__') {
          const r = await executeLocalCmd(`powershell.exe -NoProfile -ExecutionPolicy Bypass -File "${STRESS_TEST_PS1}"`);
          return sendJson(res, 200, r);
        }
        const r = await executeLocalCmd(body.cmd || '');
        return sendJson(res, 200, r);
      }

      if (pathname === '/api/open-cmd' && req.method === 'POST') {
        if (!isLoopback(req)) {
          return sendJson(res, 403, { ok: false, error: 'Loopback only (127.0.0.1 / ::1)' });
        }
        return sendJson(res, 200, openNativeCmdWindow());
      }

      if (pathname === '/api/settings' && req.method === 'POST') {
        if (!isLoopback(req)) {
          return sendJson(res, 403, { ok: false, error: 'Loopback only (127.0.0.1 / ::1)' });
        }
        const body = await parseJsonBody(req);
        const r = await updateLiveSettings(body);
        return sendJson(res, 200, r);
      }

      if (pathname === '/api/launch' && req.method === 'POST') {
        const body = await parseJsonBody(req);
        const target = String(body.target || '');
        if (typeof opts.onAction === 'function') {
          const r = await Promise.resolve(opts.onAction(target, body));
          return sendJson(res, 200, { ok: true, delegated: true, target, result: r || null });
        }
        const r = runStandaloneAction(target, body);
        return sendJson(res, r.ok ? 200 : 400, { ...r, target });
      }

      if (pathname === '/api/gamemode' && req.method === 'POST') {
        const body = await parseJsonBody(req);
        const active = Boolean(body.active);
        if (typeof opts.onAction === 'function') {
          const r = await Promise.resolve(opts.onAction('gamemode', { active, withCs2: Boolean(body.withCs2) }));
          return sendJson(res, 200, { ok: true, delegated: true, active, result: r || null });
        }
        const r = runStandaloneAction('gamemode', { active, withCs2: Boolean(body.withCs2) });
        return sendJson(res, 200, { ...r, active });
      }

      const filePath = resolveStaticFile(webRoot, pathname);
      if (!filePath) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        return res.end(`${BRAND_LOGO} · LEETERM[WEB]™* · 404 Not Found`);
      }
      fs.readFile(filePath, (err, buf) => {
        if (err) {
          res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
          return res.end('Internal Server Error');
        }
        res.writeHead(200, {
          'Content-Type': mimeFor(filePath),
          'Cache-Control': 'no-store'
        });
        res.end(buf);
      });
    });

    server.once('error', (err) => {
      if (err && err.code === 'EADDRINUSE') {
        resolve({ server: null, alreadyRunning: true, port });
      } else {
        resolve({ server: null, error: err ? err.message : 'listen error', port });
      }
    });

    server.listen(port, HOST, () => {
      resolve({ server, alreadyRunning: false, port });
    });
  });
}

if (require.main === module) {
  startServer();
}

module.exports = { startServer, PORT, VERSION, BRAND_LOGO, DUCKDB_CATALOG };
