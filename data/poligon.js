// «Полигон» — Боевые инциденты в формате тикетов с автопроверкой
window.BOOTCAMP_POLIGON = [
  {
    id: "inc-01-disk-full",
    code: "INC-101",
    priority: "P1 · Critical",
    module: "Linux",
    title: "Диск на prod-db-01 забит на 98%",
    summary: "Алерт: свободное место на `/` упало ниже 5%. База данных скоро остановит запись.",
    lab: {
      goal: "Найти гигантский старый лог в `/var/log`, удалить его и убедиться по `df -h`, что место освободилось.",
      briefing: "[ALERT] Host `prod-db-01`: Disk usage on `/` is 98%!\n\n1. Проверьте занятость диска (`df -h`) и найдите тяжёлый файл в `/var/log` (`du -sh /var/log`).\n2. Удалите разросшийся архив старых логов (`rm /var/log/app_huge.log.old`).\n3. Проверьте `df -h` повторно — занятость должна упасть ниже 50%.",
      hints: [
        "`df -h` и `du -sh /var/log`",
        "`rm /var/log/app_huge.log.old`",
        "`df -h`"
      ],
      solution: "df -h\ndu -sh /var/log\nrm /var/log/app_huge.log.old\ndf -h",
      envSpec: {
        hostname: "prod-db-01",
        disk: { usedGb: 39, totalGb: 40, inodesUsedPct: 22 },
        initialFiles: {
          "/var/log/app_huge.log.old": "OLD DEBUG DUMP 24GB",
          "/var/log/syslog": "Dec 6 19:50 kernel: disk almost full"
        }
      },
      checks: [
        { label: "Проведена диагностика через df -h", check: (e) => e.history.some((c) => c.includes("df -h")) },
        { label: "Тяжёлый лог /var/log/app_huge.log.old удалён", check: (e) => !("/var/log/app_huge.log.old" in e.files) },
        { label: "Использование диска снизилось ниже 50%", check: (e) => (e.disk.usedGb / e.disk.totalGb) < 0.5 }
      ]
    }
  },
  {
    id: "inc-02-inodes",
    code: "INC-102",
    priority: "P1 · Critical",
    module: "Linux",
    title: "No space left on device, хотя на диске свободно 24 ГБ",
    summary: "Приложение падает при записи временных файлов, но `df -h` показывает 40% занятости.",
    lab: {
      goal: "Диагностировать исчерпание inodes через `df -i`, очистить застрявшие файлы сессий в `/tmp/spool` и создать контрольный файл `/tmp/ok.flag`.",
      briefing: "[TICKET] На узле `web-03` падает запись файлов (`No space left on device`), но свободных гигабайт полно!\n\n1. Проверьте inodes командой `df -i`.\n2. Найдите и удалите мусорные файлы сессий в `/tmp/spool` (`ls /tmp/spool` → `rm /tmp/spool/*`).\n3. Убедитесь, что создание файла снова работает: `touch /tmp/ok.flag`.",
      hints: [
        "`df -i` покажет 100% IUse%",
        "`rm /tmp/spool/*`",
        "`touch /tmp/ok.flag`"
      ],
      solution: "df -i\nls /tmp/spool\nrm /tmp/spool/*\ntouch /tmp/ok.flag",
      envSpec: {
        hostname: "web-03",
        disk: { usedGb: 16, totalGb: 40, inodesUsedPct: 100 },
        initialFiles: {
          "/tmp/spool/session_001.tmp": "1",
          "/tmp/spool/session_002.tmp": "2",
          "/tmp/spool/session_003.tmp": "3"
        }
      },
      checks: [
        { label: "Проверены inodes через df -i", check: (e) => e.history.some((c) => c.includes("df -i")) },
        { label: "Очищены временные файлы в /tmp/spool", check: (e) => e.disk.inodesUsedPct < 50 },
        { label: "Создан проверочный файл /tmp/ok.flag", check: (e) => "/tmp/ok.flag" in e.files }
      ]
    }
  },
  {
    id: "inc-03-nginx-502",
    code: "INC-103",
    priority: "P1 · Critical",
    module: "Nginx",
    title: "Прод отдаёт 502 Bad Gateway после релиза",
    summary: "Клиенты видят 502. Бэкенд переехал с порта 3000 на порт 5000, а Nginx об этом не знает.",
    lab: {
      goal: "Найти реальный порт бэкенда через `ss -tulpn`, обновить `proxy_pass` в `/etc/nginx/sites-enabled/shop.conf`, проверить `nginx -t` и перезагрузить Nginx.",
      briefing: "[ALERT] `https://shop.local` возвращает **502 Bad Gateway**!\n\n1. Проверьте `curl -I http://localhost` и посмотрите, какой порт слушает `shop-api` через `ss -tulpn`.\n2. Исправьте порт в `/etc/nginx/sites-enabled/shop.conf` (с `3000` на `5000`).\n3. Выполните `nginx -t`, `systemctl reload nginx` и проверьте `curl -I http://localhost`.",
      hints: [
        "`ss -tulpn` покажет `shop-api` на порту `5000`",
        "`sed -i 's/3000/5000/g' /etc/nginx/sites-enabled/shop.conf` (или `nano`)",
        "`nginx -t` → `systemctl reload nginx` → `curl -I http://localhost`"
      ],
      solution: "ss -tulpn\nsed -i 's/3000/5000/g' /etc/nginx/sites-enabled/shop.conf\nnginx -t\nsystemctl reload nginx\ncurl -I http://localhost",
      envSpec: {
        hostname: "edge-proxy-01",
        initialFiles: {
          "/etc/nginx/sites-enabled/shop.conf": "server {\n  listen 80;\n  location / {\n    proxy_pass http://127.0.0.1:3000;\n  }\n}"
        },
        services: {
          nginx: { active: true, enabled: true, port: 80 },
          "shop-api": { active: true, enabled: true, port: 5000, bind: "127.0.0.1" }
        },
        httpResolver: (url, e) => {
          const conf = e.files["/etc/nginx/sites-enabled/shop.conf"] || "";
          if (!e.services.nginx.active) return { lines: ["curl: (7) Connection refused"], kind: "err" };
          if (!conf.includes("127.0.0.1:5000;")) {
            return { lines: ["HTTP/1.1 502 Bad Gateway", "Server: nginx/1.25.4"], kind: "err" };
          }
          return { lines: ["HTTP/1.1 200 OK", "X-Backend: shop-api:5000"], kind: "ok" };
        }
      },
      checks: [
        { label: "В shop.conf указан верный upstream 127.0.0.1:5000;", check: (e) => (e.files["/etc/nginx/sites-enabled/shop.conf"] || "").includes("127.0.0.1:5000;") },
        { label: "Nginx прошёл nginx -t и перезагружен", check: (e) => e.services.nginx.active && e.history.some((c) => c.includes("nginx -t")) },
        { label: "Выполнена контрольная проверка curl", check: (e) => e.history.some((c) => c.includes("curl")) }
      ]
    }
  },
  {
    id: "inc-04-docker-port",
    code: "INC-104",
    priority: "P2 · High",
    module: "Docker",
    title: "Конфликт порта 8080 при выкатке новой версии контейнера",
    summary: "CI не может поднять новый контейнер `api-v2` — порт 8080 занят старым контейнером.",
    lab: {
      goal: "Остановить и удалить старый контейнер `api-v1`, затем запустить `api-v2` из образа `nginx:1.25-alpine` на порту `8080:80`.",
      briefing: "[TICKET] Новый релиз `api-v2` падает с ошибкой `port 8080 is already allocated`.\n\n1. Посмотрите запущенные контейнеры (`docker ps`).\n2. Остановите и удалите `api-v1` (`docker stop api-v1`, `docker rm api-v1`).\n3. Запустите новый контейнер: `docker run -d --name api-v2 -p 8080:80 nginx:1.25-alpine`.",
      hints: [
        "`docker ps`",
        "`docker stop api-v1` и `docker rm api-v1`",
        "`docker run -d --name api-v2 -p 8080:80 nginx:1.25-alpine`"
      ],
      solution: "docker ps\ndocker stop api-v1\ndocker rm api-v1\ndocker run -d --name api-v2 -p 8080:80 nginx:1.25-alpine",
      envSpec: {
        docker: {
          images: [{ repo: "nginx", tag: "1.25-alpine", id: "a91f3c2d8b10", size: "42.6MB" }],
          containers: [
            { id: "old111222333", image: "nginx:1.24", name: "api-v1", status: "Up 3 days", ports: "0.0.0.0:8080->80/tcp", hostPort: 8080, logs: ["old release"] }
          ],
          networks: ["bridge"],
          volumes: []
        }
      },
      checks: [
        { label: "Старый контейнер api-v1 удалён", check: (e) => !e.docker.containers.some((c) => c.name === "api-v1") },
        { label: "Новый контейнер api-v2 запущен на порту 8080", check: (e) => e.docker.containers.some((c) => c.name === "api-v2" && c.status.startsWith("Up") && c.hostPort === 8080) }
      ]
    }
  },
  {
    id: "inc-05-k8s-crash",
    code: "INC-105",
    priority: "P1 · Critical",
    module: "Kubernetes",
    title: "Поды payments-api в ImagePullBackOff после опечатки в теге",
    summary: "В Deployment `payments-api` указан несуществующий образ `payments:v999`.",
    lab: {
      goal: "Диагностировать причину сбоя через `kubectl describe pod` / `kubectl get pods`, исправить тег образа в `payments.yaml` на `payments:v2.1` и применить манифест.",
      briefing: "[ALERT] Кластер `prod-k8s`: сервис `payments-api` недоступен (0/2 Ready).\n\n1. Посмотрите поды (`kubectl get pods`) и события (`kubectl describe pod payments-api-bad1`).\n2. Откройте `/home/devops/payments.yaml` (`nano` или `sed -i`) и замените `payments:v999` на `payments:v2.1`.\n3. Примените манифест: `kubectl apply -f /home/devops/payments.yaml`.",
      hints: [
        "`kubectl get pods` и `kubectl describe pod payments-api-bad1`",
        "`sed -i 's/v999/v2.1/g' /home/devops/payments.yaml`",
        "`kubectl apply -f /home/devops/payments.yaml`"
      ],
      solution: "kubectl get pods\nkubectl describe pod payments-api-bad1\nsed -i 's/v999/v2.1/g' /home/devops/payments.yaml\nkubectl apply -f /home/devops/payments.yaml",
      envSpec: {
        initialCwd: "/home/devops",
        initialFiles: {
          "/home/devops/payments.yaml": "apiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: payments-api\nspec:\n  replicas: 2\n  template:\n    spec:\n      containers:\n        - name: payments\n          image: payments:v999"
        },
        k8s: {
          nodes: [{ name: "k8s-wk-01", status: "Ready", roles: "worker", version: "v1.30.2" }],
          deployments: [{ name: "payments-api", replicas: 2, readyReplicas: 0, image: "payments:v999", age: "4m" }],
          pods: [
            { name: "payments-api-bad1", image: "payments:v999", ready: "0/1", status: "ImagePullBackOff", restarts: 4, age: "4m", events: ["  Warning  Failed  Failed to pull image \"payments:v999\": manifest unknown"] }
          ],
          services: [],
          ingresses: [],
          helmReleases: []
        }
      },
      checks: [
        { label: "В payments.yaml исправлен тег образа на payments:v2.1", check: (e) => (e.files["/home/devops/payments.yaml"] || "").includes("payments:v2.1") },
        { label: "Deployment payments-api перешёл в 2/2 Running", check: (e) => e.k8s.deployments.some((d) => d.name === "payments-api" && d.readyReplicas === 2) }
      ]
    }
  },
  {
    id: "inc-06-git-conflict",
    code: "INC-106",
    priority: "P2 · High",
    module: "Git",
    title: "Заблокированный релиз из-за merge-конфликта в config.env",
    summary: "В репозитории висит незавершённый merge с маркерами `<<<<<<<`.",
    lab: {
      goal: "Очистить маркеры конфликта в `config.env` (оставив `TIMEOUT=60`), добавить файл в индекс и завершить коммит.",
      briefing: "[TICKET] Коллега начал merge, наткнулся на конфликт в `/home/devops/repo/config.env` и ушёл на созвон.\n\n1. Проверьте `git status` и посмотрите файл `cat config.env`.\n2. Оставьте чистое значение `TIMEOUT=60` (через `nano config.env` или `echo TIMEOUT=60 > config.env`).\n3. Выполните `git add config.env` и `git commit -m \"resolve merge conflict\"`.",
      hints: [
        "`echo TIMEOUT=60 > config.env`",
        "`git add config.env`",
        "`git commit -m \"resolve conflict\"`"
      ],
      solution: "git status\necho TIMEOUT=60 > config.env\ngit add config.env\ngit commit -m \"resolve merge conflict\"",
      envSpec: {
        initialCwd: "/home/devops/repo",
        initialFiles: {
          "/home/devops/repo/config.env": "<<<<<<< HEAD\nTIMEOUT=30\n=======\nTIMEOUT=60\n>>>>>>> hotfix/timeout"
        },
        git: {
          initialized: true,
          repoRoot: "/home/devops/repo",
          branch: "main",
          branches: ["main", "hotfix/timeout"],
          staged: [],
          commits: [{ hash: "11aa22b", branch: "main", message: "base", files: [] }],
          stashes: [],
          remotes: { origin: "git@github.com:team/repo.git" },
          pushed: false,
          conflicts: ["config.env"]
        }
      },
      checks: [
        { label: "Из config.env удалены маркеры конфликта и установлено TIMEOUT=60", check: (e) => { const c = e.files["/home/devops/repo/config.env"] || ""; return c.includes("TIMEOUT=60") && !c.includes("<<<<<<"); } },
        { label: "Конфликт разрешён и создан merge-коммит", check: (e) => e.git.conflicts.length === 0 && e.git.commits.length >= 2 }
      ]
    }
  },
  {
    id: "inc-07-firewall-db",
    code: "INC-107",
    priority: "P2 · High",
    module: "Сети",
    title: "Мониторинг не может собрать метрики node_exporter (порт 9100)",
    summary: "Prometheus рапортует `context deadline exceeded` на порту 9100 — проверьте UFW и сервис.",
    lab: {
      goal: "Проверить статус `node_exporter` и фаервола `ufw`, запустить экспортер и открыть порт `9100/tcp`.",
      briefing: "[ALERT] Prometheus потерял таргет `prod-node-04:9100`.\n\n1. Проверьте `systemctl status node_exporter` и `ufw status`.\n2. Запустите экспортер (`systemctl start node_exporter`).\n3. Разрешите порт `9100/tcp` в UFW (`ufw allow 9100/tcp`).",
      hints: [
        "`systemctl start node_exporter`",
        "`ufw allow 9100/tcp`"
      ],
      solution: "systemctl status node_exporter\nufw status\nsystemctl start node_exporter\nufw allow 9100/tcp",
      envSpec: {
        hostname: "prod-node-04",
        services: {
          node_exporter: { active: false, enabled: true, port: 9100, desc: "Prometheus Node Exporter" }
        },
        firewall: {
          active: true,
          rules: ["22/tcp ALLOW Anywhere", "80/tcp ALLOW Anywhere"]
        }
      },
      checks: [
        { label: "Сервис node_exporter активен (running)", check: (e) => e.services.node_exporter.active },
        { label: "Порт 9100/tcp разрешён в UFW", check: (e) => e.firewall.rules.some((r) => r.includes("9100") && r.includes("ALLOW")) }
      ]
    }
  },
  {
    id: "inc-08-loki-rca",
    code: "INC-108",
    priority: "P2 · High",
    module: "Логирование",
    title: "Ночной всплеск 502: расследование по логам Loki и метрикам",
    summary: "Нужно найти причину 502 через LogQL, проверить метрику 5xx в PromQL и составить постмортем.",
    lab: {
      goal: "Выполнить запросы в `promql` и `logql` и записать короткий RCA в `/home/devops/postmortem.md`.",
      briefing: "[TICKET] В 19:58 сработал алерт по 5xx. Разработчики просят RCA.\n\n1. Проверьте процент ошибок через `promql 'rate(http_requests_total{status=\"5xx\"}[5m])'`.\n2. Найдите точную причину в логах через `logql '{app=\"nginx\"} |= \"502\"'`.\n3. Запишите найденный порт upstream (`8081`) в файл `/home/devops/postmortem.md`.",
      hints: [
        "`promql 'rate(http_requests_total{status=\"5xx\"}[5m])'`",
        "`logql '{app=\"nginx\"} |= \"502\"'`",
        "`echo \"Root cause: upstream 127.0.0.1:8081 refused\" > /home/devops/postmortem.md`"
      ],
      solution: "promql 'rate(http_requests_total{status=\"5xx\"}[5m])'\nlogql '{app=\"nginx\"} |= \"502\"'\necho \"Root cause: upstream 127.0.0.1:8081 connection refused\" > /home/devops/postmortem.md",
      envSpec: { initialCwd: "/home/devops" },
      checks: [
        { label: "Проверена метрика ошибок в Prometheus (promql)", check: (e) => e.monitoring.queriesRun.length > 0 },
        { label: "Найдены логи 502 через Loki (logql)", check: (e) => e.monitoring.logQueriesRun.some((q) => q.includes("502")) },
        { label: "Составлен файл /home/devops/postmortem.md с указанием порта 8081", check: (e) => (e.files["/home/devops/postmortem.md"] || "").includes("8081") }
      ]
    }
  },
  {
    id: "inc-09-sale-night",
    code: "INC-109",
    priority: "P1 · Critical",
    module: "Kubernetes",
    title: "Миссия: Ночь распродажи — 1 реплика захлёбывается трафиком",
    summary: "Чёрная пятница: `checkout-api` на 1 реплике не справляется. Нужно срочно масштабировать до 5 реплик.",
    lab: {
      goal: "Проверить текущие поды и Deployment `checkout-api`, масштабировать до 5 реплик и убедиться, что все 5 подов в статусе Running.",
      briefing: "[ALERT] Ночь распродажи! Latency на `checkout-api` выросла до 4 сек.\n\n1. Проверьте состояние Deployment (`kubectl get deploy`).\n2. Увеличьте реплики до 5: `kubectl scale deploy/checkout-api --replicas=5`.\n3. Проверьте, что все 5 подов поднялись (`kubectl get pods`).",
      hints: ["`kubectl get deploy`", "`kubectl scale deploy/checkout-api --replicas=5`", "`kubectl get pods`"],
      solution: "kubectl get deploy\nkubectl scale deploy/checkout-api --replicas=5\nkubectl get pods",
      envSpec: {
        k8s: {
          nodes: [{ name: "k8s-wk-01", status: "Ready", roles: "worker", version: "v1.30.2" }],
          deployments: [{ name: "checkout-api", replicas: 1, readyReplicas: 1, image: "checkout:v3", age: "5d" }],
          pods: [{ name: "checkout-api-a1", ready: "1/1", status: "Running", restarts: 0, age: "5d" }],
          services: [], ingresses: [], helmReleases: []
        }
      },
      checks: [
        { label: "Deployment checkout-api масштабирован до 5 готовых реплик", check: (e) => e.k8s.deployments.some((d) => d.name === "checkout-api" && d.replicas === 5 && d.readyReplicas === 5) },
        { label: "Проверены поды через kubectl get pods", check: (e) => e.history.some((c) => c.includes("kubectl get pod") || c.includes("kubectl get po")) }
      ]
    }
  },
  {
    id: "inc-10-git-revert",
    code: "INC-110",
    priority: "P1 · Critical",
    module: "Git",
    title: "Миссия: Релиз сломал оплату — безопасный откат в main",
    summary: "Коммит `bad999` сломал платёжный шлюз. Нужно откатить его через `git revert` без переписывания истории и запушить.",
    lab: {
      goal: "Посмотреть историю `git log --oneline`, выполнить `git revert bad999` и отправить фикс через `git push`.",
      briefing: "[INCIDENT] Ветка `main` сломана коммитом `bad999` (`broken payment timeout`). Force-push запрещён политикой GitLab!\n\n1. Посмотрите историю `git log --oneline`.\n2. Откатите виновный коммит безопасно: `git revert bad999`.\n3. Отправьте revert-коммит в origin: `git push`.",
      hints: ["`git log --oneline`", "`git revert bad999`", "`git push`"],
      solution: "git log --oneline\ngit revert bad999\ngit push",
      envSpec: {
        initialCwd: "/home/devops/payments",
        git: {
          initialized: true,
          repoRoot: "/home/devops/payments",
          branch: "main",
          branches: ["main"],
          staged: [],
          commits: [
            { hash: "100abc1", branch: "main", message: "stable payment flow", files: [] },
            { hash: "bad999", branch: "main", message: "broken payment timeout", files: [] }
          ],
          stashes: [],
          remotes: { origin: "git@gitlab.com:shop/payments.git" },
          pushed: false,
          conflicts: []
        }
      },
      checks: [
        { label: "Создан revert-коммит для bad999 без force-push", check: (e) => e.git.commits.some((c) => c.message.includes('Revert "bad999"')) },
        { label: "Откат отправлен на сервер через git push", check: (e) => e.git.pushed }
      ]
    }
  },
  {
    id: "inc-11-tf-drift",
    code: "INC-111",
    priority: "P2 · High",
    module: "Terraform",
    title: "Миссия: Стенд разъехался после ручных правок (Drift)",
    summary: "Кто-то удалил ресурс вручную в консоли облака. Нужно вернуть инфраструктуру к описанию в Terraform-коде.",
    lab: {
      goal: "Выполнить `terraform init`, проверить расхождение через `terraform plan` и привести стенд к коду через `terraform apply`.",
      briefing: "[TICKET] После ручных правок в консоли облака пропала ВМ `kazan-edge`.\n\n1. Инициализируйте рабочую папку `/home/devops/kazan`: `terraform init`.\n2. Проверьте план восстановления: `terraform plan`.\n3. Восстановите инфраструктуру: `terraform apply`.",
      hints: ["`terraform init`", "`terraform plan`", "`terraform apply`"],
      solution: "terraform init\nterraform plan\nterraform apply",
      envSpec: {
        initialCwd: "/home/devops/kazan",
        initialFiles: { "/home/devops/kazan/main.tf": "resource \"yandex_compute_instance\" \"kazan_edge\" {\n  name = \"kazan-edge\"\n}" }
      },
      checks: [
        { label: "Проверен drift через terraform plan", check: (e) => e.terraform.planned },
        { label: "Инфраструктура восстановлена через terraform apply", check: (e) => e.terraform.applied }
      ]
    }
  },
  {
    id: "inc-12-server-choking",
    code: "INC-112",
    priority: "P1 · Critical",
    module: "Linux",
    title: "Миссия: Сервер задыхается — Load Average > 12",
    summary: "На узле `api-05` зациклился фоновый воркер отчётов и съел 99% CPU.",
    lab: {
      goal: "Проверить `uptime`, найти зависший процесс через `ps aux` и остановить его командой `kill`.",
      briefing: "[ALERT] `api-05`: Load Average = `14.20`!\n\n1. Проверьте нагрузку (`uptime`) и процессы (`ps aux`).\n2. Остановите зависший `report-worker` (PID 888) командой `kill 888`.\n3. Убедитесь через `uptime`, что нагрузка упала ниже 1.0.",
      hints: ["`uptime` и `ps aux`", "`kill 888`", "`uptime`"],
      solution: "uptime\nps aux\nkill 888\nuptime",
      envSpec: {
        hostname: "api-05",
        loadAvg: "14.20, 11.40, 8.90",
        processes: [
          { pid: 1, user: "root", cpu: "0.1", mem: "0.2", cmd: "/sbin/init" },
          { pid: 888, user: "app", cpu: "99.8", mem: "34.1", cmd: "python3 /opt/report-worker.py --loop", highLoad: true }
        ]
      },
      checks: [
        { label: "Зависший процесс report-worker (PID 888) завершён", check: (e) => !e.processes.some((p) => p.pid === 888) },
        { label: "Проверено снижение нагрузки через uptime", check: (e) => e.history.filter((c) => c.trim().startsWith("uptime")).length >= 2 }
      ]
    }
  }
];
