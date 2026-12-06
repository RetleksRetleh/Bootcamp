// Stateful virtual Linux & DevOps CLI Simulator Engine
// Supports: Linux filesystem & pipes, permissions, systemd/journalctl, networking (ss/dig/curl/ufw/ping),
// Nginx validation, Git workflow, Docker & Compose, Ansible, Terraform, Kubernetes (kubectl/helm),
// PostgreSQL (psql), Redis (redis-cli), PromQL, LogQL, and inline editor callbacks.

window.DevOpsSimulator = (() => {
  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function normalizePath(cwd, inputPath) {
    if (!inputPath || inputPath === ".") return cwd;
    if (inputPath === "~") return "/home/devops";
    let raw = inputPath.startsWith("~/")
      ? "/home/devops/" + inputPath.slice(2)
      : inputPath.startsWith("/")
      ? inputPath
      : `${cwd}/${inputPath}`;
    const parts = [];
    for (const seg of raw.split("/")) {
      if (!seg || seg === ".") continue;
      if (seg === "..") parts.pop();
      else parts.push(seg);
    }
    return "/" + parts.join("/");
  }

  function parentDir(path) {
    const idx = path.lastIndexOf("/");
    return idx <= 0 ? "/" : path.slice(0, idx);
  }

  function basename(path) {
    const idx = path.lastIndexOf("/");
    return idx < 0 ? path : path.slice(idx + 1);
  }

  function splitOutsideQuotes(str, delimiter) {
    const parts = [];
    let cur = "";
    let quote = null;
    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      if (quote) {
        if (ch === quote) quote = null;
        cur += ch;
      } else if (ch === '"' || ch === "'") {
        quote = ch;
        cur += ch;
      } else if (str.slice(i, i + delimiter.length) === delimiter) {
        parts.push(cur);
        cur = "";
        i += delimiter.length - 1;
      } else {
        cur += ch;
      }
    }
    parts.push(cur);
    return parts;
  }

  function tokenize(str) {
    const tokens = [];
    let current = "";
    let quote = null;
    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      if (quote) {
        if (ch === quote) quote = null;
        else current += ch;
      } else if (ch === '"' || ch === "'") {
        quote = ch;
      } else if (/\s/.test(ch)) {
        if (current) {
          tokens.push(current);
          current = "";
        }
      } else {
        current += ch;
      }
    }
    if (current) tokens.push(current);
    return tokens;
  }

  function createEnv(spec = {}) {
    const env = {
      hostname: spec.hostname || "prod-node-01",
      user: spec.user || "devops",
      cwd: spec.initialCwd || "/home/devops",
      dirs: new Set([
        "/",
        "/home",
        "/home/devops",
        "/etc",
        "/etc/nginx",
        "/etc/nginx/sites-enabled",
        "/etc/systemd",
        "/etc/systemd/system",
        "/var",
        "/var/log",
        "/var/log/nginx",
        "/tmp",
        ...(spec.initialDirs || [])
      ]),
      files: deepClone(spec.initialFiles || {}),
      permissions: deepClone(spec.initialPermissions || {}),
      owners: deepClone(spec.initialOwners || {}),
      disk: deepClone(
        spec.disk || {
          usedGb: 16,
          totalGb: 40,
          inodesUsedPct: 14
        }
      ),
      memory: deepClone(
        spec.memory || {
          totalMb: 4096,
          usedMb: 1280,
          freeMb: 1420,
          cacheMb: 1396
        }
      ),
      loadAvg: spec.loadAvg || "0.42, 0.38, 0.31",
      processes: deepClone(
        spec.processes || [
          { pid: 1, user: "root", cpu: "0.1", mem: "0.3", cmd: "/sbin/init systemd" },
          { pid: 312, user: "root", cpu: "0.0", mem: "0.2", cmd: "/usr/sbin/sshd -D" }
        ]
      ),
      services: deepClone(spec.services || {}),
      journal: deepClone(spec.journal || {}),
      firewall: deepClone(
        spec.firewall || {
          active: true,
          rules: ["22/tcp ALLOW Anywhere", "80/tcp ALLOW Anywhere", "443/tcp ALLOW Anywhere"]
        }
      ),
      dns: deepClone(
        spec.dns || {
          "localhost": "127.0.0.1",
          "api.internal": "10.0.1.15",
          "db.internal": "10.0.1.20",
          "prostodevops.local": "10.0.1.10"
        }
      ),
      git: deepClone(
        spec.git || {
          initialized: false,
          repoRoot: spec.initialCwd || "/home/devops",
          branch: "main",
          branches: ["main"],
          staged: [],
          commits: [],
          stashes: [],
          remotes: { origin: "git@github.com:team/infra.git" },
          pushed: false,
          conflicts: []
        }
      ),
      envVars: deepClone(spec.envVars || {
        PATH: "/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin",
        USER: spec.user || "devops",
        HOME: "/home/devops",
        SHELL: "/bin/bash"
      }),
      users: deepClone(spec.users || { root: { uid: 0, groups: ["root"] }, devops: { uid: 1000, groups: ["devops", "sudo"] } }),
      packages: deepClone(spec.packages || ["curl", "git", "openssh-server", "ufw"]),
      mounts: deepClone(spec.mounts || [{ device: "/dev/vda1", mountpoint: "/", fs: "ext4", size: "40G" }]),
      crontabs: deepClone(spec.crontabs || []),
      docker: deepClone(
        spec.docker || {
          images: [
            { repo: "nginx", tag: "1.25-alpine", id: "a91f3c2d8b10", size: "42.6MB" },
            { repo: "postgres", tag: "16-alpine", id: "b72e91f04c21", size: "245MB" },
            { repo: "redis", tag: "7-alpine", id: "c34a19d82f11", size: "35.4MB" }
          ],
          containers: [],
          networks: ["bridge", "host", "app-net"],
          volumes: ["pg_data"],
          pushed: [],
          scanned: []
        }
      ),
      k8s: deepClone(
        spec.k8s || {
          nodes: [
            { name: "k8s-cp-01", status: "Ready", roles: "control-plane", version: "v1.30.2" },
            { name: "k8s-wk-01", status: "Ready", roles: "worker", version: "v1.30.2" },
            { name: "k8s-wk-02", status: "Ready", roles: "worker", version: "v1.30.2" }
          ],
          namespaces: ["default", "kube-system"],
          pods: [],
          deployments: [],
          services: [
            { name: "kubernetes", ns: "default", type: "ClusterIP", clusterIp: "10.96.0.1", ports: "443/TCP" }
          ],
          ingresses: [],
          configmaps: [],
          secrets: [],
          pvcs: [],
          hpas: [],
          rbac: [],
          helmReleases: []
        }
      ),
      terraform: deepClone(
        spec.terraform || {
          initialized: false,
          planned: false,
          applied: false,
          resources: []
        }
      ),
      ansible: deepClone(
        spec.ansible || {
          ranPlaybooks: [],
          changedCount: 0
        }
      ),
      db: deepClone(
        spec.db || {
          tables: ["users", "orders", "payments"],
          maxConnections: 100,
          activeConnections: 12,
          backupCreated: false,
          redis: { "app:version": "2.4.1", "cache:health": "ok" }
        }
      ),
      monitoring: deepClone(
        spec.monitoring || {
          queriesRun: [],
          logQueriesRun: [],
          metrics: {
            http_5xx_rate: "0.42%",
            cpu_usage: "34.5%",
            disk_free: "60%"
          }
        }
      ),
      history: [],
      customHandlers: spec.customHandlers || null,
      httpResolver: spec.httpResolver || null,
      nginxValidator: spec.nginxValidator || null
    };

    // Ensure all parent dirs of initial files exist
    for (const filePath of Object.keys(env.files)) {
      ensureParentDirs(filePath);
    }

    function ensureParentDirs(filePath) {
      const segs = filePath.split("/").filter(Boolean);
      segs.pop();
      let cur = "";
      for (const s of segs) {
        cur += "/" + s;
        env.dirs.add(cur);
      }
    }

    function ensureDir(dirPath) {
      const segs = dirPath.split("/").filter(Boolean);
      let cur = "";
      for (const s of segs) {
        cur += "/" + s;
        env.dirs.add(cur);
      }
    }

    function listDir(dirPath) {
      const prefix = dirPath === "/" ? "/" : dirPath + "/";
      const map = new Map();
      for (const d of env.dirs) {
        if (d !== dirPath && d.startsWith(prefix)) {
          const name = d.slice(prefix.length).split("/")[0];
          if (name && !map.has(name)) map.set(name, { name, isDir: true, path: prefix + name });
        }
      }
      for (const f of Object.keys(env.files)) {
        if (f.startsWith(prefix)) {
          const rest = f.slice(prefix.length);
          if (!rest.includes("/")) {
            map.set(rest, { name: rest, isDir: false, path: f });
          }
        }
      }
      if (env.git.initialized && dirPath === env.git.repoRoot) {
        map.set(".git", { name: ".git", isDir: true, path: prefix + ".git" });
      }
      return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
    }

    function getListeningPorts() {
      const ports = [
        { proto: "tcp", addr: "0.0.0.0:22", proc: "sshd", pid: 312 }
      ];
      for (const [name, svc] of Object.entries(env.services)) {
        if (svc.active && svc.port) {
          ports.push({
            proto: "tcp",
            addr: `${svc.bind || "0.0.0.0"}:${svc.port}`,
            proc: name,
            pid: svc.pid || 400
          });
        }
      }
      for (const c of env.docker.containers) {
        if (c.status.startsWith("Up") && c.hostPort) {
          ports.push({
            proto: "tcp",
            addr: `0.0.0.0:${c.hostPort}`,
            proc: `docker-proxy (${c.name})`,
            pid: 900
          });
        }
      }
      return ports;
    }

    function validateNginx() {
      if (typeof env.nginxValidator === "function") {
        return env.nginxValidator(env);
      }
      const confPath = Object.keys(env.files).find(
        (p) => p.includes("/etc/nginx/") && p.endsWith(".conf")
      );
      if (!confPath) return { ok: true };
      const text = env.files[confPath] || "";
      const openBraces = (text.match(/\{/g) || []).length;
      const closeBraces = (text.match(/\}/g) || []).length;
      if (openBraces !== closeBraces) {
        return { ok: false, error: `nginx: [emerg] unexpected end of file, expecting "}" in ${confPath}` };
      }
      if (text.includes("proxy_pass") && !/proxy_pass\s+https?:\/\/[^;\s]+;/.test(text)) {
        return { ok: false, error: `nginx: [emerg] invalid directive "proxy_pass" (missing semicolon or scheme) in ${confPath}` };
      }
      return { ok: true };
    }

    function runSingleCommand(rawSegment, stdinLines = null) {
      const seg = rawSegment.trim();
      if (!seg) return { lines: [], kind: "" };

      // Expand simple $VAR and $(cmd) substitutions
      let expandedSeg = seg;
      expandedSeg = expandedSeg.replace(/\$\(([^)]+)\)/g, (_, inner) => {
        const subRes = runSingleCommand(inner.trim(), null);
        return (subRes.lines || []).join(" ").trim();
      });
      expandedSeg = expandedSeg.replace(/\$([A-Z_][A-Z0-9_]*)/g, (m, vName) => {
        return vName in env.envVars ? env.envVars[vName] : m;
      });

      // Check redirection: cmd > file, cmd >> file, cmd 2> file
      let redirectFile = null;
      let redirectAppend = false;
      let redirectStderr = false;
      let cmdPart = expandedSeg;
      const redirMatch = expandedSeg.match(/^(.+?)\s*(2>>|2>|>>|>)\s*(\S+)$/);
      if (redirMatch) {
        cmdPart = redirMatch[1].trim();
        redirectAppend = redirMatch[2].includes(">>");
        redirectStderr = redirMatch[2].startsWith("2");
        redirectFile = normalizePath(env.cwd, redirMatch[3]);
      }

      const tokens = tokenize(cmdPart);
      if (!tokens.length) return { lines: [] };
      const cmd = tokens[0];
      const args = tokens.slice(1);

      // Strip leading sudo transparently
      if (cmd === "sudo" && args.length) {
        return runSingleCommand(args.join(" ") + (redirectFile ? (redirectAppend ? ` >> ${redirectFile}` : ` > ${redirectFile}`) : ""), stdinLines);
      }

      let result = executeBuiltin(cmd, args, stdinLines, cmdPart);

      if (redirectFile) {
        const shouldCapture = redirectStderr ? result.kind === "err" : result.kind !== "err";
        if (shouldCapture) {
          if (env.disk.inodesUsedPct >= 100 || env.disk.usedGb >= env.disk.totalGb) {
            return { lines: [`bash: ${redirectFile}: No space left on device`], kind: "err" };
          }
          ensureParentDirs(redirectFile);
          const content = (result.lines || []).join("\n");
          if (redirectAppend && redirectFile in env.files) {
            env.files[redirectFile] = env.files[redirectFile] + (env.files[redirectFile] ? "\n" : "") + content;
          } else {
            env.files[redirectFile] = content;
          }
          return { lines: [] };
        }
      }
      return result;
    }

    function executeBuiltin(cmd, args, stdinLines, rawCmd) {
      if (typeof env.customHandlers === "function") {
        const custom = env.customHandlers(cmd, args, env, rawCmd);
        if (custom) return custom;
      }

      switch (cmd) {
        case "help":
          return {
            lines: [
              "Команды виртуального стенда DevOps Bootcamp:",
              "  Файлы:   pwd, ls [-la], cd, mkdir -p, touch, cat, head, tail, grep, find, sed -i, cp, mv, rm, chmod, chown, nano/vim <file>",
              "  Система: whoami, uname -a, df -h, df -i, du -sh, free -m, uptime, ps aux, kill <pid>, systemctl, journalctl -u <svc>",
              "  Сеть:    ss -tulpn, curl [-I] <url>, dig <host>, ping <host>, ufw status|allow <port>, nginx -t",
              "  Git:     git init|status|add|commit|log|diff|branch|checkout|switch|merge|stash|push",
              "  Docker:  docker images|ps|build|run|stop|rm|logs|compose up|compose ps|compose down|compose config",
              "  IaC/K8s: ansible-playbook, terraform init|validate|plan|apply, kubectl get|describe|logs|apply|scale|rollout, helm list",
              "  БД/Логи: psql, pg_dump, redis-cli, promql <expr>, logql <expr>, clear"
            ]
          };

        case "which": {
          const target = args[0];
          if (!target) return { lines: ["usage: which <command>"], kind: "err" };
          const builtins = new Set(["cd", "export", "history", "type", "pwd"]);
          if (builtins.has(target)) return { lines: [`${target}: shell built-in command`] };
          const knownBins = ["whoami", "ls", "cat", "grep", "awk", "sed", "find", "tar", "curl", "dig", "ss", "nginx", "git", "docker", "kubectl", "terraform", "ansible", "psql", "redis-cli", "echo", "df", "free", "ps", "systemctl", "journalctl", "uptime", "uname", "hostname"];
          if (knownBins.includes(target)) return { lines: [`/usr/bin/${target}`] };
          return { lines: [`which: no ${target} in (${env.envVars.PATH})`], kind: "err" };
        }

        case "type": {
          const showAll = args.includes("-a");
          const target = args.find((a) => !a.startsWith("-"));
          if (!target) return { lines: ["usage: type [-a] <command>"], kind: "err" };
          if (target === "cd") return { lines: ["cd is a shell builtin"] };
          if (target === "echo") {
            return { lines: showAll ? ["echo is a shell builtin", "echo is /usr/bin/echo"] : ["echo is a shell builtin"] };
          }
          if (target === "pwd") return { lines: showAll ? ["pwd is a shell builtin", "pwd is /usr/bin/pwd"] : ["pwd is a shell builtin"] };
          return { lines: [`${target} is /usr/bin/${target}`] };
        }

        case "history": {
          return { lines: env.history.map((h, i) => `${String(i + 1).padStart(4)}  ${h}`) };
        }

        case "env": {
          return { lines: Object.entries(env.envVars).map(([k, v]) => `${k}=${v}`) };
        }

        case "export": {
          const kv = args[0] || "";
          const eq = kv.indexOf("=");
          if (eq > 0) {
            env.envVars[kv.slice(0, eq)] = kv.slice(eq + 1);
            return { lines: [] };
          }
          return { lines: Object.entries(env.envVars).map(([k, v]) => `declare -x ${k}="${v}"`) };
        }

        case "date": {
          return { lines: ["Sun Dec  6 20:45:12 MSK 2026"] };
        }

        case "man": {
          const topic = args[0] || "bash";
          return {
            lines: [
              `${topic.toUpperCase()}(1)                  User Commands                  ${topic.toUpperCase()}(1)`,
              `NAME`,
              `       ${topic} — системная утилита Linux/DevOps (используйте '${topic} --help' или 'help' в тренажёре)`,
              `TIP: В реальном Linux нажмите '/' для поиска по man и 'q' для выхода.`
            ]
          };
        }

        case "whoami":
          return { lines: [env.user] };

        case "hostname":
          return { lines: [env.hostname] };

        case "uname":
          return { lines: [`Linux ${env.hostname} 6.8.0-45-generic #45-Ubuntu SMP x86_64 GNU/Linux`] };

        case "uptime":
          return { lines: [` 20:14:02 up 14 days,  3:22,  1 user,  load average: ${env.loadAvg}`] };

        case "pwd":
          return { lines: [env.cwd] };

        case "echo": {
          const text = args.join(" ").replace(/\\n/g, "\n");
          return { lines: text.split("\n") };
        }

        case "ls": {
          const flags = args.filter((a) => a.startsWith("-")).join("");
          const showAll = flags.includes("a");
          const longFmt = flags.includes("l");
          const targetArg = args.find((a) => !a.startsWith("-")) || ".";
          const target = normalizePath(env.cwd, targetArg);
          if (target in env.files) {
            const perm = env.permissions[target] || "644";
            return { lines: [longFmt ? `-rw-r--r-- (${perm}) 1 ${env.owners[target] || "devops devops"} ${(env.files[target] || "").length} ${basename(target)}` : basename(target)] };
          }
          if (!env.dirs.has(target)) {
            return { lines: [`ls: cannot access '${targetArg}': No such file or directory`], kind: "err" };
          }
          const entries = listDir(target).filter((e) => showAll || !e.name.startsWith("."));
          if (!entries.length) return { lines: ["(пусто)"] };
          if (!longFmt) {
            return { lines: [entries.map((e) => (e.isDir ? e.name + "/" : e.name)).join("  ")] };
          }
          return {
            lines: entries.map((e) => {
              const p = env.permissions[e.path] || (e.isDir ? "755" : "644");
              const own = env.owners[e.path] || "devops devops";
              const sz = e.isDir ? 4096 : (env.files[e.path] || "").length;
              return `${e.isDir ? "d" : "-"}[${p}] ${own.padEnd(14)} ${String(sz).padStart(6)} ${e.name}${e.isDir ? "/" : ""}`;
            })
          };
        }

        case "cd": {
          const target = normalizePath(env.cwd, args[0] || "~");
          if (!env.dirs.has(target)) {
            return { lines: [`bash: cd: ${args[0]}: No such file or directory`], kind: "err" };
          }
          env.cwd = target;
          return { lines: [] };
        }

        case "mkdir": {
          const paths = args.filter((a) => !a.startsWith("-"));
          if (!paths.length) return { lines: ["mkdir: missing operand"], kind: "err" };
          if (env.disk.inodesUsedPct >= 100) return { lines: ["mkdir: cannot create directory: No space left on device"], kind: "err" };
          for (const p of paths) ensureDir(normalizePath(env.cwd, p));
          return { lines: [] };
        }

        case "touch": {
          if (!args[0]) return { lines: ["touch: missing file operand"], kind: "err" };
          if (env.disk.inodesUsedPct >= 100 || env.disk.usedGb >= env.disk.totalGb) {
            return { lines: [`touch: cannot touch '${args[0]}': No space left on device`], kind: "err" };
          }
          for (const a of args) {
            const target = normalizePath(env.cwd, a);
            ensureParentDirs(target);
            if (!(target in env.files)) env.files[target] = "";
          }
          return { lines: [] };
        }

        case "cat": {
          if (!args.length && stdinLines) return { lines: stdinLines };
          if (!args[0]) return { lines: ["cat: missing file operand"], kind: "err" };
          const target = normalizePath(env.cwd, args[0]);
          if (!(target in env.files)) return { lines: [`cat: ${args[0]}: No such file or directory`], kind: "err" };
          return { lines: String(env.files[target]).split("\n") };
        }

        case "head":
        case "tail": {
          let n = 10;
          const nIdx = args.indexOf("-n");
          if (nIdx >= 0 && args[nIdx + 1]) n = parseInt(args[nIdx + 1], 10) || 10;
          const fileArg = args.find((a, i) => !a.startsWith("-") && (nIdx < 0 || i !== nIdx + 1));
          let lines = stdinLines;
          if (fileArg) {
            const target = normalizePath(env.cwd, fileArg);
            if (!(target in env.files)) return { lines: [`${cmd}: ${fileArg}: No such file or directory`], kind: "err" };
            lines = String(env.files[target]).split("\n");
          }
          if (!lines) return { lines: [`${cmd}: missing input`], kind: "err" };
          return { lines: cmd === "head" ? lines.slice(0, n) : lines.slice(-n) };
        }

        case "wc": {
          const fileArg = args.find((a) => !a.startsWith("-"));
          let lines = stdinLines;
          if (fileArg) {
            const target = normalizePath(env.cwd, fileArg);
            if (!(target in env.files)) return { lines: [`wc: ${fileArg}: No such file or directory`], kind: "err" };
            lines = String(env.files[target]).split("\n");
          }
          if (!lines) return { lines: ["0"] };
          if (args.includes("-l")) return { lines: [String(lines.length)] };
          const words = lines.join(" ").trim().split(/\s+/).filter(Boolean).length;
          return { lines: [`${lines.length} ${words} ${lines.join("\n").length}`] };
        }

        case "grep": {
          const flags = args.filter((a) => a.startsWith("-")).join("");
          const nonFlags = args.filter((a) => !a.startsWith("-"));
          const pattern = nonFlags[0];
          if (!pattern) return { lines: ["usage: grep [-inv] <pattern> [file]"], kind: "err" };
          const regex = new RegExp(pattern, flags.includes("i") ? "i" : "");
          const invert = flags.includes("v");
          const showNum = flags.includes("n");

          if (nonFlags[1]) {
            const target = normalizePath(env.cwd, nonFlags[1]);
            if (target in env.files) {
              const matched = [];
              String(env.files[target]).split("\n").forEach((line, idx) => {
                const hit = regex.test(line);
                if (invert ? !hit : hit) matched.push(showNum ? `${idx + 1}:${line}` : line);
              });
              return { lines: matched.length ? matched : [] };
            }
            if (env.dirs.has(target)) {
              const matched = [];
              const prefix = target === "/" ? "/" : target + "/";
              for (const [f, content] of Object.entries(env.files)) {
                if (f.startsWith(prefix)) {
                  String(content).split("\n").forEach((line, idx) => {
                    if (regex.test(line)) matched.push(`${f}:${idx + 1}:${line}`);
                  });
                }
              }
              return { lines: matched };
            }
            return { lines: [`grep: ${nonFlags[1]}: No such file or directory`], kind: "err" };
          }
          if (!stdinLines) return { lines: ["grep: missing file or piped input"], kind: "err" };
          return {
            lines: stdinLines.filter((line) => (invert ? !regex.test(line) : regex.test(line)))
          };
        }

        case "find": {
          const base = normalizePath(env.cwd, args[0] && !args[0].startsWith("-") ? args[0] : ".");
          const nameIdx = args.indexOf("-name");
          const pattern = nameIdx >= 0 ? args[nameIdx + 1] : null;
          const regex = pattern ? new RegExp("^" + pattern.replace(/\./g, "\\.").replace(/\*/g, ".*") + "$") : null;
          const prefix = base === "/" ? "/" : base + "/";
          const matches = Object.keys(env.files).filter((f) => {
            if (!f.startsWith(prefix) && f !== base) return false;
            return regex ? regex.test(basename(f)) : true;
          });
          return { lines: matches.length ? matches.sort() : ["(файлы не найдены)"] };
        }

        case "sed": {
          // Support sed -i 's/old/new/g' file
          const inPlace = args.includes("-i");
          const expr = args.find((a) => a.startsWith("s/"));
          const fileArg = args[args.length - 1];
          if (!expr || !fileArg) return { lines: ["usage: sed -i 's/old/new/g' <file>"], kind: "err" };
          const parts = expr.split("/");
          const oldStr = parts[1];
          const newStr = parts[2] || "";
          const gFlag = (parts[3] || "").includes("g") ? "g" : "";
          const target = normalizePath(env.cwd, fileArg);
          if (!(target in env.files)) return { lines: [`sed: can't read ${fileArg}: No such file or directory`], kind: "err" };
          const updated = String(env.files[target]).replace(new RegExp(oldStr, gFlag), newStr);
          if (inPlace) {
            env.files[target] = updated;
            return { lines: [] };
          }
          return { lines: updated.split("\n") };
        }

        case "rm": {
          const paths = args.filter((a) => !a.startsWith("-"));
          if (!paths.length) return { lines: ["rm: missing operand"], kind: "err" };
          let removedAny = false;
          for (const p of paths) {
            if (p.includes("*")) {
              const dirP = normalizePath(env.cwd, parentDir(p));
              const pat = new RegExp("^" + basename(p).replace(/\./g, "\\.").replace(/\*/g, ".*") + "$");
              const prefix = dirP === "/" ? "/" : dirP + "/";
              for (const f of Object.keys(env.files)) {
                if (f.startsWith(prefix) && pat.test(basename(f))) {
                  delete env.files[f];
                  removedAny = true;
                }
              }
            } else {
              const target = normalizePath(env.cwd, p);
              if (target in env.files) {
                delete env.files[target];
                removedAny = true;
              } else if (env.dirs.has(target)) {
                if (!args.some((a) => a.includes("r"))) {
                  return { lines: [`rm: cannot remove '${p}': Is a directory (use -rf)`], kind: "err" };
                }
                const prefix = target + "/";
                for (const f of Object.keys(env.files)) if (f.startsWith(prefix)) delete env.files[f];
                for (const d of Array.from(env.dirs)) if (d === target || d.startsWith(prefix)) env.dirs.delete(d);
                removedAny = true;
              } else {
                return { lines: [`rm: cannot remove '${p}': No such file or directory`], kind: "err" };
              }
            }
          }
          // Reclaim disk/inodes if big logs or temp files removed
          if (removedAny) {
            if (env.disk.usedGb > 34 && !Object.keys(env.files).some((f) => f.includes("huge") || f.includes(".log.old"))) {
              env.disk.usedGb = 14;
            }
            if (env.disk.inodesUsedPct >= 95 && !Object.keys(env.files).some((f) => f.includes("spool") || f.includes("session_"))) {
              env.disk.inodesUsedPct = 18;
            }
          }
          return { lines: [] };
        }

        case "cp":
        case "mv": {
          if (args.length < 2) return { lines: [`${cmd}: missing destination file operand`], kind: "err" };
          const src = normalizePath(env.cwd, args[0]);
          let dst = normalizePath(env.cwd, args[1]);
          if (!(src in env.files)) return { lines: [`${cmd}: cannot stat '${args[0]}': No such file or directory`], kind: "err" };
          if (env.dirs.has(dst)) dst = (dst === "/" ? "" : dst) + "/" + basename(src);
          ensureParentDirs(dst);
          env.files[dst] = env.files[src];
          if (cmd === "mv") delete env.files[src];
          return { lines: [] };
        }

        case "chmod": {
          if (args.length < 2) return { lines: ["chmod: missing operand"], kind: "err" };
          const mode = args[0];
          const target = normalizePath(env.cwd, args[1]);
          if (!(target in env.files) && !env.dirs.has(target)) {
            return { lines: [`chmod: cannot access '${args[1]}': No such file or directory`], kind: "err" };
          }
          env.permissions[target] = mode;
          return { lines: [`Права ${mode} установлены для ${args[1]}`], kind: "ok" };
        }

        case "chown": {
          if (args.length < 2) return { lines: ["chown: missing operand"], kind: "err" };
          const owner = args[0].replace(":", " ");
          const target = normalizePath(env.cwd, args[args.length - 1]);
          if (!(target in env.files) && !env.dirs.has(target)) {
            return { lines: [`chown: cannot access '${args[args.length - 1]}': No such file or directory`], kind: "err" };
          }
          env.owners[target] = owner;
          return { lines: [`Владелец ${args[0]} назначен для ${args[args.length - 1]}`], kind: "ok" };
        }

        case "nano":
        case "vim":
        case "vi":
        case "edit": {
          if (!args[0]) return { lines: [`usage: ${cmd} <filename>`], kind: "err" };
          const target = normalizePath(env.cwd, args[0]);
          return {
            lines: [`Открыт редактор для ${target}`],
            kind: "ok",
            openEditor: {
              path: target,
              content: target in env.files ? env.files[target] : ""
            }
          };
        }

        case "df": {
          if (args.includes("-i")) {
            const totalInodes = 2621440;
            const usedInodes = Math.round((totalInodes * env.disk.inodesUsedPct) / 100);
            const freeInodes = totalInodes - usedInodes;
            return {
              lines: [
                "Filesystem       Inodes    IUsed    IFree IUse% Mounted on",
                `/dev/vda1       ${totalInodes}  ${String(usedInodes).padStart(7)}  ${String(freeInodes).padStart(7)}  ${String(env.disk.inodesUsedPct).padStart(3)}% /`
              ]
            };
          }
          const avail = Math.max(0, env.disk.totalGb - env.disk.usedGb);
          const pct = Math.min(100, Math.round((env.disk.usedGb / env.disk.totalGb) * 100));
          return {
            lines: [
              "Filesystem      Size  Used Avail Use% Mounted on",
              `/dev/vda1        ${env.disk.totalGb}G   ${String(env.disk.usedGb).padStart(2)}G   ${String(avail).padStart(2)}G  ${String(pct).padStart(3)}% /`,
              "tmpfs           2.0G     0  2.0G   0% /dev/shm"
            ]
          };
        }

        case "du": {
          const targetArg = args.find((a) => !a.startsWith("-")) || ".";
          const target = normalizePath(env.cwd, targetArg);
          const lines = [];
          for (const [f, content] of Object.entries(env.files)) {
            if (f.startsWith(target === "/" ? "/" : target)) {
              const sizeStr = f.includes("huge") || f.includes(".log.old") ? "24G" : `${Math.max(4, Math.ceil(content.length / 256))}K`;
              lines.push(`${sizeStr.padEnd(8)} ${f}`);
            }
          }
          return { lines: lines.length ? lines : ["4.0K     " + target] };
        }

        case "free":
          return {
            lines: [
              "               total        used        free      shared  buff/cache   available",
              `Mem:            ${env.memory.totalMb}        ${env.memory.usedMb}        ${env.memory.freeMb}          24        ${env.memory.cacheMb}        ${env.memory.freeMb + Math.round(env.memory.cacheMb * 0.8)}`,
              "Swap:              0           0           0"
            ]
          };

        case "ps": {
          const lines = ["USER       PID %CPU %MEM COMMAND"];
          for (const p of env.processes) {
            lines.push(`${p.user.padEnd(10)} ${String(p.pid).padStart(3)}  ${p.cpu.padStart(3)}  ${p.mem.padStart(3)} ${p.cmd}`);
          }
          for (const [name, svc] of Object.entries(env.services)) {
            if (svc.active) {
              lines.push(`${(svc.user || "root").padEnd(10)} ${String(svc.pid || 450).padStart(3)}  0.2  0.8 /usr/sbin/${name}`);
            }
          }
          return { lines };
        }

        case "kill": {
          const pidArg = args.find((a) => /^\d+$/.test(a));
          if (!pidArg) return { lines: ["usage: kill [-9] <pid>"], kind: "err" };
          const pid = parseInt(pidArg, 10);
          const idx = env.processes.findIndex((p) => p.pid === pid);
          if (idx >= 0) {
            const removed = env.processes.splice(idx, 1)[0];
            if (removed.highLoad) env.loadAvg = "0.28, 0.35, 0.41";
            return { lines: [`Процесс PID ${pid} (${removed.cmd}) завершён.`], kind: "ok" };
          }
          return { lines: [`bash: kill: (${pid}) - No such process`], kind: "err" };
        }

        case "systemctl": {
          const action = args[0];
          const svcName = (args[1] || "").replace(/\.service$/, "");
          if (!action || !svcName) return { lines: ["usage: systemctl status|start|stop|restart|reload|enable <service>"], kind: "err" };
          const svc = env.services[svcName];
          if (!svc) return { lines: [`Unit ${svcName}.service could not be found.`], kind: "err" };

          if (action === "status") {
            return {
              lines: [
                `● ${svcName}.service - ${svc.desc || svcName + " service"}`,
                `   Loaded: loaded (/etc/systemd/system/${svcName}.service; ${svc.enabled ? "enabled" : "disabled"})`,
                `   Active: ${svc.active ? "active (running)" : "failed (Result: exit-code)"}`,
                ...(svc.active ? [] : [`  Details: ${svc.lastError || "Check configuration and journalctl -u " + svcName}`])
              ],
              kind: svc.active ? "ok" : "err"
            };
          }

          if (action === "enable") {
            svc.enabled = true;
            return { lines: [`Created symlink /etc/systemd/system/multi-user.target.wants/${svcName}.service.`], kind: "ok" };
          }

          if (action === "stop") {
            svc.active = false;
            return { lines: [`Остановлен сервис ${svcName}.service`], kind: "ok" };
          }

          if (action === "start" || action === "restart" || action === "reload") {
            if (svcName === "nginx") {
              const check = validateNginx();
              if (!check.ok) {
                svc.active = false;
                svc.lastError = check.error;
                return { lines: [`Job for nginx.service failed:`, check.error], kind: "err" };
              }
            }
            if (typeof svc.canStart === "function") {
              const res = svc.canStart(env);
              if (!res.ok) {
                svc.active = false;
                svc.lastError = res.error;
                return { lines: [`Job for ${svcName}.service failed: ${res.error}`], kind: "err" };
              }
            }
            svc.active = true;
            svc.lastError = null;
            return { lines: [`Сервис ${svcName}.service успешно: ${action} (active/running)`], kind: "ok" };
          }
          return { lines: [`Unknown systemctl action: ${action}`], kind: "err" };
        }

        case "journalctl": {
          const uIdx = args.indexOf("-u");
          const svcName = uIdx >= 0 ? (args[uIdx + 1] || "").replace(/\.service$/, "") : null;
          if (svcName && env.journal[svcName]) {
            return { lines: env.journal[svcName] };
          }
          const allLogs = Object.entries(env.journal).flatMap(([k, arr]) => arr.map((l) => `[${k}] ${l}`));
          return { lines: allLogs.length ? allLogs : ["-- No entries --"] };
        }

        case "ss": {
          const ports = getListeningPorts();
          const lines = ["Netid  State   Local Address:Port      Process"];
          for (const p of ports) {
            lines.push(`${p.proto.padEnd(6)} LISTEN  ${p.addr.padEnd(23)} users:(("${p.proc}",pid=${p.pid}))`);
          }
          return { lines };
        }

        case "dig": {
          const host = args.find((a) => !a.startsWith("+") && !a.startsWith("@")) || "localhost";
          const ip = env.dns[host];
          if (!ip) return { lines: [`; <<>> DiG <<>> ${host}`, ";; status: NXDOMAIN (запись не найдена)"], kind: "err" };
          if (args.includes("+short")) return { lines: [ip] };
          return { lines: [";; ANSWER SECTION:", `${host}.    300    IN    A    ${ip}`], kind: "ok" };
        }

        case "ping": {
          const host = args.find((a) => !a.startsWith("-")) || "localhost";
          const ip = env.dns[host] || (/^\d+\.\d+\.\d+\.\d+$/.test(host) ? host : null);
          if (!ip) return { lines: [`ping: ${host}: Temporary failure in name resolution`], kind: "err" };
          return {
            lines: [
              `PING ${host} (${ip}) 56(84) bytes of data.`,
              `64 bytes from ${ip}: icmp_seq=1 ttl=64 time=0.42 ms`,
              `64 bytes from ${ip}: icmp_seq=2 ttl=64 time=0.39 ms`,
              "2 packets transmitted, 2 received, 0% packet loss"
            ],
            kind: "ok"
          };
        }

        case "ufw": {
          const sub = args[0];
          if (sub === "status") {
            return {
              lines: [
                `Status: ${env.firewall.active ? "active" : "inactive"}`,
                "To                         Action      From",
                "--                         ------      ----",
                ...env.firewall.rules
              ]
            };
          }
          if (sub === "allow" && args[1]) {
            const rule = `${args[1]} ALLOW Anywhere`;
            if (!env.firewall.rules.includes(rule)) env.firewall.rules.push(rule);
            return { lines: [`Rule added: ${rule}`], kind: "ok" };
          }
          if (sub === "deny" && args[1]) {
            const rule = `${args[1]} DENY Anywhere`;
            env.firewall.rules.push(rule);
            return { lines: [`Rule added: ${rule}`], kind: "ok" };
          }
          return { lines: ["usage: ufw status | ufw allow <port/proto> | ufw deny <port>"] };
        }

        case "nginx": {
          if (args.includes("-t")) {
            const res = validateNginx();
            if (!res.ok) return { lines: [res.error, "nginx: configuration file /etc/nginx/nginx.conf test failed"], kind: "err" };
            return {
              lines: [
                "nginx: the configuration file /etc/nginx/nginx.conf syntax is ok",
                "nginx: configuration file /etc/nginx/nginx.conf test is successful"
              ],
              kind: "ok"
            };
          }
          return { lines: ["Используйте: nginx -t"] };
        }

        case "curl": {
          const url = args.find((a) => !a.startsWith("-")) || "http://localhost";
          if (typeof env.httpResolver === "function") {
            return env.httpResolver(url, env, args);
          }
          const nginx = env.services.nginx;
          if (nginx && !nginx.active) {
            return { lines: [`curl: (7) Failed to connect to ${url}: Connection refused`], kind: "err" };
          }
          return {
            lines: [
              "HTTP/1.1 200 OK",
              "Server: nginx/1.25.4",
              "Content-Type: application/json",
              '{"status":"ok"}'
            ],
            kind: "ok"
          };
        }

        case "git":
          return handleGit(args);

        case "docker":
          return handleDocker(args);

        case "tar": {
          const flags = args[0] || "";
          const archiveArg = args[1];
          if (!archiveArg) return { lines: ["usage: tar -czf archive.tar.gz <path> | tar -xzf archive.tar.gz"], kind: "err" };
          const archPath = normalizePath(env.cwd, archiveArg);
          if (flags.includes("c")) {
            const srcArg = args[2] || ".";
            ensureParentDirs(archPath);
            env.files[archPath] = `[TAR.GZ ARCHIVE of ${srcArg}]`;
            return { lines: [`Архив ${archiveArg} успешно создан.`], kind: "ok" };
          }
          if (flags.includes("x")) {
            if (!(archPath in env.files)) return { lines: [`tar: ${archiveArg}: Cannot open: No such file or directory`], kind: "err" };
            return { lines: [`Архив ${archiveArg} распакован в ${env.cwd}.`], kind: "ok" };
          }
          if (flags.includes("t")) {
            return { lines: [env.files[archPath] || "app/\napp/config.yml"] };
          }
          return { lines: ["usage: tar -czf|-xzf|-tzf <archive> [src]"] };
        }

        case "scp":
        case "rsync": {
          if (args.length < 2) return { lines: [`usage: ${cmd} <src> <dst>`], kind: "err" };
          return { lines: [`${cmd}: передача ${args[args.length - 2]} -> ${args[args.length - 1]} завершена (100%)`], kind: "ok" };
        }

        case "apt":
        case "apt-get": {
          const sub = args[0];
          if (sub === "update") return { lines: ["Hit:1 http://archive.ubuntu.com/ubuntu noble InRelease", "Reading package lists... Done"], kind: "ok" };
          if (sub === "install") {
            const pkgs = args.slice(1).filter((a) => !a.startsWith("-"));
            if (!pkgs.length) return { lines: ["apt: specify package name"], kind: "err" };
            pkgs.forEach((p) => { if (!env.packages.includes(p)) env.packages.push(p); });
            return { lines: [`Setting up ${pkgs.join(", ")} ... Done.`], kind: "ok" };
          }
          if (sub === "list") return { lines: env.packages.map((p) => `${p}/noble,now [installed]`) };
          return { lines: ["usage: apt update | apt install -y <pkg> | apt list"] };
        }

        case "dpkg": {
          if (args.includes("-l")) return { lines: ["Desired=Unknown/Install", ...env.packages.map((p) => `ii  ${p.padEnd(20)} amd64`)] };
          return { lines: ["usage: dpkg -l"] };
        }

        case "useradd": {
          const uname = args.filter((a) => !a.startsWith("-")).pop();
          if (!uname) return { lines: ["useradd: missing username"], kind: "err" };
          env.users[uname] = { uid: 1001 + Object.keys(env.users).length, groups: [uname] };
          ensureDir(`/home/${uname}`);
          return { lines: [`Пользователь ${uname} создан.`], kind: "ok" };
        }

        case "usermod": {
          const gIdx = args.indexOf("-aG");
          const uname = args[args.length - 1];
          if (gIdx < 0 || !args[gIdx + 1] || !env.users[uname]) {
            return { lines: ["usage: usermod -aG <group> <user>"], kind: "err" };
          }
          const grp = args[gIdx + 1];
          if (!env.users[uname].groups.includes(grp)) env.users[uname].groups.push(grp);
          return { lines: [`Пользователь ${uname} добавлен в группу ${grp}.`], kind: "ok" };
        }

        case "id": {
          const uname = args[0] || env.user;
          const u = env.users[uname];
          if (!u) return { lines: [`id: '${uname}': no such user`], kind: "err" };
          return { lines: [`uid=${u.uid}(${uname}) groups=${u.groups.join(",")}`] };
        }

        case "lsblk": {
          return {
            lines: [
              "NAME   MAJ:MIN RM  SIZE RO TYPE MOUNTPOINTS",
              "vda    253:0    0   40G  0 disk",
              "└─vda1 253:1    0   40G  0 part /",
              "vdb    253:16   0   20G  0 disk " + (env.mounts.find((m) => m.device === "/dev/vdb")?.mountpoint || "")
            ]
          };
        }

        case "mount": {
          if (args.length >= 2) {
            const dev = args[0];
            const mp = normalizePath(env.cwd, args[1]);
            ensureDir(mp);
            env.mounts.push({ device: dev, mountpoint: mp, fs: "ext4", size: "20G" });
            return { lines: [`Устройство ${dev} смонтировано в ${mp}`], kind: "ok" };
          }
          return { lines: env.mounts.map((m) => `${m.device} on ${m.mountpoint} type ${m.fs} (rw)`) };
        }

        case "ssh-keygen": {
          ensureDir("/home/devops/.ssh");
          env.files["/home/devops/.ssh/id_ed25519"] = "-----BEGIN OPENSSH PRIVATE KEY-----\nDEMOKEY\n-----END OPENSSH PRIVATE KEY-----";
          env.files["/home/devops/.ssh/id_ed25519.pub"] = "ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIDemoKey devops@prod";
          env.permissions["/home/devops/.ssh/id_ed25519"] = "600";
          return { lines: ["Generating public/private ed25519 key pair.", "Your identification has been saved in /home/devops/.ssh/id_ed25519"], kind: "ok" };
        }

        case "awk": {
          const expr = args[0] || "";
          const fileArg = args[1];
          let lines = stdinLines;
          if (fileArg) {
            const target = normalizePath(env.cwd, fileArg);
            if (!(target in env.files)) return { lines: [`awk: cannot open ${fileArg}`], kind: "err" };
            lines = String(env.files[target]).split("\n");
          }
          if (!lines) return { lines: ["awk: missing input"], kind: "err" };
          const colMatch = expr.match(/\$(\d+)/);
          if (colMatch) {
            const idx = parseInt(colMatch[1], 10) - 1;
            return { lines: lines.map((l) => l.trim().split(/\s+/)[idx] || "").filter(Boolean) };
          }
          return { lines };
        }

        case "bash":
        case "sh": {
          if (!args[0]) return { lines: ["usage: bash <script.sh>"], kind: "err" };
          const target = normalizePath(env.cwd, args[0]);
          if (!(target in env.files)) return { lines: [`bash: ${args[0]}: No such file or directory`], kind: "err" };
          const scriptLines = String(env.files[target]).split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#") && !l.startsWith("set "));
          const out = [];
          for (const sl of scriptLines) {
            const r = execute(sl);
            out.push(...(r.lines || []));
          }
          return { lines: out.length ? out : [`Скрипт ${args[0]} выполнен (exit 0).`], kind: "ok" };
        }

        case "crontab": {
          if (args.includes("-l")) {
            return { lines: env.crontabs.length ? env.crontabs : ["no crontab for devops"] };
          }
          return { lines: ["Для добавления задачи запишите её в /etc/crontab или /etc/cron.d/backup"] };
        }

        case "traceroute": {
          const host = args[0] || "api.internal";
          return {
            lines: [
              `traceroute to ${host}, 30 hops max`,
              " 1  gateway.local (10.0.1.1)  0.41 ms",
              ` 2  ${host} (${env.dns[host] || "10.0.1.15"})  1.12 ms`
            ]
          };
        }

        case "iptables": {
          if (args.includes("-L")) {
            return {
              lines: [
                "Chain INPUT (policy ACCEPT)",
                "target     prot opt source    destination",
                ...env.firewall.rules.map((r) => `ACCEPT     tcp  --  anywhere  anywhere   /* ${r} */`)
              ]
            };
          }
          return { lines: ["Правило iptables применено."], kind: "ok" };
        }

        case "trivy": {
          const img = args[args.length - 1] || "image";
          if (!env.docker.scanned) env.docker.scanned = [];
          env.docker.scanned.push(img);
          return {
            lines: [
              `Trivy security scan: ${img}`,
              "Total: 0 CRITICAL, 0 HIGH, 2 MEDIUM vulnerabilities found."
            ],
            kind: "ok"
          };
        }

        case "ansible-vault": {
          const sub = args[0];
          const f = args[1];
          if (sub === "encrypt" && f) {
            const target = normalizePath(env.cwd, f);
            if (!(target in env.files)) return { lines: [`ERROR! ${f} not found`], kind: "err" };
            env.files[target] = "$ANSIBLE_VAULT;1.1;AES256\n633935663231...";
            return { lines: ["Encryption successful"], kind: "ok" };
          }
          return { lines: ["usage: ansible-vault encrypt <file>"] };
        }

        case "logrotate": {
          return { lines: ["logrotate: конфигурация проверена и ротация выполнена."], kind: "ok" };
        }

        case "ansible": {
          if (args.includes("ping") || args.includes("-m")) {
            return { lines: ["web-01 | SUCCESS => { \"ping\": \"pong\" }"], kind: "ok" };
          }
          return { lines: ["ansible [core 2.16.4] — ready"] };
        }

        case "ansible-playbook": {
          const fileArg = args.find((a) => !a.startsWith("-") && (a.endsWith(".yml") || a.endsWith(".yaml")));
          if (!fileArg) return { lines: ["usage: ansible-playbook <playbook.yml>"], kind: "err" };
          const target = normalizePath(env.cwd, fileArg);
          if (!(target in env.files)) return { lines: [`ERROR! the playbook: ${fileArg} could not be found`], kind: "err" };
          const content = env.files[target];
          if (!content.includes("hosts:") || !content.includes("tasks:")) {
            return { lines: [`ERROR! Invalid playbook syntax in ${fileArg}: expected 'hosts:' and 'tasks:'`], kind: "err" };
          }
          env.ansible.ranPlaybooks.push(fileArg);
          env.ansible.changedCount += 1;
          return {
            lines: [
              `PLAY [Configure servers] *******************************************************`,
              `TASK [Gathering Facts] *********************************************************`,
              `ok: [web-01]`,
              `TASK [Apply tasks from ${fileArg}] *********************************************`,
              `changed: [web-01]`,
              `PLAY RECAP *********************************************************************`,
              `web-01 : ok=2    changed=1    unreachable=0    failed=0`
            ],
            kind: "ok"
          };
        }

        case "terraform": {
          const sub = args[0];
          const tfFiles = Object.keys(env.files).filter((f) => f.endsWith(".tf"));
          if (sub === "init") {
            env.terraform.initialized = true;
            return { lines: ["Initializing provider plugins...", "Terraform has been successfully initialized!"], kind: "ok" };
          }
          if (!env.terraform.initialized && sub !== "version") {
            return { lines: ["Error: Provider requirements not satisfied. Run 'terraform init' first."], kind: "err" };
          }
          if (sub === "validate") {
            if (!tfFiles.length) return { lines: ["Warning: No .tf files found in directory"], kind: "err" };
            return { lines: ["Success! The configuration is valid."], kind: "ok" };
          }
          if (sub === "plan") {
            const count = tfFiles.reduce((acc, f) => acc + ((env.files[f].match(/resource\s+"/g) || []).length), 0) || 2;
            env.terraform.planned = true;
            return { lines: [`Terraform will perform the following actions:`, `Plan: ${count} to add, 0 to change, 0 to destroy.`], kind: "ok" };
          }
          if (sub === "apply") {
            const names = [];
            for (const f of tfFiles) {
              const matches = env.files[f].matchAll(/resource\s+"([^"]+)"\s+"([^"]+)"/g);
              for (const m of matches) names.push(`${m[1]}.${m[2]}`);
            }
            env.terraform.applied = true;
            env.terraform.resources = names.length ? names : ["yandex_compute_instance.app", "yandex_vpc_network.main"];
            env.files[normalizePath(env.cwd, "terraform.tfstate")] = JSON.stringify({ version: 4, resources: env.terraform.resources }, null, 2);
            return { lines: [`Apply complete! Resources: ${env.terraform.resources.length} added, 0 changed, 0 destroyed.`], kind: "ok" };
          }
          if (sub === "destroy") {
            env.terraform.resources = [];
            env.terraform.applied = false;
            return { lines: ["Destroy complete! Resources: all destroyed."], kind: "ok" };
          }
          if (sub === "output") {
            return { lines: ["vpc_id = \"enp9x2k1a\"", "public_ip = \"158.160.42.10\""], kind: "ok" };
          }
          if (sub === "state" && args[1] === "list") {
            return { lines: env.terraform.resources.length ? env.terraform.resources : ["(state пустой — выполните terraform apply)"] };
          }
          return { lines: ["usage: terraform init | validate | plan | apply | state list"] };
        }

        case "kubectl":
          return handleKubectl(args);

        case "helm": {
          if (args[0] === "list") {
            if (!env.k8s.helmReleases.length) return { lines: ["NAME\tNAMESPACE\tREVISION\tSTATUS\tCHART"] };
            return {
              lines: [
                "NAME\tNAMESPACE\tREVISION\tSTATUS\tCHART",
                ...env.k8s.helmReleases.map((r) => `${r.name}\t${r.ns}\t${r.rev}\t${r.status}\t${r.chart}`)
              ]
            };
          }
          if (args[0] === "upgrade" || args[0] === "install") {
            const relName = args.find((a, i) => i > 0 && !a.startsWith("-")) || "app";
            env.k8s.helmReleases.push({ name: relName, ns: "default", rev: 1, status: "deployed", chart: `${relName}-1.0.0` });
            return { lines: [`Release "${relName}" has been upgraded/installed. Happy Helming!`], kind: "ok" };
          }
          return { lines: ["usage: helm list | helm upgrade --install <name> <chart>"] };
        }

        case "psql": {
          const cIdx = args.indexOf("-c");
          const query = cIdx >= 0 ? args[cIdx + 1] : args.join(" ");
          if (!query || query.includes("\\dt")) {
            return { lines: ["         List of relations", " Schema |   Name   | Type  |  Owner", ...env.db.tables.map((t) => ` public | ${t.padEnd(8)} | table | postgres`)] };
          }
          if (/pg_stat_activity/i.test(query)) {
            return { lines: [` active_connections: ${env.db.activeConnections} / max_connections: ${env.db.maxConnections}`] };
          }
          return { lines: [`Query executed OK: ${query}`], kind: "ok" };
        }

        case "pg_dump": {
          const outIdx = args.indexOf("-f");
          const outFile = outIdx >= 0 ? args[outIdx + 1] : "backup.sql";
          const target = normalizePath(env.cwd, outFile);
          ensureParentDirs(target);
          env.files[target] = "-- PostgreSQL database dump\n-- Tables: " + env.db.tables.join(", ");
          env.db.backupCreated = true;
          return { lines: [`Дамп базы данных сохранён в ${outFile}`], kind: "ok" };
        }

        case "redis-cli": {
          const sub = (args[0] || "").toUpperCase();
          if (sub === "PING") return { lines: ["PONG"], kind: "ok" };
          if (sub === "KEYS") return { lines: Object.keys(env.db.redis).map((k, i) => `${i + 1}) "${k}"`) };
          if (sub === "GET" && args[1]) return { lines: [args[1] in env.db.redis ? `"${env.db.redis[args[1]]}"` : "(nil)"] };
          if (sub === "SET" && args[1] && args[2]) {
            env.db.redis[args[1]] = args[2];
            return { lines: ["OK"], kind: "ok" };
          }
          if (sub === "INFO") return { lines: ["# Memory", "used_memory_human:18.40M", "maxmemory_policy:allkeys-lru"] };
          return { lines: ["usage: redis-cli PING | KEYS * | GET <k> | SET <k> <v> | INFO memory"] };
        }

        case "promql": {
          const expr = args.join(" ");
          if (!expr) return { lines: ["usage: promql '<expression>'"], kind: "err" };
          env.monitoring.queriesRun.push(expr);
          if (expr.includes("rate(") && expr.includes("http_requests_total")) {
            return { lines: [`Result (PromQL): {job="api-prod", status="5xx"} => ${env.monitoring.metrics.http_5xx_rate}`], kind: "ok" };
          }
          if (expr.includes("node_filesystem")) {
            return { lines: [`Result (PromQL): {instance="prod-node-01", mountpoint="/"} => ${env.monitoring.metrics.disk_free}`], kind: "ok" };
          }
          return { lines: [`PromQL evaluated OK: ${expr} => 1.00`], kind: "ok" };
        }

        case "logql": {
          const expr = args.join(" ");
          if (!expr) return { lines: ["usage: logql '{app=\"nginx\"} |= \"502\"'"], kind: "err" };
          env.monitoring.logQueriesRun.push(expr);
          if (expr.includes("502") || expr.includes("error")) {
            return {
              lines: [
                '2026-12-06T19:58:11Z {app="nginx", env="prod"} 502 Bad Gateway upstream="127.0.0.1:8081" connection refused',
                '2026-12-06T19:58:14Z {app="nginx", env="prod"} 502 Bad Gateway upstream="127.0.0.1:8081" connection refused'
              ],
              kind: "ok"
            };
          }
          return { lines: [`LogQL matched 14 log lines for ${expr}`], kind: "ok" };
        }

        default:
          return { lines: [`bash: ${cmd}: command not found (введите 'help')`], kind: "err" };
      }
    }

    function handleGit(args) {
      const sub = args[0];
      if (!sub) return { lines: ["usage: git <command> [<args>]"] };
      if (sub === "init") {
        env.git.initialized = true;
        env.git.repoRoot = env.cwd;
        return { lines: [`Initialized empty Git repository in ${env.cwd}/.git/`], kind: "ok" };
      }
      if (!env.git.initialized) {
        return { lines: ["fatal: not a git repository (or any of the parent directories): .git"], kind: "err" };
      }

      const repoFiles = Object.keys(env.files).filter((f) => f.startsWith(env.git.repoRoot + "/"));

      if (sub === "status") {
        const stagedSet = new Set(env.git.staged);
        const untracked = repoFiles.filter((f) => !stagedSet.has(f));
        const lines = [`On branch ${env.git.branch}`];
        if (env.git.conflicts.length) {
          lines.push("Unmerged paths (fix conflicts and run 'git add'):");
          env.git.conflicts.forEach((c) => lines.push(`  both modified:   ${c}`));
        }
        if (env.git.staged.length) {
          lines.push("Changes to be committed:");
          env.git.staged.forEach((f) => lines.push(`  modified/new:    ${basename(f)}`));
        }
        if (untracked.length) {
          lines.push("Untracked / modified files:");
          untracked.forEach((f) => lines.push(`  ${basename(f)}`));
        }
        if (!env.git.staged.length && !untracked.length && !env.git.conflicts.length) {
          lines.push("nothing to commit, working tree clean");
        }
        return { lines };
      }

      if (sub === "add") {
        const target = args[1];
        if (!target) return { lines: ["Nothing specified, nothing added."], kind: "err" };
        if (target === "." || target === "-A") {
          env.git.staged = Array.from(new Set([...env.git.staged, ...repoFiles]));
          env.git.conflicts = [];
          return { lines: ["Файлы добавлены в Staging Area."], kind: "ok" };
        }
        const resolved = normalizePath(env.cwd, target);
        if (!(resolved in env.files)) return { lines: [`fatal: pathspec '${target}' did not match any files`], kind: "err" };
        if (!env.git.staged.includes(resolved)) env.git.staged.push(resolved);
        env.git.conflicts = env.git.conflicts.filter((c) => c !== basename(resolved));
        return { lines: [] };
      }

      if (sub === "commit") {
        const mIdx = args.indexOf("-m");
        const msg = mIdx >= 0 ? args[mIdx + 1] : "";
        if (!msg) return { lines: ["error: switch 'm' requires a commit message"], kind: "err" };
        if (env.git.conflicts.length) return { lines: ["error: Committing is not possible because you have unmerged files."], kind: "err" };
        if (!env.git.staged.length) return { lines: ["nothing to commit (use 'git add' first)"], kind: "err" };
        const hash = Math.random().toString(16).slice(2, 9);
        env.git.commits.push({ hash, branch: env.git.branch, message: msg, files: [...env.git.staged] });
        env.git.staged = [];
        return { lines: [`[${env.git.branch} ${hash}] ${msg}`], kind: "ok" };
      }

      if (sub === "log") {
        if (!env.git.commits.length) return { lines: ["fatal: current branch does not have any commits yet"], kind: "err" };
        const oneline = args.includes("--oneline");
        const rev = [...env.git.commits].reverse();
        if (oneline) return { lines: rev.map((c) => `${c.hash} (${c.branch}) ${c.message}`) };
        return { lines: rev.flatMap((c) => [`commit ${c.hash} (${c.branch})`, `    ${c.message}`]) };
      }

      if (sub === "branch") {
        if (!args[1]) {
          return { lines: env.git.branches.map((b) => (b === env.git.branch ? `* ${b}` : `  ${b}`)) };
        }
        if (args[1] === "-d" || args[1] === "-D") {
          const b = args[2];
          if (b === env.git.branch) return { lines: [`error: Cannot delete branch '${b}' checked out`], kind: "err" };
          env.git.branches = env.git.branches.filter((x) => x !== b);
          return { lines: [`Deleted branch ${b}.`], kind: "ok" };
        }
        if (!env.git.branches.includes(args[1])) env.git.branches.push(args[1]);
        return { lines: [] };
      }

      if (sub === "checkout" || sub === "switch") {
        const rest = args.slice(1);
        const isNew = rest.includes("-b") || rest.includes("-c");
        const branchName = rest.find((a) => !a.startsWith("-"));
        if (!branchName) return { lines: ["missing branch name"], kind: "err" };
        if (isNew && !env.git.branches.includes(branchName)) env.git.branches.push(branchName);
        if (!env.git.branches.includes(branchName)) {
          return { lines: [`error: pathspec '${branchName}' did not match any branch`], kind: "err" };
        }
        env.git.branch = branchName;
        return { lines: [`Switched to branch '${branchName}'`], kind: "ok" };
      }

      if (sub === "merge") {
        const src = args[1];
        if (!src || !env.git.branches.includes(src)) return { lines: [`merge: ${src || ""} - not something we can merge`], kind: "err" };
        const hash = Math.random().toString(16).slice(2, 9);
        env.git.commits.push({ hash, branch: env.git.branch, message: `Merge branch '${src}' into ${env.git.branch}`, files: [] });
        return { lines: [`Merge made by the 'ort' strategy (${src} -> ${env.git.branch}).`], kind: "ok" };
      }

      if (sub === "stash") {
        if (args[1] === "pop") {
          if (!env.git.stashes.length) return { lines: ["error: No stash entries found."], kind: "err" };
          env.git.stashes.pop();
          return { lines: ["Dropped refs/stash@{0}"], kind: "ok" };
        }
        env.git.stashes.push({ branch: env.git.branch, time: "now" });
        return { lines: [`Saved working directory and index state WIP on ${env.git.branch}`], kind: "ok" };
      }

      if (sub === "push") {
        env.git.pushed = true;
        return { lines: [`To ${env.git.remotes.origin}`, ` * [new branch] ${env.git.branch} -> ${env.git.branch}`], kind: "ok" };
      }

      if (sub === "config") {
        env.git.config = env.git.config || {};
        const key = args.find((a) => a.includes("."));
        const val = args[args.length - 1];
        if (key && val && val !== key) {
          env.git.config[key] = val;
          return { lines: [`git config ${key} = ${val}`], kind: "ok" };
        }
        return { lines: Object.entries(env.git.config).map(([k, v]) => `${k}=${v}`) };
      }

      if (sub === "remote") {
        if (args[1] === "add" && args[2] && args[3]) {
          env.git.remotes[args[2]] = args[3];
          return { lines: [`Remote '${args[2]}' -> ${args[3]} добавлен.`], kind: "ok" };
        }
        return { lines: Object.entries(env.git.remotes).map(([k, v]) => `${k}\t${v} (fetch/push)`) };
      }

      if (sub === "fetch" || sub === "pull") {
        return { lines: [`From ${env.git.remotes.origin || "origin"}`, "Already up to date."], kind: "ok" };
      }

      if (sub === "rebase") {
        const target = args[1] || "main";
        return { lines: [`Successfully rebased and updated refs/heads/${env.git.branch} onto ${target}.`], kind: "ok" };
      }

      if (sub === "reflog") {
        return { lines: env.git.commits.map((c, i) => `${c.hash} HEAD@{${i}}: commit: ${c.message}`) };
      }

      if (sub === "exec") {
        const cName = args.find((a, i) => i > 0 && !a.startsWith("-"));
        const c = env.docker.containers.find((x) => x.name === cName || x.id.startsWith(cName || "___"));
        if (!c) return { lines: [`Error: No such container: ${cName}`], kind: "err" };
        return { lines: [`[exec ${c.name}] command executed OK`], kind: "ok" };
      }

      if (sub === "restart") {
        const cName = args[1];
        const c = env.docker.containers.find((x) => x.name === cName);
        if (!c) return { lines: [`Error: No such container: ${cName}`], kind: "err" };
        c.status = "Up 1 second";
        return { lines: [cName], kind: "ok" };
      }

      if (sub === "system" && args[1] === "prune") {
        const before = env.docker.containers.length;
        env.docker.containers = env.docker.containers.filter((c) => c.status.startsWith("Up"));
        return { lines: [`Deleted ${before - env.docker.containers.length} stopped containers. Total reclaimed space: 128MB`], kind: "ok" };
      }

      if (sub === "pull") {
        const imgFull = args[1] || "nginx:alpine";
        const [repo, tag = "latest"] = imgFull.split(":");
        if (!env.docker.images.some((i) => i.repo === repo && i.tag === tag)) {
          env.docker.images.push({ repo, tag, id: "pl" + Math.random().toString(16).slice(2, 10), size: "45MB" });
        }
        return { lines: [`Status: Downloaded newer image for ${repo}:${tag}`], kind: "ok" };
      }

      if (sub === "tag") {
        env.git.tags = env.git.tags || [];
        if (args[1]) {
          if (!env.git.tags.includes(args[1])) env.git.tags.push(args[1]);
          return { lines: [`Тег ${args[1]} создан.`], kind: "ok" };
        }
        return { lines: env.git.tags.length ? env.git.tags : ["(тегов пока нет)"] };
      }

      if (sub === "clone") {
        const repoUrl = args[1] || "git@gitlab.com:team/infra.git";
        const dirName = (args[2] || repoUrl.split("/").pop() || "repo").replace(/\.git$/, "");
        const targetDir = normalizePath(env.cwd, dirName);
        ensureDir(targetDir);
        env.git.initialized = true;
        env.git.repoRoot = targetDir;
        env.git.remotes.origin = repoUrl;
        env.files[`${targetDir}/README.md`] = `# Cloned from ${repoUrl}`;
        return { lines: [`Cloning into '${dirName}'...`, "done."], kind: "ok" };
      }

      if (sub === "reset") {
        env.git.staged = [];
        return { lines: [`HEAD is now reset (${args[1] || "--mixed"})`], kind: "ok" };
      }

      if (sub === "bisect") {
        return { lines: [`git bisect ${args[1] || "status"}: tracking bad commit in history`], kind: "ok" };
      }

      if (sub === "revert") {
        const hash = args[1] || "HEAD";
        const newHash = Math.random().toString(16).slice(2, 9);
        env.git.commits.push({ hash: newHash, branch: env.git.branch, message: `Revert "${hash}"`, files: [] });
        return { lines: [`[${env.git.branch} ${newHash}] Revert "${hash}"`], kind: "ok" };
      }

      if (sub === "diff") {
        return { lines: ["diff --git a/app.conf b/app.conf", "+  proxy_read_timeout 60s;"] };
      }

      return { lines: [`git: '${sub}' не поддерживается в тренажёре`], kind: "err" };
    }

    function handleDocker(args) {
      const sub = args[0];
      if (!sub) return { lines: ["usage: docker <command>"] };

      if (sub === "images") {
        return {
          lines: [
            "REPOSITORY        TAG           IMAGE ID       SIZE",
            ...env.docker.images.map((i) => `${i.repo.padEnd(17)} ${i.tag.padEnd(13)} ${i.id.padEnd(14)} ${i.size}`)
          ]
        };
      }

      if (sub === "ps") {
        const all = args.includes("-a");
        const list = env.docker.containers.filter((c) => all || c.status.startsWith("Up"));
        return {
          lines: [
            "CONTAINER ID   IMAGE              STATUS            PORTS                  NAMES",
            ...list.map((c) => `${c.id.padEnd(14)} ${c.image.padEnd(18)} ${c.status.padEnd(17)} ${(c.ports || "").padEnd(22)} ${c.name}`)
          ]
        };
      }

      if (sub === "build") {
        const dfPath = normalizePath(env.cwd, "Dockerfile");
        if (!(dfPath in env.files)) {
          return { lines: ["ERROR: failed to solve: failed to read Dockerfile: no such file or directory"], kind: "err" };
        }
        const content = env.files[dfPath];
        if (!/^FROM\s+\S+/m.test(content)) {
          return { lines: ["ERROR: Dockerfile must start with a FROM instruction"], kind: "err" };
        }
        const tIdx = args.indexOf("-t");
        const tagFull = tIdx >= 0 ? args[tIdx + 1] : "app:latest";
        const [repo, tag = "latest"] = tagFull.split(":");
        const id = Math.random().toString(16).slice(2, 14);
        env.docker.images.push({ repo, tag, id, size: "58.2MB" });
        return {
          lines: [
            "[1/3] FROM base image",
            "[2/3] COPY application files",
            `Successfully built ${id.slice(0, 12)}`,
            `Successfully tagged ${repo}:${tag}`
          ],
          kind: "ok"
        };
      }

      if (sub === "run") {
        const nameIdx = args.indexOf("--name");
        const portIdx = args.indexOf("-p");
        const portMap = portIdx >= 0 ? args[portIdx + 1] : "";
        const hostPort = portMap ? parseInt(portMap.split(":")[0], 10) : null;
        const image = args[args.length - 1];
        const name = nameIdx >= 0 ? args[nameIdx + 1] : `app-${env.docker.containers.length + 1}`;
        // Check port conflict
        if (hostPort && env.docker.containers.some((c) => c.status.startsWith("Up") && c.hostPort === hostPort)) {
          return { lines: [`docker: Error response from daemon: port ${hostPort} is already allocated.`], kind: "err" };
        }
        const id = Math.random().toString(16).slice(2, 14);
        env.docker.containers.push({
          id,
          image,
          name,
          status: "Up 2 seconds",
          ports: portMap ? `0.0.0.0:${portMap}/tcp` : "",
          hostPort,
          logs: [`[${name}] Container started from ${image}`]
        });
        return { lines: [id], kind: "ok" };
      }

      if (sub === "stop" || sub === "rm") {
        const target = args.find((a) => !a.startsWith("-") && a !== sub);
        const idx = env.docker.containers.findIndex((c) => c.name === target || c.id.startsWith(target || "___"));
        if (idx < 0) return { lines: [`Error: No such container: ${target}`], kind: "err" };
        if (sub === "stop") {
          env.docker.containers[idx].status = "Exited (0) 1s ago";
          return { lines: [target], kind: "ok" };
        }
        if (env.docker.containers[idx].status.startsWith("Up") && !args.includes("-f")) {
          return { lines: [`Error: You cannot remove a running container ${target}. Stop it first or use -f.`], kind: "err" };
        }
        env.docker.containers.splice(idx, 1);
        return { lines: [target], kind: "ok" };
      }

      if (sub === "exec") {
        const cName = args.find((a, i) => i > 0 && !a.startsWith("-"));
        const c = env.docker.containers.find((x) => x.name === cName || x.id.startsWith(cName || "___"));
        if (!c) return { lines: [`Error: No such container: ${cName}`], kind: "err" };
        return { lines: [`[exec ${c.name}] command executed OK`], kind: "ok" };
      }

      if (sub === "restart") {
        const cName = args[1];
        const c = env.docker.containers.find((x) => x.name === cName);
        if (!c) return { lines: [`Error: No such container: ${cName}`], kind: "err" };
        c.status = "Up 1 second";
        return { lines: [cName], kind: "ok" };
      }

      if (sub === "system" && args[1] === "prune") {
        const before = env.docker.containers.length;
        env.docker.containers = env.docker.containers.filter((c) => c.status.startsWith("Up"));
        return { lines: [`Deleted ${before - env.docker.containers.length} stopped containers. Total reclaimed space: 128MB`], kind: "ok" };
      }

      if (sub === "pull") {
        const imgFull = args[1] || "nginx:alpine";
        const [repo, tag = "latest"] = imgFull.split(":");
        if (!env.docker.images.some((i) => i.repo === repo && i.tag === tag)) {
          env.docker.images.push({ repo, tag, id: "pl" + Math.random().toString(16).slice(2, 10), size: "45MB" });
        }
        return { lines: [`Status: Downloaded newer image for ${repo}:${tag}`], kind: "ok" };
      }

      if (sub === "tag") {
        const [src, dst] = [args[1], args[2]];
        if (!src || !dst) return { lines: ["usage: docker tag <src> <dst>"], kind: "err" };
        const [repo, tag = "latest"] = dst.split(":");
        env.docker.images.push({ repo, tag, id: "tag" + Math.random().toString(16).slice(2, 10), size: "42.6MB" });
        return { lines: [`Образ помечен как ${dst}`], kind: "ok" };
      }

      if (sub === "push") {
        const img = args[1];
        if (!img) return { lines: ["usage: docker push <image:tag>"], kind: "err" };
        env.docker.pushed = env.docker.pushed || [];
        env.docker.pushed.push(img);
        return { lines: [`The push refers to repository [${img}]`, "digest: sha256:9f86d081884c... pushed"], kind: "ok" };
      }

      if (sub === "volume") {
        if (args[1] === "create" && args[2]) {
          if (!env.docker.volumes.includes(args[2])) env.docker.volumes.push(args[2]);
          return { lines: [args[2]], kind: "ok" };
        }
        return { lines: ["DRIVER    VOLUME NAME", ...env.docker.volumes.map((v) => `local     ${v}`)] };
      }

      if (sub === "network") {
        if (args[1] === "create" && args[2]) {
          if (!env.docker.networks.includes(args[2])) env.docker.networks.push(args[2]);
          return { lines: [args[2]], kind: "ok" };
        }
        return { lines: ["NAME        DRIVER", ...env.docker.networks.map((n) => `${n.padEnd(11)} bridge`)] };
      }

      if (sub === "logs") {
        const target = args.find((a) => !a.startsWith("-") && a !== "logs");
        const c = env.docker.containers.find((x) => x.name === target || x.id.startsWith(target || "___"));
        if (!c) return { lines: [`Error: No such container: ${target}`], kind: "err" };
        return { lines: c.logs || ["(логов нет)"] };
      }

      if (sub === "compose") {
        const cSub = args[1];
        const compPath = [normalizePath(env.cwd, "compose.yaml"), normalizePath(env.cwd, "docker-compose.yml")].find(
          (p) => p in env.files
        );
        if (cSub === "config") {
          if (!compPath) return { lines: ["no configuration file provided: not found"], kind: "err" };
          return { lines: ["Compose configuration is valid."], kind: "ok" };
        }
        if (cSub === "up") {
          if (!compPath) return { lines: ["no configuration file provided: compose.yaml not found"], kind: "err" };
          const text = env.files[compPath];
          const servicesMatch = text.match(/^\s{2}([a-zA-Z0-9_-]+):/gm) || [];
          const svcNames = servicesMatch.map((s) => s.trim().replace(":", ""));
          for (const sName of svcNames.length ? svcNames : ["web", "db"]) {
            if (!env.docker.containers.some((c) => c.name === `stack-${sName}-1`)) {
              env.docker.containers.push({
                id: Math.random().toString(16).slice(2, 14),
                image: sName.includes("db") ? "postgres:16" : "nginx:alpine",
                name: `stack-${sName}-1`,
                status: "Up 3 seconds",
                ports: sName.includes("web") ? "0.0.0.0:8080->80/tcp" : "5432/tcp",
                hostPort: sName.includes("web") ? 8080 : null,
                logs: [`[${sName}] Ready to accept connections`]
              });
            }
          }
          return { lines: ["[+] Running containers started via Docker Compose"], kind: "ok" };
        }
        if (cSub === "ps") {
          return handleDocker(["ps"]);
        }
        if (cSub === "down") {
          env.docker.containers = env.docker.containers.filter((c) => !c.name.startsWith("stack-"));
          return { lines: ["[+] Compose stack stopped and removed"], kind: "ok" };
        }
        return { lines: ["usage: docker compose up -d | ps | config | down"] };
      }

      return { lines: [`docker: '${sub}' не поддерживается в тренажёре`], kind: "err" };
    }

    function handleKubectl(args) {
      const sub = args[0];
      if (!sub) return { lines: ["usage: kubectl get|describe|logs|apply|scale|rollout|delete ..."] };

      if (sub === "get") {
        const res = (args[1] || "").toLowerCase();
        if (res === "nodes" || res === "no") {
          return {
            lines: [
              "NAME        STATUS   ROLES           VERSION",
              ...env.k8s.nodes.map((n) => `${n.name.padEnd(11)} ${n.status.padEnd(8)} ${n.roles.padEnd(15)} ${n.version}`)
            ]
          };
        }
        if (res === "pods" || res === "po") {
          return {
            lines: [
              "NAME                         READY   STATUS             RESTARTS   AGE",
              ...env.k8s.pods.map((p) => `${p.name.padEnd(28)} ${p.ready.padEnd(7)} ${p.status.padEnd(18)} ${String(p.restarts || 0).padEnd(10)} ${p.age || "5m"}`)
            ]
          };
        }
        if (res === "deploy" || res === "deployments") {
          return {
            lines: [
              "NAME              READY   UP-TO-DATE   AVAILABLE   AGE",
              ...env.k8s.deployments.map((d) => `${d.name.padEnd(17)} ${d.readyReplicas}/${d.replicas}     ${d.replicas}            ${d.readyReplicas}           ${d.age || "10m"}`)
            ]
          };
        }
        if (res === "svc" || res === "services") {
          return {
            lines: [
              "NAME            TYPE        CLUSTER-IP     PORT(S)",
              ...env.k8s.services.map((s) => `${s.name.padEnd(15)} ${s.type.padEnd(11)} ${s.clusterIp.padEnd(14)} ${s.ports}`)
            ]
          };
        }
        if (res === "ing" || res === "ingress") {
          return {
            lines: [
              "NAME         HOSTS               ADDRESS      PORTS",
              ...env.k8s.ingresses.map((i) => `${i.name.padEnd(12)} ${i.host.padEnd(19)} 10.0.1.50    80, 443`)
            ]
          };
        }
        if (res === "cm" || res === "configmaps" || res === "configmap") {
          return { lines: ["NAME", ...(env.k8s.configmaps || []).map((x) => x.name || x)] };
        }
        if (res === "secret" || res === "secrets") {
          return { lines: ["NAME", ...(env.k8s.secrets || []).map((x) => x.name || x)] };
        }
        if (res === "pvc") {
          return { lines: ["NAME        STATUS   CAPACITY", ...(env.k8s.pvcs || []).map((x) => `${x.name.padEnd(11)} Bound    ${x.size || "10Gi"}`)] };
        }
        if (res === "hpa") {
          return { lines: ["NAME        MINPODS   MAXPODS   REPLICAS", ...(env.k8s.hpas || []).map((x) => `${x.name.padEnd(11)} ${x.min || 2}         ${x.max || 10}        ${x.cur || 2}`)] };
        }
        if (res === "statefulset" || res === "sts" || res === "daemonset" || res === "ds" || res === "cronjob" || res === "cj" || res === "job" || res === "jobs") {
          env.k8s.workloads = env.k8s.workloads || [];
          return { lines: ["NAME        KIND", ...env.k8s.workloads.map((w) => `${w.name.padEnd(11)} ${w.kind}`)] };
        }
        if (res === "events") {
          return { lines: ["LAST SEEN   TYPE     REASON      MESSAGE", "2m          Normal   Scheduled   Successfully assigned pod to k8s-wk-01"] };
        }
        if (res === "ns" || res === "namespaces") {
          return { lines: ["NAME          STATUS", ...(env.k8s.namespaces || ["default"]).map((n) => `${n.padEnd(13)} Active`)] };
        }
        return { lines: [`Unknown resource type '${res}'. Try: pods, deploy, svc, nodes, ingress, cm, secrets, pvc, hpa, ns`], kind: "err" };
      }

      if (sub === "exec") {
        const cName = args.find((a, i) => i > 0 && !a.startsWith("-"));
        const c = env.docker.containers.find((x) => x.name === cName || x.id.startsWith(cName || "___"));
        if (!c) return { lines: [`Error: No such container: ${cName}`], kind: "err" };
        return { lines: [`[exec ${c.name}] command executed OK`], kind: "ok" };
      }

      if (sub === "restart") {
        const cName = args[1];
        const c = env.docker.containers.find((x) => x.name === cName);
        if (!c) return { lines: [`Error: No such container: ${cName}`], kind: "err" };
        c.status = "Up 1 second";
        return { lines: [cName], kind: "ok" };
      }

      if (sub === "system" && args[1] === "prune") {
        const before = env.docker.containers.length;
        env.docker.containers = env.docker.containers.filter((c) => c.status.startsWith("Up"));
        return { lines: [`Deleted ${before - env.docker.containers.length} stopped containers. Total reclaimed space: 128MB`], kind: "ok" };
      }

      if (sub === "pull") {
        const imgFull = args[1] || "nginx:alpine";
        const [repo, tag = "latest"] = imgFull.split(":");
        if (!env.docker.images.some((i) => i.repo === repo && i.tag === tag)) {
          env.docker.images.push({ repo, tag, id: "pl" + Math.random().toString(16).slice(2, 10), size: "45MB" });
        }
        return { lines: [`Status: Downloaded newer image for ${repo}:${tag}`], kind: "ok" };
      }

      if (sub === "tag") {
        const [src, dst] = [args[1], args[2]];
        if (!src || !dst) return { lines: ["usage: docker tag <src> <dst>"], kind: "err" };
        const [repo, tag = "latest"] = dst.split(":");
        env.docker.images.push({ repo, tag, id: "tag" + Math.random().toString(16).slice(2, 10), size: "42.6MB" });
        return { lines: [`Образ помечен как ${dst}`], kind: "ok" };
      }

      if (sub === "push") {
        const img = args[1];
        if (!img) return { lines: ["usage: docker push <image:tag>"], kind: "err" };
        env.docker.pushed = env.docker.pushed || [];
        env.docker.pushed.push(img);
        return { lines: [`The push refers to repository [${img}]`, "digest: sha256:9f86d081884c... pushed"], kind: "ok" };
      }

      if (sub === "volume") {
        if (args[1] === "create" && args[2]) {
          if (!env.docker.volumes.includes(args[2])) env.docker.volumes.push(args[2]);
          return { lines: [args[2]], kind: "ok" };
        }
        return { lines: ["DRIVER    VOLUME NAME", ...env.docker.volumes.map((v) => `local     ${v}`)] };
      }

      if (sub === "network") {
        if (args[1] === "create" && args[2]) {
          if (!env.docker.networks.includes(args[2])) env.docker.networks.push(args[2]);
          return { lines: [args[2]], kind: "ok" };
        }
        return { lines: ["NAME        DRIVER", ...env.docker.networks.map((n) => `${n.padEnd(11)} bridge`)] };
      }

      if (sub === "logs") {
        const podName = args[1];
        const pod = env.k8s.pods.find((p) => p.name === podName || p.name.startsWith(podName || "___"));
        if (!pod) return { lines: [`Error from server (NotFound): pods "${podName}" not found`], kind: "err" };
        return { lines: pod.logs || ["[info] Application listening on :8080"] };
      }

      if (sub === "describe") {
        const target = args[2] || args[1];
        const pod = env.k8s.pods.find((p) => p.name === target || p.name.startsWith(target || "___"));
        if (!pod) return { lines: [`Error from server (NotFound): "${target}" not found`], kind: "err" };
        return {
          lines: [
            `Name:         ${pod.name}`,
            `Image:        ${pod.image || "app:v1"}`,
            `Status:       ${pod.status}`,
            `Ready:        ${pod.ready}`,
            `Events:`,
            ...(pod.events || ["  Normal  Scheduled  Successfully assigned pod to k8s-wk-01"])
          ]
        };
      }

      if (sub === "apply") {
        const fIdx = args.indexOf("-f");
        const fileArg = fIdx >= 0 ? args[fIdx + 1] : null;
        if (!fileArg) return { lines: ["usage: kubectl apply -f <manifest.yaml>"], kind: "err" };
        const target = normalizePath(env.cwd, fileArg);
        if (!(target in env.files)) return { lines: [`error: the path "${fileArg}" does not exist`], kind: "err" };
        const yaml = env.files[target];
        const kindMatch = yaml.match(/kind:\s*(\w+)/);
        const nameMatch = yaml.match(/name:\s*([a-zA-Z0-9_-]+)/);
        const repMatch = yaml.match(/replicas:\s*(\d+)/);
        const imgMatch = yaml.match(/image:\s*(\S+)/);
        const kind = kindMatch ? kindMatch[1] : "Resource";
        const name = nameMatch ? nameMatch[1] : "app";

        if (kind === "Deployment") {
          const replicas = repMatch ? parseInt(repMatch[1], 10) : 1;
          const image = imgMatch ? imgMatch[1] : "nginx:1.25";
          const badImage = image.includes("broken") || image.includes("nonexistent") || image.includes("v999");
          const existing = env.k8s.deployments.find((d) => d.name === name);
          if (existing) {
            existing.replicas = replicas;
            existing.readyReplicas = badImage ? 0 : replicas;
            existing.image = image;
          } else {
            env.k8s.deployments.push({ name, replicas, readyReplicas: badImage ? 0 : replicas, image, age: "1m" });
          }
          // Refresh pods for this deployment
          env.k8s.pods = env.k8s.pods.filter((p) => !p.name.startsWith(name + "-"));
          for (let i = 0; i < replicas; i++) {
            env.k8s.pods.push({
              name: `${name}-${Math.random().toString(36).slice(2, 7)}`,
              image,
              ready: badImage ? "0/1" : "1/1",
              status: badImage ? "ImagePullBackOff" : "Running",
              restarts: 0,
              age: "5s",
              logs: badImage ? ["Failed to pull image " + image] : ["Server started cleanly on :8080"]
            });
          }
          return { lines: [`deployment.apps/${name} configured`], kind: "ok" };
        }
        if (kind === "Service") {
          if (!env.k8s.services.some((s) => s.name === name)) {
            env.k8s.services.push({ name, ns: "default", type: "ClusterIP", clusterIp: "10.96.55.12", ports: "80/TCP" });
          }
          return { lines: [`service/${name} configured`], kind: "ok" };
        }
        if (kind === "Ingress") {
          const hostMatch = yaml.match(/host:\s*(\S+)/);
          if (!env.k8s.ingresses.some((i) => i.name === name)) {
            env.k8s.ingresses.push({ name, host: hostMatch ? hostMatch[1] : "app.local" });
          }
          return { lines: [`ingress.networking.k8s.io/${name} configured`], kind: "ok" };
        }
        if (kind === "ConfigMap") {
          env.k8s.configmaps = env.k8s.configmaps || [];
          if (!env.k8s.configmaps.some((x) => x.name === name)) env.k8s.configmaps.push({ name });
          return { lines: [`configmap/${name} configured`], kind: "ok" };
        }
        if (kind === "PersistentVolumeClaim") {
          env.k8s.pvcs = env.k8s.pvcs || [];
          if (!env.k8s.pvcs.some((x) => x.name === name)) env.k8s.pvcs.push({ name, size: "10Gi" });
          return { lines: [`persistentvolumeclaim/${name} configured`], kind: "ok" };
        }
        if (kind === "HorizontalPodAutoscaler") {
          env.k8s.hpas = env.k8s.hpas || [];
          if (!env.k8s.hpas.some((x) => x.name === name)) env.k8s.hpas.push({ name, min: 2, max: 10, cur: 2 });
          return { lines: [`horizontalpodautoscaler.autoscaling/${name} configured`], kind: "ok" };
        }
        if (kind === "StatefulSet" || kind === "DaemonSet" || kind === "CronJob" || kind === "Job") {
          env.k8s.workloads = env.k8s.workloads || [];
          if (!env.k8s.workloads.some((w) => w.name === name && w.kind === kind)) env.k8s.workloads.push({ kind, name });
          return { lines: [`${kind.toLowerCase()}/${name} configured`], kind: "ok" };
        }
        if (kind === "Role" || kind === "NetworkPolicy" || kind === "ServiceMonitor") {
          env.k8s.rbac = env.k8s.rbac || [];
          env.k8s.rbac.push({ kind, name });
          return { lines: [`${kind.toLowerCase()}/${name} configured`], kind: "ok" };
        }
        return { lines: [`${kind.toLowerCase()}/${name} configured`], kind: "ok" };
      }

      if (sub === "scale") {
        const depArg = args.find((a) => a.startsWith("deploy/") || a.startsWith("deployment/"));
        const repArg = args.find((a) => a.startsWith("--replicas="));
        if (!depArg || !repArg) return { lines: ["usage: kubectl scale deploy/<name> --replicas=3"], kind: "err" };
        const name = depArg.split("/")[1];
        const replicas = parseInt(repArg.split("=")[1], 10);
        const dep = env.k8s.deployments.find((d) => d.name === name);
        if (!dep) return { lines: [`Error: deployment "${name}" not found`], kind: "err" };
        dep.replicas = replicas;
        dep.readyReplicas = replicas;
        env.k8s.pods = env.k8s.pods.filter((p) => !p.name.startsWith(name + "-"));
        for (let i = 0; i < replicas; i++) {
          env.k8s.pods.push({ name: `${name}-${Math.random().toString(36).slice(2, 7)}`, ready: "1/1", status: "Running", restarts: 0, age: "2s" });
        }
        return { lines: [`deployment.apps/${name} scaled to ${replicas}`], kind: "ok" };
      }

      if (sub === "rollout") {
        if (args[1] === "undo") {
          const target = (args[2] || "").replace(/^deploy(ment)?\//, "");
          const dep = env.k8s.deployments.find((d) => d.name === target);
          if (!dep) return { lines: [`Error: deployment "${target}" not found`], kind: "err" };
          dep.readyReplicas = dep.replicas;
          env.k8s.pods = env.k8s.pods.filter((p) => !p.name.startsWith(target + "-"));
          for (let i = 0; i < dep.replicas; i++) {
            env.k8s.pods.push({ name: `${target}-stable-${i}`, ready: "1/1", status: "Running", restarts: 0, age: "3s" });
          }
          return { lines: [`deployment.apps/${target} rolled back`], kind: "ok" };
        }
        return { lines: ["deployment successfully rolled out"], kind: "ok" };
      }

      if (sub === "run") {
        const name = args[1] || "demo-pod";
        const imgArg = args.find((a) => a.startsWith("--image="));
        const image = imgArg ? imgArg.split("=")[1] : "nginx:alpine";
        env.k8s.pods.push({ name, image, ready: "1/1", status: "Running", restarts: 0, age: "2s", logs: [`[${name}] Started ${image}`] });
        return { lines: [`pod/${name} created`], kind: "ok" };
      }

      if (sub === "create" && args[1] === "namespace" && args[2]) {
        env.k8s.namespaces = env.k8s.namespaces || ["default"];
        if (!env.k8s.namespaces.includes(args[2])) env.k8s.namespaces.push(args[2]);
        return { lines: [`namespace/${args[2]} created`], kind: "ok" };
      }

      if (sub === "create" && args[1] === "secret") {
        const sName = args[3] || "app-secret";
        env.k8s.secrets = env.k8s.secrets || [];
        if (!env.k8s.secrets.some((x) => x.name === sName)) env.k8s.secrets.push({ name: sName });
        return { lines: [`secret/${sName} created`], kind: "ok" };
      }

      if (sub === "delete" && args[1] === "pod") {
        env.k8s.pods = env.k8s.pods.filter((p) => p.name !== args[2]);
        return { lines: [`pod "${args[2]}" deleted`], kind: "ok" };
      }

      return { lines: [`kubectl: '${sub}' не поддерживается`], kind: "err" };
    }

    function execute(rawInput) {
      const trimmed = rawInput.trim();
      if (!trimmed) return { lines: [] };
      env.history.push(trimmed);

      // Support command chaining with && outside quotes
      const andParts = splitOutsideQuotes(trimmed, "&&");
      if (andParts.length > 1) {
        const allLines = [];
        let lastKind = "";
        let openEditor = null;
        for (const p of andParts) {
          const r = execute(p);
          allLines.push(...(r.lines || []));
          lastKind = r.kind || "";
          if (r.openEditor) openEditor = r.openEditor;
          if (r.kind === "err") return { lines: allLines, kind: "err", openEditor };
        }
        return { lines: allLines, kind: lastKind, openEditor };
      }

      // Support Unix pipes outside quotes: cmd1 | cmd2 | cmd3
      const pipeSegments = splitOutsideQuotes(trimmed, "|");
      let stdin = null;
      let lastRes = { lines: [] };
      for (const seg of pipeSegments) {
        lastRes = runSingleCommand(seg, stdin);
        if (lastRes.kind === "err") return lastRes;
        stdin = lastRes.lines;
      }
      return lastRes;
    }

    function saveFile(path, content) {
      const norm = normalizePath(env.cwd, path);
      ensureParentDirs(norm);
      env.files[norm] = content;
    }

    function getPrompt() {
      const shortCwd = env.cwd.replace("/home/devops", "~");
      const branch = env.git.initialized ? ` (${env.git.branch})` : "";
      return `${env.user}@${env.hostname}:${shortCwd}${branch}$`;
    }

    return {
      env,
      execute,
      saveFile,
      getPrompt,
      validateNginx
    };
  }

  return { createEnv };
})();
