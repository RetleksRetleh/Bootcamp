window.BOOTCAMP_M15_M17 = [
  {
    id: "m15",
    num: "15",
    title: "Мониторинг: Prometheus и Grafana",
    interviewTopic: "Мониторинг и Логи",
    lessons: [
      {
        id: "m15-l01-observability",
        kind: "theory",
        category: "Мониторинг · Теория",
        title: "Мониторинг и наблюдаемость (Golden Signals, RED, USE, 3 столпа Observability)",
        durationMin: 16,
        videos: [
          { title: "МОНИТОРИНГ ЗА 17 МИНУТ", url: "https://www.youtube.com/watch?v=j_JbF6Sq5cc" }
        ],
        steps: [
          {
            title: "Мониторинг vs Наблюдаемость (Observability)",
            estMin: 4,
            blocks: [
              {
                type: "paragraph",
                text: "**Мониторинг** отвечает на заранее известные вопросы: «упал ли сервер?», «закончилось ли место на диске?», «превысил ли CPU 90%?». Он работает с предсказуемыми поломками (`known unknowns`). **Наблюдаемость (Observability)** — это свойство системы, которое позволяет понять, *почему* она сломалась, даже если такой сбой случился впервые (`unknown unknowns`), без необходимости заходить на продакшн по SSH и править код ради отладки."
              },
              {
                type: "visual-files",
                title: "Три столпа наблюдаемости (Three Pillars of Observability)",
                variant: "mint",
                rows: [
                  { name: "Metrics (Метрики)", note: "Агрегированные числа во времени (CPU, RPS, p99, 5xx) — дёшево хранить и алертить", status: "good" },
                  { name: "Logs (Логи)", note: "Текстовые/JSON записи о конкретных событиях и ошибках с деталями контекста", status: "" },
                  { name: "Traces (Трейсы)", note: "Полный путь одного запроса через все микросервисы с таймингами каждого этапа", status: "good" }
                ]
              },
              {
                type: "callout",
                variant: "mint",
                title: "Связка всех трёх столпов в бою",
                text: "Типовое расследование инцидента идёт сверху вниз: **метрика** (алерт: 5xx выросли до 8%) → **трейс** (запрос висит 4.8 сек на сервисе `billing-api`) → **лог** (по `trace_id` видим `connection pool exhausted`)."
              }
            ]
          },
          {
            title: "Four Golden Signals (методология Google SRE)",
            estMin: 4,
            blocks: [
              {
                type: "paragraph",
                text: "Пользователям абсолютно всё равно, на сколько процентов загружен процессор на ноде `k8s-wk-02` — им важно, открывается ли каталог и проходит ли оплата. В книге Google SRE сформулированы **4 золотых сигнала**, с которых должен начинаться мониторинг любого пользовательского сервиса:"
              },
              {
                type: "visual-files",
                title: "Четыре золотых сигнала Google SRE",
                variant: "mint",
                rows: [
                  { name: "Latency (Задержка)", note: "Время ответа по перцентилям p50/p95/p99 (разделяйте успешные и ошибочные ответы!)", status: "good" },
                  { name: "Traffic (Трафик)", note: "Объём входящей нагрузки: HTTP RPS, сообщений в секунду, активных сессий", status: "" },
                  { name: "Errors (Ошибки)", note: "Доля 5xx ответов, таймаутов и бизнес-ошибок (например, HTTP 200 с телом error)", status: "bad" },
                  { name: "Saturation (Насыщение)", note: "Насколько ресурс близок к потолку: очередь CPU, диск, RAM, пул соединений БД", status: "" }
                ]
              },
              {
                type: "case",
                title: "Из практики: ловушка средней задержки",
                text: "На дашборде команды стоял график `avg` времени ответа — он спокойно показывал `120 ms`. При этом саппорт разрывался от жалоб: у 5% клиентов с большими корзинами чекаут грузился по 9 секунд и отваливался по таймауту. Среднее значение размазывает «длинный хвост»! Всегда смотрите на **p95 и p99**."
              }
            ]
          },
          {
            title: "Методологии RED (для сервисов) и USE (для железа)",
            estMin: 4,
            blocks: [
              {
                type: "paragraph",
                text: "Чтобы не утонуть в сотнях бессмысленных графиков, инженеры разделяют метрики на два уровня: **RED** для микросервисов и API, и **USE** для инфраструктуры (CPU, RAM, диски, сеть)."
              },
              {
                type: "list",
                items: [
                  "**RED (Rate, Errors, Duration)** — минимальный набор для каждого сервиса: частота запросов в секунду (`Rate`), доля ошибок (`Errors`) и распределение времени ответа (`Duration`).",
                  "**USE (Utilization, Saturation, Errors)** — метод Брендана Грегга для каждого ресурса ОС: процент занятости (`Utilization`), длина очереди ожидания (`Saturation`) и аппаратные/системные ошибки (`Errors`).",
                  "**SLI / SLO / SLA** — `SLI` (фактический показатель, например 99.94% успешных запросов), `SLO` (внутренняя цель команды, например 99.9% за 30 дней — даёт Error Budget в 43 минуты простоя), `SLA` (юридический договор с клиентом и штрафами)."
                ]
              },
              {
                type: "code",
                lang: "bash",
                code: "uptime\nfree -m\ndf -h"
              }
            ]
          },
          {
            title: "Словарь наблюдаемости",
            estMin: 4,
            blocks: [
              {
                type: "glossary",
                items: [
                  { term: "Golden Signals", desc: "Четыре ключевых показателя здоровья сервиса по Google SRE: Latency, Traffic, Errors, Saturation." },
                  { term: "p99 (99-й перцентиль)", desc: "Значение задержки, быстрее которого отрабатывают 99% запросов; показывает опыт самых «невезучих» пользователей." },
                  { term: "Error Budget", desc: "Допустимый лимит ошибок/простоя внутри SLO. Пока бюджет есть — команда катит фичи; бюджет сгорел — заморозка релизов и фокус на надёжности." },
                  { term: "White-box vs Black-box", desc: "White-box мониторит систему изнутри (метрики кода, JVM/Go runtime), Black-box проверяет снаружи глазами клиента (синтетический curl/probe)." }
                ]
              }
            ]
          }
        ]
      },
      {
        id: "m15-l02-practice-node-metrics",
        kind: "practice",
        category: "Мониторинг · Практика",
        title: "Практика: метрики сервера (node_exporter + promql)",
        durationMin: 8,
        lab: {
          goal: "Запустить `node_exporter`, проверить отдачу метрик на порту `9100` и выполнить базовые PromQL-запросы по CPU и диску.",
          briefing: "На новом продакшн-сервере `prod-app-01` установлен `node_exporter`, но служба не запущена, поэтому Prometheus не видит метрики хоста:\n\n1. Запустите службу `node_exporter` и включите её в автозагрузку (`systemctl start` и `systemctl enable`).\n2. Убедитесь через `ss -tulpn`, что порт `9100` слушается, и получите сырые метрики командой `curl http://localhost:9100/metrics`.\n3. Выполните в терминале два PromQL-запроса: `promql 'node_filesystem_avail_bytes'` и `promql 'rate(node_cpu_seconds_total{mode!=\"idle\"}[5m])'`.",
          hints: [
            "Сначала запустите и добавьте в автозагрузку: `systemctl start node_exporter` и `systemctl enable node_exporter`.",
            "Проверьте сокет и эндпоинт: `ss -tulpn` и `curl http://localhost:9100/metrics`.",
            "Запустите запросы: `promql 'node_filesystem_avail_bytes'` и `promql 'rate(node_cpu_seconds_total{mode!=\"idle\"}[5m])'`."
          ],
          solution: "systemctl start node_exporter\nsystemctl enable node_exporter\nss -tulpn\ncurl http://localhost:9100/metrics\npromql 'node_filesystem_avail_bytes'\npromql 'rate(node_cpu_seconds_total{mode!=\"idle\"}[5m])'",
          envSpec: {
            hostname: "prod-app-01",
            initialCwd: "/home/devops",
            services: {
              node_exporter: {
                active: false,
                enabled: false,
                port: 9100,
                pid: 612,
                user: "node_exp",
                desc: "Prometheus Node Exporter"
              }
            },
            httpResolver: (url, env) => {
              if (url.includes("9100")) {
                if (!env.services.node_exporter.active) {
                  return { lines: [`curl: (7) Failed to connect to ${url}: Connection refused`], kind: "err" };
                }
                return {
                  lines: [
                    "# HELP node_cpu_seconds_total Seconds the CPUs spent in each mode.",
                    "# TYPE node_cpu_seconds_total counter",
                    'node_cpu_seconds_total{cpu="0",mode="idle"} 418210.42',
                    'node_cpu_seconds_total{cpu="0",mode="user"} 18422.15',
                    "# HELP node_filesystem_avail_bytes Filesystem space available to non-root users in bytes.",
                    "# TYPE node_filesystem_avail_bytes gauge",
                    'node_filesystem_avail_bytes{device="/dev/vda1",mountpoint="/"} 25769803776',
                    "# HELP node_memory_MemAvailable_bytes Memory information field MemAvailable_bytes.",
                    "# TYPE node_memory_MemAvailable_bytes gauge",
                    "node_memory_MemAvailable_bytes 2516582400"
                  ],
                  kind: "ok"
                };
              }
              return { lines: ["HTTP/1.1 200 OK"], kind: "ok" };
            },
            customHandlers: (cmd, args, env) => {
              if (cmd === "promql") {
                const expr = args.join(" ");
                if (!expr) return { lines: ["usage: promql '<expression>'"], kind: "err" };
                env.monitoring.queriesRun.push(expr);
                if (expr.includes("node_cpu_seconds_total")) {
                  return {
                    lines: [
                      'Result (PromQL): {instance="prod-app-01:9100", cpu="0", mode="user"} => 0.142 (14.2% CPU)'
                    ],
                    kind: "ok"
                  };
                }
                if (expr.includes("node_filesystem")) {
                  return {
                    lines: [
                      'Result (PromQL): {instance="prod-app-01:9100", mountpoint="/"} => 25769803776 bytes (24.0 GB avail)'
                    ],
                    kind: "ok"
                  };
                }
                return { lines: [`PromQL evaluated OK: ${expr} => 1.00`], kind: "ok" };
              }
              return null;
            }
          },
          checks: [
            {
              label: "Служба node_exporter запущена и включена в автозагрузку",
              check: (e) => Boolean(e.services.node_exporter?.active && e.services.node_exporter?.enabled)
            },
            {
              label: "Проверена отдача метрик по HTTP на порту 9100 (/metrics)",
              check: (e) => e.history.some((c) => c.includes("curl") && c.includes("9100") && c.includes("/metrics"))
            },
            {
              label: "Выполнены PromQL-запросы по свободному месту диска и CPU",
              check: (e) =>
                e.monitoring.queriesRun.some((q) => q.includes("node_filesystem")) &&
                e.monitoring.queriesRun.some((q) => q.includes("node_cpu_seconds_total"))
            }
          ]
        }
      },
      {
        id: "m15-l03-prometheus-arch",
        kind: "theory",
        category: "Мониторинг · Теория",
        title: "Как устроен Prometheus (Pull-модель, TSDB, экспортеры, scrape_configs)",
        durationMin: 17,
        videos: [
          { title: "Все, что нужно знать про мониторинг", url: "https://www.youtube.com/watch?v=7uw3fCT6vvs" }
        ],
        steps: [
          {
            title: "Pull-модель vs Push-модель",
            estMin: 4,
            blocks: [
              {
                type: "paragraph",
                text: "В отличие от классических систем (Graphite, StatsD), куда серверы сами пушат метрики, **Prometheus работает по Pull-модели**: он сам по расписанию (`scrape_interval: 15s`) приходит на HTTP-эндпоинт `/metrics` каждого таргета и забирает текущее состояние в текстовом формате."
              },
              {
                type: "list",
                items: [
                  "**Мгновенная проверка живости**: если таргет не ответил на scrape, Prometheus автоматически выставляет встроенную метрику `up == 0`.",
                  "**Защита от DDoS самим собой**: мониторинг сам контролирует частоту опроса, а не захлёбывается шквалом входящих пакетов от тысячи контейнеров.",
                  "**Исключение — Pushgateway**: для короткоживущих cron-скриптов и batch-джобов (живут 3 секунды, Prometheus не успеет их опросить) метрики пушат в `Pushgateway`, а Prometheus уже скрейпит сам Pushgateway."
                ]
              }
            ]
          },
          {
            title: "Хранилище TSDB и экспортеры",
            estMin: 5,
            blocks: [
              {
                type: "paragraph",
                text: "Внутри Prometheus встроен собственный движок **TSDB (Time Series Database)**. Каждая уникальная комбинация «имя метрики + набор меток (`labels`)» образует временной ряд (time series): массив пар `(timestamp, float64)`. Свежие данные 2 часа лежат в памяти (Head Block) с журналом предзаписи **WAL** на диске, затем сжимаются в неизменяемые блоки на диске алгоритмом Gorilla (всего ~1.3 байта на сэмпл!)."
              },
              {
                type: "visual-files",
                title: "Популярные экспортеры экосистемы Prometheus",
                variant: "mint",
                rows: [
                  { name: "node_exporter (:9100)", note: "Метрики Linux-хоста: CPU, RAM, диски, сеть, load average", status: "good" },
                  { name: "cAdvisor (:8080)", note: "Потребление CPU/RAM/IO каждого Docker-контейнера", status: "" },
                  { name: "postgres_exporter (:9187)", note: "Подключения, кэш-хиты, блокировки, лаг репликации PostgreSQL", status: "good" },
                  { name: "blackbox_exporter (:9115)", note: "Внешние проверки HTTP/HTTPS/TCP/DNS и срок действия TLS-сертификатов", status: "" }
                ]
              }
            ]
          },
          {
            title: "Анатомия файла prometheus.yml",
            estMin: 4,
            blocks: [
              {
                type: "paragraph",
                text: "Конфигурация Prometheus состоит из секций `global`, `rule_files`, `alerting` и `scrape_configs`. Для статических серверов используют `static_configs`, а в облаках и Kubernetes — **Service Discovery** (`kubernetes_sd_configs`, `consul_sd_configs`, `file_sd_configs`)."
              },
              {
                type: "code",
                lang: "yaml",
                runnable: false,
                code: "global:\n  scrape_interval: 15s\n  evaluation_interval: 15s\n\nrule_files:\n  - /etc/prometheus/alerts.yml\n\nalerting:\n  alertmanagers:\n    - static_configs:\n        - targets: ['alertmanager:9093']\n\nscrape_configs:\n  - job_name: 'prometheus'\n    static_configs:\n      - targets: ['localhost:9090']\n\n  - job_name: 'node'\n    static_configs:\n      - targets: ['10.0.1.10:9100', '10.0.1.11:9100']\n        labels:\n          env: prod"
              },
              {
                type: "case",
                title: "Из практики: долгосрочное хранение и HA",
                text: "По умолчанию Prometheus хранит локальные данные 15 дней (`--storage.tsdb.retention.time=15d`) и не реплицируется из коробки. Если нужно хранить метрики год и собирать данные с 10 кластеров, рядом ставят **VictoriaMetrics**, **Thanos** или **Grafana Mimir** — они принимают данные по `remote_write` и складывают их в S3."
              }
            ]
          },
          {
            title: "Проверка статуса таргетов и термины",
            estMin: 4,
            blocks: [
              {
                type: "code",
                lang: "promql",
                code: "up{job=\"node\"}"
              },
              {
                type: "glossary",
                items: [
                  { term: "Scrape", desc: "Однократный HTTP GET запрос Prometheus на эндпоинт `/metrics` таргета." },
                  { term: "TSDB", desc: "База данных временных рядов, оптимизированная под запись чисел с метками времени и агрегацию по окнам." },
                  { term: "Service Discovery", desc: "Механизм автоматического обнаружения новых серверов и подов без ручного редактирования `prometheus.yml`." },
                  { term: "Retention", desc: "Срок (или максимальный объём на диске) хранения исторических метрик до автоматического удаления." }
                ]
              }
            ]
          }
        ]
      },
      {
        id: "m15-l04-practice-prometheus-up",
        kind: "practice",
        category: "Мониторинг · Практика",
        title: "Практика: поднимите Prometheus",
        durationMin: 9,
        lab: {
          goal: "Исправить порт таргета `node-exporter` в `prometheus.yml`, проверить `compose.yaml`, поднять стек и убедиться в здоровье Prometheus.",
          briefing: "В директории `/home/devops/monitoring` подготовлен стек Prometheus + Node Exporter, но инженер опечатался в порте таргета:\n\n1. Посмотрите `cat prometheus.yml` и исправьте порт `node-exporter:9999` на стандартный `node-exporter:9100`.\n2. Проверьте валидность Compose (`docker compose config`) и запустите стек в фоне (`docker compose up -d`).\n3. Проверьте список контейнеров (`docker compose ps`) и статус сервера `curl http://localhost:9090/-/healthy`.",
          hints: [
            "Исправьте порт через `sed -i 's/9999/9100/g' prometheus.yml` или через `nano prometheus.yml`.",
            "Проверьте и поднимите стек: `docker compose config` и `docker compose up -d`.",
            "Убедитесь в готовности: `docker compose ps` и `curl http://localhost:9090/-/healthy`."
          ],
          solution: "sed -i 's/9999/9100/g' prometheus.yml\ndocker compose config\ndocker compose up -d\ndocker compose ps\ncurl http://localhost:9090/-/healthy",
          envSpec: {
            hostname: "mon-01",
            initialCwd: "/home/devops/monitoring",
            initialFiles: {
              "/home/devops/monitoring/prometheus.yml": "global:\n  scrape_interval: 15s\nscrape_configs:\n  - job_name: 'prometheus'\n    static_configs:\n      - targets: ['localhost:9090']\n  - job_name: 'node'\n    static_configs:\n      - targets: ['node-exporter:9999']",
              "/home/devops/monitoring/compose.yaml": "services:\n  prometheus:\n    image: prom/prometheus:v2.53.0\n    ports:\n      - \"9090:9090\"\n    volumes:\n      - ./prometheus.yml:/etc/prometheus/prometheus.yml:ro\n  node-exporter:\n    image: prom/node-exporter:v1.8.2\n    ports:\n      - \"9100:9100\""
            },
            httpResolver: (url, env) => {
              if (url.includes("9090")) {
                const up = env.docker.containers.some((c) => c.name.includes("prometheus") && c.status.startsWith("Up"));
                if (!up) {
                  return { lines: [`curl: (7) Failed to connect to ${url}: Connection refused`], kind: "err" };
                }
                return { lines: ["HTTP/1.1 200 OK", "Prometheus Server is Healthy."], kind: "ok" };
              }
              return { lines: ["HTTP/1.1 200 OK"], kind: "ok" };
            }
          },
          checks: [
            {
              label: "В prometheus.yml исправлен таргет node-exporter:9100",
              check: (e) => {
                const f = e.files["/home/devops/monitoring/prometheus.yml"] || "";
                return f.includes("node-exporter:9100") && !f.includes("9999");
              }
            },
            {
              label: "Стек Prometheus + Node Exporter запущен через docker compose up -d",
              check: (e) =>
                e.docker.containers.some((c) => c.name.includes("prometheus") && c.status.startsWith("Up")) &&
                e.docker.containers.some((c) => c.name.includes("node-exporter") && c.status.startsWith("Up"))
            },
            {
              label: "Проверена готовность Prometheus через curl http://localhost:9090/-/healthy",
              check: (e) => e.history.some((c) => c.includes("curl") && c.includes("9090/-/healthy"))
            }
          ]
        }
      },
      {
        id: "m15-l05-promql",
        kind: "theory",
        category: "Мониторинг · Теория",
        title: "Язык запросов PromQL (Counter/Gauge/Histogram, rate, sum by, histogram_quantile)",
        durationMin: 18,
        steps: [
          {
            title: "Четыре типа метрик в Prometheus",
            estMin: 4,
            blocks: [
              {
                type: "paragraph",
                text: "Прежде чем писать формулу в PromQL, всегда проверяйте **тип метрики** (он указан в `# TYPE` на `/metrics`). Ошибка в выборе функции для типа метрики — классический провал на собеседованиях и причина кривых графиков."
              },
              {
                type: "visual-files",
                title: "Типы метрик и как с ними работать",
                variant: "mint",
                rows: [
                  { name: "Counter (Счётчик)", note: "Только растёт (запросы, ошибки, байты) и сбрасывается в 0 при рестарте → только через rate() / increase()", status: "good" },
                  { name: "Gauge (Датчик)", note: "Мгновенное значение (свободный диск, RAM, температура, очередь) → читаем напрямую, без rate()", status: "good" },
                  { name: "Histogram (Гистограмма)", note: "Складывает наблюдения в бакеты le (0.1s, 0.5s, 1s...) → можно агрегировать по кластеру и считать p95/p99", status: "good" },
                  { name: "Summary (Сводка)", note: "Считает перцентили на стороне приложения — НЕЛЬЗЯ суммировать или усреднять между подами!", status: "bad" }
                ]
              }
            ]
          },
          {
            title: "Селекторы, rate() vs irate() и окна времени",
            estMin: 5,
            blocks: [
              {
                type: "paragraph",
                text: "Instant Vector (`http_requests_total`) возвращает одно последнее значение для каждого ряда. Range Vector (`http_requests_total[5m]`) выбирает все точки за последние 5 минут и передаётся в функции вроде `rate()`, `irate()` или `increase()`."
              },
              {
                type: "list",
                items: [
                  "**Матчеры меток**: `=` (точное совпадение), `!=` (не равно), `=~` (регулярка, например `status=~\"5..\"`), `!~` (не подходит под регулярку).",
                  "**`rate(metric[5m])`**: средняя скорость прироста в секунду за окно 5 минут. Автоматически корректно переживает сброс счётчика при рестарте контейнера! Золотое правило: окно должно быть минимум в **4 раза больше** `scrape_interval` (при 15s берите `[1m]`–`[5m]`).",
                  "**`irate(metric[5m])`**: мгновенная скорость по двум последним точкам — хороша для «нервных» графиков, но опасна для алертов (пропускает всплески между проверками)."
                ]
              },
              {
                type: "code",
                lang: "promql",
                code: "rate(http_requests_total{status=\"5xx\"}[5m])"
              }
            ]
          },
          {
            title: "Агрегации sum by / without и доля ошибок",
            estMin: 5,
            blocks: [
              {
                type: "paragraph",
                text: "В продакшне у сервиса 10 реплик, и у каждой свои метки `pod`, `instance`, `path`. Чтобы получить общую долю ошибок сервиса в процентах, суммируем скорость 5xx и делим на общий RPS, группируя по `service` с помощью `sum by (service)`:"
              },
              {
                type: "code",
                lang: "promql",
                code: "sum by (service) (rate(http_requests_total{status=~\"5..\"}[5m])) / sum by (service) (rate(http_requests_total[5m])) * 100"
              },
              {
                type: "callout",
                variant: "warn",
                title: "Порядок операций критически важен!",
                text: "Правильно: `sum(rate(http_requests_total[5m]))`. Неправильно: `rate(sum(http_requests_total)[5m])` — если один под перезапустится и его счётчик обнулится, сумма резко упадёт, и `rate` сломает расчёт сбросов. Сначала всегда `rate()`, потом `sum()`!"
              }
            ]
          },
          {
            title: "Перцентили через histogram_quantile()",
            estMin: 4,
            blocks: [
              {
                type: "paragraph",
                text: "Чтобы посчитать p95 или p99 задержки по всем подам сервиса, берём счётчик бакетов `*_bucket`, считаем `rate()` за 5 минут, обязательно сохраняем метку `le` (верхняя граница бакета) в `sum by (le, service)` и оборачиваем в `histogram_quantile(0.99, ...)`:"
              },
              {
                type: "code",
                lang: "promql",
                code: "histogram_quantile(0.99, sum by (le) (rate(http_request_duration_seconds_bucket[5m])))"
              },
              {
                type: "case",
                title: "Из практики: почему p99 показывает ровно 1.00s на каждом графике",
                text: "Если максимальный бакет гистограммы в коде приложения настроен как `le=\"1.0\"`, а следующий сразу `+Inf`, то любые запросы длиннее 1 секунды (хоть 1.2s, хоть 30s) попадут в `+Inf`, и `histogram_quantile` начнёт врать. Подбирайте границы бакетов под реальные SLO вашего API (например `0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10`)."
              }
            ]
          }
        ]
      },
      {
        id: "m15-l06-practice-promql-debug",
        kind: "practice",
        category: "Мониторинг · Практика",
        title: "Практика: найдите проблему через PromQL",
        durationMin: 9,
        lab: {
          goal: "Диагностировать деградацию продакшна тремя PromQL-запросами (5xx, p99 latency, свободный диск) и записать краткий отчёт.",
          briefing: "Поступила жалоба от поддержки: клиенты жалуются на долгую оплату и периодические ошибки. У вас есть доступ к PromQL-клиенту Prometheus:\n\n1. Проверьте скорость 5xx-ошибок: `promql 'rate(http_requests_total{status=\"5xx\"}[5m])'`.\n2. Измерьте p99 задержки: `promql 'histogram_quantile(0.99, sum by (le) (rate(http_request_duration_seconds_bucket[5m])))'`.\n3. Проверьте остаток места на дисках: `promql 'node_filesystem_avail_bytes'`.\n4. Запишите название проблемного сервиса (`billing-api`) и ключевую причину (`disk 96%`) в файл `/home/devops/incident_summary.txt`.",
          hints: [
            "Выполните три команды `promql`: по `http_requests_total`, `histogram_quantile` и `node_filesystem_avail_bytes`.",
            "Внимательно прочитайте вывод PromQL — там указан проблемный сервис и заполненный раздел диска.",
            "Запишите вывод в отчёт: `echo \"billing-api: 5xx spike, p99 2.84s, disk 96% full\" > /home/devops/incident_summary.txt`."
          ],
          solution: "promql 'rate(http_requests_total{status=\"5xx\"}[5m])'\npromql 'histogram_quantile(0.99, sum by (le) (rate(http_request_duration_seconds_bucket[5m])))'\npromql 'node_filesystem_avail_bytes'\necho \"billing-api: 5xx spike, p99 2.84s, disk 96% full\" > /home/devops/incident_summary.txt",
          envSpec: {
            hostname: "prod-prom-01",
            initialCwd: "/home/devops",
            customHandlers: (cmd, args, env) => {
              if (cmd === "promql") {
                const expr = args.join(" ");
                if (!expr) return { lines: ["usage: promql '<expression>'"], kind: "err" };
                env.monitoring.queriesRun.push(expr);
                if (expr.includes("http_requests_total")) {
                  return {
                    lines: [
                      'Result (PromQL):',
                      '  {service="frontend", status="5xx"}    => 0.00 req/s (0.0%)',
                      '  {service="catalog-api", status="5xx"} => 0.02 req/s (0.1%)',
                      '  {service="billing-api", status="5xx"} => 14.80 req/s (12.4% ERRORS!)'
                    ],
                    kind: "ok"
                  };
                }
                if (expr.includes("histogram_quantile") || expr.includes("duration_seconds_bucket")) {
                  return {
                    lines: [
                      'Result (PromQL p99):',
                      '  {service="catalog-api"} => 0.14s',
                      '  {service="billing-api"} => 2.84s (SLO breach > 0.50s!)'
                    ],
                    kind: "ok"
                  };
                }
                if (expr.includes("node_filesystem")) {
                  return {
                    lines: [
                      'Result (PromQL):',
                      '  {instance="app-01", mountpoint="/"} => 22.4 GB avail (44% used)',
                      '  {instance="billing-db-01", mountpoint="/var/lib/postgresql"} => 1.6 GB avail (96% USED! WAL slowdown)'
                    ],
                    kind: "ok"
                  };
                }
                return { lines: [`PromQL evaluated OK: ${expr} => 1.00`], kind: "ok" };
              }
              return null;
            }
          },
          checks: [
            {
              label: "Выполнен PromQL-запрос для скорости 5xx-ошибок",
              check: (e) => e.monitoring.queriesRun.some((q) => q.includes("rate(") && q.includes("http_requests_total"))
            },
            {
              label: "Выполнен PromQL-запрос для расчёта p99 через histogram_quantile",
              check: (e) => e.monitoring.queriesRun.some((q) => q.includes("histogram_quantile") && q.includes("bucket"))
            },
            {
              label: "Проверены диски и в incident_summary.txt зафиксирован сервис billing-api",
              check: (e) =>
                e.monitoring.queriesRun.some((q) => q.includes("node_filesystem")) &&
                (e.files["/home/devops/incident_summary.txt"] || "").includes("billing-api")
            }
          ]
        }
      },
      {
        id: "m15-l07-grafana-dashboards",
        kind: "theory",
        category: "Мониторинг · Теория",
        title: "Дашборды в Grafana (визуализация p95/p99, переменные дашборда, антипаттерны)",
        durationMin: 15,
        videos: [
          { title: "ВСЕ ЧТО НАДО ЗНАТЬ ПРО ZABBIX И МОНИТОРИНГ", url: "https://www.youtube.com/watch?v=QGdUdzycUOA" }
        ],
        steps: [
          {
            title: "Архитектура Grafana и Provisioning как код",
            estMin: 4,
            blocks: [
              {
                type: "paragraph",
                text: "**Grafana** сама не хранит метрики — она выступает единым окном визуализации, которое подключается к источникам данных (**Data Sources**: Prometheus, VictoriaMetrics, Loki, PostgreSQL, Tempo). В зрелых командах источники и дашборды не кликают мышкой на проде, а хранят в Git и подкладывают через **Provisioning** (`/etc/grafana/provisioning/`)."
              },
              {
                type: "code",
                lang: "yaml",
                runnable: false,
                code: "# /etc/grafana/provisioning/datasources/prometheus.yml\napiVersion: 1\ndatasources:\n  - name: Prometheus\n    type: prometheus\n    access: proxy\n    url: http://prometheus:9090\n    isDefault: true\n    editable: false"
              }
            ]
          },
          {
            title: "Переменные дашборда и шаблонизация",
            estMin: 4,
            blocks: [
              {
                type: "paragraph",
                text: "Вместо того чтобы клонировать 20 одинаковых дашбордов под каждый сервер или микросервис, в Grafana заводят **переменные дашборда** (`$env`, `$namespace`, `$instance`, `$service`). Они автоматически заполняются через запрос `label_values(up, instance)` и подставляются прямо в PromQL:"
              },
              {
                type: "code",
                lang: "promql",
                code: "sum by (le) (rate(http_request_duration_seconds_bucket{instance=~\"prod-01\"}[5m]))"
              },
              {
                type: "callout",
                variant: "mint",
                title: "Используйте $__rate_interval",
                text: "В Grafana вместо жёсткого `[5m]` внутри `rate()` лучше писать `[$__rate_interval]`. Когда дежурный откроет график за 7 дней, Grafana сама расширит окно, чтобы не терять данные и не перегружать Prometheus."
              }
            ]
          },
          {
            title: "Как читать дашборд за 5 секунд и главные антипаттерны",
            estMin: 4,
            blocks: [
              {
                type: "paragraph",
                text: "Хороший продакшн-дашборд строится по принципу пирамиды: **верхний ряд** — Golden Signals (RPS, Error Rate %, p95/p99, доступность `up`), **второй ряд** — зависимости (PostgreSQL, Redis, очереди), **нижний ряд** — железо (CPU, RAM, Disk IOPS, сеть)."
              },
              {
                type: "visual-files",
                title: "Антипаттерны дашбордов vs Хорошая практика",
                variant: "warn",
                rows: [
                  { name: "«Новогодняя ёлка» из 60 панелей", note: "Невозможно найти причину ночью, браузер и Prometheus тормозят", status: "bad" },
                  { name: "Только среднее время ответа (avg)", note: "Скрывает 1–5% медленных запросов и таймауты", status: "bad" },
                  { name: "Один ряд RED + линии SLO/порогов", note: "Сразу видно норму и точку начала деградации", status: "good" },
                  { name: "Аннотации деплоев на графиках", note: "Вертикальная черта релиза мгновенно связывает скачок 5xx с новым коммитом", status: "good" }
                ]
              }
            ]
          },
          {
            title: "Готовые дашборды и словарик Grafana",
            estMin: 3,
            blocks: [
              {
                type: "case",
                title: "Из практики: не рисуйте базовые дашборды с нуля",
                text: "Для стандартного стека берите проверенные шаблоны с `grafana.com/grafana/dashboards`: например, **ID 1860** (Node Exporter Full), **ID 9628** (PostgreSQL) или официальные миксины `kubernetes-mixin`. А уже поверх них делайте компактный бизнес-дашборд вашего приложения."
              },
              {
                type: "glossary",
                items: [
                  { term: "Provisioning", desc: "Декларативная загрузка Data Sources, дашбордов и алертов Grafana из YAML/JSON-файлов при старте контейнера." },
                  { term: "Dashboard Variable", desc: "Выпадающий фильтр сверху дашборда (`$env`, `$instance`), динамически подставляемый в запросы всех панелей." },
                  { term: "Annotation", desc: "Вертикальная метка события на временной шкале графика (деплой, миграция БД, инцидент)." }
                ]
              }
            ]
          }
        ]
      },
      {
        id: "m15-l08-practice-grafana-dash",
        kind: "practice",
        category: "Мониторинг · Практика",
        title: "Практика: дашборд production-сервера",
        durationMin: 8,
        lab: {
          goal: "Починить provisioning источника Prometheus, создать JSON-дашборд с переменной `$instance` и p99-метрикой, перезапустить Grafana и проверить `/api/health`.",
          briefing: "Готовим Grafana-as-Code для продакшн-кластера:\n\n1. В файле `/etc/grafana/provisioning/datasources/prometheus.yml` исправьте ошибочный порт `9999` на `9090`.\n2. Создайте файл дашборда `/etc/grafana/provisioning/dashboards/node-prod.json`, в котором присутствуют переменная `$instance` и выражение `histogram_quantile` для p99.\n3. Перезапустите службу `grafana-server` (`systemctl restart grafana-server`) и проверьте здоровье API: `curl http://localhost:3000/api/health`.",
          hints: [
            "Исправьте источник данных: `sed -i 's/9999/9090/g' /etc/grafana/provisioning/datasources/prometheus.yml`.",
            "Создайте JSON-дашборд: `echo '{\"title\":\"Prod Overview\",\"templating\":\"$instance\",\"expr\":\"histogram_quantile(0.99, sum by (le) (rate(http_request_duration_seconds_bucket{instance=~\\\"$instance\\\"}[5m])))\"}' > /etc/grafana/provisioning/dashboards/node-prod.json`.",
            "Перезапустите и проверьте API: `systemctl restart grafana-server` и `curl http://localhost:3000/api/health`."
          ],
          solution: "sed -i 's/9999/9090/g' /etc/grafana/provisioning/datasources/prometheus.yml\necho '{\"title\":\"Prod Overview\",\"templating\":\"$instance\",\"expr\":\"histogram_quantile(0.99, sum by (le) (rate(http_request_duration_seconds_bucket[5m])))\"}' > /etc/grafana/provisioning/dashboards/node-prod.json\nsystemctl restart grafana-server\ncurl http://localhost:3000/api/health",
          envSpec: {
            hostname: "grafana-01",
            initialCwd: "/etc/grafana/provisioning",
            initialFiles: {
              "/etc/grafana/provisioning/datasources/prometheus.yml": "apiVersion: 1\ndatasources:\n  - name: Prometheus\n    type: prometheus\n    url: http://prometheus:9999\n    isDefault: true",
              "/etc/grafana/provisioning/dashboards/provider.yml": "apiVersion: 1\nproviders:\n  - name: default\n    type: file\n    options:\n      path: /etc/grafana/provisioning/dashboards"
            },
            services: {
              "grafana-server": {
                active: false,
                enabled: true,
                port: 3000,
                pid: 740,
                user: "grafana",
                desc: "Grafana instance"
              }
            },
            httpResolver: (url, env) => {
              if (url.includes("3000")) {
                if (!env.services["grafana-server"].active) {
                  return { lines: [`curl: (7) Failed to connect to ${url}: Connection refused`], kind: "err" };
                }
                return {
                  lines: [
                    "HTTP/1.1 200 OK",
                    '{"commit":"a8b12c","database":"ok","version":"11.2.0"}'
                  ],
                  kind: "ok"
                };
              }
              return { lines: ["HTTP/1.1 200 OK"], kind: "ok" };
            }
          },
          checks: [
            {
              label: "В datasources/prometheus.yml указан верный URL Prometheus (:9090)",
              check: (e) => {
                const f = e.files["/etc/grafana/provisioning/datasources/prometheus.yml"] || "";
                return f.includes(":9090") && !f.includes("9999");
              }
            },
            {
              label: "Создан дашборд node-prod.json с переменной $instance и histogram_quantile",
              check: (e) => {
                const f = e.files["/etc/grafana/provisioning/dashboards/node-prod.json"] || "";
                return f.includes("$instance") && f.includes("histogram_quantile");
              }
            },
            {
              label: "Сервис grafana-server запущен и проверен /api/health",
              check: (e) =>
                Boolean(e.services["grafana-server"]?.active) &&
                e.history.some((c) => c.includes("curl") && c.includes("3000/api/health"))
            }
          ]
        }
      },
      {
        id: "m15-l09-alertmanager",
        kind: "theory",
        category: "Мониторинг · Теория",
        title: "Алерты и Alertmanager (rules.yml, for: 5m, группировка, inhibition, alert fatigue)",
        durationMin: 16,
        steps: [
          {
            title: "Разделение ответственности: Prometheus vs Alertmanager",
            estMin: 4,
            blocks: [
              {
                type: "paragraph",
                text: "Алертинг в стеке Prometheus специально разделён на два независимых компонента. **Prometheus** каждые `evaluation_interval` вычисляет PromQL-выражения из `rules.yml` и переводит алерт по цепочке состояний `Inactive → Pending → Firing`. Как только алерт стал `Firing`, он отправляется в **Alertmanager**, который решает, *как, куда и кому* его доставить."
              },
              {
                type: "code",
                lang: "yaml",
                runnable: false,
                code: "# /etc/prometheus/alerts.yml\ngroups:\n  - name: api-slo\n    rules:\n      - alert: High5xxErrorRate\n        expr: |\n          sum(rate(http_requests_total{status=~\"5..\"}[5m]))\n          / sum(rate(http_requests_total[5m])) > 0.05\n        for: 5m\n        labels:\n          severity: critical\n        annotations:\n          summary: \"Рост 5xx ошибок выше 5% на продакшне\"\n          runbook: \"https://wiki.internal/runbooks/high-5xx\""
              }
            ]
          },
          {
            title: "Зачем нужен for: 5m и как работает Alertmanager",
            estMin: 4,
            blocks: [
              {
                type: "paragraph",
                text: "Параметр **`for: 5m`** означает, что условие должно оставаться истинным непрерывно 5 минут. Пока время тикает, алерт находится в состоянии `Pending` и никого не будит — случайный 20-секундный всплеск при деплое или сборке мусора не превратится в ночной звонок."
              },
              {
                type: "visual-files",
                title: "Четыре суперсилы Alertmanager",
                variant: "mint",
                rows: [
                  { name: "Grouping (Группировка)", note: "Схлопывает 50 алертов от упавшей стойки в одно компактное сообщение в Telegram", status: "good" },
                  { name: "Inhibition (Подавление)", note: "Если упал сам узел (NodeDown), подавляет вторичные алерты по его сервисам", status: "good" },
                  { name: "Silencing (Заглушки)", note: "Временное отключение уведомлений на время плановых техработ", status: "" },
                  { name: "Routing (Маршрутизация)", note: "severity=critical → PagerDuty/звонок, warning → рабочий чат в дневное время", status: "good" }
                ]
              }
            ]
          },
          {
            title: "Борьба с Alert Fatigue (усталостью от тревог)",
            estMin: 4,
            blocks: [
              {
                type: "case",
                title: "Из практики: эффект «мальчика, который кричал: волки!»",
                text: "В одной компании в Telegram-канал сыпалось по 120 алертов в сутки: «CPU > 75%», «свободная память < 20%», «один контейнер рестартанул». Через две недели дежурные поставили чат на Mute. Когда ночью действительно отвалилась база платежей, простой длился 4 часа. **Золотое правило**: будить человека ночью можно только по **симптомам** (клиенты страдают или диск кончится через 2 часа), а не по каждой мелкой причине."
              },
              {
                type: "callout",
                variant: "warn",
                title: "К каждому критическому алерту — Runbook",
                text: "Если в 3 часа ночи дежурный получил алерт и не понимает, какие 3 команды выполнить для проверки — это плохой алерт. Добавляйте в `annotations` ссылку на короткую инструкцию (runbook) и график в Grafana."
              }
            ]
          },
          {
            title: "Пример маршрутизации Alertmanager в Telegram",
            estMin: 4,
            blocks: [
              {
                type: "code",
                lang: "yaml",
                runnable: false,
                code: "# /etc/alertmanager/alertmanager.yml\nroute:\n  receiver: telegram-ops\n  group_by: ['alertname', 'cluster', 'service']\n  group_wait: 30s\n  group_interval: 5m\n  repeat_interval: 4h\n\ninhibit_rules:\n  - source_matchers: ['alertname=NodeDown']\n    target_matchers: ['severity=warning']\n    equal: ['instance']\n\nreceivers:\n  - name: telegram-ops\n    telegram_configs:\n      - bot_token_file: /etc/alertmanager/tg.token\n        chat_id: -1001987654321\n        parse_mode: HTML"
              },
              {
                type: "glossary",
                items: [
                  { term: "Pending / Firing", desc: "Состояния алерта: Pending — условие выполнилось, ждём таймер `for`; Firing — таймер истёк, шлём в Alertmanager." },
                  { term: "Inhibition", desc: "Подавление вторичных алертов, если уже сработал более высокоуровневый корневой алерт." },
                  { term: "Alert Fatigue", desc: "Выгорание дежурных из-за потока ложных и недейственных тревог, ведущее к пропуску реальных аварий." }
                ]
              }
            ]
          }
        ]
      },
      {
        id: "m15-l10-practice-telegram-alerts",
        kind: "practice",
        category: "Мониторинг · Практика",
        title: "Практика: алерты и отправка в Telegram",
        durationMin: 9,
        lab: {
          goal: "Создать правило алерта `HighErrorRate` с `for: 5m`, переключить маршрут Alertmanager с `null-receiver` на `telegram-ops` и перезагрузить оба сервиса.",
          briefing: "На продакшне уже работают Prometheus и Alertmanager, но алерты уходят в пустоту (`null-receiver`), а правила для 5xx ещё нет:\n\n1. Создайте `/etc/prometheus/alerts.yml` с алертом `HighErrorRate`, выражением по `http_requests_total` и задержкой `for: 5m`.\n2. Посмотрите `/etc/alertmanager/alertmanager.yml` и замените `null-receiver` на `telegram-ops`.\n3. Перезагрузите конфиги без простоя (`systemctl reload prometheus` и `systemctl reload alertmanager`) и проверьте `curl http://localhost:9093/-/healthy`.",
          hints: [
            "Запишите правило в `/etc/prometheus/alerts.yml`: `echo \"alert: HighErrorRate\\nexpr: rate(http_requests_total{status=\\\"5xx\\\"}[5m]) > 0.05\\nfor: 5m\" > /etc/prometheus/alerts.yml`.",
            "Переключите получателя: `sed -i 's/null-receiver/telegram-ops/g' /etc/alertmanager/alertmanager.yml`.",
            "Примените изменения: `systemctl reload prometheus`, `systemctl reload alertmanager`, `curl http://localhost:9093/-/healthy`."
          ],
          solution: "echo \"alert: HighErrorRate\\nexpr: rate(http_requests_total{status=\\\"5xx\\\"}[5m]) > 0.05\\nfor: 5m\" > /etc/prometheus/alerts.yml\nsed -i 's/null-receiver/telegram-ops/g' /etc/alertmanager/alertmanager.yml\nsystemctl reload prometheus\nsystemctl reload alertmanager\ncurl http://localhost:9093/-/healthy",
          envSpec: {
            hostname: "alert-01",
            initialCwd: "/etc/prometheus",
            initialFiles: {
              "/etc/prometheus/prometheus.yml": "global:\n  scrape_interval: 15s\nrule_files:\n  - alerts.yml\nalerting:\n  alertmanagers:\n    - static_configs:\n        - targets: ['localhost:9093']",
              "/etc/alertmanager/alertmanager.yml": "route:\n  receiver: null-receiver\n  group_by: ['alertname', 'service']\n  group_wait: 30s\nreceivers:\n  - name: null-receiver\n  - name: telegram-ops\n    telegram_configs:\n      - bot_token_file: /etc/alertmanager/tg.token\n        chat_id: -1001987654321"
            },
            services: {
              prometheus: { active: true, enabled: true, port: 9090, pid: 501, desc: "Prometheus Server" },
              alertmanager: { active: true, enabled: true, port: 9093, pid: 502, desc: "Prometheus Alertmanager" }
            },
            httpResolver: (url, env) => {
              if (url.includes("9093")) {
                return { lines: ["HTTP/1.1 200 OK", "OK (Alertmanager healthy, route -> telegram-ops)"], kind: "ok" };
              }
              return { lines: ["HTTP/1.1 200 OK"], kind: "ok" };
            }
          },
          checks: [
            {
              label: "Создан /etc/prometheus/alerts.yml с HighErrorRate, http_requests_total и for: 5m",
              check: (e) => {
                const f = e.files["/etc/prometheus/alerts.yml"] || "";
                return f.includes("HighErrorRate") && f.includes("http_requests_total") && f.includes("for: 5m");
              }
            },
            {
              label: "В alertmanager.yml маршрут переключён с null-receiver на telegram-ops",
              check: (e) => {
                const f = e.files["/etc/alertmanager/alertmanager.yml"] || "";
                return f.includes("receiver: telegram-ops") && !f.includes("receiver: null-receiver");
              }
            },
            {
              label: "Выполнен reload prometheus и alertmanager и проверен 9093/-/healthy",
              check: (e) =>
                e.history.some((c) => c.includes("systemctl reload prometheus")) &&
                e.history.some((c) => c.includes("systemctl reload alertmanager")) &&
                e.history.some((c) => c.includes("curl") && c.includes("9093/-/healthy"))
            }
          ]
        }
      },
      {
        id: "m15-l11-mission-5xx-low-cpu",
        kind: "practice",
        category: "Мониторинг · Миссия",
        title: "Миссия: пользователи жалуются, а сервер выглядит здоровым (5xx при низком CPU)",
        durationMin: 11,
        lab: {
          goal: "Выяснить, почему сервис `checkout-api` отдаёт 5xx при CPU 11%, исправить пул соединений к БД в конфиге и восстановить `200 OK`.",
          briefing: "🔥 **Инцидент P1**: клиенты не могут оформить заказ, а базовый мониторинг железа молчит (CPU 11%, RAM и диск в норме).\n\n1. Проверьте нагрузку ОС (`uptime`) и посмотрите Golden Signals через `promql 'rate(http_requests_total{status=\"5xx\"}[5m])'`.\n2. Изучите журнал приложения `journalctl -u checkout-api` и его конфиг `cat /etc/checkout-api/config.yml`.\n3. Увеличьте `db_pool_max` с `2` до `40` в `/etc/checkout-api/config.yml`, перезапустите `checkout-api` и убедитесь, что `curl http://localhost:8080/health` возвращает `200 OK`.",
          hints: [
            "Проверьте метрику 5xx: `promql 'rate(http_requests_total{status=\"5xx\"}[5m])'` и логи: `journalctl -u checkout-api`.",
            "Исправьте размер пула: `sed -i 's/db_pool_max: 2/db_pool_max: 40/g' /etc/checkout-api/config.yml`.",
            "Перезапустите сервис и проверьте здоровье: `systemctl restart checkout-api` и `curl http://localhost:8080/health`."
          ],
          solution: "uptime\npromql 'rate(http_requests_total{status=\"5xx\"}[5m])'\njournalctl -u checkout-api\ncat /etc/checkout-api/config.yml\nsed -i 's/db_pool_max: 2/db_pool_max: 40/g' /etc/checkout-api/config.yml\nsystemctl restart checkout-api\ncurl http://localhost:8080/health",
          envSpec: {
            hostname: "prod-checkout-01",
            loadAvg: "0.18, 0.21, 0.19",
            initialCwd: "/home/devops",
            initialFiles: {
              "/etc/checkout-api/config.yml": "service: checkout-api\nport: 8080\ndb_host: db.internal:5432\ndb_pool_max: 2\nrequest_timeout_ms: 1500"
            },
            services: {
              "checkout-api": { active: true, enabled: true, port: 8080, pid: 810, desc: "Checkout API Service" }
            },
            journal: {
              "checkout-api": [
                "Dec 06 20:10:01 checkout-api: INFO listening on :8080 (db_pool_max=2)",
                "Dec 06 20:11:14 checkout-api: ERROR HTTP 503 /api/checkout — db connection pool exhausted (2/2 active, 48 waiting)",
                "Dec 06 20:11:15 checkout-api: ERROR HTTP 503 /api/checkout — context deadline exceeded waiting for DB slot"
              ]
            },
            httpResolver: (url, env) => {
              const cfg = env.files["/etc/checkout-api/config.yml"] || "";
              const restarted = env.history.some((c) => c.includes("systemctl restart checkout-api"));
              if (cfg.includes("db_pool_max: 40") && restarted) {
                return { lines: ["HTTP/1.1 200 OK", '{"status":"ok","db_pool_max":40,"http_5xx":"0.0%"}'], kind: "ok" };
              }
              return { lines: ["HTTP/1.1 503 Service Unavailable", '{"error":"db_pool_exhausted","active":2,"waiting":48}'], kind: "err" };
            },
            customHandlers: (cmd, args, env) => {
              if (cmd === "promql") {
                const expr = args.join(" ");
                if (!expr) return { lines: ["usage: promql '<expression>'"], kind: "err" };
                env.monitoring.queriesRun.push(expr);
                if (expr.includes("http_requests_total")) {
                  return {
                    lines: [
                      'Result (PromQL): {service="checkout-api", status="5xx"} => 38.5% ERRORS (CPU usage: 11.2%!)'
                    ],
                    kind: "ok"
                  };
                }
                return { lines: [`PromQL evaluated OK: ${expr} => 0.11`], kind: "ok" };
              }
              return null;
            }
          },
          checks: [
            {
              label: "Выполнена диагностика через PromQL (5xx) и journalctl -u checkout-api",
              check: (e) =>
                e.monitoring.queriesRun.some((q) => q.includes("http_requests_total")) &&
                e.history.some((c) => c.includes("journalctl") && c.includes("checkout-api"))
            },
            {
              label: "В /etc/checkout-api/config.yml увеличен db_pool_max до 40",
              check: (e) => (e.files["/etc/checkout-api/config.yml"] || "").includes("db_pool_max: 40")
            },
            {
              label: "Сервис checkout-api перезапущен и проверен через curl http://localhost:8080/health",
              check: (e) =>
                e.history.some((c) => c.includes("systemctl restart checkout-api")) &&
                e.history.some((c) => c.includes("curl") && c.includes("8080/health"))
            }
          ]
        }
      },
      {
        id: "m15-l12-k8s-monitoring",
        kind: "theory",
        category: "Мониторинг · Теория",
        title: "Мониторинг в Kubernetes (kube-prometheus-stack, ServiceMonitor, kube-state-metrics)",
        durationMin: 16,
        steps: [
          {
            title: "Почему статический prometheus.yml не работает в Kubernetes",
            estMin: 4,
            blocks: [
              {
                type: "paragraph",
                text: "В Kubernetes поды живут минуты или часы, а их IP-адреса постоянно меняются при рескейле и деплоях. Вписывать адреса вручную в `prometheus.yml` невозможно. Индустриальный стандарт в K8s — Helm-чарт **`kube-prometheus-stack`** на базе **Prometheus Operator**."
              },
              {
                type: "visual-files",
                title: "Из чего состоит kube-prometheus-stack",
                variant: "mint",
                rows: [
                  { name: "Prometheus Operator", note: "Следит за CRD (ServiceMonitor, PrometheusRule) и сам пересобирает конфиг Prometheus", status: "good" },
                  { name: "node-exporter (DaemonSet)", note: "Запущен на каждой ноде кластера — собирает CPU, RAM, диски, сеть узлов", status: "" },
                  { name: "kube-state-metrics", note: "Отдаёт состояние объектов K8s: CrashLoopBackOff, реплики Deployment, Pending-поды", status: "good" },
                  { name: "cAdvisor (внутри kubelet)", note: "Реальное потребление CPU/Memory и CPU throttling каждого контейнера", status: "good" }
                ]
              }
            ]
          },
          {
            title: "Как работает ServiceMonitor (и главная ловушка с метками)",
            estMin: 5,
            blocks: [
              {
                type: "paragraph",
                text: "Чтобы подключить свой микросервис к мониторингу в Kubernetes, вы не трогаете `prometheus.yml` — вы просто коммитите рядом с чартом приложения манифест **`ServiceMonitor`**. Оператор увидит его и сам добавит новый `scrape_config`."
              },
              {
                type: "code",
                lang: "yaml",
                runnable: false,
                code: "apiVersion: monitoring.coreos.com/v1\nkind: ServiceMonitor\nmetadata:\n  name: orders-api-monitor\n  namespace: prod\n  labels:\n    release: kube-prometheus-stack  # <-- КРИТИЧНО для подхвата оператором!\nspec:\n  selector:\n    matchLabels:\n      app: orders-api\n  endpoints:\n    - port: metrics                 # Имя порта из Service, НЕ число!\n      path: /metrics\n      interval: 15s"
              },
              {
                type: "case",
                title: "Из практики: 80% проблем с ServiceMonitor — две опечатки",
                text: "Новички часами ищут, почему таргет не появился в Prometheus UI. Почти всегда виновато одно из двух: 1) в `metadata.labels` забыли метку `release: kube-prometheus-stack`, по которой оператор фильтрует манифесты; 2) в `endpoints[].port` указали число `8080` вместо **имени** порта (`metrics`), заданного в Kubernetes `Service`."
              }
            ]
          },
          {
            title: "Главные метрики здоровья кластера Kubernetes",
            estMin: 4,
            blocks: [
              {
                type: "list",
                items: [
                  "`kube_pod_container_status_restarts_total` — рестарты контейнеров (ловим `CrashLoopBackOff`).",
                  "`kube_pod_container_status_last_terminated_reason{reason=\"OOMKilled\"}` — контейнер убит по нехватке памяти (`limits.memory`).",
                  "`container_cpu_cfs_throttled_periods_total` — **CPU throttling**: ядро Linux принудительно тормозит приложение из-за слишком жёсткого `limits.cpu`.",
                  "`kube_deployment_status_replicas_unavailable` — недоступные реплики после неудачного релиза."
                ]
              },
              {
                type: "code",
                lang: "bash",
                code: "kubectl get nodes\nkubectl get svc\nhelm list"
              }
            ]
          },
          {
            title: "Словарь K8s-мониторинга",
            estMin: 3,
            blocks: [
              {
                type: "glossary",
                items: [
                  { term: "ServiceMonitor", desc: "Custom Resource (CRD) Prometheus Operator, описывающий, какие Kubernetes Services и с каким интервалом нужно скрейпить." },
                  { term: "PrometheusRule", desc: "CRD для декларативного хранения правил алертов и recording rules прямо в GitOps-репозитории." },
                  { term: "kube-state-metrics", desc: "Сервис, слушающий Kubernetes API и экспортирующий статусы подов, нод, Deployment, CronJob и PVC в формате Prometheus." },
                  { term: "CPU Throttling", desc: "Искусственное замедление контейнера планировщиком CFS при исчерпании квоты `limits.cpu`." }
                ]
              }
            ]
          }
        ]
      },
      {
        id: "m15-l13-practice-servicemonitor",
        kind: "practice",
        category: "Мониторинг · Практика",
        title: "Практика: подключите приложение в кластере (ServiceMonitor)",
        durationMin: 9,
        lab: {
          goal: "Исправить метку релиза и имя порта в `servicemonitor.yaml`, применить манифест в кластере и проверить таргет `orders-api` через PromQL.",
          briefing: "В кластере установлен `kube-prometheus-stack` и работает сервис `orders-api` (порт с именем `metrics`), но в Prometheus метрики не приходят:\n\n1. Проверьте Helm-релизы (`helm list`) и сервисы (`kubectl get svc`).\n2. Посмотрите `cat /home/devops/k8s/servicemonitor.yaml` и исправьте две ошибки: `release: wrong` → `release: kube-prometheus-stack` и `port: http-wrong` → `port: metrics`.\n3. Примените манифест (`kubectl apply -f /home/devops/k8s/servicemonitor.yaml`) и убедитесь, что таргет поднялся: `promql 'up{service=\"orders-api\"}'`.",
          hints: [
            "Проверьте кластер: `helm list` и `kubectl get svc`.",
            "Исправьте две строки: `sed -i 's/release: wrong/release: kube-prometheus-stack/g' /home/devops/k8s/servicemonitor.yaml` и `sed -i 's/port: http-wrong/port: metrics/g' /home/devops/k8s/servicemonitor.yaml`.",
            "Примените и проверьте: `kubectl apply -f /home/devops/k8s/servicemonitor.yaml` и `promql 'up{service=\"orders-api\"}'`."
          ],
          solution: "helm list\nkubectl get svc\nsed -i 's/release: wrong/release: kube-prometheus-stack/g' /home/devops/k8s/servicemonitor.yaml\nsed -i 's/port: http-wrong/port: metrics/g' /home/devops/k8s/servicemonitor.yaml\nkubectl apply -f /home/devops/k8s/servicemonitor.yaml\npromql 'up{service=\"orders-api\"}'",
          envSpec: {
            hostname: "k8s-bastion",
            initialCwd: "/home/devops/k8s",
            initialFiles: {
              "/home/devops/k8s/servicemonitor.yaml": "apiVersion: monitoring.coreos.com/v1\nkind: ServiceMonitor\nmetadata:\n  name: orders-api-monitor\n  labels:\n    release: wrong\nspec:\n  selector:\n    matchLabels:\n      app: orders-api\n  endpoints:\n    - port: http-wrong\n      path: /metrics\n      interval: 15s"
            },
            k8s: {
              nodes: [
                { name: "k8s-cp-01", status: "Ready", roles: "control-plane", version: "v1.30.2" },
                { name: "k8s-wk-01", status: "Ready", roles: "worker", version: "v1.30.2" }
              ],
              namespaces: ["default", "monitoring", "kube-system"],
              pods: [
                { name: "orders-api-7f9c8d-abc12", ready: "1/1", status: "Running", restarts: 0, age: "2h" },
                { name: "prometheus-k8s-0", ready: "2/2", status: "Running", restarts: 0, age: "5d" }
              ],
              deployments: [
                { name: "orders-api", replicas: 2, readyReplicas: 2, age: "2h" }
              ],
              services: [
                { name: "kubernetes", ns: "default", type: "ClusterIP", clusterIp: "10.96.0.1", ports: "443/TCP" },
                { name: "orders-api", ns: "default", type: "ClusterIP", clusterIp: "10.96.42.18", ports: "8080/TCP (metrics)" }
              ],
              ingresses: [],
              configmaps: [],
              secrets: [],
              pvcs: [],
              hpas: [],
              rbac: [],
              helmReleases: [
                { name: "kube-prometheus-stack", ns: "monitoring", rev: 3, status: "deployed", chart: "kube-prometheus-stack-61.3.2" }
              ]
            },
            customHandlers: (cmd, args, env) => {
              if (cmd === "promql") {
                const expr = args.join(" ");
                if (!expr) return { lines: ["usage: promql '<expression>'"], kind: "err" };
                env.monitoring.queriesRun.push(expr);
                const applied = (env.k8s.rbac || []).some((r) => r.kind === "ServiceMonitor");
                const yaml = env.files["/home/devops/k8s/servicemonitor.yaml"] || "";
                const fixed = yaml.includes("release: kube-prometheus-stack") && yaml.includes("port: metrics");
                if (expr.includes("orders-api")) {
                  if (applied && fixed) {
                    return { lines: ['Result (PromQL): up{service="orders-api", endpoint="metrics"} => 1 (UP)'], kind: "ok" };
                  }
                  return { lines: ["Empty query result (таргет orders-api ещё не обнаружен Prometheus Operator)"], kind: "err" };
                }
                return { lines: [`PromQL evaluated OK: ${expr} => 1.00`], kind: "ok" };
              }
              return null;
            }
          },
          checks: [
            {
              label: "В servicemonitor.yaml указаны release: kube-prometheus-stack и port: metrics",
              check: (e) => {
                const f = e.files["/home/devops/k8s/servicemonitor.yaml"] || "";
                return f.includes("release: kube-prometheus-stack") && f.includes("port: metrics") && !f.includes("wrong");
              }
            },
            {
              label: "ServiceMonitor orders-api-monitor применён в кластере через kubectl apply",
              check: (e) => (e.k8s.rbac || []).some((r) => r.kind === "ServiceMonitor" && r.name === "orders-api-monitor")
            },
            {
              label: "Проверена доступность таргета up{service=\"orders-api\"} через PromQL",
              check: (e) => e.monitoring.queriesRun.some((q) => q.includes("up") && q.includes("orders-api"))
            }
          ]
        }
      },
      {
        id: "m15-l14-monitoring-interviews",
        kind: "theory",
        category: "Мониторинг · Собеседование",
        title: "Мониторинг на собеседованиях (главные вопросы и подвохи)",
        durationMin: 14,
        steps: [
          {
            title: "Топ-5 технических вопросов по Prometheus и PromQL",
            estMin: 5,
            blocks: [
              {
                type: "paragraph",
                text: "На собеседованиях Junior+/Middle DevOps редко просят написать 10-строчный PromQL по памяти, но почти всегда проверяют понимание **архитектуры и подвохов**, из-за которых мониторинг падает на реальном проде."
              },
              {
                type: "list",
                items: [
                  "**Почему `rate()` нельзя применять к `Gauge`, а `Counter` нельзя читать без `rate()`?** — `Counter` монотонно растёт и сбрасывается при рестарте; `rate()` считает производную и компенсирует сбросы. `Gauge` может свободно падать (например, свободная RAM) — `rate()` примет падение за сброс счётчика и выдаст чушь.",
                  "**Чем отличается `Histogram` от `Summary`?** — Перцентили `Summary` вычисляются на инстансе, их математически нельзя сложить между 5 подами. `Histogram` хранит счётчики бакетов `le`, которые свободно суммируются по кластеру через `sum by (le)`.",
                  "**Почему Prometheus может съесть всю RAM и упасть по OOM?** — Из-за **High Cardinality** (взрыва числа уникальных временных рядов), когда в метки (`labels`) добавили `user_id`, `order_id`, `ip` или сырой URL с ID.",
                  "**Как мониторить короткие cron-задачи в Pull-модели?** — Через `Pushgateway` (или OpenTelemetry Collector + remote_write), помня, что Pushgateway хранит последнюю метрику вечно, пока её не перезаписать или удалить.",
                  "**В чём разница между `rate()` и `irate()`?** — `rate` усредняет по всему окну (устойчиво для алертов), `irate` берёт две последние точки (показывает резкие пики на графике)."
                ]
              }
            ]
          },
          {
            title: "Вопросы про алерты, SLO и масштабирование",
            estMin: 5,
            blocks: [
              {
                type: "visual-files",
                title: "Что хочет услышать сильный интервьюер",
                variant: "mint",
                rows: [
                  { name: "«На что настроишь алерты в первую очередь?»", note: "На симптомы для бизнеса (5xx, p99, падение конверсии) и скорое исчерпание диска/БД, а не на CPU > 80%", status: "good" },
                  { name: "«Как масштабировать Prometheus на 50 кластеров?»", note: "Федерация, либо remote_write в VictoriaMetrics / Thanos / Grafana Mimir с S3 и глобальным query-слоем", status: "good" },
                  { name: "«Сервис отвечает 200 OK, но клиенты жалуются»", note: "Бизнес-метрики + Blackbox/синтетические проверки с проверкой тела ответа + корреляция с логами/трейсами", status: "good" },
                  { name: "«Как ускорить тяжёлый дашборд?»", note: "Recording Rules — предрасчёт сложных агрегаций по расписанию в новую метрику", status: "good" }
                ]
              }
            ]
          },
          {
            title: "Кейс-разбор: High Cardinality на проде",
            estMin: 4,
            blocks: [
              {
                type: "case",
                title: "Из практики: метка path=\"/users/194821\" убила Prometheus",
                text: "Разработчик повесил на HTTP-метрику лейбл `path` с сырым URI без нормализации. За сутки через API прошли 500 000 уникальных `user_id`, в TSDB родились полмиллиона новых рядов, и Prometheus ушёл в бесконечный OOMKilled. Решение: нормализовать шаблоны путей в коде (`/users/:id`), а в экстренной ситуации отбросить лишнюю метку в `metric_relabel_configs` (`action: labeldrop`)."
              },
              {
                type: "callout",
                variant: "mint",
                title: "Короткий чеклист ответа на интервью",
                text: "Всегда структурируйте ответ в 3 шага: 1) какие **Golden Signals** измеряем, 2) как **собираем и храним** (Pull, ServiceMonitor, кардинальность), 3) как **алертим без шума** (`for: 5m`, группировка, inhibition, runbook)."
              }
            ]
          }
        ]
      },
      {
        id: "m15-l15-final-monitoring",
        kind: "practice",
        category: "Финал модуля 15",
        title: "Финал модуля: мониторинг платформы",
        durationMin: 12,
        lab: {
          goal: "Собрать полный контур мониторинга платформы: поднять `node_exporter`, создать правило `High5xxRate`, перезагрузить Prometheus, подключить `ServiceMonitor` в K8s и прогнать PromQL.",
          briefing: "Выводим мониторинг продакшн-платформы в боевой режим:\n\n1. Запустите службу `node_exporter` (`systemctl start node_exporter`) и проверьте порты `ss -tulpn`.\n2. Создайте `/etc/prometheus/alerts.yml` с алертом `High5xxRate` и задержкой `for: 5m`, затем примените конфиг `systemctl reload prometheus`.\n3. Подключите платформенный сервис в Kubernetes: `kubectl apply -f /home/devops/k8s/platform-sm.yaml`.\n4. Проверьте метрики двумя запросами: `promql 'rate(http_requests_total{status=\"5xx\"}[5m])'` и `promql 'node_filesystem_avail_bytes'`.",
          hints: [
            "Запустите экспортер и проверьте порт: `systemctl start node_exporter` и `ss -tulpn`.",
            "Создайте правило и перезагрузите Prometheus: `echo \"alert: High5xxRate\\nfor: 5m\" > /etc/prometheus/alerts.yml` и `systemctl reload prometheus`.",
            "Примените ServiceMonitor и прогоните PromQL: `kubectl apply -f /home/devops/k8s/platform-sm.yaml`, `promql 'rate(http_requests_total{status=\"5xx\"}[5m])'`, `promql 'node_filesystem_avail_bytes'`."
          ],
          solution: "systemctl start node_exporter\nss -tulpn\necho \"alert: High5xxRate\\nfor: 5m\" > /etc/prometheus/alerts.yml\nsystemctl reload prometheus\nkubectl apply -f /home/devops/k8s/platform-sm.yaml\npromql 'rate(http_requests_total{status=\"5xx\"}[5m])'\npromql 'node_filesystem_avail_bytes'",
          envSpec: {
            hostname: "platform-mon-01",
            initialCwd: "/etc/prometheus",
            initialFiles: {
              "/etc/prometheus/prometheus.yml": "global:\n  scrape_interval: 15s\nrule_files:\n  - alerts.yml",
              "/home/devops/k8s/platform-sm.yaml": "apiVersion: monitoring.coreos.com/v1\nkind: ServiceMonitor\nmetadata:\n  name: platform-api-sm\n  labels:\n    release: kube-prometheus-stack\nspec:\n  selector:\n    matchLabels:\n      app: platform-api\n  endpoints:\n    - port: metrics\n      interval: 15s"
            },
            services: {
              node_exporter: { active: false, enabled: true, port: 9100, pid: 511, desc: "Prometheus Node Exporter" },
              prometheus: { active: true, enabled: true, port: 9090, pid: 512, desc: "Prometheus Server" }
            }
          },
          checks: [
            {
              label: "Запущен node_exporter и перезагружен prometheus",
              check: (e) =>
                Boolean(e.services.node_exporter?.active) &&
                Boolean(e.services.prometheus?.active) &&
                e.history.some((c) => c.includes("systemctl reload prometheus"))
            },
            {
              label: "Создан alerts.yml (High5xxRate + for: 5m) и применён ServiceMonitor в Kubernetes",
              check: (e) => {
                const f = e.files["/etc/prometheus/alerts.yml"] || "";
                const smOk = (e.k8s.rbac || []).some((r) => r.kind === "ServiceMonitor" && r.name === "platform-api-sm");
                return f.includes("High5xxRate") && f.includes("for: 5m") && smOk;
              }
            },
            {
              label: "Выполнены PromQL-запросы по 5xx-ошибкам и свободному месту диска",
              check: (e) =>
                e.monitoring.queriesRun.some((q) => q.includes("http_requests_total")) &&
                e.monitoring.queriesRun.some((q) => q.includes("node_filesystem"))
            }
          ]
        }
      },
      {
        id: "m15-l16-exam",
        kind: "exam",
        category: "Квиз · Модуль 15",
        title: "Квиз: мониторинг",
        durationMin: 6,
        passScore: 4,
        questions: [
          {
            q: "Почему для оценки задержки (Latency) в продакшне используют p95/p99 вместо среднего арифметического (`avg`)?",
            options: [
              "Среднее сглаживает и скрывает «длинный хвост» медленных запросов, из-за которых страдают реальные пользователи",
              "Prometheus не умеет вычислять среднее значение",
              "Перцентили занимают меньше места в базе данных"
            ],
            correctIndex: 0,
            explanation: "Даже если 5% клиентов ждут ответа по 10 секунд, среднее может выглядеть вполне здоровым — поэтому ориентируются на p95/p99."
          },
          {
            q: "К какому типу метрик в Prometheus обязательно применять функцию `rate()` (или `increase()`)?",
            options: [
              "Gauge (например, свободная память)",
              "Counter (монотонно растущий счётчик запросов или ошибок)",
              "Любая строковая метка (label)"
            ],
            correctIndex: 1,
            explanation: "`rate()` вычисляет скорость прироста в секунду и корректно обрабатывает обнуление счётчика при рестарте контейнера."
          },
          {
            q: "Какая из этих записей в PromQL правильная для подсчёта суммарной скорости запросов по всем подам?",
            options: [
              "`rate(sum(http_requests_total)[5m])`",
              "`sum(rate(http_requests_total[5m]))`",
              "`avg(http_requests_total)`"
            ],
            correctIndex: 1,
            explanation: "Сначала нужно применять `rate()` к каждому отдельному ряду (чтобы корректно обработать рестарты отдельных подов), и только потом суммировать."
          },
          {
            q: "Зачем в правиле алерта Prometheus указывают параметр `for: 5m`?",
            options: [
              "Чтобы отправлять уведомление повторно каждые 5 минут",
              "Чтобы условие держалось непрерывно 5 минут перед переходом из Pending в Firing, отсекая краткие всплески",
              "Чтобы отключить Alertmanager на 5 минут после запуска"
            ],
            correctIndex: 1,
            explanation: "`for: 5m` защищает дежурных от ложных срабатываний на кратковременные скачки и борется с Alert Fatigue."
          },
          {
            q: "Что произойдёт, если в метки (`labels`) Prometheus добавить уникальный `user_id` каждого клиента?",
            options: [
              "Запросы в Grafana станут выполняться быстрее",
              "Случится взрыв кардинальности (High Cardinality), что резко увеличит расход RAM и может положить TSDB по OOM",
              "Prometheus автоматически захеширует `user_id` и сожмёт его в один ряд"
            ],
            correctIndex: 1,
            explanation: "Каждая уникальная комбинация меток создаёт новый временной ряд в памяти и индексе TSDB; идентификаторы с миллионами значений нельзя помещать в labels."
          }
        ]
      }
    ]
  },
  {
    id: "m16",
    num: "16",
    title: "Логирование: Loki и Grafana",
    interviewTopic: "Мониторинг и Логи",
    lessons: [
      {
        id: "m16-l01-logging-basics",
        kind: "theory",
        category: "Логирование · Теория",
        title: "Как устроены логи (уровни DEBUG/INFO/WARN/ERROR, структурированный JSON)",
        durationMin: 14,
        steps: [
          {
            title: "Зачем нужны логи, если уже есть метрики",
            estMin: 3,
            blocks: [
              {
                type: "paragraph",
                text: "Метрики показывают **масштаб проблемы** («5xx выросли до 7% на сервисе `orders-api`»), но метрики намеренно лишены деталей конкретных запросов из-за ограничений кардинальности. **Логи** дают **контекст конкретного события**: какой запрос упал, с какими параметрами, на какой строке кода и с каким стектрейсом."
              },
              {
                type: "callout",
                variant: "mint",
                title: "Логи — это поток событий, а не файл на диске",
                text: "По методологии **12-Factor App** приложение не должно само открывать файлы, придумывать пути и заниматься ротацией — оно пишет события в стандартные потоки `stdout` и `stderr`, а среда исполнения (systemd, Docker, Kubernetes) доставляет их в систему сбора."
              }
            ]
          },
          {
            title: "Уровни логирования: от DEBUG до FATAL",
            estMin: 4,
            blocks: [
              {
                type: "visual-files",
                title: "Уровни логов и когда их включать",
                variant: "mint",
                rows: [
                  { name: "DEBUG / TRACE", note: "Подробности шагов и переменных — только для разработки и точечной отладки (на проде забивает диск!)", status: "bad" },
                  { name: "INFO", note: "Нормальный жизненный цикл: старт сервиса, обработанный заказ, выполненный джоб (базовый уровень прода)", status: "good" },
                  { name: "WARN", note: "Аномалия, которую сервис пережил сам: ретрай, медленный запрос, fallback на кэш", status: "" },
                  { name: "ERROR / FATAL", note: "Операция не выполнена (500, таймаут БД) или процесс аварийно завершается", status: "bad" }
                ]
              },
              {
                type: "case",
                title: "Из практики: забытый LOG_LEVEL=DEBUG стоил компании $4 000 за выходные",
                text: "В пятницу вечером разработчик включил `DEBUG` на платёжном сервисе, чтобы поймать редкий баг, и забыл вернуть `INFO`. За два дня сервис нагенерировал 1.8 ТБ сырых логов, забил квоту в облачном хранилище, а сборщик логов начал отбрасывать реальные ошибки других команд."
              }
            ]
          },
          {
            title: "Сырой текст vs Структурированный JSON",
            estMin: 4,
            blocks: [
              {
                type: "paragraph",
                text: "Раньше приложения писали свободный текст вроде `User 42 failed to pay 1990 RUB: timeout`. Разбирать такой текст регулярками больно и ненадёжно — любое изменение фразы ломает парсер и дашборд. Современный стандарт — **структурированный JSON (1 строка = 1 событие)** с едиными именами полей по всей компании:"
              },
              {
                type: "code",
                lang: "json",
                runnable: false,
                code: "{\"ts\":\"2026-12-06T20:14:05.312Z\",\"level\":\"ERROR\",\"service\":\"payments-api\",\"trace_id\":\"tr-99a81f\",\"order_id\":\"ORD-7741\",\"status\":504,\"duration_ms\":3012,\"msg\":\"upstream bank timeout\"}"
              },
              {
                type: "code",
                lang: "bash",
                code: "cat /var/log/app.log\ngrep ERROR /var/log/app.log"
              }
            ]
          },
          {
            title: "Обязательные поля и глоссарий",
            estMin: 3,
            blocks: [
              {
                type: "glossary",
                items: [
                  { term: "Structured Logging", desc: "Запись логов в машиночитаемом формате (обычно JSON) с фиксированными ключами (`ts`, `level`, `service`, `trace_id`, `msg`)." },
                  { term: "Correlation / Trace ID", desc: "Уникальный идентификатор запроса, прокидываемый через HTTP-заголовки во все вызываемые микросервисы." },
                  { term: "stdout / stderr", desc: "Стандартный вывод и поток ошибок процесса Linux, которые автоматически перехватываются Docker, Kubernetes и systemd." }
                ]
              }
            ]
          }
        ]
      },
      {
        id: "m16-l02-linux-logs",
        kind: "theory",
        category: "Логирование · Теория",
        title: "Логи Linux: journald, journalctl и logrotate",
        durationMin: 15,
        steps: [
          {
            title: "Где живут логи в Linux: /var/log и systemd-journald",
            estMin: 4,
            blocks: [
              {
                type: "paragraph",
                text: "На классическом Linux-сервере работают два мира логирования: текстовые файлы в `/var/log/` (Nginx, PostgreSQL, ядро) и бинарный структурированный журнал **`systemd-journald`**, который автоматически перехватывает `stdout`/`stderr` всех systemd-юнитов и хранит их с метаданными (PID, юнит, приоритет, точное время)."
              },
              {
                type: "visual-files",
                title: "Ключевые источники логов на сервере",
                variant: "mint",
                rows: [
                  { name: "journalctl -u <service>", note: "Логи конкретного systemd-сервиса (nginx, docker, api)", status: "good" },
                  { name: "/var/log/nginx/access.log & error.log", note: "Входящие HTTP-запросы, статусы и ошибки upstream", status: "" },
                  { name: "/var/log/auth.log", note: "Попытки SSH-входа, sudo и брутфорс-атаки", status: "good" },
                  { name: "/etc/systemd/journald.conf", note: "Лимит размера журнала (`SystemMaxUse=1G`), чтобы journald не съел весь диск", status: "good" }
                ]
              }
            ]
          },
          {
            title: "Шпаргалка по journalctl для расследования инцидентов",
            estMin: 4,
            blocks: [
              {
                type: "list",
                items: [
                  "`journalctl -u nginx -n 100 --no-pager` — последние 100 строк юнита `nginx` без пейджера.",
                  "`journalctl -u api -f` — смотреть логи в реальном времени (аналог `tail -f`).",
                  "`journalctl -u api --since \"30 min ago\" -p err` — только ошибки (`err` и выше) за последние 30 минут.",
                  "`journalctl -b -1` — логи предыдущей загрузки ОС (бесценно, если сервер внезапно перезагрузился!).",
                  "`journalctl --disk-usage` и `--vacuum-size=500M` — проверить размер журнала и безопасно очистить старые записи."
                ]
              },
              {
                type: "code",
                lang: "bash",
                code: "journalctl\nlogrotate /etc/logrotate.conf"
              }
            ]
          },
          {
            title: "Ротация файловых логов через logrotate",
            estMin: 4,
            blocks: [
              {
                type: "paragraph",
                text: "Если сервис пишет напрямую в файл `/var/log/app/app.log`, этот файл будет расти бесконечно, пока не заполнит диск на 100% и не остановит базу данных. За автоматическую нарезку, сжатие и удаление старых архивов отвечает **`logrotate`** (запускается ежедневно по systemd timer/cron)."
              },
              {
                type: "code",
                lang: "text",
                runnable: false,
                code: "# /etc/logrotate.d/app\n/var/log/app/*.log {\n    daily\n    rotate 14\n    compress\n    delaycompress\n    missingok\n    notifempty\n    copytruncate\n}"
              },
              {
                type: "case",
                title: "Из практики: удалили огромный лог через rm, а df -h всё ещё показывает 100%",
                text: "Классическая ловушка Linux: процесс держит открытый файловый дескриптор (FD) на удалённый лог-файл. Имя файла исчезло из директории, но блоки на диске не освободились! Найти такой файл помогает `lsof +L1`, а безопасно обнулить лог без рестарта процесса можно командой `truncate -s 0 /var/log/app.log` или директивой `copytruncate` / сигналом `USR1` (для Nginx) в `logrotate`."
              }
            ]
          },
          {
            title: "Термины системного логирования",
            estMin: 3,
            blocks: [
              {
                type: "glossary",
                items: [
                  { term: "journald", desc: "Системный демон systemd, собирающий и индексирующий логи ядра и сервисов в бинарный журнал." },
                  { term: "logrotate", desc: "Утилита автоматической ротации, архивации (`compress`) и удаления старых текстовых логов по расписанию или размеру." },
                  { term: "copytruncate", desc: "Режим logrotate: копирует текущий лог в архив и обнуляет исходный файл на месте, не требуя перезапуска процесса." }
                ]
              }
            ]
          }
        ]
      },
      {
        id: "m16-l03-practice-server-logs",
        kind: "practice",
        category: "Логирование · Практика",
        title: "Практика: логи сервера",
        durationMin: 9,
        lab: {
          goal: "Найти ошибку сервиса `api` через `journalctl`, освободить переполненный диск от раздувшегося старого лога и настроить ротацию в `/etc/logrotate.d/app`.",
          briefing: "На сервере `app-02` диск забит почти до отказа, а сервис `api` сыпет ошибками:\n\n1. Посмотрите системный журнал `journalctl -u api`.\n2. Проверьте диск (`df -h` и `du -sh /var/log/app`) и удалите старый огромный лог `/var/log/app/app.log.old` (`rm /var/log/app/app.log.old`).\n3. Создайте правило `/etc/logrotate.d/app` с параметрами `rotate 7` и `compress`, затем выполните `logrotate /etc/logrotate.conf`.",
          hints: [
            "Проверьте журнал и место: `journalctl -u api`, `df -h`, `du -sh /var/log/app`.",
            "Удалите старый лог: `rm /var/log/app/app.log.old` и проверьте `df -h` — диск освободится.",
            "Настройте ротацию: `echo \"/var/log/app/*.log {\\n  daily\\n  rotate 7\\n  compress\\n}\" > /etc/logrotate.d/app` и `logrotate /etc/logrotate.conf`."
          ],
          solution: "journalctl -u api\ndf -h\ndu -sh /var/log/app\nrm /var/log/app/app.log.old\ndf -h\necho \"/var/log/app/*.log {\\n  daily\\n  rotate 7\\n  compress\\n}\" > /etc/logrotate.d/app\nlogrotate /etc/logrotate.conf",
          envSpec: {
            hostname: "app-02",
            initialCwd: "/home/devops",
            disk: { usedGb: 38, totalGb: 40, inodesUsedPct: 22 },
            initialFiles: {
              "/var/log/app/app.log": "2026-12-06 19:50 INFO worker started\n2026-12-06 19:55 ERROR write failed: low disk space",
              "/var/log/app/app.log.old": "OLD UNROTATED DEBUG LOGS (24GB)",
              "/etc/logrotate.conf": "weekly\nrotate 4\ninclude /etc/logrotate.d"
            },
            journal: {
              api: [
                "Dec 06 19:52:10 app-02 api[412]: INFO HTTP server listening on :8080",
                "Dec 06 19:55:02 app-02 api[412]: WARN disk utilization above 95% on /",
                "Dec 06 19:55:19 app-02 api[412]: ERROR failed to write temp upload: no space left"
              ]
            }
          },
          checks: [
            {
              label: "Просмотрен журнал сервиса через journalctl -u api",
              check: (e) => e.history.some((c) => c.includes("journalctl") && c.includes("api"))
            },
            {
              label: "Удалён огромный лог /var/log/app/app.log.old и освобождено место на диске",
              check: (e) => !("/var/log/app/app.log.old" in e.files) && e.disk.usedGb < 30
            },
            {
              label: "Создан конфиг /etc/logrotate.d/app (rotate 7 + compress) и выполнен logrotate",
              check: (e) => {
                const f = e.files["/etc/logrotate.d/app"] || "";
                return f.includes("rotate 7") && f.includes("compress") && e.history.some((c) => c.includes("logrotate"));
              }
            }
          ]
        }
      },
      {
        id: "m16-l04-docker-k8s-logs",
        kind: "theory",
        category: "Логирование · Теория",
        title: "Логи Docker и Kubernetes (stdout/stderr, json-file max-size, DaemonSet-сборщики)",
        durationMin: 15,
        steps: [
          {
            title: "Как Docker хранит логи контейнеров и главная угроза диску",
            estMin: 4,
            blocks: [
              {
                type: "paragraph",
                text: "По умолчанию Docker использует драйвер **`json-file`** и пишет весь `stdout`/`stderr` каждого контейнера в `/var/lib/docker/containers/<id>/<id>-json.log` **без какого-либо ограничения размера**. На активном продакшн-сервере один болтливый контейнер способен за неделю заполнить диск на 100% и уронить весь хост."
              },
              {
                type: "code",
                lang: "json",
                runnable: false,
                code: "# /etc/docker/daemon.json — обязательная настройка каждого Docker-хоста!\n{\n  \"log-driver\": \"json-file\",\n  \"log-opts\": {\n    \"max-size\": \"10m\",\n    \"max-file\": \"3\"\n  }\n}"
              },
              {
                type: "callout",
                variant: "warn",
                title: "Логи живут ровно столько, сколько живёт контейнер",
                text: "Как только контейнер удалён (`docker rm` или пересоздание пода в Kubernetes), его локальные логи на ноде исчезают навсегда. Поэтому для продакшна локальных `docker logs` недостаточно — нужен централизованный сборщик."
              }
            ]
          },
          {
            title: "Архитектура логирования в Kubernetes: DaemonSet vs Sidecar",
            estMin: 5,
            blocks: [
              {
                type: "paragraph",
                text: "В Kubernetes `kubelet` и контейнерный рантайм (`containerd`) складывают логи всех контейнеров ноды в `/var/log/pods/` и симлинки `/var/log/containers/*.log` (с автоматической ротацией через `containerLogMaxSize`). Чтобы собрать логи со всего кластера, используют два паттерна:"
              },
              {
                type: "visual-files",
                title: "Паттерны сбора логов в Kubernetes",
                variant: "mint",
                rows: [
                  { name: "Node-level DaemonSet (рекомендуется)", note: "Один агент (Grafana Alloy / Fluent Bit / Vector) на каждой ноде читает `/var/log/containers/*.log` и обогащает метаданными K8s", status: "good" },
                  { name: "Sidecar-контейнер", note: "Отдельный контейнер-сборщик внутри пода — нужен только для legacy-приложений, пишущих в свой закрытый файл вместо stdout", status: "" },
                  { name: "Прямая отправка из кода приложения", note: "Антипаттерн: если система логов притормозит, начнёт тормозить само приложение", status: "bad" }
                ]
              }
            ]
          },
          {
            title: "Полезные команды отладки контейнеров и подов",
            estMin: 3,
            blocks: [
              {
                type: "list",
                items: [
                  "`docker logs --tail 200 -f api` — последние 200 строк контейнера в реальном времени.",
                  "`kubectl logs pod-name -c container-name` — логи конкретного контейнера в мультиконтейнерном поде.",
                  "`kubectl logs pod-name --previous` — **спасает при CrashLoopBackOff**: показывает логи *предыдущего* упавшего экземпляра контейнера!",
                  "`kubectl logs -l app=orders-api --all-containers=true` — логи сразу со всех подов сервиса по селектору."
                ]
              },
              {
                type: "code",
                lang: "bash",
                code: "docker ps\nkubectl get nodes"
              }
            ]
          },
          {
            title: "Кейс из практики и словарь",
            estMin: 3,
            blocks: [
              {
                type: "case",
                title: "Из практики: `kubectl logs` пустой при CrashLoopBackOff",
                text: "Контейнер стартует, мгновенно падает за 0.3 секунды, и когда инженер запускает `kubectl logs`, новый контейнер ещё не успел ничего напечатать. Флаг `--previous` (`-p`) вытаскивает предсмертную ошибку именно из завершившегося контейнера."
              },
              {
                type: "glossary",
                items: [
                  { term: "json-file driver", desc: "Стандартный драйвер логирования Docker; требует явного задания `max-size` и `max-file` в `daemon.json`." },
                  { term: "DaemonSet", desc: "Объект Kubernetes, гарантирующий запуск ровно одного экземпляра агента сбора логов на каждой рабочей ноде кластера." }
                ]
              }
            ]
          }
        ]
      },
      {
        id: "m16-l05-alloy-loki",
        kind: "theory",
        category: "Логирование · Теория",
        title: "Централизованный сбор: Alloy, Loki и Grafana (Loki vs ELK, архитектура чанков и S3)",
        durationMin: 16,
        steps: [
          {
            title: "Почему индустрия переходит с ELK на Grafana Loki",
            estMin: 4,
            blocks: [
              {
                type: "paragraph",
                text: "Классический стек **ELK / EFK** (Elasticsearch + Logstash/Fluentd + Kibana) строит тяжёлый полнотекстовый инвертированный индекс по *каждому слову* каждой строки лога. Это даёт молниеносный поиск, но индекс часто весит столько же, сколько сами логи, и требует гигантских объёмов RAM (JVM Heap) и быстрых SSD-дисков."
              },
              {
                type: "visual-files",
                title: "Сравнение Grafana Loki vs ELK / OpenSearch",
                variant: "mint",
                rows: [
                  { name: "Индексация в Loki", note: "Индексирует ТОЛЬКО компактный набор меток (`env`, `app`, `namespace`) — как Prometheus!", status: "good" },
                  { name: "Хранение в Loki", note: "Сжатые чанки (chunks) лежат в дешёвом S3 / MinIO / GCS — стоимость в 5–10 раз ниже ELK", status: "good" },
                  { name: "Единый UI в Grafana", note: "На одном экране: график Prometheus → клик → логи Loki → переход в трейс Tempo", status: "good" },
                  { name: "Когда всё ещё нужен ELK", note: "Сложный полнотекстовый поиск, SIEM/безопасность, тяжёлая аналитика по неструктурированным текстам", status: "" }
                ]
              }
            ]
          },
          {
            title: "Как устроен конвейер: Grafana Alloy → Loki → S3 → Grafana",
            estMin: 5,
            blocks: [
              {
                type: "paragraph",
                text: "**Grafana Alloy** — современная единая замена устаревающего Promtail (с поддержкой OpenTelemetry, метрик, логов и трейсов в одном агенте). Alloy бежит на сервере или как DaemonSet в K8s, читает файлы/journald/контейнеры, вешает метки, маскирует секреты и батчами шлёт по HTTP в **Loki** (`/loki/api/v1/push`)."
              },
              {
                type: "list",
                items: [
                  "**Distributor** — принимает входящие потоки логов от Alloy, валидирует лимиты и распределяет по ингестерам.",
                  "**Ingester** — накапливает строки в памяти, группирует по потокам (streams), сжимает в **chunks** и периодически сбрасывает их в объектное хранилище (**S3**).",
                  "**Querier / Query Frontend** — при запросе из Grafana параллельно читает свежие данные из Ingester и исторические чанки из S3, распараллеливая поиск на десятки воркеров (brute-force grep на огромной скорости!).",
                  "**Compactor** — уплотняет индекс TSDB и удаляет чанки с истекшим сроком хранения (retention)."
                ]
              }
            ]
          },
          {
            title: "Конфигурация Grafana Alloy и Loki",
            estMin: 4,
            blocks: [
              {
                type: "code",
                lang: "hcl",
                runnable: false,
                code: "// /etc/alloy/config.alloy\nlocal.file_match \"varlogs\" {\n  path_targets = [{\"__path__\" = \"/var/log/nginx/*.log\", \"app\" = \"nginx\", \"env\" = \"prod\"}]\n}\n\nloki.source.file \"nginx_scrape\" {\n  targets    = local.file_match.varlogs.targets\n  forward_to = [loki.write.local_loki.receiver]\n}\n\nloki.write \"local_loki\" {\n  endpoint {\n    url = \"http://loki:3100/loki/api/v1/push\"\n  }\n}"
              },
              {
                type: "case",
                title: "Из практики: режимы деплоя Loki",
                text: "Для небольших проектов (до ~100 ГБ логов в день) Loki запускают в режиме **Monolithic (Single Binary)** — один контейнер + S3-бакет. Для средних кластеров используют **Simple Scalable** (3 роли: read, write, backend), а на масштабах терабайтов в день — полноценный **Microservices mode** в Kubernetes."
              }
            ]
          },
          {
            title: "Словарь архитектуры Loki",
            estMin: 3,
            blocks: [
              {
                type: "glossary",
                items: [
                  { term: "Log Stream", desc: "Поток логов с одинаковым набором меток (например `{app=\"nginx\", env=\"prod\"}`)." },
                  { term: "Chunk", desc: "Сжатый блок строк одного потока логов (обычно 1–2 МБ), сохраняемый в S3 или на диск." },
                  { term: "Grafana Alloy", desc: "Современный агент телеметрии от Grafana Labs (пришёл на смену Promtail и Grafana Agent)." },
                  { term: "TSDB Schema (v13)", desc: "Актуальный формат хранения индексов Loki прямо в S3 без необходимости отдельной NoSQL-базы." }
                ]
              }
            ]
          }
        ]
      },
      {
        id: "m16-l06-practice-loki-setup",
        kind: "practice",
        category: "Логирование · Практика",
        title: "Практика: соберите логи в Loki",
        durationMin: 9,
        lab: {
          goal: "Починить endpoint Loki в `config.alloy`, поднять стек Loki + Grafana Alloy через Docker Compose, проверить `/ready` и выполнить LogQL-запрос.",
          briefing: "В директории `/home/devops/logging` лежит стек централизованного логирования, но Grafana Alloy стучится на неверный порт Loki:\n\n1. Откройте `cat config.alloy` и исправьте порт отправки `loki:9999` на стандартный `loki:3100`.\n2. Проверьте Compose-конфиг (`docker compose config`) и запустите стек (`docker compose up -d`).\n3. Проверьте готовность Loki (`curl http://localhost:3100/ready`) и убедитесь, что логи читаются: `logql '{job=\"varlogs\"}'`.",
          hints: [
            "Исправьте порт в конфиге Alloy: `sed -i 's/9999/3100/g' config.alloy`.",
            "Проверьте и поднимите контейнеры: `docker compose config` и `docker compose up -d`.",
            "Проверьте готовность и запрос: `curl http://localhost:3100/ready` и `logql '{job=\"varlogs\"}'`."
          ],
          solution: "sed -i 's/9999/3100/g' config.alloy\ndocker compose config\ndocker compose up -d\ncurl http://localhost:3100/ready\nlogql '{job=\"varlogs\"}'",
          envSpec: {
            hostname: "log-stack-01",
            initialCwd: "/home/devops/logging",
            initialFiles: {
              "/home/devops/logging/config.alloy": "local.file_match \"varlogs\" {\n  path_targets = [{\"__path__\" = \"/var/log/*.log\", \"job\" = \"varlogs\"}]\n}\nloki.write \"default\" {\n  endpoint {\n    url = \"http://loki:9999/loki/api/v1/push\"\n  }\n}",
              "/home/devops/logging/compose.yaml": "services:\n  loki:\n    image: grafana/loki:3.1.0\n    ports:\n      - \"3100:3100\"\n  alloy:\n    image: grafana/alloy:v1.3.0\n    volumes:\n      - ./config.alloy:/etc/alloy/config.alloy:ro"
            },
            httpResolver: (url, env) => {
              if (url.includes("3100")) {
                const up = env.docker.containers.some((c) => c.name.includes("loki") && c.status.startsWith("Up"));
                if (!up) {
                  return { lines: [`curl: (7) Failed to connect to ${url}: Connection refused`], kind: "err" };
                }
                return { lines: ["HTTP/1.1 200 OK", "ready"], kind: "ok" };
              }
              return { lines: ["HTTP/1.1 200 OK"], kind: "ok" };
            }
          },
          checks: [
            {
              label: "В config.alloy исправлен адрес отправки на http://loki:3100/loki/api/v1/push",
              check: (e) => {
                const f = e.files["/home/devops/logging/config.alloy"] || "";
                return f.includes("loki:3100") && !f.includes("9999");
              }
            },
            {
              label: "Контейнеры loki и alloy запущены через docker compose up -d",
              check: (e) =>
                e.docker.containers.some((c) => c.name.includes("loki") && c.status.startsWith("Up")) &&
                e.docker.containers.some((c) => c.name.includes("alloy") && c.status.startsWith("Up"))
            },
            {
              label: "Проверена готовность Loki (/ready) и выполнен LogQL-запрос",
              check: (e) =>
                e.history.some((c) => c.includes("curl") && c.includes("3100/ready")) &&
                e.monitoring.logQueriesRun.some((q) => q.includes("varlogs"))
            }
          ]
        }
      },
      {
        id: "m16-l07-logql",
        kind: "theory",
        category: "Логирование · Теория",
        title: "Язык запросов LogQL (стрим-селекторы, фильтры |=, | json, метрики из логов)",
        durationMin: 16,
        steps: [
          {
            title: "Анатомия LogQL: Stream Selector + Line Filters",
            estMin: 4,
            blocks: [
              {
                type: "paragraph",
                text: "**LogQL** создан по образу и подобию PromQL. Любой запрос начинается со **Stream Selector** в фигурных скобках (`{app=\"nginx\", env=\"prod\"}`) — по нему Loki мгновенно отсекает 99% лишних потоков через индекс, а дальше применяет быстрые строковые фильтры (**Line Filters**) прямо к сырому тексту до парсинга."
              },
              {
                type: "visual-files",
                title: "Операторы фильтрации строк (Line Filters)",
                variant: "mint",
                rows: [
                  { name: "|= \"502\"", note: "Строка СОДЕРЖИТ подстроку `502` (самый быстрый фильтр!)", status: "good" },
                  { name: "!= \"healthcheck\"", note: "Исключить строки, содержащие `healthcheck` (убираем шум)", status: "good" },
                  { name: "|~ \"50[0-4]\"", note: "Строка подходит под регулярное выражение", status: "" },
                  { name: "!~ \"DEBUG|TRACE\"", note: "Исключить строки по регулярному выражению", status: "" }
                ]
              },
              {
                type: "code",
                lang: "logql",
                code: "{app=\"nginx\", env=\"prod\"} |= \"502\" != \"health\""
              }
            ]
          },
          {
            title: "Парсеры | json и | logfmt + фильтрация по полям",
            estMin: 4,
            blocks: [
              {
                type: "paragraph",
                text: "Если приложение пишет структурированный JSON, оператор **`| json`** на лету извлекает все поля в виртуальные метки, по которым можно фильтровать даже числами (`>`, `<`) — при этом они **не засоряют индекс Loki**!"
              },
              {
                type: "code",
                lang: "logql",
                code: "{app=\"payments\", env=\"prod\"} |= \"ERROR\" | json | status >= 500 | duration_ms > 1000"
              },
              {
                type: "callout",
                variant: "mint",
                title: "Золотое правило производительности LogQL",
                text: "Всегда ставьте дешёвый строковый фильтр `|= \"ERROR\"` **ДО** тяжёлого парсера `| json`. Тогда Loki распарсит JSON только на 1% ошибочных строк, а не на миллионах `INFO`-записей, и запрос отработает в 20 раз быстрее."
              }
            ]
          },
          {
            title: "Metric Queries: строим графики и алерты прямо из логов",
            estMin: 5,
            blocks: [
              {
                type: "paragraph",
                text: "LogQL умеет превращать поток логов в числовые временные ряды (точно как PromQL!) с помощью `rate()`, `count_over_time()`, `sum by (...)` и `unwrap`. Это позволяет рисовать графики 502-ошибок и настраивать алерты, даже если сторонний сервис не отдаёт Prometheus-метрики."
              },
              {
                type: "code",
                lang: "logql",
                code: "sum by (app) (rate({env=\"prod\"} |= \"ERROR\" [5m]))"
              },
              {
                type: "case",
                title: "Из практики: p99 по логам Nginx через unwrap",
                text: "Если в JSON-логах Nginx есть числовое поле `upstream_time`, можно без единого экспортера посчитать 99-й перцентиль задержки бэкенда прямо в Loki: `quantile_over_time(0.99, {app=\"nginx\"} | json | unwrap upstream_time [5m]) by (upstream)`."
              }
            ]
          },
          {
            title: "Глоссарий LogQL",
            estMin: 3,
            blocks: [
              {
                type: "glossary",
                items: [
                  { term: "Stream Selector", desc: "Обязательная часть в `{...}`, выбирающая потоки логов по проиндексированным меткам." },
                  { term: "Line Filter (`|=`, `!=`)", desc: "Сверхбыстрая фильтрация по подстроке до разбора формата строки." },
                  { term: "Parser (`| json`, `| logfmt`, `| pattern`)", desc: "Извлечение структурированных полей из тела лога прямо во время выполнения запроса." },
                  { term: "unwrap", desc: "Оператор LogQL, превращающий извлечённое числовое поле лога (например `duration_ms`) в значение для метрической агрегации." }
                ]
              }
            ]
          }
        ]
      },
      {
        id: "m16-l08-practice-logql-debug",
        kind: "practice",
        category: "Логирование · Практика",
        title: "Практика: расследование в логах",
        durationMin: 9,
        lab: {
          goal: "Найти корневую ошибку платежей с помощью строковых фильтров, парсера `| json` и метрического запроса `rate()` в LogQL, и оформить краткий отчёт.",
          briefing: "В сервисе `payments` зафиксированы отказы списаний. Проведите расследование через `logql`:\n\n1. Найдите строки с ошибками: `logql '{app=\"payments\", env=\"prod\"} |= \"ERROR\"'`.\n2. Отфильтруйте JSON-события со статусом 504: `logql '{app=\"payments\", env=\"prod\"} | json | status=\"504\"'`.\n3. Оцените частоту ошибок за 5 минут: `logql 'rate({app=\"payments\", env=\"prod\"} |= \"ERROR\" [5m])'`.\n4. Запишите причину сбоя (`payment_gateway_timeout`, `504`) в `/home/devops/log_report.txt`.",
          hints: [
            "Сначала найдите ошибки: `logql '{app=\"payments\", env=\"prod\"} |= \"ERROR\"'`.",
            "Затем примените JSON-парсер и метрику: `logql '{app=\"payments\", env=\"prod\"} | json | status=\"504\"'` и `logql 'rate({app=\"payments\", env=\"prod\"} |= \"ERROR\" [5m])'`.",
            "Сохраните вывод: `echo \"payments 504 payment_gateway_timeout on /v2/charge\" > /home/devops/log_report.txt`."
          ],
          solution: "logql '{app=\"payments\", env=\"prod\"} |= \"ERROR\"'\nlogql '{app=\"payments\", env=\"prod\"} | json | status=\"504\"'\nlogql 'rate({app=\"payments\", env=\"prod\"} |= \"ERROR\" [5m])'\necho \"payments 504 payment_gateway_timeout on /v2/charge\" > /home/devops/log_report.txt",
          envSpec: {
            hostname: "loki-cli-01",
            initialCwd: "/home/devops",
            customHandlers: (cmd, args, env) => {
              if (cmd === "logql") {
                const expr = args.join(" ");
                if (!expr) return { lines: ["usage: logql '<expr>'"], kind: "err" };
                env.monitoring.logQueriesRun.push(expr);
                if (expr.includes("rate(")) {
                  return {
                    lines: ['Result (LogQL Metric): {app="payments", env="prod"} => 4.60 errors/sec (spike started 19:54Z)'],
                    kind: "ok"
                  };
                }
                if (expr.includes("| json")) {
                  return {
                    lines: [
                      '2026-12-06T19:56:12Z {app="payments", status="504", endpoint="/v2/charge"} reason="payment_gateway_timeout" duration_ms=5002',
                      '2026-12-06T19:56:15Z {app="payments", status="504", endpoint="/v2/charge"} reason="payment_gateway_timeout" duration_ms=5004'
                    ],
                    kind: "ok"
                  };
                }
                if (expr.includes("ERROR")) {
                  return {
                    lines: [
                      '2026-12-06T19:56:12Z {"level":"ERROR","app":"payments","status":504,"endpoint":"/v2/charge","reason":"payment_gateway_timeout"}',
                      '2026-12-06T19:56:15Z {"level":"ERROR","app":"payments","status":504,"endpoint":"/v2/charge","reason":"payment_gateway_timeout"}'
                    ],
                    kind: "ok"
                  };
                }
                return { lines: [`LogQL matched 12 lines for ${expr}`], kind: "ok" };
              }
              return null;
            }
          },
          checks: [
            {
              label: "Выполнен поиск ошибок через LogQL с фильтром |=",
              check: (e) => e.monitoring.logQueriesRun.some((q) => q.includes("payments") && q.includes("|="))
            },
            {
              label: "Выполнены разбор | json и метрический запрос rate() в LogQL",
              check: (e) =>
                e.monitoring.logQueriesRun.some((q) => q.includes("| json")) &&
                e.monitoring.logQueriesRun.some((q) => q.includes("rate("))
            },
            {
              label: "В /home/devops/log_report.txt зафиксирована причина payment_gateway_timeout и статус 504",
              check: (e) => {
                const f = e.files["/home/devops/log_report.txt"] || "";
                return f.includes("payment_gateway_timeout") && f.includes("504");
              }
            }
          ]
        }
      },
      {
        id: "m16-l09-cardinality-pii",
        kind: "theory",
        category: "Логирование · Теория",
        title: "Метки, кардинальность, хранение и чувствительные данные (High Cardinality, retention, маскирование PII)",
        durationMin: 16,
        videos: [
          { title: "Crowdstrike: История инцидентов и уроки надёжности", url: "https://www.youtube.com/watch?v=MPvHlY1Y7Ew" }
        ],
        steps: [
          {
            title: "High Cardinality: как не убить Loki за 10 минут",
            estMin: 5,
            blocks: [
              {
                type: "paragraph",
                text: "В Grafana Loki каждая уникальная комбинация **labels** создаёт отдельный поток (stream) в памяти ингестера и отдельный крошечный чанк. Если перемножить `10 окружений × 50 сервисов × 4 уровня = 2 000 потоков` — Loki работает идеально. Но если добавить в метки `user_id` или `request_id` (миллионы значений), память кончится мгновенно, а чанки выродятся в микрофайлы по 200 байт."
              },
              {
                type: "visual-files",
                title: "Что можно и нельзя выносить в Labels Loki",
                variant: "warn",
                rows: [
                  { name: "env, cluster, namespace, app, service", note: "Малая кардинальность (десятки значений) — идеально для меток", status: "good" },
                  { name: "user_id, order_id, trace_id, client_ip", note: "Миллионы уникальных значений — ТОЛЬКО в теле JSON, никогда в labels!", status: "bad" },
                  { name: "timestamp, latency_ms, http_path_with_id", note: "Гарантированный OOM ингестера и деградация S3", status: "bad" },
                  { name: "Structured Metadata (Loki 3.x)", note: "Специальное место для trace_id/pod_uid: привязано к строке без индексации в поток!", status: "good" }
                ]
              }
            ]
          },
          {
            title: "Политики хранения (Retention) и оптимизация бюджета",
            estMin: 4,
            blocks: [
              {
                type: "paragraph",
                text: "Логи — одна из самых быстрорастущих статей расходов на облако. Продуманная политика **Retention** экономит десятки тысяч долларов в год:"
              },
              {
                type: "list",
                items: [
                  "**Разный срок для разных окружений**: `dev`/`staging` логи храним 3–7 дней, `prod` — 30 дней, аудит безопасности и биллинг — 180–365 дней.",
                  "**Фильтрация мусора до отправки (Drop Stage)**: в Grafana Alloy отбрасывайте успешные `GET /healthz 200` и `GET /metrics 200` ещё на ноде — они составляют до 40% всего объёма логов и не несут никакой пользы.",
                  "**Compactor + S3 Lifecycle**: настройте `retention_period` в Loki Compactor и автоматическое удаление старых объектов на уровне S3-бакета."
                ]
              }
            ]
          },
          {
            title: "Маскирование чувствительных данных (PII и секреты)",
            estMin: 4,
            blocks: [
              {
                type: "case",
                title: "Из практики: JWT-токены и номера карт в логах Nginx/API",
                text: "При отладке интеграции разработчик залогировал целиком входящий HTTP-запрос, включая заголовок `Authorization: Bearer eyJhbG...`, номер телефона клиента и CVV-код. Логи ушли в центральный кластер, доступный 40 сотрудникам и подрядчикам — это прямое нарушение **152-ФЗ / GDPR / PCI DSS** и критическая уязвимость безопасности."
              },
              {
                type: "code",
                lang: "hcl",
                runnable: false,
                code: "// Маскирование паролей и токенов в Grafana Alloy перед отправкой в Loki\nloki.process \"mask_pii\" {\n  stage.replace {\n    expression = \"(Bearer\\s+)([A-Za-z0-9._-]+)\"\n    replace    = \"***REDACTED***\"\n  }\n  stage.replace {\n    expression = \"(\\\"password\\\"\\s*:\\s*\\\")([^\\\"]+)(\\\")\"\n    replace    = \"***\"\n  }\n  forward_to = [loki.write.local_loki.receiver]\n}"
              }
            ]
          },
          {
            title: "Глоссарий безопасности и кардинальности",
            estMin: 3,
            blocks: [
              {
                type: "glossary",
                items: [
                  { term: "High Cardinality", desc: "Чрезмерно большое число уникальных значений метки, разрушающее производительность индекса и сжатие чанков." },
                  { term: "Structured Metadata", desc: "Механизм Loki 3.x для прикрепления высококардинальных полей (`trace_id`, `user_id`) к строке лога без создания новых потоков." },
                  { term: "PII (Personally Identifiable Information)", desc: "Персональные данные (ФИО, телефон, email, паспорт, платёжные реквизиты), запрещённые к хранению в открытых логах." },
                  { term: "Retention Period", desc: "Срок хранения логов, по истечении которого они автоматически удаляются." }
                ]
              }
            ]
          }
        ]
      },
      {
        id: "m16-l10-mission-lost-order",
        kind: "practice",
        category: "Логирование · Миссия",
        title: "Миссия: заказ потерялся между сервисами (корреляция по trace_id / logql)",
        durationMin: 11,
        lab: {
          goal: "Найти заказ `ORD-7741` в логах шлюза, извлечь `trace_id`, проследить путь запроса по всем микросервисам через LogQL и зафиксировать причину потери.",
          briefing: "🔥 **Боевая миссия**: клиент оплатил заказ `ORD-7741`, деньги списались, но курьерская служба заказ не получила!\n\n1. Найдите входящий запрос по номеру заказа в шлюзе: `logql '{app=\"gateway\"} |= \"ORD-7741\"'` и запомните его `trace_id`.\n2. Проследите весь путь заказа по всем сервисам продакшна по найденному `trace_id`: `logql '{env=\"prod\"} |= \"tr-99a81f\"'`.\n3. Запишите в `/home/devops/order_rca.txt` найденный `trace_id` (`tr-99a81f`), сломавшийся сервис (`delivery-worker`) и причину (`postal_code` / `DLQ`).",
          hints: [
            "Сначала найдите `trace_id`: `logql '{app=\"gateway\"} |= \"ORD-7741\"'`.",
            "Сделайте кросс-сервисный поиск по найденному `tr-99a81f`: `logql '{env=\"prod\"} |= \"tr-99a81f\"'`.",
            "Запишите итог расследования: `echo \"trace_id=tr-99a81f failed in delivery-worker: missing postal_code, sent to DLQ\" > /home/devops/order_rca.txt`."
          ],
          solution: "logql '{app=\"gateway\"} |= \"ORD-7741\"'\nlogql '{env=\"prod\"} |= \"tr-99a81f\"'\necho \"trace_id=tr-99a81f failed in delivery-worker: missing postal_code, sent to DLQ\" > /home/devops/order_rca.txt",
          envSpec: {
            hostname: "obs-gateway-01",
            initialCwd: "/home/devops",
            customHandlers: (cmd, args, env) => {
              if (cmd === "logql") {
                const expr = args.join(" ");
                if (!expr) return { lines: ["usage: logql '<expr>'"], kind: "err" };
                env.monitoring.logQueriesRun.push(expr);
                if (expr.includes("ORD-7741")) {
                  return {
                    lines: [
                      '2026-12-06T20:01:02.110Z {app="gateway", env="prod"} {"level":"INFO","trace_id":"tr-99a81f","order_id":"ORD-7741","method":"POST","path":"/api/orders","status":201}'
                    ],
                    kind: "ok"
                  };
                }
                if (expr.includes("tr-99a81f")) {
                  return {
                    lines: [
                      '2026-12-06T20:01:02.110Z {app="gateway", env="prod"} {"level":"INFO","trace_id":"tr-99a81f","msg":"routed POST /api/orders -> orders-api"}',
                      '2026-12-06T20:01:02.285Z {app="orders-api", env="prod"} {"level":"INFO","trace_id":"tr-99a81f","order_id":"ORD-7741","msg":"payment ok, published event to kafka topic orders.created"}',
                      '2026-12-06T20:01:02.412Z {app="delivery-worker", env="prod"} {"level":"ERROR","trace_id":"tr-99a81f","order_id":"ORD-7741","msg":"schema validation failed: missing required field postal_code — message routed to DLQ"}'
                    ],
                    kind: "ok"
                  };
                }
                return { lines: [`LogQL matched 0 critical entries for ${expr}`], kind: "ok" };
              }
              return null;
            }
          },
          checks: [
            {
              label: "Выполнен поиск заказа ORD-7741 в логах шлюза через LogQL",
              check: (e) => e.monitoring.logQueriesRun.some((q) => q.includes("ORD-7741"))
            },
            {
              label: "Выполнена корреляция по trace_id tr-99a81f по всем сервисам",
              check: (e) => e.monitoring.logQueriesRun.some((q) => q.includes("tr-99a81f"))
            },
            {
              label: "В /home/devops/order_rca.txt зафиксированы tr-99a81f и сервис delivery-worker",
              check: (e) => {
                const f = e.files["/home/devops/order_rca.txt"] || "";
                return f.includes("tr-99a81f") && f.includes("delivery-worker");
              }
            }
          ]
        }
      },
      {
        id: "m16-l11-logging-interviews",
        kind: "theory",
        category: "Логирование · Собеседование",
        title: "Логирование на собеседованиях",
        durationMin: 13,
        steps: [
          {
            title: "Главные вопросы по централизованному логированию",
            estMin: 5,
            blocks: [
              {
                type: "paragraph",
                text: "Интервьюеры часто проверяют, понимает ли кандидат разницу между «посмотреть `tail -f` на одном сервере» и построением отказоустойчивого пайплайна логов для десятков микросервисов."
              },
              {
                type: "list",
                items: [
                  "**Чем принципиально отличается Grafana Loki от Elasticsearch (ELK)?** — Elasticsearch строит полнотекстовый индекс по содержимому сообщений (быстрый поиск по любому слову, но дорого по RAM/диску). Loki индексирует только метки (`labels`), а сжатые чанки хранит в S3 — кратно дешевле и нативно интегрирован с Prometheus/Grafana.",
                  "**Как устроен сбор логов в Kubernetes?** — Приложения пишут JSON в `stdout/stderr` → контейнерный рантайм складывает в `/var/log/containers/*.log` с ротацией → агент в виде `DaemonSet` (Alloy / Fluent Bit / Vector) читает файлы, добавляет метаданные пода и шлёт в Loki/Elasticsearch.",
                  "**Что случится, если упал кластер Loki — упадёт ли приложение?** — Не должно! Агент на ноде буферизует логи в памяти/на диске (WAL/buffer) и при переполнении сбрасывает старые записи, чтобы не создавать backpressure на бизнес-приложения.",
                  "**Как вы расследуете ошибку в цепочке из 8 микросервисов?** — Через сквозной `trace_id` (OpenTelemetry / HTTP-заголовок `traceparent`), который пишется в каждый JSON-лог каждого сервиса и связывает метрики, логи и распределённый трейсинг (Tempo/Jaeger)."
                ]
              }
            ]
          },
          {
            title: "Подвохи про диски, Docker и безопасность",
            estMin: 4,
            blocks: [
              {
                type: "visual-files",
                title: "Частые задачи-ловушки на техсобесе",
                variant: "mint",
                rows: [
                  { name: "«Удалили большой лог, а df -h всё ещё 100%»", note: "Процесс держит открытый FD (`lsof +L1`): нужен reload/сигнал USR1 или изначально `truncate -s 0`", status: "good" },
                  { name: "«Docker съел весь диск на проде»", note: "Забыли `max-size` и `max-file` для `json-file` в `/etc/docker/daemon.json`", status: "good" },
                  { name: "«Loki тормозит и падает по OOM»", note: "High Cardinality в labels (`user_id`, `ip`, `trace_id`) — убрать из меток в тело JSON / Structured Metadata", status: "good" },
                  { name: "«В логах всплыли пароли и токены клиентов»", note: "Исправить код + немедленно включить regex-маскирование на уровне Alloy/Fluent Bit + отозвать утёкшие токены", status: "good" }
                ]
              }
            ]
          },
          {
            title: "Архитектурный мини-кейс на интервью",
            estMin: 4,
            blocks: [
              {
                type: "case",
                title: "Из практики: «Спроектируй логирование для 30 микросервисов с бюджетом в 2 раза меньше текущего»",
                text: "Сильный ответ включает 5 пунктов: 1) перевести все сервисы на единый JSON-формат в `stdout` с `trace_id`; 2) отключить `DEBUG` на проде и дропать шумные `200 /healthz` на уровне агента (минус 35–50% объёма); 3) переехать с тяжёлого ELK на Loki + S3 с жёстким контролем кардинальности; 4) разделить retention (`dev` 3 дня, `prod` 30 дней); 5) добавить маскирование PII в пайплайне сбора."
              }
            ]
          }
        ]
      },
      {
        id: "m16-l12-final-logging",
        kind: "practice",
        category: "Финал модуля 16",
        title: "Финал модуля: единые логи платформы",
        durationMin: 11,
        lab: {
          goal: "Настроить лимиты ротации Docker в `/etc/docker/daemon.json`, проверить системный журнал `journalctl`, выполнить `logrotate`, найти 502 через LogQL и оформить RCA.",
          briefing: "Приводим в порядок систему логирования всей платформы и закрываем инцидент с 502:\n\n1. Посмотрите `cat /etc/docker/daemon.json` и настройте ротацию логов Docker: добавьте параметры `max-size` (`10m`) и `max-file` (`3`).\n2. Проверьте системный журнал `journalctl -u api` и прогоните ротацию `logrotate /etc/logrotate.conf`.\n3. Найдите в Loki причину 502: `logql '{app=\"nginx\", env=\"prod\"} |= \"502\"'`.\n4. Запишите отказавший порт upstream (`8081`) в `/home/devops/platform_rca.txt`.",
          hints: [
            "Обновите конфиг Docker: `echo '{\"log-driver\":\"json-file\",\"log-opts\":{\"max-size\":\"10m\",\"max-file\":\"3\"}}' > /etc/docker/daemon.json`.",
            "Проверьте логи и ротацию: `journalctl -u api` и `logrotate /etc/logrotate.conf`.",
            "Найдите 502 и запишите RCA: `logql '{app=\"nginx\", env=\"prod\"} |= \"502\"'` и `echo \"502 Bad Gateway: upstream 127.0.0.1:8081 connection refused\" > /home/devops/platform_rca.txt`."
          ],
          solution: "echo '{\"log-driver\":\"json-file\",\"log-opts\":{\"max-size\":\"10m\",\"max-file\":\"3\"}}' > /etc/docker/daemon.json\njournalctl -u api\nlogrotate /etc/logrotate.conf\nlogql '{app=\"nginx\", env=\"prod\"} |= \"502\"'\necho \"502 Bad Gateway: upstream 127.0.0.1:8081 connection refused\" > /home/devops/platform_rca.txt",
          envSpec: {
            hostname: "platform-log-01",
            initialCwd: "/home/devops",
            initialFiles: {
              "/etc/docker/daemon.json": "{\n  \"log-driver\": \"json-file\"\n}",
              "/etc/logrotate.conf": "daily\nrotate 7\ncompress"
            },
            journal: {
              api: [
                "Dec 06 19:57:01 api: INFO worker pool initialized",
                "Dec 06 19:58:10 api: ERROR failed to bind 127.0.0.1:8081 (address already in use)"
              ]
            }
          },
          checks: [
            {
              label: "В /etc/docker/daemon.json настроены max-size и max-file для json-file",
              check: (e) => {
                const f = e.files["/etc/docker/daemon.json"] || "";
                return f.includes("max-size") && f.includes("max-file");
              }
            },
            {
              label: "Проверены логи через journalctl -u api и выполнена ротация logrotate",
              check: (e) =>
                e.history.some((c) => c.includes("journalctl") && c.includes("api")) &&
                e.history.some((c) => c.includes("logrotate"))
            },
            {
              label: "Выполнен LogQL-запрос с фильтром 502 и зафиксирован порт 8081 в platform_rca.txt",
              check: (e) =>
                e.monitoring.logQueriesRun.some((q) => q.includes("502")) &&
                (e.files["/home/devops/platform_rca.txt"] || "").includes("8081")
            }
          ]
        }
      },
      {
        id: "m16-l13-exam",
        kind: "exam",
        category: "Квиз · Модуль 16",
        title: "Квиз: логирование",
        durationMin: 6,
        passScore: 4,
        questions: [
          {
            q: "Почему приложения в Docker и Kubernetes рекомендуется настраивать на вывод логов в `stdout`/`stderr` в формате JSON?",
            options: [
              "Среда исполнения и DaemonSet-агент централизованно собирают, ротируют и парсят такие логи без костылей внутри контейнера",
              "Контейнеры физически не умеют создавать файлы на диске",
              "JSON-логи занимают в 10 раз меньше байт, чем бинарные файлы"
            ],
            correctIndex: 0,
            explanation: "Это принцип 12-Factor App: приложение отделено от механики хранения и доставки логов, а JSON гарантирует надёжный парсинг полей."
          },
          {
            q: "Что нужно обязательно прописать в `/etc/docker/daemon.json` на продакшн-сервере с драйвером `json-file`?",
            options: [
              "`max-size` и `max-file` для ограничения размера и числа файлов логов каждого контейнера",
              "`debug: true` для максимально подробных логов",
              "Пароль администратора Grafana"
            ],
            correctIndex: 0,
            explanation: "Без `max-size` и `max-file` логи контейнеров растут бесконечно и способны забить корневой раздел диска на 100%."
          },
          {
            q: "Почему `user_id` и `request_id` категорически нельзя делать метками (`labels`) в Grafana Loki?",
            options: [
              "Loki запрещает символы подчёркивания в именах меток",
              "Высокая кардинальность создаст миллионы потоков и микрочанков, перегрузит память ингестера и сломает индекс",
              "По меткам нельзя фильтровать в LogQL"
            ],
            correctIndex: 1,
            explanation: "В labels выносят только поля с малым числом значений (`env`, `app`, `namespace`); идентификаторы хранят в JSON-теле или Structured Metadata."
          },
          {
            q: "В каком порядке правильнее и быстрее писать конвейер в LogQL?",
            options: [
              "`{app=\"api\"} | json |= \"ERROR\"` (сначала парсить всё, потом искать строку)",
              "`{app=\"api\"} |= \"ERROR\" | json` (сначала отсечь лишнее строковым фильтром, потом парсить JSON)",
              "Порядок операторов в LogQL не влияет на скорость"
            ],
            correctIndex: 1,
            explanation: "Строковый фильтр `|=` работает до парсинга и отсекает подавляющее большинство строк, многократно ускоряя запрос."
          },
          {
            q: "Зачем прокидывать единый `trace_id` через заголовки между всеми микросервисами?",
            options: [
              "Чтобы по одному идентификатору собрать всю сквозную цепочку логов и найти, на каком именно сервисе потерялся запрос",
              "Чтобы зашифровать трафик вместо TLS",
              "Чтобы уменьшить количество реплик в Kubernetes"
            ],
            correctIndex: 0,
            explanation: "Сквозная корреляция по `trace_id` позволяет за секунды проследить путь одного пользовательского запроса через десятки сервисов и очередей."
          }
        ]
      }
    ]
  },
  {
    id: "m17",
    num: "17",
    title: "Как найти работу в DevOps",
    interviewTopic: "Все",
    lessons: [
      {
        id: "m17-l01-market-2026",
        kind: "theory",
        category: "Карьера · Теория",
        title: "Карта рынка DevOps и как нанимают в 2026",
        durationMin: 15,
        videos: [
          { title: "Карта рынка DevOps и как нанимают", url: "https://www.youtube.com/watch?v=PYKD0roeYgQ" }
        ],
        steps: [
          {
            title: "Почему «просто знать команды» больше недостаточно",
            estMin: 4,
            blocks: [
              {
                type: "paragraph",
                text: "Рынок DevOps в 2026 году стал заметно взрослее. Компании редко ищут «человека, который прошёл курс и знает 15 флагов `ls`» — они нанимают **инженеров, способных самостоятельно довести сервис до продакшна, отладить падение и не сломать инфраструктуру**. При этом дефицит толковых Junior+/Middle специалистов никуда не исчез: 80% откликов отсеиваются уже на этапе шаблонного резюме и пустого GitHub."
              },
              {
                type: "visual-files",
                title: "Роли на рынке инфраструктуры в 2026",
                variant: "mint",
                rows: [
                  { name: "DevOps Engineer", note: "CI/CD, контейнеры, облака, IaC (Terraform/Ansible), мониторинг и помощь командам разработки", status: "good" },
                  { name: "SRE (Site Reliability Engineer)", note: "Надёжность, SLO/Error Budget, отказоустойчивость БД/K8s, автоматизация инцидентов и постмортемы", status: "good" },
                  { name: "Platform Engineer", note: "Строит внутренние платформы (IDP), шаблоны Helm/Terraform и self-service для десятков команд", status: "" },
                  { name: "Системный администратор / Эксплуатация", note: "Отличная стартовая точка для перехода в DevOps, если автоматизировать рутину через Git/Ansible/Docker", status: "" }
                ]
              }
            ]
          },
          {
            title: "Как устроена воронка найма глазами компании",
            estMin: 4,
            blocks: [
              {
                type: "paragraph",
                text: "Понимание того, кто и за сколько секунд принимает решение на каждом этапе, мгновенно поднимает вашу конверсию в оффер в 3–4 раза:"
              },
              {
                type: "list",
                items: [
                  "**Этап 1: Фильтр рекрутера (15–30 секунд)** — смотрит заголовок резюме, ключевые слова стека (Linux, Docker, K8s, GitLab CI, Terraform, Prometheus), аккуратность и релевантность опыта.",
                  "**Этап 2: HR-скрининг (15–20 минут)** — проверяет адекватность, мотивацию, формат работы, зарплатные ожидания и совпадение базовых терминов.",
                  "**Этап 3: Техническое собеседование (60–90 минут)** — проверяет глубину понимания Linux/Сетей/Docker/K8s, умение рассуждать на боевых кейсах (траблшутинг 502, OOMKilled, высокий диск) и знание своего пет-проекта.",
                  "**Этап 4: Финал с тимлидом / менеджером + Оффер** — оценка командной совместимости, культуры (culture fit) и согласование условий."
                ]
              }
            ]
          },
          {
            title: "Реалистичная математика поиска работы",
            estMin: 4,
            blocks: [
              {
                type: "case",
                title: "Из практики: почему кандидаты выгорают на 15-м отказе",
                text: "Новички часто отправляют 10 откликов, получают 8 автоотказов и решают, что «рынок мёртв». На практике нормальная воронка выглядит так: **80–120 целевых откликов** с коротким сопроводительным → **12–18 HR-звонков** → **5–8 техсобесов** → **2–3 оффера** за 4–8 недель. Поиск работы — это управляемая инженерная воронка с метриками, а не лотерея."
              },
              {
                type: "callout",
                variant: "mint",
                title: "Главное правило воронки",
                text: "Ведите таблицу откликов (Notion / Google Sheets): компания, дата, ссылка, этап, причина отказа, сложные вопросы с собеса. Если конверсия «отклик → HR» ниже 10% — проблема в резюме; если валитесь на техсобесах — закрывайте конкретные пробелы из записей."
              }
            ]
          },
          {
            title: "Словарь найма",
            estMin: 3,
            blocks: [
              {
                type: "glossary",
                items: [
                  { term: "ATS (Applicant Tracking System)", desc: "Система учёта кандидатов у HR (Huntflow, Potok), где резюме часто ищут по ключевым словам стека." },
                  { term: "HR-скрининг", desc: "Короткий первичный созвон с рекрутером для сверки ожиданий по роли, формату и зарплатной вилке." },
                  { term: "Culture Fit", desc: "Совпадение по ценностям, стилю коммуникации и ответственности с конкретной командой." }
                ]
              }
            ]
          }
        ]
      },
      {
        id: "m17-l02-resume-formula",
        kind: "theory",
        category: "Карьера · Теория",
        title: "Резюме инженера: формула результата и красные флаги",
        durationMin: 15,
        steps: [
          {
            title: "Правило 20 секунд и структура сильного резюме",
            estMin: 4,
            blocks: [
              {
                type: "paragraph",
                text: "Задача резюме — не рассказать всю вашу биографию, а **продать приглашение на собеседование**. Оптимальный объём — **1–2 страницы**, чёткая структура: 1) Должность (`DevOps Engineer`), контакты (Telegram + GitHub + email); 2) Краткое саммари (3–4 строки со стеком); 3) Опыт и/или инженерные проекты по формуле результата; 4) Структурированный блок навыков (по категориям, без полосок «Docker 70%»!)."
              },
              {
                type: "callout",
                variant: "warn",
                title: "Никаких звёздочек и процентов владения технологиями!",
                text: "Фраза «Kubernetes — 60%, Linux — 80%» вызывает только улыбку у тимлида: 80% от ядра Linux не знает даже его создатель. Перечисляйте технологии текстом по группам: **OS/Net**, **Containers/K8s**, **CI/CD**, **IaC**, **Observability**, **DB**."
              }
            ]
          },
          {
            title: "Формула XYZ: «Действие + Инструмент + Измеримый результат»",
            estMin: 5,
            blocks: [
              {
                type: "paragraph",
                text: "Самая частая ошибка — писать в резюме должностную инструкцию («поддерживал серверы, настраивал Docker»). Заменяйте процесс на **конкретный инженерный результат** по формуле Google XYZ: *Достиг X, измеренного через Y, с помощью Z*."
              },
              {
                type: "visual-files",
                title: "Слабые формулировки vs Сильные инженерные пункты",
                variant: "mint",
                rows: [
                  { name: "«Изучал Docker, GitLab CI, Linux и Prometheus»", note: "Слабо — звучит как ученик, нет практической ценности", status: "bad" },
                  { name: "«Настроил CI/CD (GitLab CI + Docker multi-stage + Trivy): деплой сократился с 25 до 4 мин, образ уменьшен с 920 до 115 МБ»", note: "Сильно — конкретный стек и цифры", status: "good" },
                  { name: "«Отвечал за мониторинг серверов»", note: "Слабо — непонятно, что именно вы сделали", status: "bad" },
                  { name: "«Развернул Prometheus + Grafana + Loki + Alertmanager (Telegram): настроил алерты 5xx/p99 и снизил время поиска причин инцидентов в 3 раза»", note: "Сильно — видно продакшн-мышление", status: "good" }
                ]
              }
            ]
          },
          {
            title: "Красные флаги, из-за которых резюме закрывают мгновенно",
            estMin: 3,
            blocks: [
              {
                type: "list",
                items: [
                  "**Стена из 50 технологий, которые вы видели 1 раз** — на собесе вас обязательно спросят про самую редкую строчку из списка, и провал убьёт доверие ко всему резюме.",
                  "**Шаблонные софт-скиллы** («стрессоустойчивый, коммуникабельный, быстро обучаюсь, уверенный пользователь ПК») — визуальный мусор, занимающий ценное место.",
                  "**Непрофильные хобби и опечатки в названиях технологий** (`Kubirnetes`, `Dokcer`, `Prometeus`, `Ngnix`) — сигнал небрежности к деталям, а в DevOps опечатка в конфиге кладёт прод.",
                  "**Отсутствие ссылки на GitHub/GitLab** — особенно критично для Junior/Middle без длинного коммерческого трека."
                ]
              }
            ]
          },
          {
            title: "Шаблон сильного блока «Опыт / Проектная практика»",
            estMin: 3,
            blocks: [
              {
                type: "code",
                lang: "text",
                runnable: false,
                code: "DevOps Engineer (Pet / Production-like Platform) · GitHub: github.com/username/devops-platform\n- Автоматизировал деплой 3-сервисного приложения (API + PostgreSQL + Redis) через GitLab CI\n  с линтингом, Trivy-сканированием и сборкой multi-stage non-root Docker-образов.\n- Описал инфраструктуру в Terraform (VPC, VM, Security Groups) и конфигурацию хостов в Ansible\n  (идемпотентные роли Nginx + TLS, UFW, logrotate, Docker daemon limits).\n- Развернул kube-prometheus-stack и Grafana Alloy + Loki: настроил ServiceMonitor, дашборды RED\n  и алерты в Telegram с for: 5m; автоматизировал PITR-бэкапы PostgreSQL с тестовым restore."
              },
              {
                type: "case",
                title: "Из практики: как «упаковать» прошлый опыт админа или разработчика",
                text: "Если вы работали сисадмином, в техподдержке или бэкенде — не прячьте этот опыт! Вынесите вперёд всё, что пересекается с DevOps: работу с Linux, сетями, БД, бэкапами, автоматизацию на Bash/Python, разбор инцидентов и общение с командой. Инженеры со смежным бэкграундом часто проходят отбор быстрее «чистых» новичков."
              }
            ]
          }
        ]
      },
      {
        id: "m17-l03-game-resume",
        kind: "exam",
        category: "Практика-игра · Карьера",
        title: "Практика-игра: Почини резюме",
        durationMin: 6,
        passScore: 3,
        questions: [
          {
            q: "[Раунд 1] Какой пункт в разделе опыта зацепит тимлида и принесёт приглашение на техсобес?",
            options: [
              "«Знаю основы Linux, Docker, Kubernetes и Terraform, быстро учусь новому»",
              "«Упаковал backend в multi-stage non-root Docker (образ уменьшился с 840 до 95 МБ), настроил GitLab CI с Trivy и автодеплой в k3s через Helm»",
              "«Уверенный пользователь ПК, стрессоустойчивый, готов работать в режиме многозадачности»"
            ],
            correctIndex: 1,
            explanation: "Формула «Действие + Стек + Измеримый результат» сразу доказывает, что вы работали руками с продакшн-инструментами."
          },
          {
            q: "[Раунд 2] Вы один раз запустили Kafka локально по 10-минутному ролику. Стоит ли добавлять Kafka в список ключевых навыков резюме?",
            options: [
              "Да, чем больше умных слов — тем выше зарплата",
              "Нет: добавляйте только то, по чему готовы отвечать на технические вопросы и объяснять реальный опыт или пет-проект",
              "Да, но написать рядом «Kafka — 15%»"
            ],
            correctIndex: 1,
            explanation: "Каждое слово в резюме — это приглашение задать по нему глубокий вопрос. Провал по указанной вами технологии подрывает доверие ко всему резюме."
          },
          {
            q: "[Раунд 3] Как лучше оформить блок «Навыки» в DevOps-резюме?",
            options: [
              "Нарисовать красивые прогресс-бары: «Linux 85%, Docker 70%, Kubernetes 55%»",
              "Сгруппировать по категориям: OS & Networking, Containers & K8s, CI/CD, IaC, Monitoring & Logging, Databases",
              "Написать сплошным абзацем из 40 сокращений без запятых"
            ],
            correctIndex: 1,
            explanation: "Группировка по категориям легко сканируется и рекрутером (ATS), и техническим интервьюером за 5 секунд."
          },
          {
            q: "[Раунд 4] У кандидата 2 года опыта в техподдержке/администрировании и сильный DevOps пет-проект. Как правильно подать это в резюме?",
            options: [
              "Удалить весь прошлый опыт, чтобы не смущать рекрутера",
              "Подсветить релевантные задачи из прошлого опыта (Linux, сети, бэкапы, разбор инцидентов, скрипты) и добавить отдельный блок с проектом и ссылкой на GitHub",
              "Выдумать 3 года коммерческого опыта DevOps в несуществующей компании"
            ],
            correctIndex: 1,
            explanation: "Честный смежный опыт + проверяемый GitHub-проект с продакшн-архитектурой ценятся высоко, а выдуманный опыт почти всегда вскрывается на техсобесе и проверке СБ."
          }
        ]
      },
      {
        id: "m17-l04-pet-project",
        kind: "theory",
        category: "Карьера · Теория",
        title: "Пет-проект и GitHub-портфолио",
        durationMin: 15,
        steps: [
          {
            title: "Зачем нужен пет-проект и почему 90% портфолио не работают",
            estMin: 4,
            blocks: [
              {
                type: "paragraph",
                text: "Репозиторий с одним файлом `Dockerfile` и стандартным `README: # my-test-repo` не даёт плюсов — он показывает лишь базовый туториал. Сильный DevOps пет-проект — это **единая сквозная платформа**, где все инструменты из этого курса работают вместе как в реальной компании, и которую интервьюер может понять за 2 минуты по `README.md`."
              },
              {
                type: "visual-files",
                title: "Из чего состоит эталонный DevOps-проект для GitHub",
                variant: "mint",
                rows: [
                  { name: "README.md + архитектурная схема", note: "Диаграмма (Mermaid/Excalidraw), стек, скриншоты Grafana/CI и запуск за 1–2 команды", status: "good" },
                  { name: "Dockerfile + Compose (Production-ready)", note: "Multi-stage, non-root user, healthcheck, .dockerignore, лимиты логов", status: "good" },
                  { name: "CI/CD Pipeline (.gitlab-ci.yml / GitHub Actions)", note: "Линтеры (hadolint/yamllint), тесты, Trivy security scan, сборка и деплой по тегу", status: "good" },
                  { name: "IaC + K8s + Observability", note: "Terraform + Ansible (или Helm-чарт + k3s), ServiceMonitor, дашборды Grafana, алерты и Loki", status: "good" }
                ]
              }
            ]
          },
          {
            title: "Идеальная структура репозитория",
            estMin: 4,
            blocks: [
              {
                type: "code",
                lang: "text",
                runnable: false,
                code: "devops-platform/\n├── README.md                 # Архитектура, скриншоты, решения и компромиссы (ADR)\n├── app/                      # Небольшое API (Go/Python/Node) + /metrics + /healthz\n│   ├── Dockerfile            # Multi-stage, non-root, pinned versions\n│   └── .dockerignore\n├── .github/workflows/ci.yml  # Lint → Test → Trivy → Build & Push → Deploy\n├── terraform/                # VPC, VM/K8s, Security Groups, remote backend\n├── ansible/                  # Роли hardening, nginx+TLS, node_exporter, docker\n├── helm/platform-app/        # Deployment (probes, resources), Service, Ingress, HPA, ServiceMonitor\n└── monitoring/               # alerts.yml, Grafana dashboard JSON, config.alloy"
              },
              {
                type: "callout",
                variant: "warn",
                title: "Проверьте историю Git на секреты!",
                text: "Никогда не коммитьте `.env`, приватные SSH-ключи, токены Telegram-бота или `terraform.tfstate` в публичный GitHub. Используйте `.gitignore` и `.env.example` — иначе это мгновенный красный флаг на ревью портфолио."
              }
            ]
          },
          {
            title: "Как защищать пет-проект на собеседовании",
            estMin: 4,
            blocks: [
              {
                type: "case",
                title: "Из практики: пет-проект переводит собес на ваше поле",
                text: "Если в начале техсобеса вы сами уверенно расскажете про свой проект, интервьюер начнёт задавать вопросы **по вашей архитектуре** вместо абстрактных каверзных задач. Будьте готовы объяснить каждое решение: *почему* выбрали именно такие `readinessProbe` и `livenessProbe`, *как* работает откат при плохом деплое, *что* сломается первым при росте нагрузки в 10 раз и *как* проверить восстановление бэкапа PostgreSQL."
              },
              {
                type: "list",
                items: [
                  "Сделайте **живые скриншоты** в `README.md`: зелёный пайплайн CI/CD, дашборд Grafana с графиками RED/p99, сработавший алерт в Telegram.",
                  "Добавьте секцию **«Что я протестировал на отказ»** (Chaos / Failure Testing): убили под → K8s поднял новый; залили 502 → сработал алерт и нашли причину по `trace_id` в Loki.",
                  "Пишите осмысленные коммиты (Conventional Commits: `feat:`, `fix:`, `ci:`, `docs:`) — это показывает культуру работы в команде."
                ]
              }
            ]
          },
          {
            title: "Словарь портфолио",
            estMin: 3,
            blocks: [
              {
                type: "glossary",
                items: [
                  { term: "ADR (Architecture Decision Record)", desc: "Короткая заметка о том, почему выбрано конкретное техническое решение и какие альтернативы рассматривались." },
                  { term: "Conventional Commits", desc: "Единый стандарт сообщений коммитов (`feat(ci): add trivy scan`), упрощающий чтение истории и автогенерацию релизов." }
                ]
              }
            ]
          }
        ]
      },
      {
        id: "m17-l05-hh-vacancies",
        kind: "theory",
        category: "Карьера · Теория",
        title: "Лента вакансий hh.ru и сопроводительные письма",
        durationMin: 15,
        videos: [
          { title: "Как анализировать вакансии и определить галеру", url: "https://www.youtube.com/watch?v=UW77udyRErk" }
        ],
        steps: [
          {
            title: "Как читать вакансии между строк: «Список желаний» vs Реальность",
            estMin: 4,
            blocks: [
              {
                type: "paragraph",
                text: "Описание вакансии на hh.ru или Habr Career — это портрет «идеального единорога». Не ждите совпадения на 100%: если вы закрываете **60–70% ключевых требований** (Linux, Docker, CI/CD, базовый K8s/Terraform, мониторинг), смело откликайтесь! Остальные 30% специфичных инструментов компании доучиваются уже на работе."
              },
              {
                type: "visual-files",
                title: "Зелёные и красные флаги в описании вакансии",
                variant: "warn",
                rows: [
                  { name: "Чёткий стек, описание продукта и задач команды", note: "Зелёный флаг — компания понимает, кого и зачем ищет", status: "good" },
                  { name: "«DevOps + 1С + заправка картриджей + фронтенд на React»", note: "Красный флаг — ищут «мастера на все руки» за одну зарплату", status: "bad" },
                  { name: "«Семейная атмосфера, переработки в выходные, стрессоустойчивость»", note: "Красный флаг — хаос в процессах и токсичный овертайм без оплаты", status: "bad" },
                  { name: "Прозрачные этапы интервью, менторство/онбординг, ДМС", note: "Зелёный флаг — зрелая инженерная культура", status: "good" }
                ]
              }
            ]
          },
          {
            title: "Где искать вакансии помимо hh.ru",
            estMin: 4,
            blocks: [
              {
                type: "list",
                items: [
                  "**hh.ru** — главный источник объёма; настраивайте поиск по ключевым технологиям (`Docker`, `Kubernetes`, `GitLab CI`, `Terraform`), а не только по слову «DevOps» (иначе пропустите SRE, Platform, Cloud, Инженер эксплуатации).",
                  "**Habr Career & Telegram-каналы с вакансиями** — выше концентрация продуктовых IT-команд и прямой контакт с тимлидами/техрекрутерами.",
                  "**Нетворкинг и рефералки** — рекомендация от действующего сотрудника компании почти гарантированно проносит резюме мимо первичного фильтра ATS прямо к нанимающему менеджеру."
                ]
              }
            ]
          },
          {
            title: "Сопроводительное письмо за 30 секунд (без «воды»)",
            estMin: 4,
            blocks: [
              {
                type: "paragraph",
                text: "Длинное эссе на 4 абзаца никто не читает, но короткое конкретное сопроводительное на **4–5 строк** под стек конкретной вакансии заметно повышает шанс просмотра резюме."
              },
              {
                type: "code",
                lang: "text",
                runnable: false,
                code: "Добрый день! Откликаюсь на позицию DevOps Engineer.\nМой основной стек совпадает с задачами вакансии: Linux, Nginx, Docker/Compose, GitLab CI,\nTerraform + Ansible, Kubernetes (Helm), Prometheus/Grafana + Loki.\n\nИз практики: собрал и задокументировал продакшн-подобную платформу (CI/CD + Trivy + IaC +\nмониторинг и алерты в Telegram) — код и схемы в GitHub: github.com/username/devops-platform.\nБуду рад пообщаться на скрининге, доступен в Telegram: @username."
              },
              {
                type: "case",
                title: "Из практики: как не попасть в спам-фильтр рекрутера",
                text: "Шаблонное письмо «Здравствуйте, меня заинтересовала ваша вакансия, посмотрите резюме» хуже, чем его отсутствие. Всегда меняйте 1–2 акцента под конкретную вакансию: если в ней упор на Kubernetes и Helm — вынесите их на первое место; если на PostgreSQL и Ansible — начните с них."
              }
            ]
          },
          {
            title: "Чеклист отклика",
            estMin: 3,
            blocks: [
              {
                type: "callout",
                variant: "mint",
                title: "Ритм сильного поиска",
                text: "Лучше отправлять по **5–10 качественных целевых откликов каждый будний день утром (9:30–11:30)**, когда рекрутеры открывают свежие отклики, чем кликнуть на 100 случайных вакансий ночью в воскресенье."
              }
            ]
          }
        ]
      },
      {
        id: "m17-l06-game-vacancies",
        kind: "exam",
        category: "Практика-игра · Карьера",
        title: "Практика-игра: Разбери ленту вакансий",
        durationMin: 6,
        passScore: 3,
        questions: [
          {
            q: "[Вакансия 1] Вы совпадаете с требованиями на 70%: знаете Linux, Docker, GitLab CI, Terraform, Prometheus, но не работали с ArgoCD из списка «будет плюсом». Что делать?",
            options: [
              "Закрыть вакансию и ждать ещё полгода, пока не изучите всё на 100%",
              "Откликнуться прямо сейчас, подсветив в сопроводительном сильное совпадение по основным пунктам и готовность быстро освоить ArgoCD",
              "Написать в резюме, что 3 года администрировали ArgoCD"
            ],
            correctIndex: 1,
            explanation: "Совпадение на 60–70% — отличная база для отклика. Блок «будет плюсом» не является жёстким барьером."
          },
          {
            q: "[Вакансия 2] В описании написано: «Ищем DevOps: настройка серверов, CI/CD, поддержка 1С, прокладка витой пары и ремонт принтеров, график ненормированный, оклад по итогам». Ваш вердикт?",
            options: [
              "Идеальная вакансия для старта в DevOps",
              "Явный красный флаг: под вывеской DevOps скрыт эникейщик/сисадмин с хаосом в задачах и риском выгорания — лучше пропустить",
              "Надо соглашаться без вопросов ради записи в трудовой"
            ],
            correctIndex: 1,
            explanation: "Смешение DevOps с ремонтом оргтехники и «ненормированным графиком» говорит о том, что современного DevOps-стека и роста там не будет."
          },
          {
            q: "[Вакансия 3] Какое сопроводительное письмо даст наибольшую конверсию в приглашение на HR-звонок?",
            options: [
              "«Здравствуйте! Рассмотрите моё резюме, пожалуйста.»",
              "Короткое (4–5 строк): совпадение по ключевому стеку вакансии + 1–2 конкретных достижения/ссылка на GitHub + удобный контакт в Telegram",
              "Мотивационное письмо на 2 страницы о том, как вы с детства любите компьютеры"
            ],
            correctIndex: 1,
            explanation: "Рекрутеру нужно за 10 секунд увидеть совпадение стека, доказательство практики и способ быстро с вами связаться."
          },
          {
            q: "[Вакансия 4] В поиске на hh.ru вы вбиваете только «Junior DevOps» и видите мало вакансий. Как правильно расширить воронку?",
            options: [
              "Откликаться на вакансии стоматологов и менеджеров продаж",
              "Искать по технологиям (`Docker`, `Kubernetes`, `Linux`, `GitLab`, `Terraform`) и смежным названиям: DevOps (без приставки Junior), SRE, Инженер сопровождения/эксплуатации, Platform",
              "Сдаться и ждать, пока HR напишут сами"
            ],
            correctIndex: 1,
            explanation: "Многие компании не пишут слово «Junior» в заголовке, но готовы рассматривать сильных кандидатов Junior+ на позиции «DevOps Engineer» или «Инженер эксплуатации»."
          }
        ]
      },
      {
        id: "m17-l07-hr-screening",
        kind: "theory",
        category: "Карьера · Теория",
        title: "Скрининг с HR и зарплатные ожидания",
        durationMin: 14,
        videos: [
          { title: "Скрининг с HR и как отвечать на неудобные вопросы", url: "https://www.youtube.com/watch?v=vFutwFk98eI" }
        ],
        steps: [
          {
            title: "Что реально оценивает HR на 15-минутном звонке",
            estMin: 4,
            blocks: [
              {
                type: "paragraph",
                text: "HR-специалист не пытается завалить вас ядром Linux — его задача убедиться, что вы **адекватный, структурированный в речи кандидат**, ваш опыт совпадает с запросом команды, вы укладываетесь в бюджет роли и не уйдёте через месяц."
              },
              {
                type: "list",
                items: [
                  "**Подготовьте питч «Расскажите о себе» на 90 секунд**: кто вы → с каким стеком работаете → 2 конкретных инженерных результата → почему интересна именно эта команда.",
                  "**Не ругайте прошлых работодателей**: даже если там был хаос, формулируйте нейтрально — «перерос текущие задачи, хочу работать с современным K8s/CI/CD и системным подходом к надёжности».",
                  "**Проверьте базовые детали до звонка**: откройте текст вакансии и сайт компании, чтобы не спрашивать «а чем вообще занимается ваша фирма?»."
                ]
              }
            ]
          },
          {
            title: "Как отвечать на вопрос про зарплатные ожидания",
            estMin: 4,
            blocks: [
              {
                type: "paragraph",
                text: "Вопрос «На какую зарплату вы ориентируетесь?» ставит новичков в ступор. Нельзя говорить «сколько дадите» (выглядит неуверенно и занизит оффер) и нельзя отказываться отвечать агрессивно. Работает спокойный двухшаговый скрипт:"
              },
              {
                type: "code",
                lang: "text",
                runnable: false,
                code: "Шаг 1 (перехват контекста):\n«Чтобы назвать точную цифру, подскажите, какая вилка заложена на эту роль\nи какие ключевые задачи будут в первые полгода?»\n\nШаг 2 (если HR просит назвать первым — даём вилку на руки/net):\n«По моему стеку и задачам я ориентируюсь на вилку 160–190 тыс. руб. на руки,\nитоговую цифру готов обсуждать по результатам техсобеса в зависимости от задач и бенефитов»."
              },
              {
                type: "callout",
                variant: "mint",
                title: "Всегда уточняйте Gross (до налогов) vs Net (на руки)",
                text: "Разница между Gross и Net в РФ составляет 13–15%+. Всегда проговаривайте вслух «на руки» (net), чтобы в день оффера не обнаружить сюрприз."
              }
            ]
          },
          {
            title: "Сильные вопросы, которые стоит задать HR в конце звонка",
            estMin: 3,
            blocks: [
              {
                type: "visual-files",
                title: "Вопросы, показывающие зрелость кандидата",
                variant: "mint",
                rows: [
                  { name: "«Как устроены этапы интервью и когда ждать обратную связь?»", note: "Показывает системность и позволяет планировать воронку", status: "good" },
                  { name: "«Какой состав DevOps-команды и с каким стеком предстоит работать?»", note: "Сразу поймёте, будете ли вы один на 50 разработчиков или в сильной команде", status: "good" },
                  { name: "«Есть ли дежурства (on-call) и как они компенсируются?»", note: "Критично уточнить заранее, до принятия оффера", status: "good" }
                ]
              }
            ]
          },
          {
            title: "Кейс из практики",
            estMin: 3,
            blocks: [
              {
                type: "case",
                title: "Из практики: потерянный оффер из-за молчания",
                text: "Кандидат отлично пообщался с HR, но не спросил сроки ответа и сам пропал. Через 2 недели выяснилось, что рекрутер ушёл в отпуск и передал заявку коллеге. Если обратной связи нет 3–4 рабочих дня — **вежливый follow-up в Telegram** («Добрый день! Хотел уточнить статус по позиции DevOps, буду рад продолжить общение») — абсолютно нормальная и полезная практика."
              }
            ]
          }
        ]
      },
      {
        id: "m17-l08-game-hr-call",
        kind: "exam",
        category: "Практика-игра · Карьера",
        title: "Практика-игра: Звонок от HR",
        durationMin: 6,
        passScore: 3,
        questions: [
          {
            q: "[Звонок 1] HR: «Расскажите коротко о себе». Какой ответ сработает лучше всего?",
            options: [
              "Монолог на 12 минут, начиная со школы и института",
              "Чёткий питч на 90 секунд: ключевой стек (Linux/Docker/CI-CD/IaC/K8s/мониторинг), 2 измеримых инженерных результата и интерес к задачам компании",
              "«Ну, в резюме же всё написано, задавайте вопросы»"
            ],
            correctIndex: 1,
            explanation: "Структурированный 90-секундный рассказ сразу создаёт образ уверенного и комфортного в коммуникации инженера."
          },
          {
            q: "[Звонок 2] HR спрашивает: «Какие у вас зарплатные ожидания?». Как ответить грамотно?",
            options: [
              "«Мне всё равно, сколько предложите, главное — опыт»",
              "Уточнить вилку роли и задачи, затем спокойно назвать рыночную вилку «на руки» с готовностью обсудить итог после техсобеса",
              "«Не скажу, это коммерческая тайна»"
            ],
            correctIndex: 1,
            explanation: "Спокойный разговор о деньгах с указанием вилки «на руки» — признак профессионального подхода."
          },
          {
            q: "[Звонок 3] HR: «Почему вы уходите с текущего места работы?» (там действительно был хаос и конфликты). Что ответить?",
            options: [
              "10 минут жаловаться на глупого начальника и ужасных коллег",
              "Ответить корректно и вперёд: «Закрыл основные задачи на текущем месте, хочу развиваться в команде с современным стеком (K8s, IaC, наблюдаемость) и системными процессами»",
              "Сказать, что вас уволили за прогулы"
            ],
            correctIndex: 1,
            explanation: "Негатив в адрес бывших коллег почти всегда воспринимается как риск токсичности; фокус на росте и задачах работает идеально."
          },
          {
            q: "[Звонок 4] В конце разговора HR спрашивает: «Есть ли у вас вопросы к нам?». Что лучше сделать?",
            options: [
              "Сказать «Нет, всё понятно» и повесить трубку",
              "Задать 2–3 деловых вопроса: про этапы интервью, состав команды, наличие on-call дежурств и ключевые задачи на испытательный срок",
              "Спросить, сколько дней отпуска можно взять на первой неделе"
            ],
            correctIndex: 1,
            explanation: "Точные вопросы про команду, процессы и дежурства показывают вашу заинтересованность и спасают от попадания в проблемный проект."
          }
        ]
      },
      {
        id: "m17-l09-tech-interview",
        kind: "theory",
        category: "Карьера · Теория",
        title: "Техническое собеседование и системный дизайн",
        durationMin: 16,
        videos: [
          { title: "Топ вопросов на техническом собеседовании DevOps", url: "https://www.youtube.com/watch?v=9VyaUkwoLyk" }
        ],
        steps: [
          {
            title: "Из каких блоков состоит техсобес на DevOps",
            estMin: 4,
            blocks: [
              {
                type: "paragraph",
                text: "Сильное техническое собеседование — это не школьный экзамен на зазубривание флагов, а **разговор двух инженеров о том, как работают системы и как их чинить**. Обычно оно длится 60–90 минут и состоит из 4 блоков:"
              },
              {
                type: "visual-files",
                title: "Карта технического интервью",
                variant: "mint",
                rows: [
                  { name: "1. Фундамент: Linux + Сети (20 мин)", note: "Процессы, права, inode, TCP/DNS/TLS, `ss`, `curl`, «что происходит после ввода URL в браузер»", status: "good" },
                  { name: "2. Стек: Docker, CI/CD, IaC, K8s (25 мин)", note: "Multi-stage, Pod lifecycle, Probes, Terraform state, Ansible idempotency, секреты в CI", status: "good" },
                  { name: "3. Траблшутинг-кейс (20 мин)", note: "«Сайт отдаёт 502», «Контейнер в CrashLoopBackOff», «Диск 100%, но файлы удалены»", status: "good" },
                  { name: "4. Мини-системный дизайн (15 мин)", note: "«Спроектируй отказоустойчивый деплой, БД и мониторинг для интернет-магазина»", status: "" }
                ]
              }
            ]
          },
          {
            title: "Как проходить траблшутинг-кейсы (метод мышления вслух)",
            estMin: 5,
            blocks: [
              {
                type: "paragraph",
                text: "Самая грубая ошибка на кейсах — молчать 2 минуты или выпалить первую случайную догадку («наверное, рестартанём сервер!»). Интервьюер оценивает **алгоритм вашего мышления**: идите системно сверху вниз и проговаривайте каждый шаг вслух!"
              },
              {
                type: "list",
                items: [
                  "**Шаг 1 — Уточнить симптомы**: проблема у всех или у одного клиента? Когда началась? Был ли деплой 10 минут назад?",
                  "**Шаг 2 — Локализовать слой**: DNS (`dig`) → сеть/балансировщик (`curl -v`, Nginx error.log, `ss -tulpn`) → приложение (`journalctl`/`kubectl logs`, метрики 5xx/p99) → ресурсы ОС (`df -h`, `df -i`, `free -m`, `uptime`) → зависимости (БД, Redis).",
                  "**Шаг 3 — Сначала стабилизировать прод, потом копать глубоко**: откат плохого релиза / переключение трафика, и только после этого — подробный Postmortem и фикс корневой причины."
                ]
              }
            ]
          },
          {
            title: "Что делать, если вы НЕ знаете ответ на вопрос",
            estMin: 4,
            blocks: [
              {
                type: "case",
                title: "Из практики: честность + инженерная логика бьют «угадывание»",
                text: "Если вы не помните конкретный флаг `iptables` или параметр ядра — **никогда не выдумывайте уверенным тоном** (интервьюер раскусит за секунду и поставит минус за риск для прода). Правильный ответ: *«Точное имя параметра наизусть не помню, но по смыслу он отвечает за X, я бы проверил его в документации/man и протестировал на staging»*. Такой ответ часто засчитывают в плюс!"
              },
              {
                type: "callout",
                variant: "mint",
                title: "Каркас ответа по системному дизайну",
                text: "На задаче «как выкатить сервис в прод» всегда проговаривайте 6 опор: **1) Балансировка и TLS** (Nginx/Ingress), **2) Реплики и Zero-downtime** (2+ пода, probes, rolling update), **3) Отказоустойчивая БД и бэкапы** (Primary+Replica, PITR + тест restore), **4) Секреты и сеть** (UFW/NetworkPolicy, Vault/Secrets), **5) CI/CD + IaC** (воспроизводимость), **6) Observability** (Golden Signals, алерты, логи Loki)."
              }
            ]
          },
          {
            title: "Главный секрет роста между собеседованиями",
            estMin: 3,
            blocks: [
              {
                type: "paragraph",
                text: "Сразу после каждого техсобеса (в течение 15 минут, пока свежа память) выпишите **все вопросы, где вы запнулись**, и вечером разберите их в нашем разделе **«Собесы»** и в лабораторных. Уже к 4-му интервью вы обнаружите, что 80% вопросов повторяются!"
              }
            ]
          }
        ]
      },
      {
        id: "m17-l10-game-tech-chat",
        kind: "exam",
        category: "Практика-игра · Карьера",
        title: "Практика-игра: Собес в чате",
        durationMin: 7,
        passScore: 3,
        questions: [
          {
            q: "[Техлид в чате]: «Прод отдаёт 502 Bad Gateway после свежего деплоя. Твои первые шаги?»",
            options: [
              "«Сразу сделаю `reboot` всего сервера, обычно помогает»",
              "«Сначала оценю масштаб и проверю возможность быстрого отката релиза; параллельно проверю error.log Nginx/Ingress, статус и порт апстрима (`ss -tulpn` / `kubectl get pods` + `kubectl logs --previous`)»",
              "«Напишу разработчикам, чтобы они сами разбирались»"
            ],
            correctIndex: 1,
            explanation: "Системный подход: защита прода (откат) + проверка цепочки Nginx → апстрим/под → логи."
          },
          {
            q: "[Техлид в чате]: «Под в Kubernetes завис в CrashLoopBackOff, а `kubectl logs pod` пустой. Как доберёшься до причины?»",
            options: [
              "«Буду бесконечно удалять под через `kubectl delete pod`, пока не починится»",
              "«Посмотрю `kubectl logs <pod> --previous` (логи упавшего контейнера) и `kubectl describe pod <pod>` (Events, Exit Code 137 = OOMKilled, проваленные пробы)»",
              "«Переустановлю весь кластер Kubernetes»"
            ],
            correctIndex: 1,
            explanation: "`--previous` показывает логи предыдущего упавшего контейнера, а `describe` раскрывает причину завершения (например OOMKilled или ошибку монтирования Secret)."
          },
          {
            q: "[Техлид в чате]: «Вы не помните точный синтаксис редкой директивы в systemd-юните. Как ответите?»",
            options: [
              "Уверенно выдумать несуществующий параметр — вдруг пронесёт",
              "Честно сказать, что точное имя директивы не помню наизусть, объяснить, какой механизм systemd за это отвечает, и как проверю через `man systemd.service` и `systemd-analyze verify`",
              "Сказать «не знаю» и замолчать"
            ],
            correctIndex: 1,
            explanation: "Честность + понимание принципа + знание инструмента проверки — золотой стандарт ответа сильного инженера."
          },
          {
            q: "[Техлид в чате]: «Спроектируй на словах отказоустойчивый запуск веб-приложения с PostgreSQL». Что обязательно упомянуть?",
            options: [
              "Достаточно одного контейнера с приложением и базой внутри одного `Dockerfile`",
              "Несколько реплик приложения за балансировщиком/Ingress с `readinessProbe`, отдельная БД (Primary + Replica + проверенный PITR-бэкап), CI/CD с откатом, метрики Golden Signals + логи и алерты",
              "Просто купить сервер с самым большим CPU и ничего не настраивать"
            ],
            correctIndex: 1,
            explanation: "Отказоустойчивость строится на устранении единых точек отказа (SPOF), проверках готовности, проверенных бэкапах и наблюдаемости."
          }
        ]
      },
      {
        id: "m17-l11-offer-90days",
        kind: "theory",
        category: "Карьера · Теория",
        title: "Оффер, торг по зарплате и первые 90 дней",
        durationMin: 15,
        videos: [
          { title: "Посмотри это видео до выхода на работу (оффер и первые 90 дней)", url: "https://www.youtube.com/watch?v=UNnpQ75irwQ" }
        ],
        steps: [
          {
            title: "Как оценивать оффер (не только цифру в заголовке)",
            estMin: 4,
            blocks: [
              {
                type: "paragraph",
                text: "Получив оффер, не отвечайте «согласен!» в первую же минуту — возьмите **24–48 часов** на спокойное изучение деталей. Внимательно проверьте все условия в письменном оффере:"
              },
              {
                type: "visual-files",
                title: "Чеклист проверки оффера",
                variant: "mint",
                rows: [
                  { name: "Зарплата на испытательный и после", note: "Уточните Gross/Net, размер премии (гарантированная или «на усмотрение») и периодичность пересмотра", status: "good" },
                  { name: "Оформление и формат работы", note: "ТК РФ / ГПХ / ИП, полная удалёнка или гибрид, выдача рабочего ноутбука", status: "" },
                  { name: "Дежурства (On-call) и переработки", note: "Как часто дежурства, сколько длится смена, как оплачиваются ночные вызовы", status: "good" },
                  { name: "Команда, стек и ментор", note: "Есть ли у кого учиться и зафиксированы ли цели на испытательный срок", status: "good" }
                ]
              }
            ]
          },
          {
            title: "Как торговаться по зарплате спокойно и конструктивно",
            estMin: 4,
            blocks: [
              {
                type: "paragraph",
                text: "В IT торг по офферу — абсолютно нормальный деловой процесс: компании почти никогда не отзывают оффер из-за вежливого встречного предложения, и часто в бюджете заложен люфт **10–15%**."
              },
              {
                type: "code",
                lang: "text",
                runnable: false,
                code: "Скрипт конструктивного торга:\n«Большое спасибо за оффер! Мне очень понравилась команда и задачи по Kubernetes и наблюдаемости,\nя действительно хочу присоединиться к вам.\n\nПо рынку и с учётом параллельного процесса мой целевой ориентир — 185 000 руб. на руки.\nЕсть ли возможность приблизиться к этой цифре сейчас или письменно зафиксировать\nпересмотр до неё по итогам успешного прохождения испытательного срока?»"
              },
              {
                type: "callout",
                variant: "mint",
                title: "Главный рычаг в переговорах — второй параллельный финал",
                text: "Не останавливайте собеседования, пока не подпишете оффер. Наличие второго предложения снимает страх отказа и позволяет вести переговоры спокойно и аргументированно."
              }
            ]
          },
          {
            title: "План «Первые 90 дней»: как блестяще пройти испытательный срок",
            estMin: 4,
            blocks: [
              {
                type: "list",
                items: [
                  "**Дни 1–30 (Контекст и доверие)**: получите все доступы, изучите текущую архитектуру, алерты, процедуры отката и бэкапов. Закройте 3–5 небольших безопасных задач и **допишите/обновите документацию онбординга** — команды обожают новичков, которые улучшают доки!",
                  "**Дни 31–60 (Самостоятельность)**: берите полноценные тикеты по CI/CD, IaC и мониторингу; всегда тестируйте изменения на staging и просите код-ревью у старших коллег; договоритесь с тимлидом о короткой сверке прогресса на середине испытательного (1-on-1).",
                  "**Дни 61–90 (Инициатива и результат)**: предложите и доведите до конца одно заметное улучшение (например, ускорить CI-сборку, починить шумный алерт, автоматизировать проверку бэкапов) — с измеримым эффектом к финальной встрече."
                ]
              }
            ]
          },
          {
            title: "Главная ошибка новичков в первую неделю",
            estMin: 3,
            blocks: [
              {
                type: "case",
                title: "Из практики: «синдром революционера» на испытательном",
                text: "Новичок приходит в команду, видит неидеальный старый Ansible и заявляет: «У вас тут всё легаси, я за выходные всё перепишу на Terraform + ArgoCD!». Почти всегда за старым решением стоят скрытые бизнес-ограничения и история инцидентов. Сначала **поймите, почему система устроена именно так**, завоюйте доверие аккуратными PR — и только потом предлагайте поэтапные улучшения."
              }
            ]
          }
        ]
      },
      {
        id: "m17-l12-game-offer-probation",
        kind: "exam",
        category: "Практика-игра · Карьера",
        title: "Практика-игра: Торг и испытательный срок",
        durationMin: 6,
        passScore: 3,
        questions: [
          {
            q: "[Ситуация 1] Вам прислали оффер на 15% ниже вашей цели, но команда и задачи отличные. Как действовать?",
            options: [
              "Молча отклонить оффер и заблокировать HR",
              "Поблагодарить, взять 24 часа на изучение, затем вежливо озвучить целевую цифру с аргументацией (либо предложить зафиксировать пересмотр после испытательного)",
              "Агрессивно потребовать увеличить сумму в два раза"
            ],
            correctIndex: 1,
            explanation: "Вежливый, аргументированный торг — стандартная практика на IT-рынке, которая часто приносит +10–15% к стартовому предложению."
          },
          {
            q: "[Ситуация 2] В тексте оффера указано: «Оклад 180 000 руб.», но не написано Gross или Net, и ничего нет про дежурства. Что сделать до подписания?",
            options: [
              "Ничего не спрашивать — как-нибудь потом разберёмся",
              "Письменно уточнить у HR: сумма указана до или после налогов (Gross/Net), и какие условия по on-call дежурствам",
              "Подписать, а в первый день потребовать доплату"
            ],
            correctIndex: 1,
            explanation: "Все финансовые условия и режим дежурств фиксируются до выхода на работу, чтобы избежать конфликтов в первый же месяц."
          },
          {
            q: "[Ситуация 3] Первая неделя на новом месте: вы заметили, что документация по локальному запуску устарела, а в CI есть мелкий баг. Ваши действия?",
            options: [
              "Молча переписать весь продакшн Terraform на свой вкус без согласования",
              "Изучить текущую архитектуру и процессы отката, аккуратно обновить документацию онбординга и предложить небольшой безопасный PR на ревью команде",
              "Сидеть и ждать, пока тимлид будет расписывать каждую команду"
            ],
            correctIndex: 1,
            explanation: "Аккуратные безопасные PR и обновление документации быстрее всего формируют репутацию надёжного инженера."
          },
          {
            q: "[Ситуация 4] На 45-й день испытательного срока вы не до конца уверены, доволен ли тимлид вашей работой. Как поступить?",
            options: [
              "Ждать 90-го дня в надежде, что всё пройдёт само",
              "Инициировать короткий 1-on-1 с тимлидом: подвести итоги сделанных задач, запросить честный фидбек и сверить ожидания на оставшуюся половину срока",
              "Сразу начать искать новую работу, никому ничего не сказав"
            ],
            correctIndex: 1,
            explanation: "Промежуточная сверка ожиданий на экваторе испытательного срока устраняет риск неприятных сюрпризов и показывает высокую зрелость."
          }
        ]
      }
    ]
  }
];
