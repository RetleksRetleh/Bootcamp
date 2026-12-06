// DevOps Bootcamp — Modules 04 (Networking), 05 (Nginx), 06 (Git)
// Complete 45-item curriculum compatible with DevOpsSimulator

window.BOOTCAMP_M04_M06 = [
  // ==================== MODULE 04: СЕТИ: ДИАГНОСТИКА (17 items) ====================
  {
    id: "m04",
    num: "04",
    title: "Сети: диагностика",
    interviewTopic: "Сети",
    lessons: [
      // 1. [theory]
      {
        id: "m04-l01-net-basics",
        kind: "theory",
        category: "Сети · Теория",
        title: "Сетевые основы: IP, подсети, TCP/UDP, порты",
        durationMin: 18,
        videos: [
          { title: "ВСЁ ЧТО НАДО ЗНАТЬ ПРО СЕТИ", url: "https://www.youtube.com/watch?v=a55ecIWIkVc" }
        ],
        steps: [
          {
            title: "Зачем DevOps-инженеру глубоко понимать сети",
            estMin: 3,
            blocks: [
              { type: "paragraph", text: "Большинство инцидентов в продакшне начинается с фразы: «Сервис поднялся, в логах ошибок нет, но до него не достучаться». В этот момент бесполезно перезагружать сервер — нужно точно понимать, как пакет проходит путь от клиента через DNS, маршрутизатор, файрвол и TCP-сокет до процесса." },
              { type: "case", title: "Из практики: потерянный трафик в Kubernetes", text: "Команда развернула новый сервис оплаты в облачном кластере. Внутри контейнера `curl localhost:8080` отвечал `200 OK`, а снаружи запросы отваливались по таймауту. Причина оказалась элементарной: в маске подсети Security Group указали `/32` вместо `/24`, отрезав все соседние ноды." },
              {
                type: "list",
                items: [
                  "**IPv4-адрес и маска CIDR** определяют, кто находится в одной локальной сети, а куда пакет нужно отправлять через шлюз (gateway);",
                  "**TCP и UDP** задают правила доставки на транспортном уровне — с гарантией и рукопожатием или без задержек;",
                  "**Порты (0–65535)** позволяют на одном IP-адресе одновременно запускать SSH, Nginx, PostgreSQL и десятки микросервисов."
                ]
              }
            ]
          },
          {
            title: "IPv4 и математика подсетей CIDR",
            estMin: 5,
            blocks: [
              { type: "paragraph", text: "Адрес IPv4 — это 32 бита, записанные как 4 десятичных числа (октета) от `0` до `255`, например `10.20.1.15`. Но сам по себе IP ничего не говорит о размере сети — для этого рядом пишут префикс **CIDR** через слэш, например `10.20.1.0/24`." },
              { type: "paragraph", text: "Число после `/` показывает, сколько старших бит фиксировано под **адрес сети**. Оставшиеся `32 - префикс` бит отданы под адреса устройств. Из общего количества `2^(32 - N)` всегда вычитают 2 служебных адреса: самый первый (адрес самой сети) и самый последний (**broadcast** — широковещательный)." },
              {
                type: "visual-files",
                title: "Шпаргалка DevOps по популярным маскам CIDR",
                variant: "mint",
                rows: [
                  { name: "/24 (255.255.255.0)", note: "2^8 = 256 адресов → 254 хоста (стандарт офисной или облачной подсети)", status: "good" },
                  { name: "/25 (255.255.255.128)", note: "2^7 = 128 адресов → 126 хостов (половина /24: .0–.127 и .128–.255)", status: "" },
                  { name: "/26 (255.255.255.192)", note: "2^6 = 64 адреса → 62 хоста (удобно для сегментации VPC)", status: "" },
                  { name: "/28 (255.255.255.240)", note: "2^4 = 16 адресов → 14 хостов (подсеть под балансировщики/БД)", status: "" },
                  { name: "/30 (255.255.255.252)", note: "2^2 = 4 адреса → 2 хоста (линк точка-точка между роутерами)", status: "" },
                  { name: "/32 (255.255.255.255)", note: "Ровно 1 IP-адрес (используется в правилах файрвола для одного хоста)", status: "good" }
                ]
              },
              { type: "callout", variant: "warn", title: "Облачный нюанс (AWS / GCP / Yandex Cloud)", text: "В облачных VPC провайдер часто резервирует не 2, а 3–5 адресов в каждой подсети (сеть, шлюз, внутренний DNS, broadcast). Поэтому в `/28` реально доступно не 14, а 11–13 адресов под ВМ." }
            ]
          },
          {
            title: "TCP против UDP: надёжность или скорость",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "**TCP** — протокол с установлением соединения. Прежде чем передать хотя бы байт HTTP-запроса, клиент и сервер выполняют **тройное рукопожатие (3-way handshake)**: клиент шлёт `SYN`, сервер отвечает `SYN-ACK`, клиент подтверждает `ACK`. Если пакет потеряется в пути, TCP автоматически перешлёт его и восстановит порядок." },
              { type: "paragraph", text: "**UDP** — «отправил и забыл». Никакого рукопожатия, никаких повторов и контроля порядка, но минимальная задержка. Его используют там, где старый пакет уже не нужен (звонки, видеостриминг) или запрос помещается в один пакет (DNS-запросы, WireGuard VPN, QUIC / HTTP/3)." },
              {
                type: "visual-files",
                title: "Сравнение TCP и UDP на практике",
                variant: "mint",
                rows: [
                  { name: "TCP", note: "HTTP/HTTPS, SSH, PostgreSQL, Redis, gRPC — гарантированная доставка", status: "good" },
                  { name: "UDP", note: "DNS (53), NTP (123), WireGuard (51820), HTTP/3 QUIC (443/udp)", status: "" }
                ]
              }
            ]
          },
          {
            title: "Порты и как увидеть их на живом сервере",
            estMin: 3,
            blocks: [
              { type: "paragraph", text: "IP-адрес приводит пакет к серверу, а **порт** (число от `1` до `65535`) указывает конкретному процессу, кому этот пакет предназначен. Порты `1–1023` называются привилегированными (well-known): `22` — SSH, `53` — DNS, `80` — HTTP, `443` — HTTPS. Диапазон `32768–60999` Linux обычно выдаёт клиентам как временные (**ephemeral**) порты для исходящих соединений." },
              { type: "code", lang: "bash", code: "ss -tulpn" },
              { type: "paragraph", text: "Команда `ss -tulpn` мгновенно показывает все TCP (`-t`) и UDP (`-u`) сокеты в состоянии `LISTEN` (`-l`) с именами процессов (`-p`) и числовыми портами без DNS-задержек (`-n`)." }
            ]
          },
          {
            title: "Словарик урока",
            estMin: 3,
            blocks: [
              {
                type: "glossary",
                items: [
                  { term: "CIDR", desc: "Бесклассовая адресация вида `IP/префикс` (например `10.0.1.0/24`), задающая границы подсети." },
                  { term: "Broadcast", desc: "Последний адрес подсети, пакет на который получают все хосты данного сегмента." },
                  { term: "3-way Handshake", desc: "Установка TCP-соединения в три шага: `SYN` → `SYN-ACK` → `ACK`." },
                  { term: "Ephemeral Port", desc: "Временный локальный порт, который ОС автоматически выделяет клиентскому процессу при исходящем подключении." }
                ]
              }
            ]
          }
        ]
      },

      // 2. [exam] Тренажёр подсетей (5 CIDR calculation questions)
      {
        id: "m04-l02-cidr-trainer",
        kind: "exam",
        category: "Тренажёр · Сети",
        title: "Тренажёр подсетей",
        durationMin: 7,
        passScore: 4,
        questions: [
          {
            q: "Сколько адресов доступно для назначения хостам в подсети `192.168.10.0/24`?",
            options: ["254 хоста", "256 хостов", "255 хостов", "126 хостов"],
            correctIndex: 0,
            explanation: "В `/24` под хосты остаётся `32 - 24 = 8` бит → `2^8 = 256` адресов. Минус адрес сети `.0` и broadcast `.255` = **254 хоста**."
          },
          {
            q: "Какой broadcast-адрес у подсети `10.0.5.0/26`?",
            options: ["10.0.5.63", "10.0.5.64", "10.0.5.127", "10.0.5.255"],
            correctIndex: 0,
            explanation: "Размер `/26` равен `2^(32-26) = 64` адресам: от `.0` до `.63`. Последний адрес `.63` — это broadcast."
          },
          {
            q: "Какую минимальную маску CIDR нужно выбрать, чтобы разместить 50 серверов в одной подсети?",
            options: ["/26 (62 хоста)", "/27 (30 хостов)", "/28 (14 хостов)", "/25 (126 хостов)"],
            correctIndex: 0,
            explanation: "`/27` вмещает только 30 хостов (мало), а `/26` даёт 62 хоста — это минимальный подходящий блок."
          },
          {
            q: "Принадлежат ли адреса `172.16.4.120` и `172.16.4.135` одной подсети `/25`?",
            options: ["Нет: первый в .0/25 (.0–.127), второй в .128/25 (.128–.255)", "Да, обе в одной подсети .0/25", "Да, потому что первые три октета совпадают", "Нельзя определить без DNS"],
            correctIndex: 0,
            explanation: "Маска `/25` делит последний октет ровно пополам: `0..127` и `128..255`. Значит `.120` и `.135` находятся в разных подсетях и общаются только через маршрутизатор."
          },
          {
            q: "Что означает запись `203.0.113.42/32` в правиле Security Group облачного провайдера?",
            options: ["Разрешить доступ ровно с одного конкретного IP-адреса 203.0.113.42", "Разрешить доступ со всего интернета", "Разрешить доступ с 32 соседних серверов", "Запретить маршрутизацию по умолчанию"],
            correctIndex: 0,
            explanation: "Префикс `/32` фиксирует все 32 бита адреса (`2^0 = 1` IP). Для всего интернета используется `0.0.0.0/0`."
          }
        ]
      },

      // 3. [theory] NAT и приватные адреса
      {
        id: "m04-l03-nat-private",
        kind: "theory",
        category: "Сети · Теория",
        title: "NAT и приватные адреса",
        durationMin: 15,
        videos: [
          { title: "ВСЕ ЧТО НАДО ЗНАТЬ ПРО СЕТИ ЧАСТЬ 2", url: "https://www.youtube.com/watch?v=ylfaQfnF-wM" }
        ],
        steps: [
          {
            title: "Почему IPv4-адресов на всех не хватило и зачем нужен RFC 1918",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "Всего в IPv4 существует около 4,3 миллиарда адресов — меньше, чем смартфонов и серверов на планете. Чтобы не раздавать дефицитные публичные IP каждой виртуальной машине, стандартом **RFC 1918** выделили три приватных диапазона. Эти адреса не маршрутизируются в публичном интернете и могут свободно повторяться внутри разных компаний и VPC." },
              {
                type: "visual-files",
                title: "Приватные диапазоны RFC 1918 и служебные адреса",
                variant: "mint",
                rows: [
                  { name: "10.0.0.0/8", note: "16,7 млн адресов — главный стандарт для облачных VPC и Kubernetes", status: "good" },
                  { name: "172.16.0.0/12", note: "172.16.0.0 – 172.31.255.255 — часто использует Docker по умолчанию", status: "" },
                  { name: "192.168.0.0/16", note: "Домашние роутеры и небольшие офисные локальные сети", status: "" },
                  { name: "127.0.0.0/8 (127.0.0.1)", note: "Loopback — трафик вообще не выходит за пределы самого хоста", status: "" }
                ]
              }
            ]
          },
          {
            title: "SNAT и DNAT: как приватный сервер ходит в интернет и принимает трафик",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "**NAT (Network Address Translation)** — это подмена IP-адресов и портов в заголовках пакетов на границе сети (роутере, NAT Gateway или `iptables`). Различают два направления:" },
              {
                type: "list",
                items: [
                  "**SNAT (Source NAT / Masquerade):** подменяет адрес *отправителя*. Когда сервер `10.0.1.25` скачивает пакеты `apt update`, NAT-шлюз меняет source IP на свой публичный `198.51.100.10`, запоминает соответствие в таблице `conntrack` и возвращает ответ ровно тому серверу.",
                  "**DNAT (Destination NAT / Port Forwarding):** подменяет адрес *получателя*. Клиент стучится на публичный `198.51.100.10:443`, а балансировщик или роутер перенаправляет пакет на внутренний `10.0.1.15:8443`."
                ]
              },
              { type: "case", title: "Из практики: конфликт сетей Docker и офисного VPN", text: "Инженер подключился к корпоративному VPN, в котором использовалась сеть `172.17.0.0/16`, и внезапно потерял доступ к части прод-серверов. Виновником оказался локальный мост `docker0`, который по умолчанию тоже занимает `172.17.0.1/16`! Решение — переопределить `bip` в `/etc/docker/daemon.json`." }
            ]
          },
          {
            title: "127.0.0.1 против 0.0.0.0: самая частая ошибка при деплое",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "У каждого Linux-сервера минимум два сетевых интерфейса: виртуальный `lo` (`127.0.0.1`) и реальный сетевой интерфейс `eth0`/`ens3` (например `10.0.1.15`). Когда приложение запускается с привязкой (**bind**) к `127.0.0.1:8080`, ядро принимает соединения только с этой же машины." },
              { type: "paragraph", text: "Привязка к **`0.0.0.0:8080`** означает «слушать порт 8080 на **всех** сетевых интерфейсах хоста». Это безопасно для публичного веб-сервера или контейнера за файрволом, но опасно для PostgreSQL или Redis, если сервер имеет белый IP и не закрыт UFW!" },
              { type: "code", lang: "bash", code: "ss -tulpn" },
              { type: "callout", variant: "mint", title: "Золотое правило bind-адресов", text: "Базы данных и внутренние кэши (PostgreSQL, Redis), если они живут на том же сервере, что и приложение, держите на `127.0.0.1`. Если они на отдельном сервере — привязывайте к приватному IP (`10.0.2.20`) и закрывайте файрволом." }
            ]
          },
          {
            title: "Словарик урока",
            estMin: 3,
            blocks: [
              {
                type: "glossary",
                items: [
                  { term: "RFC 1918", desc: "Стандарт, закрепляющий приватные IPv4-диапазоны `10/8`, `172.16/12` и `192.168/16`." },
                  { term: "SNAT / DNAT", desc: "Подмена IP источника (выход наружу через шлюз) или получателя (проброс портов внутрь сети)." },
                  { term: "Loopback (127.0.0.1)", desc: "Локальный виртуальный интерфейс для связи процессов внутри одного хоста." },
                  { term: "0.0.0.0", desc: "Специальный адрес привязки «все доступные IPv4-интерфейсы машины»." }
                ]
              }
            ]
          }
        ]
      },

      // 4. [practice] Практика: карта сети
      {
        id: "m04-l04-practice-netmap",
        kind: "practice",
        category: "Практика · Сети",
        title: "Практика: карта сети",
        durationMin: 7,
        lab: {
          goal: "Составить сетевую карту сервера: определить интерфейсы слушающих сервисов и приватный IP базы данных.",
          briefing: "Вы приняли новый узел `edge-gw-01` и должны задокументировать его сетевые связи.\n\n1. Посмотрите слушающие сокеты командой `ss -tulpn` и обратите внимание, на каком адресе слушает `api`.\n2. Узнайте приватный IP базы данных `db.internal` через `dig +short db.internal`.\n3. Сохраните сетевую карту в `/home/devops/netmap.txt` с двумя строками: `api=127.0.0.1:8080` и `db=10.10.2.20`.",
          hints: [
            "`ss -tulpn` покажет `127.0.0.1:8080` для `api`",
            "`dig +short db.internal` вернёт `10.10.2.20`",
            "`echo \"api=127.0.0.1:8080\\ndb=10.10.2.20\" > /home/devops/netmap.txt`"
          ],
          solution: "ss -tulpn\ndig +short db.internal\necho \"api=127.0.0.1:8080\\ndb=10.10.2.20\" > /home/devops/netmap.txt",
          envSpec: {
            hostname: "edge-gw-01",
            initialCwd: "/home/devops",
            initialFiles: {
              "/etc/hosts": "127.0.0.1 localhost\n10.10.1.15 api.internal"
            },
            dns: {
              "localhost": "127.0.0.1",
              "api.internal": "10.10.1.15",
              "db.internal": "10.10.2.20",
              "cache.internal": "10.10.2.25"
            },
            services: {
              nginx: { active: true, enabled: true, port: 80, bind: "0.0.0.0", desc: "Nginx Edge" },
              api: { active: true, enabled: true, port: 8080, bind: "127.0.0.1", desc: "Backend API" },
              metrics: { active: true, enabled: true, port: 9100, bind: "127.0.0.1", desc: "Node Exporter" }
            }
          },
          checks: [
            { label: "Проверены слушающие сокеты (ss) и DNS (dig)", check: (e) => e.history.some((c) => c.startsWith("ss")) && e.history.some((c) => c.includes("dig")) },
            { label: "В /home/devops/netmap.txt записано api=127.0.0.1:8080", check: (e) => (e.files["/home/devops/netmap.txt"] || "").includes("api=127.0.0.1:8080") },
            { label: "В /home/devops/netmap.txt записано db=10.10.2.20", check: (e) => (e.files["/home/devops/netmap.txt"] || "").includes("db=10.10.2.20") }
          ]
        }
      },

      // 5. [theory] Модель OSI и стек TCP/IP
      {
        id: "m04-l05-osi-tcpip",
        kind: "theory",
        category: "Сети · Теория",
        title: "Модель OSI и стек TCP/IP",
        durationMin: 14,
        steps: [
          {
            title: "Зачем учить модель OSI, если в жизни работает TCP/IP",
            estMin: 3,
            blocks: [
              { type: "paragraph", text: "Семиуровневая модель **OSI** — это не код в ядре Linux, а общий словарь инженеров всего мира. Когда коллега в чате пишет «проблема на L3, не доходит маршрут» или «поставим L7-балансировщик перед кластером», он мгновенно сужает область поиска неисправности." },
              { type: "paragraph", text: "В реальном интернете используется более компактный 4-уровневый стек **TCP/IP**, но нумерация уровней в речи, документации облаков и на собеседованиях почти всегда берётся именно из OSI: **L2, L3, L4 и L7**." }
            ]
          },
          {
            title: "Четыре главных уровня для DevOps: L2, L3, L4, L7",
            estMin: 5,
            blocks: [
              {
                type: "visual-files",
                title: "Карта протоколов и инструментов по уровням OSI",
                variant: "mint",
                rows: [
                  { name: "L7 · Прикладной", note: "HTTP/HTTPS, DNS, SSH, gRPC · Nginx, curl, dig, Ingress", status: "good" },
                  { name: "L4 · Транспортный", note: "TCP, UDP, порты · ss, netfilter, AWS NLB / L4 LB", status: "good" },
                  { name: "L3 · Сетевой", note: "IPv4/IPv6, ICMP, BGP, маршруты · ping, traceroute, ip route", status: "" },
                  { name: "L2 · Канальный", note: "Ethernet, MAC-адреса, ARP, VLAN · коммутаторы (свичи)", status: "" }
                ]
              },
              { type: "paragraph", text: "Каждый уровень оборачивает данные верхнего уровня в свой заголовок (**инкапсуляция**): HTTP-запрос (L7) кладётся в TCP-сегмент с портами (L4), тот — в IP-пакет с IP-адресами (L3), а тот — в Ethernet-кадр с MAC-адресами (L2)." },
              { type: "callout", variant: "mint", title: "Алгоритм диагностики снизу вверх", text: "Если не открывается сайт, проверяйте послойно: есть ли маршрут (`ping`/`traceroute` — L3) → слушает ли порт (`ss` — L4) → что возвращает HTTP (`curl -I` — L7)." }
            ]
          },
          {
            title: "L4 против L7 балансировки нагрузки",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "Один из любимых вопросов на собеседованиях DevOps: в чём разница между **L4** и **L7** балансировщиками (например, AWS NLB vs ALB или Nginx stream vs http)?" },
              {
                type: "list",
                items: [
                  "**L4-балансировщик** видит только IP и TCP/UDP-порт. Он не расшифровывает TLS и не читает URL, поэтому работает на колоссальных скоростях (миллионы пакетов в секунду) и подходит для любого TCP-трафика (БД, gRPC, MQTT).",
                  "**L7-балансировщик** (Nginx, HAProxy, Envoy, Ingress) завершает TLS, читает HTTP-метод, `Host`, путь `/api` и куки. Он умеет роутить `/api` на один сервис, `/static` на другой, делать rate-limit и добавлять заголовки `X-Forwarded-For`."
                ]
              },
              { type: "case", title: "Из практики: gRPC за балансировщиком L4", text: "Команда перевела микросервисы на gRPC поверх HTTP/2, и нагрузка неожиданно перестала распределяться — все запросы шли на один под из десяти! Причина: HTTP/2 держит одно долгоживущее TCP-соединение, а L4-балансировщик балансирует именно *соединения*, а не отдельные запросы. Переход на L7-балансировку (Envoy/Nginx gRPC) решил проблему за 10 минут." }
            ]
          },
          {
            title: "Словарик урока",
            estMin: 2,
            blocks: [
              {
                type: "glossary",
                items: [
                  { term: "Инкапсуляция", desc: "Последовательная упаковка данных в заголовки протоколов от L7 вниз к L2 перед отправкой в сеть." },
                  { term: "ARP", desc: "Протокол определения MAC-адреса (L2) по известному IP-адресу (L3) внутри локального сегмента." },
                  { term: "L4 Load Balancer", desc: "Балансировщик транспортного уровня, распределяющий TCP/UDP-соединения без анализа содержимого." },
                  { term: "L7 Load Balancer", desc: "Балансировщик прикладного уровня, принимающий решения по URL, заголовкам HTTP, Host и cookies." }
                ]
              }
            ]
          }
        ]
      },

      // 6. [exam] Разложите по уровням (5 OSI layer mapping questions)
      {
        id: "m04-l06-osi-trainer",
        kind: "exam",
        category: "Тренажёр · Сети",
        title: "Разложите по уровням",
        durationMin: 6,
        passScore: 4,
        questions: [
          {
            q: "На каком уровне модели OSI работают MAC-адреса, Ethernet-кадры и VLAN?",
            options: ["L2 — Канальный", "L3 — Сетевой", "L4 — Транспортный", "L7 — Прикладной"],
            correctIndex: 0,
            explanation: "Ethernet, коммутаторы, MAC-адреса и теги VLAN относятся к канальному уровню (L2)."
          },
          {
            q: "К какому уровню относятся IP-адресация, таблицы маршрутизации и протокол ICMP (`ping`)?",
            options: ["L3 — Сетевой", "L2 — Канальный", "L4 — Транспортный", "L5 — Сеансовый"],
            correctIndex: 0,
            explanation: "Маршрутизация пакетов между сетями и диагностический ICMP работают на сетевом уровне (L3)."
          },
          {
            q: "На каком уровне работают TCP-порты, 3-way handshake и UDP-датаграммы?",
            options: ["L4 — Транспортный", "L3 — Сетевой", "L7 — Прикладной", "L1 — Физический"],
            correctIndex: 0,
            explanation: "TCP и UDP с номерами портов живут на транспортном уровне (L4)."
          },
          {
            q: "Nginx направляет запросы с путём `/api/v2` на один upstream, а с `/static/` — на другой. На каком уровне принимается это решение?",
            options: ["L7 — Прикладной", "L4 — Транспортный", "L3 — Сетевой", "L2 — Канальный"],
            correctIndex: 0,
            explanation: "Разбор HTTP-путей, заголовков `Host` и методов — это работа прикладного уровня (L7)."
          },
          {
            q: "Какой тип балансировщика нужен, если требуется распределять HTTP/2 (gRPC) запросы внутри одного долгоживущего TCP-соединения?",
            options: ["L7-балансировщик, понимающий мультиплексирование HTTP/2", "L4-балансировщик по IP и порту", "L2-коммутатор по MAC-адресам", "Обычный DNS без прокси"],
            correctIndex: 0,
            explanation: "L4 видит только одно TCP-соединение и привяжет весь поток к одному бэкенду. Распределять отдельные HTTP/2-потоки умеет только L7-балансировщик."
          }
        ]
      },

      // 7. [theory] Диагностика сети: ping, traceroute, ss, curl
      {
        id: "m04-l07-net-diag",
        kind: "theory",
        category: "Сети · Теория",
        title: "Диагностика сети: ping, traceroute, ss, curl",
        durationMin: 16,
        videos: [
          { title: "ДИАГНОСТИКА СЕТИ В LINUX", url: "https://www.youtube.com/watch?v=qsKiA35prDs" }
        ],
        steps: [
          {
            title: "Чек-лист первой минуты при сетевом инциденте",
            estMin: 3,
            blocks: [
              { type: "paragraph", text: "Когда мониторинг кричит «сервис недоступен», не тыкайте команды вразброс. Четыре базовые утилиты — **`ping`**, **`traceroute`**, **`ss`** и **`curl`** — позволяют за 30 секунд локализовать проблему с точностью до конкретного узла и порта." },
              {
                type: "visual-files",
                title: "Какая утилита на какой вопрос отвечает",
                variant: "mint",
                rows: [
                  { name: "ping <host>", note: "Резолвится ли имя и доходят ли ICMP-пакеты (RTT, потери)?", status: "" },
                  { name: "traceroute <host>", note: "На каком именно промежуточном роутере обрывается путь?", status: "" },
                  { name: "ss -tulpn", note: "Слушает ли нужный процесс нужный порт и на каком IP (0.0.0.0 vs 127.0.0.1)?", status: "good" },
                  { name: "curl -I <url>", note: "Что реально возвращает веб-сервер: 200, 301, 403, 502 или timeout?", status: "good" }
                ]
              }
            ]
          },
          {
            title: "ping и traceroute: проверка L3-связности и маршрута",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "`ping` отправляет ICMP Echo Request и замеряет время отклика (**RTT** в миллисекундах) и процент потерь. Если `ping` пишет `Temporary failure in name resolution` — проблема вообще не в маршруте, а в DNS! Если `ping` не отвечает, не торопитесь с выводами: многие облачные файрволы намеренно блокируют ICMP, оставляя TCP 80/443 открытыми." },
              { type: "paragraph", text: "`traceroute` последовательно увеличивает поле **TTL** (Time To Live) пакета от 1 до 30, заставляя каждый маршрутизатор по пути представиться. Так сразу видно, ушёл ли пакет дальше локального шлюза." },
              { type: "code", lang: "bash", code: "ping api.internal\ntraceroute api.internal" }
            ]
          },
          {
            title: "ss и curl: проверка портов и HTTP-ответа",
            estMin: 5,
            blocks: [
              { type: "paragraph", text: "В современных дистрибутивах Linux устаревший `netstat` заменён на быстрый **`ss`** (Socket Statistics). Помимо `ss -tulpn` (слушающие порты), в бою часто смотрят `ss -s` (общая статистика сокетов, включая `TIME-WAIT`) и `ss -tan` (все активные TCP-сессии)." },
              { type: "paragraph", text: "`curl` — швейцарский нож для проверки HTTP/HTTPS прямо из терминала без браузера. Флаг `-I` запрашивает только заголовки (HEAD), `-v` показывает весь цикл (DNS, TCP, TLS-сертификат, заголовки), а `-s` скрывает прогресс-бар в скриптах." },
              { type: "code", lang: "bash", code: "ss -tulpn\ncurl -I http://localhost" },
              { type: "case", title: "Из практики: Connection refused против Connection timed out", text: "Это два совершенно разных диагноза! **`Connection refused`** (TCP RST) приходит мгновенно — пакет ДОШЁЛ до сервера, файрвол его пропустил, но на этом порту никто не слушает (процесс упал или слушает 127.0.0.1). **`Connection timed out`** — пакет молча съел файрвол (`DROP`) или нет обратного маршрута." }
            ]
          },
          {
            title: "Словарик урока",
            estMin: 4,
            blocks: [
              {
                type: "glossary",
                items: [
                  { term: "RTT (Round-Trip Time)", desc: "Время прохождения пакета от клиента до сервера и обратно в миллисекундах." },
                  { term: "TTL (IP)", desc: "Счётчик переходов (hops) в IP-пакете; уменьшается на 1 на каждом маршрутизаторе, защищая сеть от зацикливания." },
                  { term: "Connection refused", desc: "Мгновенный отказ (TCP RST): сервер доступен, но нужный порт закрыт процессом." },
                  { term: "Connection timed out", desc: "Ответа нет вообще: пакет отброшен файрволом (DROP) или потерян на маршруте." }
                ]
              }
            ]
          }
        ]
      },

      // 8. [practice] Практика: сетевая диагностика
      {
        id: "m04-l08-practice-diag",
        kind: "practice",
        category: "Практика · Сети",
        title: "Практика: сетевая диагностика",
        durationMin: 8,
        lab: {
          goal: "Выполнить пошаговую диагностику сервиса `payments.internal` от L3 до L7 и сохранить HTTP-заголовки в файл.",
          briefing: "Дежурный разработчик сомневается, доходит ли трафик с `app-node-03` до платёжного сервиса `payments.internal`.\n\n1. Проверьте L3-связность и маршрут: `ping payments.internal` и `traceroute payments.internal`.\n2. Проверьте открытые порты на узле командой `ss -tulpn`.\n3. Снимите HTTP-заголовки и сохраните их в `/home/devops/diag-http.txt` (`curl -I http://payments.internal > /home/devops/diag-http.txt`).",
          hints: [
            "`ping payments.internal` и `traceroute payments.internal`",
            "`ss -tulpn`",
            "`curl -I http://payments.internal > /home/devops/diag-http.txt`"
          ],
          solution: "ping payments.internal\ntraceroute payments.internal\nss -tulpn\ncurl -I http://payments.internal > /home/devops/diag-http.txt",
          envSpec: {
            hostname: "app-node-03",
            initialCwd: "/home/devops",
            dns: {
              "localhost": "127.0.0.1",
              "payments.internal": "10.20.4.18"
            },
            services: {
              nginx: { active: true, enabled: true, port: 80, desc: "Nginx Proxy" },
              payments: { active: true, enabled: true, port: 8085, desc: "Payments Service" }
            },
            httpResolver: (url) => {
              if (url.includes("payments.internal")) {
                return {
                  lines: ["HTTP/1.1 200 OK", "Server: nginx/1.25.4", "X-Service: payments-v2", "Content-Type: application/json"],
                  kind: "ok"
                };
              }
              return { lines: ["HTTP/1.1 200 OK", "Server: nginx/1.25.4"], kind: "ok" };
            }
          },
          checks: [
            { label: "Выполнены ping и traceroute до payments.internal", check: (e) => e.history.some((c) => c.includes("ping") && c.includes("payments.internal")) && e.history.some((c) => c.includes("traceroute")) },
            { label: "Выполнена проверка локальных портов через ss", check: (e) => e.history.some((c) => c.startsWith("ss")) },
            { label: "HTTP-ответ (200 OK) сохранён в /home/devops/diag-http.txt", check: (e) => (e.files["/home/devops/diag-http.txt"] || "").includes("200 OK") }
          ]
        }
      },

      // 9. [theory] DNS: записи, зоны, диагностика
      {
        id: "m04-l09-dns",
        kind: "theory",
        category: "Сети · Теория",
        title: "DNS: записи, зоны, диагностика",
        durationMin: 16,
        videos: [
          { title: "Как домен превращается в IP", url: "https://www.youtube.com/watch?v=7XOQv98QP8U" }
        ],
        steps: [
          {
            title: "Иерархия DNS: как имя превращается в IP-адрес",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "**DNS (Domain Name System)** — это распределённая телефонная книга интернета. Прежде чем отправить пакет в сеть, Linux проверяет локальный файл `/etc/hosts` (согласно `/etc/nsswitch.conf`), а если записи там нет — обращается к рекурсивному резолверу из `/etc/resolv.conf` (например `8.8.8.8`, `1.1.1.1` или корпоративному CoreDNS)." },
              { type: "paragraph", text: "Если ответа нет в кэше резолвера, он идёт по иерархии: корневые серверы (`.`) → серверы домена верхнего уровня (`.com` / `.ru`) → **авторитетный DNS-сервер** вашей зоны (например Cloudflare или Route 53), который хранит финальные записи." }
            ]
          },
          {
            title: "Главные типы DNS-записей и роль TTL",
            estMin: 5,
            blocks: [
              {
                type: "visual-files",
                title: "Шпаргалка по ресурсным записям DNS",
                variant: "mint",
                rows: [
                  { name: "A", note: "Связывает доменное имя с IPv4-адресом (shop.ru → 203.0.113.10)", status: "good" },
                  { name: "AAAA", note: "Связывает доменное имя с IPv6-адресом (2001:db8::1)", status: "" },
                  { name: "CNAME", note: "Псевдоним на другой домен (www.shop.ru → shop.ru); нельзя ставить в корень зоны с NS/MX", status: "good" },
                  { name: "MX", note: "Почтовые серверы домена с приоритетами доставки писем", status: "" },
                  { name: "TXT", note: "Произвольный текст: подтверждение владения доменом, SPF/DKIM/DMARC, ACME DNS-01", status: "" },
                  { name: "NS / SOA", note: "Список авторитетных DNS-серверов зоны и метаданные (серийный номер, таймеры)", status: "" }
                ]
              },
              { type: "paragraph", text: "**TTL (Time To Live)** в DNS — это время в секундах, на которое промежуточные резолверы имеют право закэшировать ответ. Высокий TTL (например `86400` = сутки) снижает нагрузку на DNS, но не даст быстро переключить трафик при аварии." },
              { type: "case", title: "Из практики: переезд на новый сервер за 1 минуту", text: "Если у домена `TTL=86400`, то после смены A-записи часть клиентов будет ещё сутки ходить на старый сервер! Правильный алгоритм миграции: за 24–48 часов заранее снизьте TTL до `60` секунд, дождитесь истечения старого кэша, переключите IP, убедитесь в стабильности и верните TTL обратно на `300–3600`." }
            ]
          },
          {
            title: "Диагностика DNS командой dig",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "Главный инструмент DevOps для проверки DNS — утилита **`dig`**. Она показывает статус ответа (`NOERROR`, `NXDOMAIN` — домен не существует, `SERVFAIL` — сбой DNS-сервера), саму запись и оставшийся TTL:" },
              { type: "code", lang: "bash", code: "dig api.internal\ndig +short db.internal" },
              { type: "paragraph", text: "Чтобы обойти локальный кэш и спросить конкретный DNS-сервер (например Google DNS или ваш авторитетный NS), передайте его через `@`: `dig @8.8.8.8 api.internal`. В скриптах незаменим флаг `+short`, который печатает только чистый IP." }
            ]
          },
          {
            title: "Словарик урока",
            estMin: 3,
            blocks: [
              {
                type: "glossary",
                items: [
                  { term: "NXDOMAIN", desc: "Статус DNS-ответа «Non-Existent Domain» — такого имени в зоне не существует." },
                  { term: "TTL (DNS)", desc: "Время жизни DNS-записи в кэше рекурсивных резолверов (в секундах)." },
                  { term: "Рекурсивный резолвер", desc: "DNS-сервер (из `/etc/resolv.conf`), который сам обходит иерархию и возвращает клиенту готовый IP." },
                  { term: "/etc/hosts", desc: "Локальная статическая таблица `IP → имя`, которая обычно имеет приоритет выше DNS." }
                ]
              }
            ]
          }
        ]
      },

      // 10. [practice] Практика: DNS-диагностика
      {
        id: "m04-l10-practice-dns",
        kind: "practice",
        category: "Практика · Сети",
        title: "Практика: DNS-диагностика",
        durationMin: 7,
        lab: {
          goal: "Найти расхождение между актуальным DNS и устаревшей записью в `/etc/hosts` и исправить адрес `orders.prod.local`.",
          briefing: "После переезда сервиса `orders.prod.local` на новый узел `web-01` продолжает стучаться по старому IP `10.30.1.99`!\n\n1. Проверьте актуальный IP домена в DNS: `dig +short orders.prod.local`.\n2. Проверьте файл `/etc/hosts` (`cat /etc/hosts`) — там осталась ручная заглушка.\n3. Замените `10.30.1.99` на актуальный IP из DNS (`10.30.1.40`) в `/etc/hosts` и проверьте доступность командой `ping orders.prod.local`.",
          hints: [
            "`dig +short orders.prod.local` вернёт `10.30.1.40`",
            "`sed -i 's/10.30.1.99/10.30.1.40/g' /etc/hosts`",
            "`ping orders.prod.local`"
          ],
          solution: "dig +short orders.prod.local\ncat /etc/hosts\nsed -i 's/10.30.1.99/10.30.1.40/g' /etc/hosts\nping orders.prod.local",
          envSpec: {
            hostname: "web-01",
            initialCwd: "/home/devops",
            dns: {
              "localhost": "127.0.0.1",
              "orders.prod.local": "10.30.1.40",
              "auth.prod.local": "10.30.1.50"
            },
            initialFiles: {
              "/etc/resolv.conf": "nameserver 10.30.0.2\nsearch prod.local",
              "/etc/hosts": "127.0.0.1 localhost\n10.30.1.99 orders.prod.local"
            }
          },
          checks: [
            { label: "Выполнен DNS-запрос dig для orders.prod.local", check: (e) => e.history.some((c) => c.includes("dig") && c.includes("orders.prod.local")) },
            { label: "В /etc/hosts устаревший IP 10.30.1.99 заменён на 10.30.1.40", check: (e) => (e.files["/etc/hosts"] || "").includes("10.30.1.40") && !(e.files["/etc/hosts"] || "").includes("10.30.1.99") },
            { label: "Проверена доступность через ping", check: (e) => e.history.some((c) => c.includes("ping") && c.includes("orders.prod.local")) }
          ]
        }
      },

      // 11. [theory] Файрвол: iptables и ufw
      {
        id: "m04-l11-firewall",
        kind: "theory",
        category: "Сети · Теория",
        title: "Файрвол: iptables и ufw",
        durationMin: 15,
        videos: [
          { title: "IPTABLES, NFTABLES, UFW И NAT В LINUX", url: "https://www.youtube.com/watch?v=9VEAfc09x2I" }
        ],
        steps: [
          {
            title: "Как ядро Linux фильтрует пакеты: Netfilter и цепочки",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "Внутри ядра Linux встроен мощный механизм фильтрации и модификации пакетов — **Netfilter**. Им управляют с помощью `iptables` (классический интерфейс), современного `nftables` или удобной обёртки **`ufw`** (Uncomplicated Firewall) в Ubuntu." },
              {
                type: "visual-files",
                title: "Три главные цепочки таблицы filter",
                variant: "mint",
                rows: [
                  { name: "INPUT", note: "Входящие пакеты, предназначенные процессам на ЭТОМ сервере", status: "good" },
                  { name: "OUTPUT", note: "Исходящие пакеты, рождённые процессами на ЭТОМ сервере", status: "" },
                  { name: "FORWARD", note: "Транзитные пакеты, проходящие сквозь сервер как через роутер (и Docker!)", status: "" }
                ]
              },
              { type: "paragraph", text: "Правила внутри цепочки проверяются **сверху вниз до первого совпадения**. Если ни одно правило не подошло, срабатывает политика по умолчанию (default policy) — в продакшне для `INPUT` это всегда **`DROP`** (всё запрещено, кроме явно разрешённого)." }
            ]
          },
          {
            title: "DROP против REJECT и stateful-фильтрация",
            estMin: 3,
            blocks: [
              { type: "paragraph", text: "У запрещающего правила два варианта действия: **`DROP`** молча уничтожает пакет (сканер портов тратит время на таймауты), а **`REJECT`** мгновенно отправляет ошибку `Connection refused` или ICMP unreachable (удобно во внутренних сетях для быстрой отладки)." },
              { type: "paragraph", text: "Современные файрволы работают в режиме **stateful** (отслеживание состояний через `conntrack`): если вы разрешили исходящий запрос, ответные пакеты состояния `ESTABLISHED,RELATED` пропускаются автоматически." }
            ]
          },
          {
            title: "Практическая работа с ufw и iptables",
            estMin: 5,
            blocks: [
              { type: "paragraph", text: "В повседневной работе на Ubuntu-серверах проще и безопаснее использовать `ufw`, а `iptables -L` применять для аудита итоговых правил ядра (включая цепочки, которые создаёт Docker)." },
              { type: "code", lang: "bash", code: "ufw status\niptables -L" },
              { type: "callout", variant: "warn", title: "Не отрежьте себе SSH!", text: "Золотое правило: ПЕРЕД включением файрвола (`ufw enable`) всегда сначала выполните `ufw allow 22/tcp` (или ваш кастомный SSH-порт). Иначе при следующем переподключении сервер окажется заперт намертво." },
              { type: "case", title: "Из практики: Docker обходит UFW!", text: "Инженер закрыл порт `5432` в UFW, а потом запустил контейнер с `-p 5432:5432` и удивился, что база стала доступна всему интернету! Причина: Docker прописывает свои DNAT-правила в цепочку `DOCKER` таблицы `nat`/`FORWARD` *раньше* правил UFW. Всегда публикуйте локальные порты контейнеров явно через `-p 127.0.0.1:5432:5432`." }
            ]
          },
          {
            title: "Словарик урока",
            estMin: 3,
            blocks: [
              {
                type: "glossary",
                items: [
                  { term: "Netfilter", desc: "Подсистема ядра Linux, выполняющая фильтрацию пакетов, NAT и отслеживание соединений." },
                  { term: "Default Deny", desc: "Принцип безопасности: блокировать весь входящий трафик, кроме явно прописанных портов." },
                  { term: "Stateful Firewall", desc: "Файрвол, запоминающий активные сессии (`conntrack`) и автоматически пропускающий ответный трафик." },
                  { term: "UFW", desc: "Удобная консольная обёртка над `iptables`/`nftables` для быстрой настройки правил." }
                ]
              }
            ]
          }
        ]
      },

      // 12. [practice] Практика: файрвол
      {
        id: "m04-l12-practice-fw",
        kind: "practice",
        category: "Практика · Сети",
        title: "Практика: файрвол",
        durationMin: 7,
        lab: {
          goal: "Настроить правила файрвола UFW: разрешить HTTP/HTTPS (`80/tcp`, `443/tcp`) и явно закрыть Redis (`6379/tcp`).",
          briefing: "На сервере `bastion-01` работает веб-фронтенд и локальный кэш Redis, но в файрволе открыт только SSH.\n\n1. Проверьте текущие правила командами `ufw status` и `iptables -L`.\n2. Разрешите входящий трафик на порты `80/tcp` и `443/tcp`.\n3. Явно заблокируйте порт Redis `6379/tcp` командой `ufw deny 6379/tcp`.",
          hints: [
            "`ufw status` и `iptables -L`",
            "`ufw allow 80/tcp` и `ufw allow 443/tcp`",
            "`ufw deny 6379/tcp`"
          ],
          solution: "ufw status\niptables -L\nufw allow 80/tcp\nufw allow 443/tcp\nufw deny 6379/tcp",
          envSpec: {
            hostname: "bastion-01",
            initialCwd: "/home/devops",
            firewall: {
              active: true,
              rules: ["22/tcp ALLOW Anywhere"]
            },
            services: {
              nginx: { active: true, enabled: true, port: 443, desc: "Nginx Web" },
              redis: { active: true, enabled: true, port: 6379, desc: "Redis Cache" }
            }
          },
          checks: [
            { label: "Проверены текущие правила (ufw status и iptables -L)", check: (e) => e.history.some((c) => c.includes("ufw status")) && e.history.some((c) => c.includes("iptables")) },
            { label: "Открыты веб-порты 80/tcp и 443/tcp (ALLOW)", check: (e) => e.firewall.rules.some((r) => r.includes("80/tcp") && r.includes("ALLOW")) && e.firewall.rules.some((r) => r.includes("443/tcp") && r.includes("ALLOW")) },
            { label: "Порт Redis 6379/tcp явно закрыт (DENY)", check: (e) => e.firewall.rules.some((r) => r.includes("6379") && r.includes("DENY")) }
          ]
        }
      },

      // 13. [practice] Миссия: новый сервис не виден снаружи
      {
        id: "m04-l13-mission-not-visible",
        kind: "practice",
        category: "Миссия · Сети",
        title: "Миссия: новый сервис не виден снаружи",
        durationMin: 9,
        lab: {
          goal: "Устранить две сетевые причины недоступности `billing`: перевести привязку на `0.0.0.0:8080` и открыть порт `8080/tcp` в UFW.",
          briefing: "Алерт от команды: новый биллинговый сервис `billing` на `api-prod-01` работает, но соседние серверы не могут подключиться к порту `8080`!\n\n1. Проведите диагностику через `ss -tulpn` и `ufw status`.\n2. В файле `/etc/billing/config.env` замените `127.0.0.1` на `0.0.0.0` и перезапустите сервис (`systemctl restart billing`).\n3. Разрешите порт `8080/tcp` в UFW и проверьте доступность командой `curl -I http://api-prod-01:8080`.",
          hints: [
            "`ss -tulpn` покажет `127.0.0.1:8080`, а `ufw status` — отсутствие правила для `8080/tcp`",
            "`sed -i 's/127.0.0.1/0.0.0.0/g' /etc/billing/config.env` → `systemctl restart billing`",
            "`ufw allow 8080/tcp` → `curl -I http://api-prod-01:8080`"
          ],
          solution: "ss -tulpn\nufw status\nsed -i 's/127.0.0.1/0.0.0.0/g' /etc/billing/config.env\nsystemctl restart billing\nufw allow 8080/tcp\ncurl -I http://api-prod-01:8080",
          envSpec: {
            hostname: "api-prod-01",
            initialCwd: "/home/devops",
            initialFiles: {
              "/etc/billing/config.env": "APP_BIND=127.0.0.1\nAPP_PORT=8080\nLOG_LEVEL=info"
            },
            firewall: {
              active: true,
              rules: ["22/tcp ALLOW Anywhere"]
            },
            services: {
              billing: {
                active: true,
                enabled: true,
                port: 8080,
                bind: "127.0.0.1",
                desc: "Billing API"
              }
            },
            customHandlers: (cmd, args, e) => {
              if (cmd === "systemctl" && ["restart", "start", "reload"].includes(args[0]) && (args[1] || "").replace(/\.service$/, "") === "billing") {
                if ((e.files["/etc/billing/config.env"] || "").includes("APP_BIND=0.0.0.0")) {
                  e.services.billing.bind = "0.0.0.0";
                }
              }
              return null;
            },
            httpResolver: (url, e) => {
              if (e.services.billing.bind !== "0.0.0.0") {
                return { lines: [`curl: (7) Failed to connect to ${url}: Connection refused (service bound to 127.0.0.1)`], kind: "err" };
              }
              if (!e.firewall.rules.some((r) => r.includes("8080") && r.includes("ALLOW"))) {
                return { lines: [`curl: (28) Connection timed out after 5000 ms (blocked by UFW)`], kind: "err" };
              }
              return { lines: ["HTTP/1.1 200 OK", "X-Service: billing-api", "X-Bind: 0.0.0.0:8080"], kind: "ok" };
            }
          },
          checks: [
            { label: "В /etc/billing/config.env задано APP_BIND=0.0.0.0 и сервис слушает 0.0.0.0:8080", check: (e) => (e.files["/etc/billing/config.env"] || "").includes("APP_BIND=0.0.0.0") && e.services.billing.bind === "0.0.0.0" },
            { label: "Порт 8080/tcp открыт в UFW", check: (e) => e.firewall.rules.some((r) => r.includes("8080") && r.includes("ALLOW")) },
            { label: "Внешний доступ подтверждён через curl", check: (e) => e.history.some((c) => c.includes("curl")) }
          ]
        }
      },

      // 14. [theory] Сколько сетей нужно DevOps-инженеру
      {
        id: "m04-l14-devops-nets",
        kind: "theory",
        category: "Сети · Теория",
        title: "Сколько сетей нужно DevOps-инженеру",
        durationMin: 14,
        videos: [
          { title: "СКОЛЬКО СЕТЕЙ НУЖНО DEVOPS-ИНЖЕНЕРУ", url: "https://www.youtube.com/watch?v=wanKAqsoAEc" }
        ],
        steps: [
          {
            title: "Архитектура облачной сети: VPC и разделение подсетей",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "DevOps-инженеру редко нужно настраивать физические роутеры Cisco и протокол OSPF в дата-центре. Но проектировать изолированную облачную сеть **VPC (Virtual Private Cloud)** в AWS, GCP или Yandex Cloud приходится на каждом проекте." },
              {
                type: "visual-files",
                title: "Классическая трёхслойная архитектура VPC",
                variant: "mint",
                rows: [
                  { name: "Public Subnet (10.0.1.0/24)", note: "Только входная точка: Load Balancer, NAT Gateway, Bastion/VPN", status: "good" },
                  { name: "Private App Subnet (10.0.10.0/24)", note: "Бэкенд-серверы и ноды Kubernetes — без публичных IP!", status: "good" },
                  { name: "Private Data Subnet (10.0.20.0/24)", note: "PostgreSQL, Redis, Kafka — доступ строго из App Subnet", status: "" }
                ]
              },
              { type: "paragraph", text: "Главный принцип: **база данных и приложения не должны иметь публичного IP**. Входящий клиентский трафик приходит только на балансировщик в Public Subnet, а исходящие обновления (`apt`, Docker Hub) приватные узлы скачивают через **NAT Gateway**." }
            ]
          },
          {
            title: "Как инженеры попадают в приватную сеть: VPN и Bastion",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "Чтобы разработчики и DevOps могли подключаться к внутренним панелям (Grafana, ArgoCD) и серверам без открытия их в интернет, используют один из трёх подходов:" },
              {
                type: "list",
                items: [
                  "**WireGuard / OpenVPN:** создаёт зашифрованный туннель от ноутбука до VPC — ваша машина получает приватный IP и напрямую видит внутренние подсети;",
                  "**Bastion (Jump Host):** единственный защищённый сервер с SSH по ключу, через который ходят с `ProxyJump`;",
                  "**Zero-Trust / Tailscale / SSM Session Manager:** подключение по короткоживущим токенам и SSO вообще без открытого 22-го порта в интернете."
                ]
              },
              { type: "case", title: "Из практики: открытый порт 5432 на сутки", text: "На тестовом стенде разработчик повесил публичный IP на PostgreSQL с простым паролем, «чтобы быстро подключиться из DBeaver». Через 4 часа базу зашифровали боты-вымогатели с требованием выкупа. В облаке Security Group для БД должна разрешать источник строго по CIDR приватной подсети приложений." }
            ]
          },
          {
            title: "Внутренние сети контейнеров и кластеров",
            estMin: 3,
            blocks: [
              { type: "paragraph", text: "Помимо облачной VPC, поверх узлов живут виртуальные сети контейнеров: Docker `bridge`-сети (со встроенным DNS по имени сервиса) и оверлейные сети Kubernetes (**CNI**: Calico, Cilium), где каждый под получает собственный уникальный IP-адрес." },
              { type: "callout", variant: "mint", title: "Что действительно спрашивают на собеседованиях", text: "Понимание CIDR и масок, NAT, DNS, TCP/UDP, L4 vs L7, отладка через `ss`/`dig`/`curl`/`traceroute`, проектирование Public/Private подсетей и Security Groups. Этого хватает на 95% задач Junior/Middle DevOps." }
            ]
          },
          {
            title: "Словарик урока",
            estMin: 3,
            blocks: [
              {
                type: "glossary",
                items: [
                  { term: "VPC", desc: "Virtual Private Cloud — изолированная программно-определяемая сеть внутри облачного провайдера." },
                  { term: "Security Group", desc: "Облачный stateful-файрвол, который вешается на виртуальные машины и балансировщики." },
                  { term: "NAT Gateway", desc: "Управляемый шлюз, дающий приватным подсетям выход в интернет без открытия входящих соединений." },
                  { term: "WireGuard", desc: "Современный быстрый и минималистичный VPN-протокол поверх UDP." }
                ]
              }
            ]
          }
        ]
      },

      // 15. [theory] Инцидент из жизни
      {
        id: "m04-l15-net-incidents",
        kind: "theory",
        category: "Сети · Разбор аварий",
        title: "Инцидент из жизни",
        durationMin: 14,
        steps: [
          {
            title: "Сбой 1: как ошибка BGP/DNS положила Meta (Facebook) на 6 часов",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "4 октября 2021 года сервисы Facebook, Instagram и WhatsApp полностью исчезли из интернета почти на 6 часов. Пользователи не видели даже страницы ошибки — браузеры сообщали, что домен просто не существует." },
              { type: "case", title: "Из практики: цепная реакция BGP → DNS", text: "Во время планового обслуживания магистральных маршрутизаторов команда ошибочно отозвала **BGP-анонсы** своих дата-центров. Из-за этого авторитетные DNS-серверы Facebook перестали быть достижимы и автоматически сняли свои маршруты. Самое страшное — внутренние инструменты починки и даже электронные пропуска в серверные работали через ту же упавшую сеть!" },
              { type: "callout", variant: "warn", title: "Урок для инженера", text: "Всегда держите **out-of-band** (независимый) канал управления, проверяйте изменения маршрутов и DNS в staging и не завязывайте критический мониторинг на тот же домен, который он мониторит." }
            ]
          },
          {
            title: "Сбой 2: исчерпание ephemeral-портов и шторм TIME_WAIT",
            estMin: 5,
            blocks: [
              { type: "paragraph", text: "Нагруженный прокси Nginx на 2000 запросов в секунду внезапно начал сыпать `502 Bad Gateway` с ошибкой ядра `Cannot assign requested address`. При этом CPU был загружен на 15%, а бэкенд спокойно справлялся." },
              { type: "paragraph", text: "Что случилось? При каждом запросе Nginx открывал *новое* TCP-соединение до `127.0.0.1:8080`, а после закрытия сокет по стандарту TCP оставался в состоянии **`TIME_WAIT`** на 60 секунд. За 15 секунд все 28 000 временных (ephemeral) портов закончились!" },
              {
                type: "list",
                items: [
                  "**Корневое решение:** включить постоянные соединения (`keepalive`) между Nginx и upstream, чтобы переиспользовать один TCP-сокет для тысяч HTTP-запросов;",
                  "**Тюнинг ядра:** расширить диапазон портов `net.ipv4.ip_local_port_range = 10240 65535` и разрешить переиспользование `net.ipv4.tcp_tw_reuse = 1`."
                ]
              }
            ]
          },
          {
            title: "Сбой 3: DNS-таймауты в Kubernetes (ndots:5 и conntrack)",
            estMin: 5,
            blocks: [
              { type: "paragraph", text: "В Kubernetes по умолчанию в `/etc/resolv.conf` каждого пода прописано `options ndots:5`. Это значит, что любое имя короче 5 точек (например `api.stripe.com`) сначала ищется с суффиксами кластера (`api.stripe.com.default.svc.cluster.local`, `...svc.cluster.local`, `...cluster.local`) — вместо 1 DNS-запроса улетает до 8–10!" },
              { type: "paragraph", text: "При всплеске трафика это умножает нагрузку на CoreDNS в 5–8 раз и переполняет таблицу `conntrack` на нодах, вызывая загадочные случайные 5-секундные задержки. Решение — ставить завершающую точку для внешних доменов (`api.stripe.com.`) или настраивать NodeLocal DNSCache." },
              {
                type: "glossary",
                items: [
                  { term: "BGP", desc: "Border Gateway Protocol — протокол глобальной маршрутизации между автономными системами интернета." },
                  { term: "TIME_WAIT", desc: "Штатное состояние закрытого TCP-сокета (обычно 60 с), гарантирующее, что запоздавшие пакеты не попадут в новое соединение." },
                  { term: "conntrack", desc: "Таблица ядра Linux для отслеживания активных сетевых соединений (NAT и stateful firewall)." }
                ]
              }
            ]
          }
        ]
      },

      // 16. [practice] Финал модуля: приёмка сети
      {
        id: "m04-l16-capstone-net",
        kind: "practice",
        category: "Финал модуля 04",
        title: "Финал модуля: приёмка сети",
        durationMin: 9,
        lab: {
          goal: "Выполнить полную сетевую приёмку узла `prod-edge-02`: диагностика (dig, traceroute, ss, curl), правила UFW и акт приёмки.",
          briefing: "Новый пограничный сервер `prod-edge-02` готовят к запуску в прод. Проведите полную приёмку:\n\n1. Проверьте DNS и маршрут до `checkout.internal` (`dig +short checkout.internal`, `traceroute checkout.internal`).\n2. Проверьте слушающие сокеты (`ss -tulpn`) и HTTP-статус (`curl -I http://checkout.internal`).\n3. В UFW разрешите порты `443/tcp` и `8443/tcp`, а порт PostgreSQL `5432/tcp` явно запретите (`ufw deny 5432/tcp`).\n4. Зафиксируйте успешную приёмку: запишите `NET_OK` в файл `/home/devops/net-audit.ok`.",
          hints: [
            "`dig +short checkout.internal` → `traceroute checkout.internal` → `ss -tulpn` → `curl -I http://checkout.internal`",
            "`ufw allow 443/tcp` → `ufw allow 8443/tcp` → `ufw deny 5432/tcp`",
            "`echo NET_OK > /home/devops/net-audit.ok`"
          ],
          solution: "dig +short checkout.internal\ntraceroute checkout.internal\nss -tulpn\ncurl -I http://checkout.internal\nufw allow 443/tcp\nufw allow 8443/tcp\nufw deny 5432/tcp\necho NET_OK > /home/devops/net-audit.ok",
          envSpec: {
            hostname: "prod-edge-02",
            initialCwd: "/home/devops",
            dns: {
              "localhost": "127.0.0.1",
              "checkout.internal": "10.40.2.12",
              "pg.internal": "10.40.3.20"
            },
            firewall: {
              active: true,
              rules: ["22/tcp ALLOW Anywhere"]
            },
            services: {
              nginx: { active: true, enabled: true, port: 443, desc: "Edge Nginx" },
              checkout: { active: true, enabled: true, port: 8443, desc: "Checkout API" }
            }
          },
          checks: [
            { label: "Выполнены диагностические команды dig, traceroute, ss и curl", check: (e) => e.history.some((c) => c.includes("dig")) && e.history.some((c) => c.includes("traceroute")) && e.history.some((c) => c.startsWith("ss")) && e.history.some((c) => c.includes("curl")) },
            { label: "В UFW открыты 443/tcp и 8443/tcp, а 5432/tcp закрыт (DENY)", check: (e) => e.firewall.rules.some((r) => r.includes("443") && r.includes("ALLOW")) && e.firewall.rules.some((r) => r.includes("8443") && r.includes("ALLOW")) && e.firewall.rules.some((r) => r.includes("5432") && r.includes("DENY")) },
            { label: "Создан файл приёмки /home/devops/net-audit.ok со статусом NET_OK", check: (e) => (e.files["/home/devops/net-audit.ok"] || "").includes("NET_OK") }
          ]
        }
      },

      // 17. [exam] Квиз: Сети (5 questions)
      {
        id: "m04-l17-exam-net",
        kind: "exam",
        category: "Квиз · Модуль 04",
        title: "Квиз: Сети",
        durationMin: 6,
        passScore: 4,
        questions: [
          {
            q: "Приложение запущено и работает локально, но с соседнего сервера `curl` мгновенно получает `Connection refused`. Какая самая вероятная причина?",
            options: ["Сервис слушает `127.0.0.1` вместо `0.0.0.0` (или процесс не слушает этот порт)", "Файрвол отбрасывает пакеты правилом DROP", "Слишком высокий TTL у DNS-записи", "На сервере закончилось место на диске"],
            correctIndex: 0,
            explanation: "Мгновенный `Connection refused` (TCP RST) означает, что пакет дошёл до сервера, но порт закрыт на внешнем интерфейсе (`DROP` дал бы `timed out`)."
          },
          {
            q: "Какую DNS-запись нужно создать, чтобы направить поддомен `www.shop.local` на каноническое имя `shop.local`?",
            options: ["CNAME", "MX", "PTR", "SOA"],
            correctIndex: 0,
            explanation: "`CNAME` создаёт псевдоним (алиас) одного доменного имени на другое."
          },
          {
            q: "Зачем за 24–48 часов до переезда сайта на новый IP-адрес снижают TTL у A-записи до 60 секунд?",
            options: ["Чтобы кэш рекурсивных DNS-серверов быстро обновился после смены IP", "Чтобы ускорить TCP 3-way handshake", "Чтобы сэкономить трафик балансировщика", "Чтобы отключить проверку TLS"],
            correctIndex: 0,
            explanation: "Низкий TTL минимизирует время, в течение которого клиенты будут обращаться по старому кэшированному IP."
          },
          {
            q: "Какой механизм позволяет серверам в приватной подсети (`10.0.10.0/24`) без публичного IP скачивать обновления из интернета?",
            options: ["SNAT через NAT Gateway", "DNAT на порту 22", "Локальный интерфейс 127.0.0.1", "Broadcast-рассылка"],
            correctIndex: 0,
            explanation: "SNAT (Source NAT) на NAT Gateway подменяет приватный адрес отправителя на публичный IP шлюза и возвращает ответы обратно."
          },
          {
            q: "Почему на высоконагруженном прокси может возникнуть ошибка `Cannot assign requested address` при большом количестве сокетов в `TIME_WAIT`?",
            options: ["Закончились свободные временные (ephemeral) порты из-за открытия нового TCP-соединения на каждый запрос", "Исчерпан лимит DNS-записей в /etc/hosts", "Отключён протокол UDP", "Неправильно задан MAC-адрес сервера"],
            correctIndex: 0,
            explanation: "Без `keepalive` к upstream каждый запрос занимает новый локальный порт, который затем 60 секунд держится в `TIME_WAIT`."
          }
        ]
      }
    ]
  },

  // ==================== MODULE 05: NGINX: ВЕБ-СЕРВЕР И REVERSE PROXY (13 items) ====================
  {
    id: "m05",
    num: "05",
    title: "Nginx: веб-сервер и reverse proxy",
    interviewTopic: "Nginx",
    lessons: [
      // 1. [theory] Nginx: веб-сервер перед приложением
      {
        id: "m05-l01-nginx-arch",
        kind: "theory",
        category: "Nginx · Теория",
        title: "Nginx: веб-сервер перед приложением",
        durationMin: 14,
        videos: [
          { title: "NGINX | КАК ПЕТ-ПРОЕКТ ЗАХВАТИЛ МИР", url: "https://www.youtube.com/watch?v=2dJvLXy5RSE" }
        ],
        steps: [
          {
            title: "Почему бэкенд не выставляют напрямую в интернет",
            estMin: 3,
            blocks: [
              { type: "paragraph", text: "Любой Python (uvicorn/gunicorn), Node.js или Go сервис умеет слушать HTTP-порт сам. Но в продакшне перед ним почти всегда ставят **Nginx**. Приложения созданы для бизнес-логики, а не для того, чтобы терпеть тысячи медленных мобильных клиентов, расшифровывать TLS, сжимать статику и отбиваться от ботов." },
              {
                type: "list",
                items: [
                  "**Буферизация медленных клиентов:** Nginx быстро забирает ответ у бэкенда и освобождает воркер приложения, а клиенту с плохим 3G отдаёт байты сам;",
                  "**Быстрая статика:** отдаёт картинки, JS и CSS напрямую через системный вызов `sendfile`, не трогая бэкенд;",
                  "**Единая точка входа:** маршрутизация по доменам и путям, HTTPS, сжатие `gzip`/`brotli` и ограничение частоты запросов."
                ]
              }
            ]
          },
          {
            title: "Проблема C10K и архитектура master / worker + epoll",
            estMin: 5,
            blocks: [
              { type: "paragraph", text: "Классический Apache (в режиме prefork) создавал отдельный процесс или поток на каждое клиентское соединение. При 10 000 одновременных пользователей (проблема **C10K**) сервер съедал всю оперативную память и захлёбывался в переключениях контекста CPU." },
              { type: "paragraph", text: "Игорь Сысоев построил Nginx на **асинхронной событийной модели (event-driven)** поверх системного вызова Linux **`epoll`**. Один легковесный однопоточный процесс-воркер способен обслуживать тысячи соединений одновременно, не блокируясь в ожидании сети." },
              {
                type: "visual-files",
                title: "Роли процессов Nginx",
                variant: "mint",
                rows: [
                  { name: "master process (1 шт, root)", note: "Читает конфиг, открывает порты 80/443, управляет воркерами и делает graceful reload", status: "good" },
                  { name: "worker processes (= числу ядер CPU)", note: "Работают под бесправным www-data/nginx, обрабатывают весь клиентский трафик через epoll", status: "good" }
                ]
              },
              { type: "code", lang: "bash", code: "systemctl status nginx\nss -tulpn" }
            ]
          },
          {
            title: "Graceful Reload: обновление конфига с нулевым простоем",
            estMin: 3,
            blocks: [
              { type: "paragraph", text: "Главное операционное достоинство архитектуры `master/worker` — команда **`systemctl reload nginx`** (сигнал `SIGHUP`). Мастер перечитывает конфиг, запускает *новые* воркеры с обновлёнными правилами, а *старым* воркерам даёт спокойно дообслужить уже открытые запросы и только потом завершается. Клиенты не получают ни одного обрыва!" },
              { type: "case", title: "Из практики: почему reload лучше restart", text: "На сайте с активной загрузкой файлов инженер сделал `systemctl restart nginx` вместо `reload`. Все текущие сессии мгновенно оборвались с ошибкой 502/Connection reset. Запомните связку: всегда `nginx -t` → `systemctl reload nginx`." }
            ]
          },
          {
            title: "Словарик урока",
            estMin: 3,
            blocks: [
              {
                type: "glossary",
                items: [
                  { term: "Event-driven / epoll", desc: "Неблокирующий цикл событий ядра Linux, позволяющий одному процессу обслуживать тысячи сокетов." },
                  { term: "Master / Worker", desc: "Двухуровневая модель процессов Nginx: управляющий мастер и рабочие процессы обработки трафика." },
                  { term: "Graceful Reload", desc: "Плавное применение новой конфигурации без сброса активных клиентских соединений." }
                ]
              }
            ]
          }
        ]
      },

      // 2. [theory] Nginx: установка и настройка сайта
      {
        id: "m05-l02-nginx-site",
        kind: "theory",
        category: "Nginx · Теория",
        title: "Nginx: установка и настройка сайта",
        durationMin: 15,
        steps: [
          {
            title: "Структура конфигурации /etc/nginx",
            estMin: 3,
            blocks: [
              { type: "paragraph", text: "В Ubuntu/Debian конфигурация Nginx разбита аккуратно: главный файл `/etc/nginx/nginx.conf` описывает глобальные параметры (`worker_processes auto;`, `events`, `http`) и подключает виртуальные хосты через `include /etc/nginx/sites-enabled/*;`." },
              {
                type: "visual-files",
                title: "Где что лежит в /etc/nginx",
                variant: "mint",
                rows: [
                  { name: "/etc/nginx/nginx.conf", note: "Главный конфиг: число воркеров, логи, gzip, include сайтов", status: "" },
                  { name: "/etc/nginx/sites-available/", note: "Хранилище всех конфигов виртуальных хостов (включая выключенные)", status: "" },
                  { name: "/etc/nginx/sites-enabled/", note: "Символические ссылки (ln -s) на реально активные сайты", status: "good" },
                  { name: "/var/log/nginx/", note: "Журналы access.log и error.log", status: "" }
                ]
              }
            ]
          },
          {
            title: "Блок server: listen, server_name, root и try_files",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "На одном IP-адресе Nginx может обслуживать десятки разных сайтов, различая их по HTTP-заголовку `Host` (директива **`server_name`**). Директива **`root`** задаёт каталог статики на диске, а **`try_files`** — порядок поиска файла (для SPA вроде React/Vue в конце часто ставят `/index.html` вместо `=404`)." },
              { type: "code", lang: "nginx", runnable: false, code: "server {\n  listen 80;\n  server_name shop.local www.shop.local;\n\n  root /var/www/shop;\n  index index.html;\n\n  location / {\n    try_files $uri $uri/ =404;\n  }\n}" },
              { type: "callout", variant: "warn", title: "root против alias", text: "При `location /static/` директива `root /var/www;` приклеит путь целиком → `/var/www/static/app.js`. А `alias /opt/assets/;` *заменит* префикс `/static/` → `/opt/assets/app.js`." }
            ]
          },
          {
            title: "Приоритеты директив location — частый вопрос на собесе",
            estMin: 5,
            blocks: [
              { type: "paragraph", text: "Когда в одном `server` несколько блоков `location`, Nginx выбирает совпадение НЕ просто сверху вниз, а по строгой иерархии приоритетов:" },
              {
                type: "visual-files",
                title: "Порядок приоритета location (от высшего к низшему)",
                variant: "mint",
                rows: [
                  { name: "1. location = /health", note: "Точное совпадение — мгновенная победа, поиск прекращается", status: "good" },
                  { name: "2. location ^~ /assets/", note: "Наиболее длинный префикс с остановкой проверки регулярок", status: "good" },
                  { name: "3. location ~ / ~* \\.jpg$", note: "Регулярные выражения (с учётом / без учёта регистра) — в порядке записи в файле!", status: "" },
                  { name: "4. location /api/", note: "Обычный префикс (выбирается самый длинный, если не подошёл ни один regex)", status: "" }
                ]
              },
              { type: "code", lang: "bash", code: "nginx -t\ncat /etc/nginx/sites-enabled/app.conf" },
              { type: "case", title: "Из практики: пропавшие картинки на /admin", text: "Команда добавила авторизацию в `location /admin/`, но логотипы внутри `/admin/logo.png` отдавались без пароля! Причина: в конфиге ниже стоял regex `location ~* \\.(png|jpg)$`, который по приоритету перебил обычный префикс `/admin/`. Исправление — добавить `^~` или проверять auth выше." }
            ]
          },
          {
            title: "Словарик урока",
            estMin: 3,
            blocks: [
              {
                type: "glossary",
                items: [
                  { term: "Virtual Host (server)", desc: "Изолированный блок настроек сайта, выбираемый по паре порт + `server_name`." },
                  { term: "try_files", desc: "Директива проверки существования файлов по списку с переходом к запасному URI или коду ошибки." },
                  { term: "nginx -t", desc: "Безопасная проверка синтаксиса всех подключённых конфигов без применения изменений." }
                ]
              }
            ]
          }
        ]
      },

      // 3. [practice] Практика: витрина приложения
      {
        id: "m05-l03-practice-showcase",
        kind: "practice",
        category: "Практика · Nginx",
        title: "Практика: витрина приложения",
        durationMin: 7,
        lab: {
          goal: "Исправить `root` в конфиге `/etc/nginx/sites-enabled/showcase.conf` на `/var/www/showcase`, проверить `nginx -t` и запустить сайт.",
          briefing: "Фронтенд выложен в `/var/www/showcase/index.html`, но веб-сервер настроен с опечаткой в `root` и сейчас остановлен.\n\n1. Посмотрите конфиг `/etc/nginx/sites-enabled/showcase.conf`.\n2. Исправьте `root /var/www/wrong;` на `root /var/www/showcase;` (через `sed -i` или `nano`).\n3. Проверьте синтаксис (`nginx -t`), запустите сервис (`systemctl start nginx`) и убедитесь в отдаче страницы через `curl http://showcase.local`.",
          hints: [
            "`cat /etc/nginx/sites-enabled/showcase.conf`",
            "`sed -i 's/wrong/showcase/g' /etc/nginx/sites-enabled/showcase.conf`",
            "`nginx -t` → `systemctl start nginx` → `curl http://showcase.local`"
          ],
          solution: "cat /etc/nginx/sites-enabled/showcase.conf\nsed -i 's/wrong/showcase/g' /etc/nginx/sites-enabled/showcase.conf\nnginx -t\nsystemctl start nginx\ncurl http://showcase.local",
          envSpec: {
            hostname: "web-front-01",
            initialCwd: "/etc/nginx/sites-enabled",
            initialFiles: {
              "/var/www/showcase/index.html": "<h1>ProstoShop v1.0</h1>",
              "/etc/nginx/sites-enabled/showcase.conf": "server {\n  listen 80;\n  server_name showcase.local;\n  root /var/www/wrong;\n  index index.html;\n  location / {\n    try_files $uri $uri/ =404;\n  }\n}"
            },
            services: {
              nginx: { active: false, enabled: true, port: 80, desc: "Nginx Static Showcase" }
            },
            httpResolver: (url, e) => {
              if (!e.services.nginx.active) return { lines: ["curl: (7) Failed to connect: Connection refused"], kind: "err" };
              if (!(e.files["/etc/nginx/sites-enabled/showcase.conf"] || "").includes("root /var/www/showcase;")) {
                return { lines: ["HTTP/1.1 404 Not Found", "Server: nginx/1.25.4"], kind: "err" };
              }
              return { lines: ["HTTP/1.1 200 OK", "Content-Type: text/html", "<h1>ProstoShop v1.0</h1>"], kind: "ok" };
            }
          },
          checks: [
            { label: "В showcase.conf задан root /var/www/showcase;", check: (e) => (e.files["/etc/nginx/sites-enabled/showcase.conf"] || "").includes("root /var/www/showcase;") },
            { label: "Пройден nginx -t и сервис nginx запущен", check: (e) => e.services.nginx.active && e.history.some((c) => c.includes("nginx -t")) },
            { label: "Ответ витрины проверен через curl", check: (e) => e.history.some((c) => c.includes("curl")) }
          ]
        }
      },

      // 4. [theory] Nginx как обратный прокси: proxy_pass и upstream
      {
        id: "m05-l04-reverse-proxy",
        kind: "theory",
        category: "Nginx · Теория",
        title: "Nginx как обратный прокси: proxy_pass и upstream",
        durationMin: 16,
        steps: [
          {
            title: "Прямой и обратный прокси: проксирование на бэкенд",
            estMin: 3,
            blocks: [
              { type: "paragraph", text: "**Обратный прокси (Reverse Proxy)** стоит на стороне сервера: клиент думает, что общается с `api.shop.ru`, а на самом деле Nginx принимает запрос и пересылает его во внутреннюю сеть на один из экземпляров приложения (`127.0.0.1:8080`, контейнер или соседний сервер)." },
              { type: "paragraph", text: "За пересылку отвечает директива **`proxy_pass`**. Вместе с ней обязательно передают реальные заголовки клиента (`Host`, `X-Real-IP`, `X-Forwarded-For`, `X-Forwarded-Proto`), иначе бэкенд в своих логах будет видеть только `127.0.0.1` вместо реальных IP пользователей." }
            ]
          },
          {
            title: "Коварный слэш в proxy_pass",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "Одна из самых популярных ловушек Nginx — наличие или отсутствие закрывающего слэша `/` в конце адреса `proxy_pass`:" },
              {
                type: "visual-files",
                title: "Что придёт на бэкенд при запросе GET /api/orders",
                variant: "warn",
                rows: [
                  { name: "proxy_pass http://backend;", note: "Без URI в конце → на бэкенд уйдёт исходный путь /api/orders", status: "good" },
                  { name: "proxy_pass http://backend/;", note: "Со слэшем в конце → префикс location /api/ обрежется, уйдёт /orders", status: "" }
                ]
              },
              { type: "case", title: "Из практики: внезапные 404 после рефакторинга прокси", text: "Инженер переписал `location /v1/` и поставил в конце `proxy_pass http://127.0.0.1:8080/;` со слэшем. Бэкенд ожидал `/v1/users`, а стал получать `/users` и отвечать `404 Not Found` на все запросы. Всегда проверяйте URI через `curl -v` и логи приложения." }
            ]
          },
          {
            title: "Блок upstream, алгоритмы балансировки и keepalive",
            estMin: 5,
            blocks: [
              { type: "paragraph", text: "Когда одного процесса бэкенда не хватает (или нужен деплой без простоя), серверы объединяют в группу **`upstream`**. По умолчанию Nginx распределяет запросы по кругу (**round-robin**), а если один узел перестал отвечать (`max_fails`, `fail_timeout`), автоматически исключает его из ротации." },
              { type: "code", lang: "nginx", runnable: false, code: "upstream app_pool {\n  least_conn;\n  server 127.0.0.1:8081 max_fails=3 fail_timeout=15s;\n  server 127.0.0.1:8082 max_fails=3 fail_timeout=15s;\n  keepalive 32;\n}\n\nserver {\n  listen 80;\n  location /api/ {\n    proxy_pass http://app_pool;\n    proxy_http_version 1.1;\n    proxy_set_header Connection \"\";\n    proxy_set_header Host $host;\n    proxy_set_header X-Real-IP $remote_addr;\n    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;\n  }\n}" },
              { type: "callout", variant: "mint", title: "Зачем нужны keepalive 32 + HTTP/1.1 + Connection \"\"", text: "По умолчанию Nginx ходит к upstream по HTTP/1.0 и закрывает сокет после каждого запроса. Связка `keepalive 32` + `proxy_http_version 1.1` + очистка `Connection` держит пул открытых сокетов, ускоряя ответы и спасая от шторма `TIME_WAIT`." }
            ]
          },
          {
            title: "Словарик урока",
            estMin: 4,
            blocks: [
              {
                type: "glossary",
                items: [
                  { term: "upstream", desc: "Именованная группа бэкенд-серверов, между которыми Nginx балансирует трафик." },
                  { term: "least_conn", desc: "Алгоритм балансировки, направляющий новый запрос на сервер с наименьшим числом активных соединений." },
                  { term: "X-Real-IP / X-Forwarded-For", desc: "HTTP-заголовки, передающие приложению настоящий IP-адрес клиента за обратным прокси." },
                  { term: "502 vs 504", desc: "`502 Bad Gateway` — бэкенд отказал/упал; `504 Gateway Timeout` — бэкенд не успел ответить за `proxy_read_timeout`." }
                ]
              }
            ]
          }
        ]
      },

      // 5. [practice] Практика: обеденный пик (upstream балансировка)
      {
        id: "m05-l05-practice-lunch-peak",
        kind: "practice",
        category: "Практика · Nginx",
        title: "Практика: обеденный пик",
        durationMin: 8,
        lab: {
          goal: "Подключить второй экземпляр бэкенда `127.0.0.1:8082` в `upstream food_api` и применить конфиг без простоя.",
          briefing: "В 12:30 на сервис доставки еды обрушился обеденный пик — первый инстанс `127.0.0.1:8081` перегружен. Коллеги уже подняли вторую копию на `127.0.0.1:8082`, осталось включить её в балансировщик.\n\n1. Убедитесь через `ss -tulpn`, что оба порта `8081` и `8082` слушают.\n2. В `/etc/nginx/sites-enabled/food.conf` раскомментируйте строку `# server 127.0.0.1:8082;` в блоке `upstream food_api`.\n3. Выполните `nginx -t` и плавно примените изменения через `systemctl reload nginx`.",
          hints: [
            "`ss -tulpn` и `cat /etc/nginx/sites-enabled/food.conf`",
            "`sed -i 's/# server 127.0.0.1:8082;/server 127.0.0.1:8082;/g' /etc/nginx/sites-enabled/food.conf`",
            "`nginx -t` → `systemctl reload nginx`"
          ],
          solution: "ss -tulpn\nsed -i 's/# server 127.0.0.1:8082;/server 127.0.0.1:8082;/g' /etc/nginx/sites-enabled/food.conf\nnginx -t\nsystemctl reload nginx",
          envSpec: {
            hostname: "lb-01",
            initialCwd: "/etc/nginx/sites-enabled",
            initialFiles: {
              "/etc/nginx/sites-enabled/food.conf": "upstream food_api {\n  server 127.0.0.1:8081;\n  # server 127.0.0.1:8082;\n}\n\nserver {\n  listen 80;\n  server_name food.local;\n  location / {\n    proxy_pass http://food_api;\n    proxy_set_header Host $host;\n    proxy_set_header X-Real-IP $remote_addr;\n  }\n}"
            },
            services: {
              nginx: { active: true, enabled: true, port: 80, desc: "Nginx Load Balancer" },
              api1: { active: true, enabled: true, port: 8081, bind: "127.0.0.1", desc: "Food API #1" },
              api2: { active: true, enabled: true, port: 8082, bind: "127.0.0.1", desc: "Food API #2" }
            }
          },
          checks: [
            { label: "В food.conf активны оба узла upstream (8081 и 8082 без комментария)", check: (e) => { const t = e.files["/etc/nginx/sites-enabled/food.conf"] || ""; return t.includes("127.0.0.1:8081;") && t.includes("server 127.0.0.1:8082;") && !t.includes("# server 127.0.0.1:8082"); } },
            { label: "Конфигурация проверена командой nginx -t", check: (e) => e.history.some((c) => c.includes("nginx -t")) },
            { label: "Выполнен плавный reload Nginx без простоя", check: (e) => e.services.nginx.active && e.history.some((c) => c.includes("systemctl reload nginx")) }
          ]
        }
      },

      // 6. [theory] HTTPS: TLS, сертификаты, Let's Encrypt
      {
        id: "m05-l06-https-tls",
        kind: "theory",
        category: "Nginx · Теория",
        title: "HTTPS: TLS, сертификаты, Let's Encrypt",
        durationMin: 16,
        videos: [
          { title: "ВСЯ ИСТОРИЯ ШИФРОВАНИЯ", url: "https://www.youtube.com/watch?v=jLtqgI4o5ss" }
        ],
        steps: [
          {
            title: "Зачем нужен TLS и как проходит TLS Handshake",
            estMin: 5,
            blocks: [
              { type: "paragraph", text: "**HTTPS** — это обычный HTTP, упакованный внутрь защищённого туннеля **TLS (Transport Layer Security)**. Он решает сразу две задачи: **шифрование** (никто по пути в Wi-Fi или у провайдера не прочитает пароли и токены) и **аутентификацию** (браузер уверен, что общается именно с вашим сервером, а не с подменой)." },
              {
                type: "list",
                items: [
                  "**1. ClientHello:** браузер отправляет поддерживаемую версию TLS (1.3), список шифров и имя нужного сайта (**SNI** — позволяет держать разные сертификаты на одном IP);",
                  "**2. ServerHello + Certificate:** Nginx присылает публичный сертификат (`fullchain.pem`), подписанный доверенным центром сертификации (CA), и доказывает владение приватным ключом (`privkey.pem`);",
                  "**3. Сеансовый ключ:** стороны по асимметричной криптографии договариваются о быстром симметричном ключе, и дальше весь HTTP-трафик летит зашифрованным."
                ]
              }
            ]
          },
          {
            title: "Let's Encrypt, Certbot и автопродление",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "Раньше TLS-сертификаты стоили сотни долларов и выдавались на годы. Сегодня стандарт индустрии — бесплатный центр сертификации **Let's Encrypt** и протокол **ACME** (`certbot`), который автоматически проверяет владение доменом (через `HTTP-01` на 80 порту или `DNS-01` TXT-запись) и продлевает сертификат каждые 60–90 дней." },
              { type: "case", title: "Из практики: протухший сертификат в воскресенье ночью", text: "Классическая авария — сертификат истёк, и все клиенты видят красный экран браузера `NET::ERR_CERT_DATE_INVALID`, а мобильные приложения перестают работать. Причина почти всегда одна: на сервере забыли настроить cron/systemd-таймер для `certbot renew` или не повесили мониторинг срока действия сертификата (алерт за 14 дней до истечения)." }
            ]
          },
          {
            title: "Продакшн-конфиг HTTPS и 301-редирект с 80 на 443",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "Порт `80` оставляют открытым только для двух вещей: проверки ACME и автоматического **301-редиректа** пользователей на защищённый порт `443`. Современный конфиг использует `TLSv1.2 TLSv1.3` и указывает `fullchain.pem` (сертификат + промежуточный CA), а не голый `cert.pem`:" },
              { type: "code", lang: "nginx", runnable: false, code: "server {\n  listen 80;\n  server_name shop.local;\n  return 301 https://$host$request_uri;\n}\n\nserver {\n  listen 443 ssl http2;\n  server_name shop.local;\n\n  ssl_certificate     /etc/letsencrypt/live/shop.local/fullchain.pem;\n  ssl_certificate_key /etc/letsencrypt/live/shop.local/privkey.pem;\n  ssl_protocols       TLSv1.2 TLSv1.3;\n\n  location / {\n    proxy_pass http://127.0.0.1:8080;\n  }\n}" },
              { type: "callout", variant: "warn", title: "Почему fullchain.pem, а не cert.pem?", text: "Если указать только `cert.pem` без промежуточного сертификата CA, десктопный Chrome может «дотянуть» цепочку сам, а вот `curl`, Go-клиенты и Android упадут с ошибкой `unable to verify the first certificate`." }
            ]
          },
          {
            title: "Словарик урока",
            estMin: 3,
            blocks: [
              {
                type: "glossary",
                items: [
                  { term: "TLS Termination", desc: "Расшифровка HTTPS на Nginx/балансировщике с дальнейшей передачей чистого HTTP на внутренние бэкенды." },
                  { term: "SNI", desc: "Server Name Indication — расширение TLS, позволяющее Nginx выбрать нужный сертификат до расшифровки HTTP." },
                  { term: "ACME / Let's Encrypt", desc: "Автоматический протокол и бесплатный CA для выпуска и продления доверенных TLS-сертификатов." },
                  { term: "301 Moved Permanently", desc: "Постоянный HTTP-редирект, переводящий клиентов с `http://` на `https://`." }
                ]
              }
            ]
          }
        ]
      },

      // 7. [practice] Практика: замок в адресной строке (HTTPS)
      {
        id: "m05-l07-practice-https",
        kind: "practice",
        category: "Практика · Nginx",
        title: "Практика: замок в адресной строке",
        durationMin: 8,
        lab: {
          goal: "Включить 301-редирект 80→443, исправить путь к `privkey.pem`, открыть 443/tcp в UFW и запустить Nginx.",
          briefing: "Вы получили TLS-сертификаты Let's Encrypt для `pay.local`, но HTTPS пока не работает: в конфиге опечатка в имени ключа, редирект закомментирован, а порт 443 закрыт в файрволе.\n\n1. Проверьте файлы сертификатов (`ls /etc/letsencrypt/live/pay.local`).\n2. В `/etc/nginx/sites-enabled/pay.conf` раскомментируйте `return 301 https://$host$request_uri;` и исправьте `wrongkey.pem` на `privkey.pem`.\n3. Откройте `443/tcp` в UFW (`ufw allow 443/tcp`), проверьте `nginx -t` и запустите `systemctl start nginx`.",
          hints: [
            "`ls /etc/letsencrypt/live/pay.local`",
            "`sed -i 's/# return 301/return 301/g' /etc/nginx/sites-enabled/pay.conf` и `sed -i 's/wrongkey.pem/privkey.pem/g' /etc/nginx/sites-enabled/pay.conf`",
            "`ufw allow 443/tcp` → `nginx -t` → `systemctl start nginx`"
          ],
          solution: "ls /etc/letsencrypt/live/pay.local\nsed -i 's/# return 301/return 301/g' /etc/nginx/sites-enabled/pay.conf\nsed -i 's/wrongkey.pem/privkey.pem/g' /etc/nginx/sites-enabled/pay.conf\nufw allow 443/tcp\nnginx -t\nsystemctl start nginx",
          envSpec: {
            hostname: "tls-edge-01",
            initialCwd: "/etc/nginx/sites-enabled",
            initialFiles: {
              "/etc/letsencrypt/live/pay.local/fullchain.pem": "-----BEGIN CERTIFICATE-----\nDEMO-CERT\n-----END CERTIFICATE-----",
              "/etc/letsencrypt/live/pay.local/privkey.pem": "-----BEGIN PRIVATE KEY-----\nDEMO-KEY\n-----END PRIVATE KEY-----",
              "/etc/nginx/sites-enabled/pay.conf": "server {\n  listen 80;\n  server_name pay.local;\n  # return 301 https://$host$request_uri;\n}\n\nserver {\n  listen 443 ssl;\n  server_name pay.local;\n  ssl_certificate /etc/letsencrypt/live/pay.local/fullchain.pem;\n  ssl_certificate_key /etc/letsencrypt/live/pay.local/wrongkey.pem;\n  location / {\n    proxy_pass http://127.0.0.1:8080;\n  }\n}"
            },
            firewall: {
              active: true,
              rules: ["22/tcp ALLOW Anywhere", "80/tcp ALLOW Anywhere"]
            },
            services: {
              nginx: { active: false, enabled: true, port: 443, desc: "Nginx TLS Edge" }
            },
            nginxValidator: (e) => {
              const t = e.files["/etc/nginx/sites-enabled/pay.conf"] || "";
              if (t.includes("wrongkey.pem")) {
                return { ok: false, error: "nginx: [emerg] cannot load certificate key \"/etc/letsencrypt/live/pay.local/wrongkey.pem\": No such file" };
              }
              return { ok: true };
            }
          },
          checks: [
            { label: "В pay.conf включён 301-редирект на HTTPS и указан верный ключ privkey.pem", check: (e) => { const t = e.files["/etc/nginx/sites-enabled/pay.conf"] || ""; return !t.includes("# return 301") && t.includes("return 301 https://") && t.includes("privkey.pem") && !t.includes("wrongkey.pem"); } },
            { label: "Открыт порт 443/tcp в UFW", check: (e) => e.firewall.rules.some((r) => r.includes("443") && r.includes("ALLOW")) },
            { label: "Пройден nginx -t и сервис nginx запущен", check: (e) => e.services.nginx.active && e.history.some((c) => c.includes("nginx -t")) }
          ]
        }
      },

      // 8. [theory] Nginx: журналы, ограничение частоты, защита
      {
        id: "m05-l08-logs-ratelimit",
        kind: "theory",
        category: "Nginx · Теория",
        title: "Nginx: журналы, ограничение частоты, защита",
        durationMin: 15,
        steps: [
          {
            title: "Журналы access_log и error_log: золотая жила при разборе сбоев",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "Nginx ведёт два главных журнала в `/var/log/nginx/`: **`access.log`** (каждый пришедший HTTP-запрос: IP клиента, метод, URL, код ответа, время обработки) и **`error.log`** (почему именно случилась ошибка — отказ upstream, нет файла на диске, сработал rate-limit)." },
              { type: "paragraph", text: "В продакшне к стандартному формату логов почти всегда добавляют **`$request_time`** (общее время ответа клиенту) и **`$upstream_response_time`** (сколько думал сам бэкенд). Если `$request_time = 2.5s`, а `$upstream_response_time = 0.02s` — тормозит сеть клиента, а не ваш код!" },
              { type: "code", lang: "bash", code: "grep ERROR /var/log/app.log" }
            ]
          },
          {
            title: "Ограничение частоты запросов: limit_req_zone и burst",
            estMin: 5,
            blocks: [
              { type: "paragraph", text: "Если бот начал перебирать пароли на `/api/login` по 200 запросов в секунду, он быстро забьёт пул подключений к БД. В Nginx встроена защита по алгоритму «дырявого ведра» (leaky bucket): сначала в блоке `http` объявляют зону в разделяемой памяти (`limit_req_zone`), а затем применяют её в нужном `location`:" },
              { type: "code", lang: "nginx", runnable: false, code: "limit_req_zone $binary_remote_addr zone=login_limit:10m rate=5r/s;\n\nserver {\n  listen 443 ssl;\n  location /api/login {\n    limit_req zone=login_limit burst=10 nodelay;\n    limit_req_status 429;\n    proxy_pass http://127.0.0.1:8080;\n  }\n}" },
              {
                type: "list",
                items: [
                  "`$binary_remote_addr` — ключ по IP клиента (занимает всего 64 байта, 10 МБ хватает на ~160 000 уникальных IP);",
                  "`rate=5r/s` — устойчивая скорость 5 запросов в секунду (1 запрос каждые 200 мс);",
                  "`burst=10 nodelay` — разрешает кратковременный всплеск до 10 запросов сразу, а всё сверх лимита режет кодом **`429 Too Many Requests`**."
                ]
              }
            ]
          },
          {
            title: "Базовый харденинг Nginx в продакшне",
            estMin: 3,
            blocks: [
              {
                type: "visual-files",
                title: "Обязательные директивы защиты",
                variant: "mint",
                rows: [
                  { name: "server_tokens off;", note: "Скрывает точную версию Nginx в заголовках и на страницах ошибок", status: "good" },
                  { name: "client_max_body_size 10m;", note: "Ограничивает размер загружаемых файлов (защита от переполнения диска)", status: "good" },
                  { name: "deny all; (для /.git и /.env)", note: "Блокирует случайную отдачу скрытых служебных файлов", status: "" },
                  { name: "proxy_read_timeout 30s;", note: "Не даёт зависшему бэкенду навечно удерживать воркеры", status: "" }
                ]
              },
              { type: "case", title: "Из практики: забытый /.git в корне сайта", text: "При деплое через `git pull` прямо в `/var/www/site` забыли закрыть папку `.git` в Nginx. Сканер выкачал историю коммитов вместе с файлом `.env`. Правило `location ~ /\\. { deny all; }` и сборка артефактов вне web-корня полностью исключают такие утечки." }
            ]
          },
          {
            title: "Словарик урока",
            estMin: 3,
            blocks: [
              {
                type: "glossary",
                items: [
                  { term: "Rate Limiting", desc: "Ограничение числа запросов в единицу времени с одного IP (`limit_req_zone` + `limit_req`)." },
                  { term: "HTTP 429", desc: "Too Many Requests — стандартный код ответа при превышении квоты частоты запросов." },
                  { term: "$upstream_response_time", desc: "Переменная лога Nginx, показывающая чистое время ответа бэкенда без задержек клиентской сети." },
                  { term: "server_tokens off", desc: "Директива, убирающая номер версии Nginx из HTTP-заголовка `Server`." }
                ]
              }
            ]
          }
        ]
      },

      // 9. [practice] Практика: кто стучится в сервис (анализ логов и rate-limit)
      {
        id: "m05-l09-practice-ratelimit",
        kind: "practice",
        category: "Практика · Nginx",
        title: "Практика: кто стучится в сервис",
        durationMin: 8,
        lab: {
          goal: "Выявить атакующий IP в `/var/log/nginx/access.log` и включить `limit_req` для `/api/login`.",
          briefing: "Мониторинг зафиксировал всплеск ошибок `401` на эндпоинте авторизации `/api/login`.\n\n1. Отфильтруйте все строки с кодом `401` из `/var/log/nginx/access.log` и сохраните их в `/home/devops/bruteforce.log`.\n2. В `/etc/nginx/sites-enabled/api.conf` включите защиту от перебора (раскомментируйте строку `# limit_req zone=login_limit burst=10 nodelay;`).\n3. Проверьте конфиг `nginx -t` и примените через `systemctl reload nginx`.",
          hints: [
            "`grep 401 /var/log/nginx/access.log > /home/devops/bruteforce.log`",
            "`sed -i 's/# limit_req/limit_req/g' /etc/nginx/sites-enabled/api.conf`",
            "`nginx -t` → `systemctl reload nginx`"
          ],
          solution: "grep 401 /var/log/nginx/access.log > /home/devops/bruteforce.log\nsed -i 's/# limit_req/limit_req/g' /etc/nginx/sites-enabled/api.conf\nnginx -t\nsystemctl reload nginx",
          envSpec: {
            hostname: "api-gw-01",
            initialCwd: "/home/devops",
            initialFiles: {
              "/var/log/nginx/access.log": "10.0.1.5 GET /health 200\n185.220.101.44 POST /api/login 401\n185.220.101.44 POST /api/login 401\n185.220.101.44 POST /api/login 401\n10.0.1.8 GET /api/catalog 200\n185.220.101.44 POST /api/login 401",
              "/etc/nginx/sites-enabled/api.conf": "limit_req_zone $binary_remote_addr zone=login_limit:10m rate=5r/s;\n\nserver {\n  listen 80;\n  location /api/login {\n    # limit_req zone=login_limit burst=10 nodelay;\n    proxy_pass http://127.0.0.1:8080;\n  }\n}"
            },
            services: {
              nginx: { active: true, enabled: true, port: 80, desc: "API Gateway Nginx" }
            }
          },
          checks: [
            { label: "В /home/devops/bruteforce.log собраны строки 401 с IP 185.220.101.44", check: (e) => { const t = e.files["/home/devops/bruteforce.log"] || ""; return t.includes("185.220.101.44") && t.includes("401") && !t.includes("200"); } },
            { label: "В api.conf активирована директива limit_req (без комментария)", check: (e) => { const t = e.files["/etc/nginx/sites-enabled/api.conf"] || ""; return t.includes("limit_req zone=login_limit") && !t.includes("# limit_req"); } },
            { label: "Пройден nginx -t и выполнен systemctl reload nginx", check: (e) => e.services.nginx.active && e.history.some((c) => c.includes("nginx -t")) && e.history.some((c) => c.includes("systemctl reload nginx")) }
          ]
        }
      },

      // 10. [practice] Миссия: день запуска (502 Bad Gateway + починка конфига)
      {
        id: "m05-l10-mission-launch",
        kind: "practice",
        category: "Миссия · Nginx",
        title: "Миссия: день запуска",
        durationMin: 9,
        lab: {
          goal: "Найти реальный порт бэкенда, починить `proxy_pass` и синтаксис в `/etc/nginx/sites-enabled/launch.conf` и восстановить ответ 200 OK.",
          briefing: "Через 5 минут рекламный запуск, а сайт сначала отдавал `502 Bad Gateway`, а после попытки срочной правки Nginx вообще упал!\n\n1. Посмотрите слушающие порты (`ss -tulpn`) и лог ошибок (`cat /var/log/nginx/error.log`), чтобы узнать реальный порт `shop_api`.\n2. Исправьте в `/etc/nginx/sites-enabled/launch.conf` неверный порт `9090` и забытую точку с запятой на `8080;`.\n3. Проверьте `nginx -t`, поднимите Nginx (`systemctl restart nginx`) и убедитесь в `200 OK` командой `curl -I http://localhost`.",
          hints: [
            "`ss -tulpn` покажет `127.0.0.1:8080` для `shop_api`",
            "`sed -i 's/9090/8080;/g' /etc/nginx/sites-enabled/launch.conf`",
            "`nginx -t` → `systemctl restart nginx` → `curl -I http://localhost`"
          ],
          solution: "ss -tulpn\ncat /var/log/nginx/error.log\nsed -i 's/9090/8080;/g' /etc/nginx/sites-enabled/launch.conf\nnginx -t\nsystemctl restart nginx\ncurl -I http://localhost",
          envSpec: {
            hostname: "prod-web-01",
            initialCwd: "/etc/nginx/sites-enabled",
            initialFiles: {
              "/etc/nginx/sites-enabled/launch.conf": "server {\n  listen 80;\n  server_name launch.local;\n  location / {\n    proxy_pass http://127.0.0.1:9090\n    proxy_set_header Host $host;\n  }\n}",
              "/var/log/nginx/error.log": "2026/12/06 09:59:12 [error] connect() failed (111: Connection refused) while connecting to upstream, upstream: \"http://127.0.0.1:9090/\""
            },
            services: {
              nginx: { active: false, enabled: true, port: 80, desc: "Production Nginx" },
              shop_api: { active: true, enabled: true, port: 8080, bind: "127.0.0.1", desc: "Shop Backend API" }
            },
            httpResolver: (url, e) => {
              if (!e.services.nginx.active) return { lines: ["curl: (7) Failed to connect: Connection refused"], kind: "err" };
              if (!(e.files["/etc/nginx/sites-enabled/launch.conf"] || "").includes("127.0.0.1:8080;")) {
                return { lines: ["HTTP/1.1 502 Bad Gateway", "Server: nginx/1.25.4"], kind: "err" };
              }
              return { lines: ["HTTP/1.1 200 OK", "Server: nginx/1.25.4", "X-Upstream: 127.0.0.1:8080"], kind: "ok" };
            }
          },
          checks: [
            { label: "В launch.conf указан proxy_pass http://127.0.0.1:8080;", check: (e) => (e.files["/etc/nginx/sites-enabled/launch.conf"] || "").includes("http://127.0.0.1:8080;") },
            { label: "Пройден nginx -t и сервис nginx активен", check: (e) => e.services.nginx.active && e.history.some((c) => c.includes("nginx -t")) },
            { label: "Восстановление подтверждено командой curl", check: (e) => e.history.some((c) => c.includes("curl")) }
          ]
        }
      },

      // 11. [theory] Инцидент Cloudflare 2019
      {
        id: "m05-l11-cloudflare-2019",
        kind: "theory",
        category: "Nginx · Разбор аварий",
        title: "Инцидент Cloudflare 2019",
        durationMin: 12,
        steps: [
          {
            title: "27 минут тишины для половины интернета",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "2 июля 2019 года крупнейший CDN и WAF-провайдер мира Cloudflare внезапно стал отвечать ошибкой `502 Bad Gateway` по всей планете. Причина оказалась не в DDoS-атаке и не в обрыве оптики — на всех edge-серверах компании загрузка CPU мгновенно упёрлась в **100%** из-за одного нового правила регулярного выражения." },
              { type: "case", title: "Из практики: катастрофический бэктрекинг (ReDoS)", text: "В новом правиле WAF написали регулярку с вложенными жадными квантификаторами вида `(?:(?:=|;)\\s*.*=.*)` без ограничения повторов. На обычных HTTP-запросах движок регулярных выражений (PCRE) перебирал миллиарды вариантов отката, вешая рабочие потоки Nginx намертво." }
            ]
          },
          {
            title: "Какие уроки из этого обязан вынести DevOps при настройке Nginx",
            estMin: 5,
            blocks: [
              {
                type: "list",
                items: [
                  "**Избегайте `location ~` там, где хватит `=` или `^~`:** префиксные и точные совпадения работают за наносекунды и не зависят от длины URL;",
                  "**Никаких вложенных квантификаторов `(.*)+` в `rewrite` и `map`:** проверяйте сложные регулярки на длинных строках до выкатки;",
                  "**Канареечная выкатка конфигов:** Cloudflare выкатил правило сразу на 100% дата-центров без поэтапного rollout на 1% трафика;",
                  "**Быстрый kill-switch:** всегда имейте проверенный откат конфига в Git за 1 команду."
                ]
              },
              {
                type: "visual-files",
                title: "Хорошие и опасные паттерны в Nginx",
                variant: "warn",
                rows: [
                  { name: "location = /healthz { ... }", note: "Точное совпадение — O(1), нулевой риск ReDoS", status: "good" },
                  { name: "location ^~ /static/ { ... }", note: "Префикс с остановкой regex — быстро и предсказуемо", status: "good" },
                  { name: "location ~ ^/(.*)+/admin$ { ... }", note: "Катастрофический backtracking — может повесить воркеры!", status: "bad" }
                ]
              }
            ]
          },
          {
            title: "Словарик урока",
            estMin: 3,
            blocks: [
              {
                type: "glossary",
                items: [
                  { term: "ReDoS", desc: "Regular Expression Denial of Service — исчерпание CPU из-за экспоненциального перебора (backtracking) в регулярном выражении." },
                  { term: "WAF", desc: "Web Application Firewall — пограничный фильтр HTTP-запросов, блокирующий SQLi, XSS и ботов." },
                  { term: "Canary Rollout", desc: "Поэтапная выкатка изменений сначала на малую долю серверов или трафика (1–5%) с контролем метрик." }
                ]
              }
            ]
          }
        ]
      },

      // 12. [practice] Финал модуля: веб-сервер для второго региона
      {
        id: "m05-l12-capstone-region2",
        kind: "practice",
        category: "Финал модуля 05",
        title: "Финал модуля: веб-сервер для второго региона",
        durationMin: 10,
        lab: {
          goal: "Настроить продакшн-edge для второго региона: upstream из двух узлов, HTTPS-редирект, rate-limit, UFW 443 и автозагрузка Nginx.",
          briefing: "Компания открывает второй регион (`eu-edge-01`). Соберите боевую конфигурацию воедино:\n\n1. В `/etc/nginx/sites-enabled/eu.conf` активируйте (уберите `# `):\n   - второй бэкенд `server 127.0.0.1:8082;` в `upstream eu_app`;\n   - редирект `return 301 https://$host$request_uri;`;\n   - защиту `limit_req zone=eu_limit burst=30 nodelay;`.\n2. Откройте порт `443/tcp` в UFW.\n3. Проверьте `nginx -t`, запустите и включите в автозагрузку `nginx` (`systemctl start nginx`, `systemctl enable nginx`), проверьте `curl -I http://eu.shop.local`.",
          hints: [
            "`sed -i 's/# server 127.0.0.1:8082;/server 127.0.0.1:8082;/g' /etc/nginx/sites-enabled/eu.conf`",
            "`sed -i 's/# return 301/return 301/g' /etc/nginx/sites-enabled/eu.conf` и `sed -i 's/# limit_req/limit_req/g' /etc/nginx/sites-enabled/eu.conf`",
            "`ufw allow 443/tcp` → `nginx -t` → `systemctl start nginx` → `systemctl enable nginx` → `curl -I http://eu.shop.local`"
          ],
          solution: "sed -i 's/# server 127.0.0.1:8082;/server 127.0.0.1:8082;/g' /etc/nginx/sites-enabled/eu.conf\nsed -i 's/# return 301/return 301/g' /etc/nginx/sites-enabled/eu.conf\nsed -i 's/# limit_req/limit_req/g' /etc/nginx/sites-enabled/eu.conf\nufw allow 443/tcp\nnginx -t\nsystemctl start nginx\nsystemctl enable nginx\ncurl -I http://eu.shop.local",
          envSpec: {
            hostname: "eu-edge-01",
            initialCwd: "/etc/nginx/sites-enabled",
            initialFiles: {
              "/etc/nginx/sites-enabled/eu.conf": "limit_req_zone $binary_remote_addr zone=eu_limit:10m rate=20r/s;\n\nupstream eu_app {\n  server 127.0.0.1:8081;\n  # server 127.0.0.1:8082;\n}\n\nserver {\n  listen 80;\n  server_name eu.shop.local;\n  # return 301 https://$host$request_uri;\n}\n\nserver {\n  listen 443 ssl;\n  server_name eu.shop.local;\n  ssl_certificate /etc/letsencrypt/live/eu/fullchain.pem;\n  ssl_certificate_key /etc/letsencrypt/live/eu/privkey.pem;\n  location / {\n    # limit_req zone=eu_limit burst=30 nodelay;\n    proxy_pass http://eu_app;\n    proxy_set_header Host $host;\n    proxy_set_header X-Real-IP $remote_addr;\n  }\n}"
            },
            firewall: {
              active: true,
              rules: ["22/tcp ALLOW Anywhere", "80/tcp ALLOW Anywhere"]
            },
            services: {
              nginx: { active: false, enabled: false, port: 443, desc: "EU Edge Nginx" },
              app1: { active: true, enabled: true, port: 8081, bind: "127.0.0.1", desc: "EU API #1" },
              app2: { active: true, enabled: true, port: 8082, bind: "127.0.0.1", desc: "EU API #2" }
            },
            httpResolver: (url, e) => {
              if (!e.services.nginx.active) return { lines: ["curl: (7) Connection refused"], kind: "err" };
              return { lines: ["HTTP/1.1 301 Moved Permanently", "Location: https://eu.shop.local/", "Server: nginx"], kind: "ok" };
            }
          },
          checks: [
            { label: "В eu.conf включены upstream 8082, 301-редирект и limit_req", check: (e) => { const t = e.files["/etc/nginx/sites-enabled/eu.conf"] || ""; return !t.includes("# server 127.0.0.1:8082") && !t.includes("# return 301") && !t.includes("# limit_req"); } },
            { label: "Порт 443/tcp открыт в UFW и выполнен nginx -t", check: (e) => e.firewall.rules.some((r) => r.includes("443") && r.includes("ALLOW")) && e.history.some((c) => c.includes("nginx -t")) },
            { label: "Nginx запущен (active), включён в автозагрузку (enabled) и проверен через curl", check: (e) => e.services.nginx.active && e.services.nginx.enabled && e.history.some((c) => c.includes("curl")) }
          ]
        }
      },

      // 13. [exam] Квиз: Nginx (5 questions)
      {
        id: "m05-l13-exam-nginx",
        kind: "exam",
        category: "Квиз · Модуль 05",
        title: "Квиз: Nginx",
        durationMin: 6,
        passScore: 4,
        questions: [
          {
            q: "Как `location /api/ { proxy_pass http://backend/; }` (со слэшем в конце) передаст запрос `GET /api/orders` на бэкенд?",
            options: ["Как `GET /orders` (префикс `/api/` обрежется)", "Как `GET /api/orders` без изменений", "Как `GET /api//orders`", "Nginx вернёт 500 Internal Server Error"],
            correctIndex: 0,
            explanation: "Когда в `proxy_pass` указан URI (даже одиночный `/`), Nginx заменяет совпавший префикс `location` на этот URI."
          },
          {
            q: "Какой блок `location` победит первым при запросе `GET /health`?",
            options: ["`location = /health`", "`location ~ /health`", "`location /health`", "`location ^~ /h`"],
            correctIndex: 0,
            explanation: "Модификатор `=` (точное совпадение) имеет высший приоритет и сразу завершает поиск."
          },
          {
            q: "В чём разница между `502 Bad Gateway` и `504 Gateway Timeout` от Nginx?",
            options: ["502 — бэкенд отказал/упал или вернул битый ответ; 504 — бэкенд не успел ответить за таймаут", "502 — ошибка клиента; 504 — не найден файл статики", "502 — истёк TLS-сертификат; 504 — сработал rate-limit", "Это синонимы одной и той же ошибки"],
            correctIndex: 0,
            explanation: "При 502 соединение с upstream сорвалось/отклонено, а при 504 бэкенд принял запрос, но слишком долго думал."
          },
          {
            q: "Почему для TLS в Nginx нужно указывать `fullchain.pem`, а не одиночный `cert.pem`?",
            options: ["`fullchain.pem` включает промежуточные сертификаты CA, без которых часть клиентов не проверит цепочку доверия", "`cert.pem` содержит приватный ключ", "`fullchain.pem` автоматически включает HTTP/3", "Nginx вообще не читает файлы `.pem`"],
            correctIndex: 0,
            explanation: "Без промежуточного сертификата клиенты вроде `curl`, Go или Android выдают ошибку проверки цепочки CA."
          },
          {
            q: "Какая пара команд безопасно применяет обновлённый конфиг Nginx без разрыва текущих соединений?",
            options: ["`nginx -t && systemctl reload nginx`", "`systemctl stop nginx && systemctl start nginx`", "`kill -9 $(pidof nginx)`", "`nginx -s stop`"],
            correctIndex: 0,
            explanation: "`nginx -t` ловит синтаксические ошибки заранее, а `reload` плавно заменяет воркеры без простоя."
          }
        ]
      }
    ]
  },

  // ==================== MODULE 06: GIT: ОСНОВЫ ДЛЯ ДЕВОПСА (15 items) ====================
  {
    id: "m06",
    num: "06",
    title: "Git: основы для девопса",
    interviewTopic: "Git",
    lessons: [
      // 1. [theory] Настройка, первый коммит, основы
      {
        id: "m06-l01-git-basics",
        kind: "theory",
        category: "Git · Теория",
        title: "Настройка, первый коммит, основы",
        durationMin: 15,
        videos: [
          { title: "GIT ЗА 30 МИНУТ ДЛЯ НАЧИНАЮЩИХ", url: "https://www.youtube.com/watch?v=vhQ0tV0pWrY" }
        ],
        steps: [
          {
            title: "Зачем Git нужен DevOps-инженеру (Infrastructure as Code)",
            estMin: 3,
            blocks: [
              { type: "paragraph", text: "В современном DevOps **Git — это источник истины** для всей инфраструктуры: Dockerfile, манифесты Kubernetes, плейбуки Ansible, код Terraform, конфиги Nginx и пайплайны CI/CD хранятся в репозиториях. Когда что-то ломается в продакшне, вы не гадаете «кто и что поправил вчера руками», а открываете `git log` и за 10 секунд видите автора, причину и точный дифф." },
              { type: "case", title: "Из практики: сервер «снежинка» без Git", text: "Конфиг балансировщика правили по SSH полгода без фиксации в Git. Когда диск сгорел, на восстановление всех тонких правил ушло два дня. С Git-репозиторием и Ansible новый узел поднимается за 5 минут." }
            ]
          },
          {
            title: "Три области Git: Working Tree → Staging Area → Repository",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "Чтобы никогда не путаться в командах `git add`, `git commit` и `git status`, запомните три зоны, через которые проходит каждое изменение:" },
              {
                type: "visual-files",
                title: "Жизненный цикл файла в Git",
                variant: "mint",
                rows: [
                  { name: "1. Working Directory", note: "Обычные файлы на диске, которые вы прямо сейчас редактируете", status: "" },
                  { name: "2. Staging Area (Index)", note: "Черновик будущего коммита: сюда попадают файлы после git add", status: "good" },
                  { name: "3. Local Repository (.git)", note: "Неизменяемая история снимков (коммитов) после git commit", status: "good" }
                ]
              },
              { type: "paragraph", text: "Зачем нужна промежуточная зона `Staging Area`? Она позволяет из пяти изменённых файлов собрать два аккуратных, атомарных коммита (например, отдельно правку Nginx, отдельно обновление README), вместо одной нечитаемой свалки." }
            ]
          },
          {
            title: "Базовая настройка и первый коммит",
            estMin: 5,
            blocks: [
              { type: "paragraph", text: "Перед первым коммитом на новой машине представьтесь Git — имя и email записываются внутрь каждого коммита и отображаются в GitLab/GitHub:" },
              { type: "code", lang: "bash", code: "mkdir -p ~/git-demo && cd ~/git-demo\ngit init\ngit config --global user.name \"DevOps Engineer\"\ngit config --global user.email \"devops@company.local\"\necho \"Demo Repo\" > README.md\ngit status\ngit add README.md\ngit commit -m \"init demo repo\"\ngit log --oneline" },
              { type: "callout", variant: "mint", title: "Пишите осмысленные сообщения коммитов", text: "Вместо `fix` или `wip2` используйте понятный стандарт (например Conventional Commits): `fix(nginx): increase proxy_read_timeout to 60s` или `feat(tf): add private db subnet`." }
            ]
          },
          {
            title: "Словарик урока",
            estMin: 3,
            blocks: [
              {
                type: "glossary",
                items: [
                  { term: "Commit", desc: "Неизменяемый снимок состояния проекта с уникальным SHA-хешем, автором, датой и ссылкой на родителя." },
                  { term: "Staging Area (Index)", desc: "Промежуточная область подготовки файлов, которые войдут в следующий коммит (`git add`)." },
                  { term: "HEAD", desc: "Указатель на текущий коммит или активную ветку, в которой вы сейчас находитесь." }
                ]
              }
            ]
          }
        ]
      },

      // 2. [practice] Практика: настройки под Git
      {
        id: "m06-l02-practice-config",
        kind: "practice",
        category: "Практика · Git",
        title: "Практика: настройки под Git",
        durationMin: 6,
        lab: {
          goal: "Инициализировать репозиторий, настроить `user.name` и `user.email` и закоммитить `README.md`.",
          briefing: "Вы начинаете вести рабочие заметки и ранбуки в каталоге `/home/devops/infra-notes`.\n\n1. Инициализируйте Git-репозиторий (`git init`).\n2. Настройте автора коммитов: `git config --global user.name \"DevOps Engineer\"` и `git config --global user.email \"devops@company.local\"`.\n3. Добавьте `README.md` в индекс (`git add README.md`) и сделайте первый коммит (`git commit -m \"init infra notes\"`).",
          hints: [
            "`git init`",
            "`git config --global user.name \"DevOps Engineer\"` и `git config --global user.email \"devops@company.local\"`",
            "`git add README.md` → `git commit -m \"init infra notes\"`"
          ],
          solution: "git init\ngit config --global user.name \"DevOps Engineer\"\ngit config --global user.email \"devops@company.local\"\ngit add README.md\ngit commit -m \"init infra notes\"",
          envSpec: {
            hostname: "dev-workstation",
            initialCwd: "/home/devops/infra-notes",
            initialDirs: ["/home/devops/infra-notes"],
            initialFiles: {
              "/home/devops/infra-notes/README.md": "# Infra Notes\nRunbooks and configs"
            },
            git: {
              initialized: false,
              repoRoot: "/home/devops/infra-notes",
              branch: "main",
              branches: ["main"],
              staged: [],
              commits: [],
              stashes: [],
              remotes: {},
              pushed: false,
              conflicts: [],
              config: {}
            }
          },
          checks: [
            { label: "Репозиторий инициализирован (git init) и заданы user.name / user.email", check: (e) => e.git.initialized && Boolean(e.git.config && e.git.config["user.name"] && e.git.config["user.email"]) },
            { label: "Создан первый коммит с файлом README.md", check: (e) => e.git.commits.length >= 1 && e.git.commits.some((c) => c.files.some((f) => f.endsWith("README.md"))) },
            { label: "Staging Area пуст после коммита", check: (e) => e.git.commits.length >= 1 && e.git.staged.length === 0 }
          ]
        }
      },

      // 3. [theory] Ветки, merge, конфликты, revert/reset
      {
        id: "m06-l03-branches-merge",
        kind: "theory",
        category: "Git · Теория",
        title: "Ветки, merge, конфликты, revert/reset",
        durationMin: 17,
        videos: [
          { title: "ВЕТКИ, MERGE И REBASE В GIT", url: "https://www.youtube.com/watch?v=_JEcDTE5Y88" }
        ],
        steps: [
          {
            title: "Что такое ветка в Git на самом деле",
            estMin: 3,
            blocks: [
              { type: "paragraph", text: "Многие новички думают, что ветка — это тяжёлая копия всей папки проекта. В Git ветка — это просто **лёгкий файл-указатель размером 41 байт**, содержащий хеш одного коммита! Поэтому создавать и переключать ветки (`git switch -c feature/tls`) можно мгновенно и бесплатно." },
              { type: "paragraph", text: "В командной работе ветка `main` всегда остаётся стабильной и готовой к деплою, а каждая задача делается в отдельной ветке (`feature/...`, `fix/...`, `hotfix/...`)." }
            ]
          },
          {
            title: "Слияние (merge) и разрешение конфликтов",
            estMin: 5,
            blocks: [
              { type: "paragraph", text: "Когда задача готова, вы переключаетесь в целевую ветку (`git switch main`) и вливаете свою ветку (`git merge feature/tls`). Если `main` за это время не менялась, Git просто сдвинет указатель вперёд (**Fast-Forward**). Если в обеих ветках были новые коммиты — создастся **merge-коммит** с двумя родителями." },
              { type: "paragraph", text: "Если две ветки изменили **одну и ту же строку** файла, возникает **конфликт слияния**. Git не угадывает за вас — он вставляет маркеры прямо в файл:" },
              { type: "code", lang: "nginx", runnable: false, code: "<<<<<<< HEAD\nproxy_read_timeout 30s;\n=======\nproxy_read_timeout 60s;\n>>>>>>> feature/timeouts" },
              { type: "paragraph", text: "Алгоритм решения прост: открываете файл, оставляете правильный итоговый код, удаляете строки `<<<<<<<`, `=======`, `>>>>>>>`, затем выполняете `git add <файл>` и `git commit`." }
            ]
          },
          {
            title: "revert против reset: как безопасно откатывать ошибки",
            estMin: 5,
            blocks: [
              {
                type: "visual-files",
                title: "Когда использовать reset, а когда revert",
                variant: "warn",
                rows: [
                  { name: "git revert <hash>", note: "Создаёт НОВЫЙ коммит, отменяющий изменения старого — безопасно для общей ветки main!", status: "good" },
                  { name: "git reset --soft HEAD~1", note: "Отменяет последний локальный коммит, оставляя изменения в Staging Area", status: "" },
                  { name: "git reset --mixed HEAD~1", note: "Отменяет коммит и снимает файлы с индекса, но сохраняет правки на диске", status: "" },
                  { name: "git reset --hard HEAD~1", note: "Удаляет коммит И все несохранённые правки на диске — опасно в общих ветках!", status: "bad" }
                ]
              },
              { type: "case", title: "Из практики: правило общей ветки", text: "Если плохой коммит уже запушен в `main` — НИКОГДА не делайте `git reset --hard` + `git push --force`. У всех коллег сломается локальная история, а аудит потеряет след инцидента. Всегда откатывайте общую ветку через `git revert`." }
            ]
          },
          {
            title: "Словарик урока",
            estMin: 4,
            blocks: [
              {
                type: "glossary",
                items: [
                  { term: "Fast-Forward", desc: "Слияние без создания отдельного merge-коммита — простой сдвиг указателя ветки вперёд." },
                  { term: "Merge Conflict", desc: "Ситуация, когда две ветки по-разному изменили одни и те же строки, требующая ручного выбора." },
                  { term: "git revert", desc: "Безопасный откат через создание нового коммита с обратными изменениями." },
                  { term: "git reset", desc: "Перемещение указателя текущей ветки назад (для локальной правки незапушенной истории)." }
                ]
              }
            ]
          }
        ]
      },

      // 4. [practice] Практика: ветки и слияние
      {
        id: "m06-l04-practice-branches",
        kind: "practice",
        category: "Практика · Git",
        title: "Практика: ветки и слияние",
        durationMin: 7,
        lab: {
          goal: "Создать ветку `feature/tls`, закоммитить `tls.conf` и влить её в `main`.",
          briefing: "В репозитории `/home/devops/nginx-repo` нужно добавить настройку TLS через отдельную ветку.\n\n1. Создайте и переключитесь на ветку `feature/tls` (`git switch -c feature/tls`).\n2. Создайте файл `tls.conf` со строкой `ssl_protocols TLSv1.3;`, добавьте его (`git add tls.conf`) и закоммитьте (`git commit -m \"add tls config\"`).\n3. Вернитесь в `main` (`git switch main`) и выполните слияние (`git merge feature/tls`).",
          hints: [
            "`git switch -c feature/tls`",
            "`echo \"ssl_protocols TLSv1.3;\" > tls.conf` → `git add tls.conf` → `git commit -m \"add tls config\"`",
            "`git switch main` → `git merge feature/tls`"
          ],
          solution: "git switch -c feature/tls\necho \"ssl_protocols TLSv1.3;\" > tls.conf\ngit add tls.conf\ngit commit -m \"add tls config\"\ngit switch main\ngit merge feature/tls",
          envSpec: {
            hostname: "dev-workstation",
            initialCwd: "/home/devops/nginx-repo",
            initialDirs: ["/home/devops/nginx-repo"],
            initialFiles: {
              "/home/devops/nginx-repo/site.conf": "server { listen 80; }"
            },
            git: {
              initialized: true,
              repoRoot: "/home/devops/nginx-repo",
              branch: "main",
              branches: ["main"],
              staged: [],
              commits: [
                { hash: "a1b2c3d", branch: "main", message: "init nginx config", files: ["/home/devops/nginx-repo/site.conf"] }
              ],
              stashes: [],
              remotes: { origin: "git@gitlab.com:team/nginx-repo.git" },
              pushed: false,
              conflicts: []
            }
          },
          checks: [
            { label: "Создана ветка feature/tls", check: (e) => e.git.branches.includes("feature/tls") },
            { label: "В ветке feature/tls закоммичен файл tls.conf", check: (e) => e.git.commits.some((c) => c.branch === "feature/tls" && c.files.some((f) => f.endsWith("tls.conf"))) },
            { label: "Переключено обратно на main и ветка feature/tls влита в main", check: (e) => e.git.branch === "main" && e.git.commits.some((c) => c.branch === "main" && c.message.includes("Merge branch 'feature/tls'")) }
          ]
        }
      },

      // 5. [theory] .gitignore, stash и пароль в истории
      {
        id: "m06-l05-gitignore-stash",
        kind: "theory",
        category: "Git · Теория",
        title: ".gitignore, stash и пароль в истории",
        durationMin: 14,
        steps: [
          {
            title: ".gitignore: что никогда нельзя пушить в репозиторий",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "Файл **`.gitignore`** в корне репозитория указывает Git, какие шаблоны файлов и папок игнорировать при `git status` и `git add .`. Для DevOps-репозитория это критический барьер безопасности и чистоты:" },
              { type: "code", lang: "gitignore", runnable: false, code: "# Секреты и переменные окружения\n.env\n.env.*\n*.pem\n*.key\n\n# Состояние Terraform и временные кэши\n.terraform/\n*.tfstate\n*.tfstate.backup\n\n# Логи и артефакты ОС\n*.log\n.DS_Store" },
              { type: "callout", variant: "warn", title: ".gitignore не удаляет уже отслеживаемые файлы!", text: "Если вы сначала случайно закоммитили `.env`, а потом добавили `.env` в `.gitignore`, Git всё равно продолжит его отслеживать. Чтобы убрать файл из индекса (но оставить на диске), выполняют `git rm --cached .env` и коммитят удаление." }
            ]
          },
          {
            title: "git stash: карман для незавершённой работы",
            estMin: 3,
            blocks: [
              { type: "paragraph", text: "Представьте: вы полчаса переписываете Terraform-модуль, код ещё не готов к коммиту, но срочно нужно переключиться на ветку `main` и выкатить хотфикс. Команда **`git stash`** прячет все незакоммиченные правки в стек и делает рабочую директорию чистой. Когда хотфикс готов, вы возвращаетесь и восстанавливаете работу командой **`git stash pop`**." },
              { type: "code", lang: "bash", code: "mkdir -p ~/stash-demo && cd ~/stash-demo && git init\necho \"v1\" > app.conf && git add . && git commit -m \"init\"\ngit stash\ngit stash pop" }
            ]
          },
          {
            title: "Пароль попал в Git-историю: правильный план действий",
            estMin: 5,
            blocks: [
              { type: "paragraph", text: "Новичок, заметивший токен API или пароль БД в отправленном коммите, часто делает новый коммит с удалением строки и успокаивается. **Это иллюзия безопасности:** пароль навсегда остался в предыдущем коммите в `git log`!" },
              { type: "case", title: "Из практики: бот украл AWS-ключи за 90 секунд", text: "Разработчик случайно запушил файл с AWS Access Key в публичный репозиторий и через 2 минуты удалил его. За эти 2 минуты автоматические сканеры GitHub успели забрать ключ и запустили 40 GPU-инстансов для майнинга на \$12 000." },
              {
                type: "list",
                items: [
                  "**Шаг 1 (немедленно!):** считайте утёкший секрет скомпрометированным — **отзовите и перевыпустите (ротируйте)** пароль/токен/ключ в первую очередь;",
                  "**Шаг 2:** при необходимости вычистите файл из всей истории (`git filter-repo` или BFG Repo-Cleaner) и сделайте `push --force` по согласованию с командой;",
                  "**Шаг 3 (профилактика):** настройте pre-commit хук или CI-сканер секретов (`gitleaks` / `trufflehog`)."
                ]
              }
            ]
          },
          {
            title: "Словарик урока",
            estMin: 2,
            blocks: [
              {
                type: "glossary",
                items: [
                  { term: ".gitignore", desc: "Файл шаблонов путей, которые Git не отслеживает и не добавляет в коммиты." },
                  { term: "git stash", desc: "Временное хранилище (стек) незакоммиченных изменений рабочей директории." },
                  { term: "Ротация секретов", desc: "Обязательный отзыв и замена пароля/токена на новый сразу после его утечки в Git или логи." }
                ]
              }
            ]
          }
        ]
      },

      // 6. [theory] Удалённый репозиторий: clone, push, fetch, pull
      {
        id: "m06-l06-remotes",
        kind: "theory",
        category: "Git · Теория",
        title: "Удалённый репозиторий: clone, push, fetch, pull",
        durationMin: 14,
        steps: [
          {
            title: "Локальный и удалённый репозиторий (origin)",
            estMin: 3,
            blocks: [
              { type: "paragraph", text: "Git — распределённая система: у каждого инженера на ноутбуке лежит полная копия истории, а центральный сервер (**GitLab**, **GitHub**, **Bitbucket**) выступает общей точкой синхронизации. Ссылка на удалённый сервер называется **remote**, и по умолчанию при клонировании она получает имя **`origin`**." },
              { type: "paragraph", text: "Подключаться к удалённому репозиторию в продакшне принято по **SSH** (`git@gitlab.company.local:devops/infra.git`), а не по HTTPS с паролем — так безопаснее и не нужно вводить токен на каждый `push`." }
            ]
          },
          {
            title: "clone, fetch, pull и push: в чём разница",
            estMin: 5,
            blocks: [
              {
                type: "visual-files",
                title: "Четыре команды синхронизации с сервером",
                variant: "mint",
                rows: [
                  { name: "git clone <url>", note: "Скачивает весь репозиторий с нуля и автоматически настраивает remote origin", status: "" },
                  { name: "git fetch", note: "Безопасно скачивает новые коммиты и ветки с сервера, НЕ трогая ваши локальные файлы", status: "good" },
                  { name: "git pull", note: "Делает git fetch + сразу сливает изменения в текущую ветку (merge или --rebase)", status: "" },
                  { name: "git push -u origin <branch>", note: "Отправляет ваши локальные коммиты на сервер и запоминает связь веток (upstream)", status: "good" }
                ]
              },
              { type: "callout", variant: "mint", title: "Почему профи часто предпочитают git fetch", text: "`git fetch` абсолютно безопасен: вы можете сначала посмотреть, что изменилось на сервере (`git log HEAD..origin/main`), и только потом осознанно решить — делать `merge` или `rebase`." }
            ]
          },
          {
            title: "Управление несколькими remote и переезд между Git-серверами",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "У одного локального репозитория может быть несколько удалённых адресов (например `origin` и `gitlab`, или `upstream` при работе с форком). Посмотреть список позволяет `git remote -v`, а добавить новый — `git remote add <имя> <url>`:" },
              { type: "code", lang: "bash", code: "mkdir -p ~/remote-demo && cd ~/remote-demo && git init\ngit remote -v\ngit remote add gitlab git@gitlab.company.local:devops/demo.git\ngit remote -v\ngit fetch" }
            ]
          },
          {
            title: "Словарик урока",
            estMin: 2,
            blocks: [
              {
                type: "glossary",
                items: [
                  { term: "Remote (origin)", desc: "Именованная ссылка на удалённый Git-сервер для обмена ветками и коммитами." },
                  { term: "git fetch vs git pull", desc: "`fetch` только загружает метаданные с сервера; `pull` дополнительно сразу сливает их в текущую ветку." },
                  { term: "Tracking Branch (-u)", desc: "Привязка локальной ветки к удалённой, позволяющая далее писать короткие `git push` и `git pull`." }
                ]
              }
            ]
          }
        ]
      },

      // 7. [practice] Практика: переезд в GitLab
      {
        id: "m06-l07-practice-gitlab",
        kind: "practice",
        category: "Практика · Git",
        title: "Практика: переезд в GitLab",
        durationMin: 7,
        lab: {
          goal: "Добавить удалённый репозиторий `gitlab`, выполнить `git fetch` и отправить ветку `main` командой `git push`.",
          briefing: "Команда переносит репозиторий скриптов деплоя `/home/devops/deploy-scripts` со старого сервера в корпоративный GitLab.\n\n1. Посмотрите текущие remote-адреса командой `git remote -v`.\n2. Добавьте новый remote `gitlab` с URL `git@gitlab.company.local:devops/deploy-scripts.git`.\n3. Выполните `git fetch` и отправьте ветку `main` в новый сервер (`git push -u gitlab main`).",
          hints: [
            "`git remote -v`",
            "`git remote add gitlab git@gitlab.company.local:devops/deploy-scripts.git`",
            "`git fetch` → `git push -u gitlab main`"
          ],
          solution: "git remote -v\ngit remote add gitlab git@gitlab.company.local:devops/deploy-scripts.git\ngit fetch\ngit push -u gitlab main",
          envSpec: {
            hostname: "dev-workstation",
            initialCwd: "/home/devops/deploy-scripts",
            initialDirs: ["/home/devops/deploy-scripts"],
            initialFiles: {
              "/home/devops/deploy-scripts/deploy.sh": "#!/usr/bin/env bash\necho deploying"
            },
            git: {
              initialized: true,
              repoRoot: "/home/devops/deploy-scripts",
              branch: "main",
              branches: ["main"],
              staged: [],
              commits: [
                { hash: "c0ffee1", branch: "main", message: "initial deploy script", files: ["/home/devops/deploy-scripts/deploy.sh"] }
              ],
              stashes: [],
              remotes: { origin: "git@old-git.local:team/deploy.git" },
              pushed: false,
              conflicts: []
            }
          },
          checks: [
            { label: "Добавлен remote gitlab с адресом git@gitlab.company.local:devops/deploy-scripts.git", check: (e) => e.git.remotes.gitlab === "git@gitlab.company.local:devops/deploy-scripts.git" },
            { label: "Выполнена синхронизация git fetch", check: (e) => e.history.some((c) => c.includes("git fetch")) },
            { label: "Ветка отправлена в удалённый репозиторий (git push)", check: (e) => e.git.pushed === true }
          ]
        }
      },

      // 8. [theory] Запрос на слияние и ревью
      {
        id: "m06-l08-mr-review",
        kind: "theory",
        category: "Git · Теория",
        title: "Запрос на слияние и ревью",
        durationMin: 13,
        steps: [
          {
            title: "Зачем нужны Merge Request (MR) / Pull Request (PR)",
            estMin: 3,
            blocks: [
              { type: "paragraph", text: "В GitLab это называется **Merge Request (MR)**, в GitHub — **Pull Request (PR)**. Это формальный запрос на вливание вашей ветки (`feature/...` или `fix/...`) в защищённую `main`, вокруг которого строится контроль качества: автотесты CI, проверка линтерами (`terraform validate`, `ansible-lint`, `nginx -t`) и **Code Review** от коллег." },
              { type: "case", title: "Из практики: как один MR спас продакшн-базу", text: "Инженер правил Terraform-конфиг и случайно изменил имя кластера БД, из-за чего `terraform plan` в CI показал `1 to destroy, 1 to add` (удаление живой базы!). Автоматический комментарий CI прямо внутри MR и второй взгляд ревьюера остановили катастрофу до слияния." }
            ]
          },
          {
            title: "Protected Branches и файл CODEOWNERS",
            estMin: 5,
            blocks: [
              {
                type: "visual-files",
                title: "Защита ветки main в продакшн-командах",
                variant: "mint",
                rows: [
                  { name: "Запрет прямого push в main", note: "Любые изменения попадают в main только через Merge Request", status: "good" },
                  { name: "Запрет force push", note: "Никто не сможет случайно переписать общую историю коммитов", status: "good" },
                  { name: "Обязательный зелёный CI + 1–2 Approve", note: "Кнопка Merge заблокирована, пока не пройдены тесты и ревью", status: "" },
                  { name: "Файл CODEOWNERS", note: "Автоматически назначает ответственных ревьюеров по папкам и файлам", status: "" }
                ]
              },
              { type: "paragraph", text: "Файл **`CODEOWNERS`** лежит в корне или в `.gitlab/CODEOWNERS` и гарантирует, что правку в `terraform/prod/` или `nginx/` обязательно посмотрит команда инфраструктуры:" },
              { type: "code", lang: "text", runnable: false, code: "# Общий владелец репозитория\n* @devops-team\n\n# Критические папки требуют апрува SRE/Security\n/terraform/prod/ @sre-leads @secops\n/k8s/ingress/    @platform-net" }
            ]
          },
          {
            title: "Культура хорошего ревью и Git-флоу",
            estMin: 3,
            blocks: [
              {
                type: "list",
                items: [
                  "**Делайте MR маленькими:** правку на 50 строк просмотрят вдумчиво за 5 минут; MR на 1500 строк пролистают вслепую со словом «LGTM»;",
                  "**Пишите понятное описание:** что поменялось, *зачем* это нужно и как проверено;",
                  "**Trunk-Based Development / GitHub Flow:** короткоживущие feature-ветки (1–3 дня) быстро вливаются в `main` — меньше конфликтов и быстрее доставка."
                ]
              }
            ]
          },
          {
            title: "Словарик урока",
            estMin: 2,
            blocks: [
              {
                type: "glossary",
                items: [
                  { term: "MR / PR", desc: "Merge Request (GitLab) / Pull Request (GitHub) — запрос на ревью, автопроверку CI и слияние ветки." },
                  { term: "Protected Branch", desc: "Ветка с запретом прямого пуша, force-push и удаления без прохождения правил ревью." },
                  { term: "CODEOWNERS", desc: "Файл правил автоматического назначения обязательных ревьюеров на определённые пути в репозитории." }
                ]
              }
            ]
          }
        ]
      },

      // 9. [practice] Практика: merge request и ревью
      {
        id: "m06-l09-practice-mr",
        kind: "practice",
        category: "Практика · Git",
        title: "Практика: merge request и ревью",
        durationMin: 8,
        lab: {
          goal: "Подготовить ветку `fix/nginx-workers` для Merge Request: обновить `nginx.conf`, добавить `CODEOWNERS`, закоммитить и запушить.",
          briefing: "В репозитории `/home/devops/platform-infra` ветка `main` защищена — прямой пуш запрещён.\n\n1. Создайте рабочую ветку `fix/nginx-workers` (`git switch -c fix/nginx-workers`).\n2. В `nginx.conf` замените `worker_processes 1;` на `worker_processes auto;`, а также создайте файл `CODEOWNERS` со строкой `* @devops-team`.\n3. Добавьте изменения (`git add .`), сделайте коммит и отправьте ветку на сервер (`git push -u origin fix/nginx-workers`).",
          hints: [
            "`git switch -c fix/nginx-workers`",
            "`sed -i 's/worker_processes 1;/worker_processes auto;/g' nginx.conf` и `echo \"* @devops-team\" > CODEOWNERS`",
            "`git add .` → `git commit -m \"fix: set worker_processes auto and CODEOWNERS\"` → `git push -u origin fix/nginx-workers`"
          ],
          solution: "git switch -c fix/nginx-workers\nsed -i 's/worker_processes 1;/worker_processes auto;/g' nginx.conf\necho \"* @devops-team\" > CODEOWNERS\ngit add .\ngit commit -m \"fix: set nginx worker_processes auto and add CODEOWNERS\"\ngit push -u origin fix/nginx-workers",
          envSpec: {
            hostname: "dev-workstation",
            initialCwd: "/home/devops/platform-infra",
            initialDirs: ["/home/devops/platform-infra"],
            initialFiles: {
              "/home/devops/platform-infra/nginx.conf": "worker_processes 1;",
              "/home/devops/platform-infra/.gitignore": "*.log\n.env"
            },
            git: {
              initialized: true,
              repoRoot: "/home/devops/platform-infra",
              branch: "main",
              branches: ["main"],
              staged: [],
              commits: [
                { hash: "112233a", branch: "main", message: "base infra", files: ["/home/devops/platform-infra/nginx.conf"] }
              ],
              stashes: [],
              remotes: { origin: "git@gitlab.company.local:devops/platform-infra.git" },
              pushed: false,
              conflicts: []
            }
          },
          checks: [
            { label: "Работа ведётся в ветке fix/nginx-workers (не в main)", check: (e) => e.git.branch === "fix/nginx-workers" },
            { label: "В nginx.conf задано worker_processes auto; и создан CODEOWNERS с @devops-team", check: (e) => (e.files["/home/devops/platform-infra/nginx.conf"] || "").includes("worker_processes auto;") && (e.files["/home/devops/platform-infra/CODEOWNERS"] || "").includes("@devops-team") },
            { label: "Изменения закоммичены в ветке и отправлены через git push", check: (e) => e.git.pushed === true && e.git.commits.some((c) => c.branch === "fix/nginx-workers") }
          ]
        }
      },

      // 10. [theory] Rebase, перезапись ветки и reflog
      {
        id: "m06-l10-rebase-reflog",
        kind: "theory",
        category: "Git · Теория",
        title: "Rebase, перезапись ветки и reflog",
        durationMin: 15,
        steps: [
          {
            title: "Как работает git rebase и чем он отличается от merge",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "Пока вы работали в ветке `feature/hpa`, в `main` влили 5 новых задач. Если сделать `git merge main`, в истории появится лишний коммит слияния. Команда **`git rebase main`** действует иначе: она временно снимает ваши коммиты, переносит основание ветки на свежую верхушку `main` и **проигрывает ваши коммиты заново поверх**, создавая чистую линейную историю." },
              {
                type: "visual-files",
                title: "Merge против Rebase",
                variant: "mint",
                rows: [
                  { name: "git merge", note: "Сохраняет точный граф параллельных веток; не меняет хеши коммитов", status: "" },
                  { name: "git rebase", note: "Выстраивает чистую прямую линию коммитов, но создаёт НОВЫЕ SHA-хеши", status: "good" }
                ]
              }
            ]
          },
          {
            title: "Золотое правило rebase и --force-with-lease",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "Так как `rebase` (и `git commit --amend`, и интерактивный `rebase -i` для склейки коммитов `squash`) **переписывает хеши коммитов**, запомните золотое правило: **никогда не делайте rebase для веток, с которых уже работают другие люди** (особенно `main`)." },
              { type: "paragraph", text: "После `rebase` вашей *личной* feature-ветки обычный `git push` будет отклонён сервером (история разошлась). Вместо слепого `--force` используйте безопасный **`git push --force-with-lease`**: он перезапишет ветку на сервере только в том случае, если никто не успел запушить туда новые коммиты после вашего последнего `fetch`." }
            ]
          },
          {
            title: "git reflog: машина времени, спасающая «потерянные» коммиты",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "Сделали неудачный `rebase` или случайно выполнили `git reset --hard` и ужаснулись, что коммиты пропали из `git log`? Не паникуйте: Git не удаляет коммиты сразу (они лежат в `.git` ещё 30–90 дней до сборки мусора). Команда **`git reflog`** показывает локальный журнал всех перемещений `HEAD` — достаточно найти нужный хеш и вернуться к нему (`git reset --hard <hash>` или создать ветку)." },
              { type: "case", title: "Из практики: спасение двух дней работы", text: "Перед ревью инженер склеивал 6 коммитов через `git rebase -i`, перепутал `drop` и `squash` и удалил половину плейбука. Команда `git reflog` показала точный хеш до начала rebase (`HEAD@{4}`), и за 5 секунд ветку вернули в исходное состояние." }
            ]
          },
          {
            title: "Словарик урока",
            estMin: 3,
            blocks: [
              {
                type: "glossary",
                items: [
                  { term: "git rebase", desc: "Перенос последовательности коммитов ветки на новое основание с пересозданием их SHA-хешей." },
                  { term: "--force-with-lease", desc: "Безопасный force-push, проверяющий, что удалённая ветка не обновилась кем-то ещё." },
                  { term: "git reflog", desc: "Локальный журнал всех перемещений `HEAD`, позволяющий восстановить «удалённые» коммиты." },
                  { term: "Squash", desc: "Объединение нескольких мелких промежуточных коммитов в один чистый перед слиянием MR." }
                ]
              }
            ]
          }
        ]
      },

      // 11. [practice] Практика: rebase и переписывание истории
      {
        id: "m06-l11-practice-rebase",
        kind: "practice",
        category: "Практика · Git",
        title: "Практика: rebase и переписывание истории",
        durationMin: 7,
        lab: {
          goal: "Спрятать рабочие правки в `stash`, перебазировать `feature/hpa` на `main`, вернуть `stash pop` и проверить `reflog`.",
          briefing: "Вы работаете в ветке `feature/hpa` репозитория `/home/devops/k8s-manifests`. Ветка `main` обновилась — нужно аккуратно перенести свои коммиты поверх неё.\n\n1. Спрячьте текущие правки в карман (`git stash`).\n2. Перебазируйте ветку на `main` (`git rebase main`).\n3. Верните отложенные изменения (`git stash pop`) и проверьте историю командами `git reflog` и `git log --oneline`.",
          hints: [
            "`git stash` → `git rebase main`",
            "`git stash pop`",
            "`git reflog` и `git log --oneline`"
          ],
          solution: "git stash\ngit rebase main\ngit stash pop\ngit reflog\ngit log --oneline",
          envSpec: {
            hostname: "dev-workstation",
            initialCwd: "/home/devops/k8s-manifests",
            initialDirs: ["/home/devops/k8s-manifests"],
            initialFiles: {
              "/home/devops/k8s-manifests/app.yaml": "replicas: 2"
            },
            git: {
              initialized: true,
              repoRoot: "/home/devops/k8s-manifests",
              branch: "feature/hpa",
              branches: ["main", "feature/hpa"],
              staged: [],
              commits: [
                { hash: "100a100", branch: "main", message: "init manifests", files: ["/home/devops/k8s-manifests/app.yaml"] },
                { hash: "200b200", branch: "feature/hpa", message: "wip hpa", files: [] }
              ],
              stashes: [],
              remotes: { origin: "git@gitlab.company.local:devops/k8s-manifests.git" },
              pushed: false,
              conflicts: []
            }
          },
          checks: [
            { label: "Выполнено перебазирование ветки (git rebase main)", check: (e) => e.history.some((c) => c.includes("git rebase main")) },
            { label: "Использованы git stash и git stash pop (стек stash пуст)", check: (e) => e.history.some((c) => c.trim() === "git stash") && e.history.some((c) => c.includes("git stash pop")) && e.git.stashes.length === 0 },
            { label: "Проверены журналы git reflog и git log", check: (e) => e.history.some((c) => c.includes("git reflog")) && e.history.some((c) => c.includes("git log")) }
          ]
        }
      },

      // 12. [theory] Релизы и поиск виновного коммита
      {
        id: "m06-l12-releases-bisect",
        kind: "theory",
        category: "Git · Теория",
        title: "Релизы и поиск виновного коммита",
        durationMin: 14,
        steps: [
          {
            title: "Семантическое версионирование (SemVer) и git tag",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "Ветка `main` постоянно движется вперёд, а в продакшн и Docker Registry нужно выкатывать чётко зафиксированные версии. Для этого на релизные коммиты вешают **теги (`git tag`)** по стандарту **SemVer (`MAJOR.MINOR.PATCH`)**:" },
              {
                type: "visual-files",
                title: "Анатомия версии v2.4.1 (SemVer)",
                variant: "mint",
                rows: [
                  { name: "MAJOR (2)", note: "Несовместимые изменения API или архитектуры (breaking changes)", status: "warn" },
                  { name: "MINOR (4)", note: "Новая функциональность с полной обратной совместимостью", status: "good" },
                  { name: "PATCH (1)", note: "Срочные исправления багов и безопасности без смены API", status: "good" }
                ]
              },
              { type: "paragraph", text: "В CI/CD создание тега (например `v1.4.0` + `git push --tags`) часто выступает триггером автоматической сборки Docker-образа с таким же тегом и деплоя в продакшн." },
              { type: "code", lang: "bash", code: "mkdir -p ~/rel-demo && cd ~/rel-demo && git init\necho \"v1\" > app.txt && git add . && git commit -m \"release\"\ngit tag v1.0.0\ngit tag" }
            ]
          },
          {
            title: "Поиск виновного коммита за O(log N): git bisect",
            estMin: 5,
            blocks: [
              { type: "paragraph", text: "Представьте: на прошлой неделе тесты проходили (`v1.3.0`), а сегодня после 120 коммитов сборка сломалась, и неясно, какое именно изменение внесло баг. Перебирать 120 коммитов вручную — часы работы. **`git bisect`** применяет бинарный поиск: делит диапазон коммитов пополам и находит виновника всего за **7 шагов** (`log2(128) = 7`)!" },
              { type: "code", lang: "bash", runnable: false, code: "git bisect start\ngit bisect bad            # текущий коммит сломан\ngit bisect good v1.3.0    # на этом теге точно работало\n# ...проверяем предложенный серединой коммит и пишем good/bad...\ngit bisect reset          # вернуться в обычное состояние ветки" },
              { type: "case", title: "Из практики: автоматический git bisect run", text: "Если баг воспроизводится автотестом или скриптом (`./test.sh`), достаточно одной команды `git bisect run ./test.sh`. Git сам прогонит скрипт по середине диапазона и через 30 секунд распечатает точный SHA виновного коммита!" }
            ]
          },
          {
            title: "Словарик урока",
            estMin: 3,
            blocks: [
              {
                type: "glossary",
                items: [
                  { term: "SemVer", desc: "Semantic Versioning (`MAJOR.MINOR.PATCH`) — единый стандарт нумерации релизов." },
                  { term: "git tag", desc: "Неподвижная метка на конкретный релизный коммит (в отличие от ветки, тег не сдвигается)." },
                  { term: "git bisect", desc: "Инструмент бинарного поиска по истории Git для быстрого нахождения коммита, внесшего регрессию." }
                ]
              }
            ]
          }
        ]
      },

      // 13. [practice] Миссия: релиз сломал оплату (git revert)
      {
        id: "m06-l13-mission-revert",
        kind: "practice",
        category: "Миссия · Git",
        title: "Миссия: релиз сломал оплату",
        durationMin: 8,
        lab: {
          goal: "Найти проблемный коммит в `main`, безопасно откатить его через `git revert`, выпустить тег `v1.4.1` и запушить.",
          briefing: "Инцидент в проде! После последнего коммита в `main` репозитория `/home/devops/billing-repo` платежи отваливаются по таймауту. Ветка `main` защищена — `git reset --hard` запрещён.\n\n1. Посмотрите историю `git log --oneline` и найдите хеш сломанного коммита (`bad1337`).\n2. Откатите его безопасным обратным коммитом: `git revert bad1337`.\n3. Пометьте исправленный релиз тегом `v1.4.1` (`git tag v1.4.1`) и отправьте изменения (`git push`).",
          hints: [
            "`git log --oneline` покажет коммит `bad1337`",
            "`git revert bad1337`",
            "`git tag v1.4.1` → `git push`"
          ],
          solution: "git log --oneline\ngit revert bad1337\ngit tag v1.4.1\ngit push",
          envSpec: {
            hostname: "release-host",
            initialCwd: "/home/devops/billing-repo",
            initialDirs: ["/home/devops/billing-repo"],
            initialFiles: {
              "/home/devops/billing-repo/timeout.conf": "proxy_read_timeout 1s;"
            },
            git: {
              initialized: true,
              repoRoot: "/home/devops/billing-repo",
              branch: "main",
              branches: ["main"],
              staged: [],
              commits: [
                { hash: "9a8b7c6", branch: "main", message: "release v1.4.0 stable", files: [] },
                { hash: "bad1337", branch: "main", message: "reduce payment timeout to 1s", files: ["/home/devops/billing-repo/timeout.conf"] }
              ],
              stashes: [],
              tags: ["v1.4.0"],
              remotes: { origin: "git@gitlab.company.local:payments/billing.git" },
              pushed: false,
              conflicts: []
            }
          },
          checks: [
            { label: "В истории main создан коммит отката Revert \"bad1337\"", check: (e) => e.git.commits.some((c) => c.message.includes("Revert") && c.message.includes("bad1337")) },
            { label: "Выпущен патч-тег v1.4.1", check: (e) => (e.git.tags || []).includes("v1.4.1") },
            { label: "Откат отправлен в удалённый репозиторий (git push)", check: (e) => e.git.pushed === true }
          ]
        }
      },

      // 14. [practice] Итоговое задание: приёмка infra-репозитория
      {
        id: "m06-l14-capstone-infra",
        kind: "practice",
        category: "Финал модуля 06",
        title: "Итоговое задание: приёмка infra-репозитория",
        durationMin: 10,
        lab: {
          goal: "Подготовить `/home/devops/infra-prod` к командной работе: `git init`, `config`, `remote origin`, `.gitignore` без утечки `.env`, коммит, тег `v1.0.0` и `push`.",
          briefing: "В папке `/home/devops/infra-prod` лежат `main.tf` и секретный файл `.env` с паролем от БД. Подготовьте репозиторий к сдаче:\n\n1. Инициализируйте Git (`git init`), настройте `user.name` и `user.email`, и привяжите `origin`: `git remote add origin git@gitlab.company.local:devops/infra-prod.git`.\n2. Создайте `.gitignore`, исключающий `.env` и `*.tfstate`.\n3. Добавьте в индекс ТОЛЬКО безопасные файлы (`git add main.tf` и `git add .gitignore` — НЕ добавляйте `.env`!), сделайте коммит, поставьте релизный тег `v1.0.0` и выполните `git push`.",
          hints: [
            "`git init` → `git config --global user.name \"DevOps Lead\"` → `git config --global user.email \"lead@company.local\"`",
            "`git remote add origin git@gitlab.company.local:devops/infra-prod.git` → `echo \".env\\n*.tfstate\" > .gitignore`",
            "`git add main.tf` → `git add .gitignore` → `git commit -m \"chore: init infra-prod\"` → `git tag v1.0.0` → `git push`"
          ],
          solution: "git init\ngit config --global user.name \"DevOps Lead\"\ngit config --global user.email \"lead@company.local\"\ngit remote add origin git@gitlab.company.local:devops/infra-prod.git\necho \".env\\n*.tfstate\" > .gitignore\ngit add main.tf\ngit add .gitignore\ngit commit -m \"chore: init infra-prod repo\"\ngit tag v1.0.0\ngit push",
          envSpec: {
            hostname: "devops-laptop",
            initialCwd: "/home/devops/infra-prod",
            initialDirs: ["/home/devops/infra-prod"],
            initialFiles: {
              "/home/devops/infra-prod/main.tf": "resource \"vpc\" \"prod\" {}",
              "/home/devops/infra-prod/.env": "DB_PASSWORD=topsecret"
            },
            git: {
              initialized: false,
              repoRoot: "/home/devops/infra-prod",
              branch: "main",
              branches: ["main"],
              staged: [],
              commits: [],
              stashes: [],
              tags: [],
              remotes: {},
              pushed: false,
              conflicts: [],
              config: {}
            }
          },
          checks: [
            { label: "Репозиторий инициализирован, настроен origin и создан .gitignore (.env и *.tfstate)", check: (e) => e.git.initialized && e.git.remotes.origin === "git@gitlab.company.local:devops/infra-prod.git" && (e.files["/home/devops/infra-prod/.gitignore"] || "").includes(".env") && (e.files["/home/devops/infra-prod/.gitignore"] || "").includes("*.tfstate") },
            { label: "Закоммичены main.tf и .gitignore, а секретный .env НЕ попал в коммит", check: (e) => e.git.commits.length >= 1 && e.git.commits.some((c) => c.files.some((f) => f.endsWith("main.tf")) && c.files.some((f) => f.endsWith(".gitignore"))) && !e.git.commits.some((c) => c.files.some((f) => f.endsWith("/.env"))) },
            { label: "Создан тег v1.0.0 и выполнен git push", check: (e) => (e.git.tags || []).includes("v1.0.0") && e.git.pushed === true }
          ]
        }
      },

      // 15. [exam] Квиз: Git (5 questions)
      {
        id: "m06-l15-exam-git",
        kind: "exam",
        category: "Квиз · Модуль 06",
        title: "Квиз: Git",
        durationMin: 6,
        passScore: 4,
        questions: [
          {
            q: "Какой способ отката ошибочного коммита в общей защищённой ветке `main` является правильным?",
            options: ["`git revert <hash>` — создаёт новый обратный коммит без переписывания истории", "`git reset --hard HEAD~1 && git push --force`", "Удалить папку `.git` и заново сделать `git init`", "`git stash`"],
            correctIndex: 0,
            explanation: "`git revert` сохраняет историю целостной и не ломает локальные клоны у остальных участников команды."
          },
          {
            q: "Вы случайно запушили API-токен в удалённый репозиторий. Какое действие нужно выполнить в ПЕРВУЮ очередь?",
            options: ["Немедленно отозвать и перевыпустить (ротировать) этот токен", "Просто добавить файл в `.gitignore`", "Сделать коммит, удаляющий строку с токеном", "Переименовать ветку"],
            correctIndex: 0,
            explanation: "Утёкший секрет считается скомпрометированным сразу после пуша — первым делом его нужно отозвать, и только потом чистить историю."
          },
          {
            q: "В чём ключевое отличие `git fetch` от `git pull`?",
            options: ["`fetch` только скачивает обновления с сервера, не меняя рабочие файлы; `pull` дополнительно сразу сливает их в текущую ветку", "`pull` работает только по SSH, а `fetch` — по HTTPS", "`fetch` удаляет локальные ветки", "Разницы нет, это псевдонимы"],
            correctIndex: 0,
            explanation: "`git pull` по сути является связкой `git fetch` + `git merge` (или `rebase`)."
          },
          {
            q: "Какая команда поможет восстановить коммит, который «исчез» из `git log` после ошибочного `git reset --hard`?",
            options: ["`git reflog`", "`git blame`", "`git clean -fd`", "`git status`"],
            correctIndex: 0,
            explanation: "`git reflog` хранит локальный журнал всех позиций `HEAD`, позволяя найти хеш потерянного коммита."
          },
          {
            q: "Как `git bisect` находит коммит, сломавший тесты, в истории из ~100 коммитов?",
            options: ["Бинарным поиском пополам — примерно за 7 шагов", "Последовательным перебором всех 100 коммитов с конца", "Только по сообщениям коммитов", "Автоматически удаляя каждый второй коммит"],
            correctIndex: 0,
            explanation: "`git bisect` делит диапазон между `good` и `bad` коммитами пополам на каждом шаге (сложность O(log N))."
          }
        ]
      }
    ]
  }
];
