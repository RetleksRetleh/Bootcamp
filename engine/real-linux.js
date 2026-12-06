// Real Linux 6.8 x86 VM in WebAssembly (v86 + xterm.js)
// Supports persistent VM across lessons, lab file provisioning, typed command history,
// and real guest filesystem snapshots for automated grading in Linux practices.
window.RealLinuxVM = (() => {
  let emulator = null;
  let term = null;
  let fitAddon = null;
  let termHostEl = null;
  let resizeObserver = null;
  let status = "idle"; // "idle" | "booting" | "ready" | "error"
  let statusListeners = new Set();
  let byteListeners = new Set();
  let readyResolvers = [];
  let pendingCommands = [];
  let recentBuffer = "";
  let typedHistory = [];
  let currentInputLine = "";

  function setStatus(next, detail = "") {
    status = next;
    if (next === "ready") {
      const resolvers = readyResolvers;
      readyResolvers = [];
      resolvers.forEach((fn) => fn(true));
    }
    for (const fn of statusListeners) {
      try { fn(status, detail); } catch {}
    }
  }

  function onStatus(fn) {
    statusListeners.add(fn);
    fn(status, "");
    return () => statusListeners.delete(fn);
  }

  function waitUntilReady(timeoutMs = 35000) {
    if (status === "ready") return Promise.resolve(true);
    if (status === "idle") boot();
    if (status === "error") return Promise.resolve(false);
    return new Promise((resolve) => {
      const timer = setTimeout(() => resolve(false), timeoutMs);
      readyResolvers.push((ok) => {
        clearTimeout(timer);
        resolve(ok);
      });
    });
  }

  function ensureTerm() {
    if (term) return;
    const TermCtor = window.Terminal;
    const FitCtor = window.FitAddon?.FitAddon;
    if (!TermCtor) throw new Error("xterm.js не загружен");
    term = new TermCtor({
      cursorBlink: true,
      fontFamily: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
      fontSize: 13,
      lineHeight: 1.35,
      theme: {
        background: "#080a09",
        foreground: "#e4ece8",
        cursor: "#56feae",
        selectionBackground: "rgba(86, 254, 174, 0.25)",
        green: "#56feae",
        brightGreen: "#56feae",
        yellow: "#ffd84d",
        red: "#ff6b6b"
      }
    });
    if (FitCtor) {
      fitAddon = new FitCtor();
      term.loadAddon(fitAddon);
    }
    termHostEl = document.createElement("div");
    termHostEl.className = "xterm-host-inner";
    term.open(termHostEl);

    term.onData((data) => {
      if (!emulator) return;
      emulator.serial0_send(data);
      // Track typed lines for practice checks (e.g., hostname / wc / df checks)
      for (let i = 0; i < data.length; i++) {
        const ch = data[i];
        if (ch === "\r" || ch === "\n") {
          const clean = currentInputLine.trim();
          if (clean) typedHistory.push(clean);
          currentInputLine = "";
        } else if (ch === "\x7f" || ch === "\b") {
          currentInputLine = currentInputLine.slice(0, -1);
        } else if (ch >= " " && ch <= "~") {
          currentInputLine += ch;
        }
      }
    });
  }

  function boot() {
    if (emulator) return;
    if (window.location.protocol === "file:") {
      ensureTerm();
      term.writeln("\x1b[33m[Real Linux WASM]\x1b[0m Браузер блокирует загрузку .wasm по file://.");
      term.writeln("Запустите start-local.bat (http://localhost:8765) или откройте сайт на GitHub Pages.");
      setStatus("error", "Нужен HTTP / GitHub Pages");
      return;
    }
    if (typeof window.V86 !== "function") {
      ensureTerm();
      term.writeln("\x1b[31m[Ошибка]\x1b[0m libv86.js не загружен.");
      setStatus("error", "libv86.js не найден");
      return;
    }

    ensureTerm();
    recentBuffer = "";
    typedHistory = [];
    currentInputLine = "";
    setStatus("booting", "Загрузка ядра Linux 6.8 (~5-10 сек)...");
    term.reset();
    term.writeln("\x1b[32m● Загружаю настоящий Linux 6.8 (Buildroot/BusyBox) в WebAssembly (v86)...\x1b[0m");
    term.writeln("\x1b[90m  Ядро запускается прямо в вашем браузере — без сервера и VPS.\x1b[0m\r\n");

    try {
      emulator = new window.V86({
        wasm_path: "./vendor/v86/v86.wasm",
        memory_size: 128 * 1024 * 1024,
        vga_memory_size: 2 * 1024 * 1024,
        bios: { url: "./vendor/v86/seabios.bin" },
        vga_bios: { url: "./vendor/v86/vgabios.bin" },
        bzimage: { url: "./vendor/v86/buildroot-bzimage68.bin", async: false },
        filesystem: {},
        cmdline: "tsc=reliable mitigations=off random.trust_cpu=on",
        autostart: true,
        disable_keyboard: true
      });

      emulator.add_listener("serial0-output-byte", (byte) => {
        term.write(new Uint8Array([byte]));
        const ch = String.fromCharCode(byte);
        for (const listener of byteListeners) {
          try { listener(ch); } catch {}
        }
        recentBuffer = (recentBuffer + ch).slice(-120);
        if (status !== "ready" && (recentBuffer.includes("~% ") || recentBuffer.includes("# ") || recentBuffer.includes("/ #"))) {
          setStatus("ready", "Linux 6.8 готов");
          if (pendingCommands.length) {
            const cmds = [...pendingCommands];
            pendingCommands = [];
            setTimeout(() => {
              for (const c of cmds) {
                typedHistory.push(c);
                emulator.serial0_send(c + "\n");
              }
            }, 250);
          }
        }
      });
    } catch (err) {
      term.writeln(`\r\n\x1b[31mОшибка запуска VM: ${err.message}\x1b[0m`);
      setStatus("error", err.message);
    }
  }

  function mount(containerEl) {
    if (!containerEl) return;
    ensureTerm();
    containerEl.innerHTML = "";
    containerEl.appendChild(termHostEl);

    if (resizeObserver) resizeObserver.disconnect();
    resizeObserver = new ResizeObserver(() => {
      try { fitAddon?.fit(); } catch {}
    });
    resizeObserver.observe(containerEl);
    setTimeout(() => {
      try { fitAddon?.fit(); term.focus(); } catch {}
    }, 60);

    if (status === "idle") boot();
  }

  function sendCommand(cmdText) {
    const lines = String(cmdText || "")
      .split("\n")
      .map((l) => l.replace(/#.*$/, "").trim())
      .filter(Boolean);
    if (!lines.length) return;

    if (status === "idle") boot();
    if (status === "ready" && emulator) {
      for (const l of lines) {
        typedHistory.push(l);
        emulator.serial0_send(l + "\n");
      }
      term?.focus();
    } else {
      pendingCommands.push(...lines);
    }
  }

  // Execute a shell snippet silently-delimited and capture its exact output from real Linux 6.8
  async function execCaptured(shellSnippet, timeoutMs = 8000) {
    const ready = await waitUntilReady();
    if (!ready || !emulator) return { ok: false, output: "" };

    const token = Math.random().toString(36).slice(2, 8);
    const startMarker = `BSTART_${token}`;
    const endMarker = `BEND_${token}`;

    return new Promise((resolve) => {
      let buf = "";
      let finished = false;
      const done = (ok, output) => {
        if (finished) return;
        finished = true;
        clearTimeout(timer);
        byteListeners.delete(onChar);
        resolve({ ok, output });
      };

      const onChar = (ch) => {
        buf += ch;
        const sIdx = buf.indexOf(startMarker);
        if (sIdx >= 0) {
          const eIdx = buf.indexOf(endMarker, sIdx + startMarker.length);
          if (eIdx >= 0) {
            const raw = buf.slice(sIdx + startMarker.length, eIdx);
            const cleaned = raw.replace(/\r/g, "").replace(/\x1b\[[0-9;]*[A-Za-z]/g, "").trim();
            done(true, cleaned);
          }
        }
      };

      const timer = setTimeout(() => done(false, buf), timeoutMs);
      byteListeners.add(onChar);

      // Split marker strings in echo so PTY command echo never matches the actual marker!
      const wrapped = `echo "BSTART""_${token}"; ${shellSnippet}; echo "BEND""_${token}"\n`;
      emulator.serial0_send(wrapped);
    });
  }

  function shQuote(str) {
    return "'" + String(str).replace(/'/g, "'\\''") + "'";
  }

  // Provision lab directories, initial files, permissions, and cwd inside real Linux 6.8
  async function provisionLab(envSpec = {}) {
    const ready = await waitUntilReady();
    if (!ready || !emulator) return false;

    typedHistory = [];
    currentInputLine = "";

    const cmds = [
      "mkdir -p /home/devops /var/log/nginx /etc/nginx/sites-enabled /tmp",
      "rm -rf /home/devops/* 2>/dev/null || true",
      "export HOME=/home/devops"
    ];

    if (envSpec.hostname) {
      cmds.push(`hostname ${shQuote(envSpec.hostname)} 2>/dev/null || true`);
    }

    for (const d of envSpec.initialDirs || []) {
      cmds.push(`mkdir -p ${shQuote(d)}`);
    }

    for (const [fPath, content] of Object.entries(envSpec.initialFiles || {})) {
      const dir = fPath.slice(0, fPath.lastIndexOf("/")) || "/";
      cmds.push(`mkdir -p ${shQuote(dir)}`);
      const safeContent = String(content).replace(/\r\n/g, "\n");
      cmds.push(`cat << 'LABEOF_99' > ${shQuote(fPath)}\n${safeContent}\nLABEOF_99`);
    }

    for (const [fPath, mode] of Object.entries(envSpec.initialPermissions || {})) {
      cmds.push(`chmod ${mode} ${shQuote(fPath)} 2>/dev/null || true`);
    }

    const cwd = envSpec.initialCwd || "/home/devops";
    cmds.push(`mkdir -p ${shQuote(cwd)} && cd ${shQuote(cwd)}`);

    await execCaptured(cmds.join("\n"), 12000);
    term?.writeln(`\r\n\x1b[32m✓ [Real Linux 6.8] Стенд подготовлен в ${cwd}. Выполните задание и нажмите «Проверить решение».\x1b[0m`);
    emulator.serial0_send("\n");
    term?.focus();
    return true;
  }

  // Capture real Linux 6.8 filesystem state into an env-compatible snapshot so lab.checks run natively!
  async function snapshotForChecks(lab) {
    const envSpec = lab?.envSpec || {};
    const extraPaths = new Set(Object.keys(envSpec.initialFiles || {}));

    // Extract any absolute paths mentioned in solution/checks so we read them too
    const textPool = [lab?.solution || "", ...(lab?.checks || []).map((c) => c.label + " " + String(c.check))].join("\n");
    const pathMatches = textPool.match(/\/[a-zA-Z0-9._\-\/]+/g) || [];
    for (const p of pathMatches) {
      if (p.length > 2 && !p.startsWith("//")) extraPaths.add(p);
    }

    const inspectScript = [
      'echo "===DIRS==="',
      'find /home/devops /tmp /mnt /var/log /etc/nginx -maxdepth 4 -type d 2>/dev/null',
      'echo "===FILES==="',
      'for f in $(find /home/devops /tmp /mnt -maxdepth 4 -type f 2>/dev/null) ' + Array.from(extraPaths).map(shQuote).join(" ") + '; do ' +
        'if [ -f "$f" ]; then ' +
          'p=$(stat -c "%a" "$f" 2>/dev/null || echo "644"); ' +
          'echo "___FILE___${f}___PERM___${p}"; ' +
          'head -c 4096 "$f" 2>/dev/null; echo ""; ' +
        'fi; ' +
      'done',
      'echo "===ENDFILES==="'
    ].join("; ");

    const res = await execCaptured(inspectScript, 10000);
    const dirs = new Set(["/", "/home", "/home/devops", "/tmp", "/etc", "/var", "/var/log"]);
    const files = {};
    const permissions = {};

    if (res.ok) {
      const text = res.output;
      const dStart = text.indexOf("===DIRS===");
      const fStart = text.indexOf("===FILES===");
      const fEnd = text.indexOf("===ENDFILES===");

      if (dStart >= 0 && fStart > dStart) {
        text.slice(dStart + 10, fStart).split("\n").map((s) => s.trim()).filter(Boolean).forEach((d) => dirs.add(d));
      }
      if (fStart >= 0) {
        const filesChunk = text.slice(fStart + 11, fEnd > fStart ? fEnd : text.length);
        const blocks = filesChunk.split("___FILE___").slice(1);
        for (const blk of blocks) {
          const nlIdx = blk.indexOf("\n");
          const header = nlIdx >= 0 ? blk.slice(0, nlIdx) : blk;
          const body = nlIdx >= 0 ? blk.slice(nlIdx + 1).replace(/\n$/, "") : "";
          const [fPath, perm] = header.split("___PERM___");
          if (fPath) {
            files[fPath.trim()] = body;
            permissions[fPath.trim()] = (perm || "644").trim();
          }
        }
      }
    }

    // Build full safe env-compatible object so no check ever throws TypeError
    return {
      hostname: envSpec.hostname || "linux-6.8",
      user: "root",
      cwd: envSpec.initialCwd || "/home/devops",
      dirs,
      files,
      permissions,
      owners: {},
      disk: { usedGb: 10, totalGb: 40, inodesUsedPct: 5 },
      processes: [],
      services: {},
      firewall: { active: true, rules: [] },
      users: {},
      packages: [],
      mounts: [],
      git: { initialized: dirs.has((envSpec.initialCwd || "/home/devops") + "/.git"), branch: "main", branches: ["main"], commits: [], staged: [], conflicts: [], tags: [], pushed: false, config: {} },
      docker: { images: [], containers: [], networks: [], volumes: [], pushed: [], scanned: [] },
      k8s: { nodes: [], namespaces: [], pods: [], deployments: [], services: [], ingresses: [], configmaps: [], secrets: [], pvcs: [], hpas: [], rbac: [], workloads: [], helmReleases: [] },
      terraform: { initialized: false, planned: false, applied: false, resources: [] },
      ansible: { ranPlaybooks: [], changedCount: 0 },
      db: { tables: [], backupCreated: false, redis: {} },
      monitoring: { queriesRun: [], logQueriesRun: [] },
      history: [...typedHistory]
    };
  }

  function reboot() {
    if (emulator) {
      try { emulator.destroy(); } catch {}
      emulator = null;
    }
    status = "idle";
    typedHistory = [];
    boot();
  }

  function getStatus() {
    return status;
  }

  function getTypedHistory() {
    return [...typedHistory];
  }

  return { mount, boot, reboot, sendCommand, onStatus, getStatus, execCaptured, provisionLab, snapshotForChecks, getTypedHistory };
})();
