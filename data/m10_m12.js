window.BOOTCAMP_M10_M12 = [
  // =========================================================================
  // MODULE 10: ANSIBLE — КОНФИГУРАЦИЯ СЕРВЕРОВ (14 items)
  // =========================================================================
  {
    id: "m10",
    num: "10",
    title: "Ansible: конфигурация серверов",
    interviewTopic: "Ansible & Terraform",
    lessons: [
      // 1. [theory] IaC и Ansible
      {
        id: "m10-l01-iac-ansible",
        kind: "theory",
        category: "Ansible · Теория",
        title: "IaC и Ansible: зачем, идемпотентность, agentless",
        durationMin: 14,
        videos: [
          { title: "ВСЕ ЧТО НАДО ЗНАТЬ ПРО ANSIBLE", url: "https://www.youtube.com/watch?v=b3Tvt7SucLM" }
        ],
        steps: [
          {
            title: "Проблема «серверов-снежинок» (Snowflake Servers)",
            estMin: 3,
            blocks: [
              { type: "paragraph", text: "Пока в проекте один сервер, зайти по SSH и выполнить `apt install nginx` кажется самым быстрым решением. Но когда серверов становится 10, 30 или 200, ручная настройка превращается в катастрофу: на одной машине стоит Nginx 1.24, на другой 1.26, на третьей кто-то месяц назад правил `worker_connections` и забыл записать. Каждый сервер становится уникальной «снежинкой» (**Snowflake Server**), которую страшно перезагружать и невозможно воспроизвести с нуля." },
              { type: "paragraph", text: "Подход **Infrastructure as Code (IaC)** решает эту проблему радикально: вся конфигурация серверов — пакеты, пользователи, конфиги, права доступа и состояние сервисов — описывается в текстовых файлах, хранится в Git, проходит Code Review и применяется автоматически." },
              { type: "case", title: "Из практики: сгоревший диск в пятницу вечером", text: "В компании работал критичный сервер обработки платежей, который настраивали вручную три года разные админы. Когда вылетел RAID-массив, новый сервер поднимали 14 часов методом проб и ошибок — вспоминали скрытые пакеты, sysctl-параметры и cron-задачи. После внедрения Ansible аналогичный сервер раскатывается одной командой за 4 минуты и гарантированно идентичен оригиналу." }
            ]
          },
          {
            title: "Архитектура Agentless: управление по обычному SSH",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "В отличие от систем прошлого поколения (Puppet, Chef, SaltStack), **Ansible** использует архитектуру **Agentless**: на целевые серверы (Managed Nodes) не нужно ставить и обновлять никакого специального демона-агента. Достаточно стандартного **SSH-доступа** и наличия Python на целевой Linux-машине." },
              { type: "paragraph", text: "Инженер (или CI/CD-раннер) запускает Ansible с одной управляющей машины (**Control Node**). Ansible по SSH копирует небольшой временный Python-модуль на сервер, выполняет его, получает JSON-отчёт о результате и сразу удаляет временный файл." },
              {
                type: "visual-files",
                title: "Схема работы Control Node → Managed Nodes",
                variant: "mint",
                rows: [
                  { name: "Control Node (ноутбук / GitLab Runner)", note: "Здесь установлен ansible, лежат inventory.ini и плейбуки в Git", status: "good" },
                  { name: "Транспорт: OpenSSH (порт 22)", note: "Аутентификация по SSH-ключам, эскалация прав через sudo (become)", status: "" },
                  { name: "Managed Nodes (web-01, web-02, db-01)", note: "Обычные Linux-серверы с Python — никаких агентов не требуется", status: "good" }
                ]
              },
              { type: "code", lang: "bash", code: "ansible --version\nansible all -m ping" }
            ]
          },
          {
            title: "Идемпотентность: главное отличие от Bash-скриптов",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "Новички часто спрашивают: «Зачем учить Ansible, если можно написать Bash-скрипт с циклом `for host in ...; do ssh $host ...`?» Ответ — в **идемпотентности**." },
              { type: "paragraph", text: "**Идемпотентность** означает, что многократный запуск одной и той же операции приводит систему к одному и тому же конечному состоянию и не ломает уже настроенный сервер. В Bash строка `echo 'AllowUsers devops' >> /etc/ssh/sshd_config` при десяти запусках допишет строку 10 раз. Модуль Ansible `lineinfile` проверит файл: если строка уже есть — ничего не тронет и вернёт статус **`ok`**, а если её нет — аккуратно добавит и вернёт **`changed`**." },
              {
                type: "list",
                items: [
                  "**`ok` (зелёный)** — сервер уже находится в желаемом состоянии, изменений не требовалось;",
                  "**`changed` (жёлтый)** — состояние отличалось, Ansible привёл его в норму;",
                  "**`failed` / `unreachable` (красный)** — ошибка выполнения задачи или нет SSH-доступа к хосту."
                ]
              },
              { type: "callout", variant: "mint", title: "Тест на качество плейбука", text: "Хороший плейбук Ansible при повторном запуске подряд даёт `changed=0` на всех серверах. Если каждый повторный прогон показывает `changed`, значит где-то использован неидемпотентный `shell`/`command` без условий." }
            ]
          },
          {
            title: "Место Ansible в стеке IaC и словарик",
            estMin: 3,
            blocks: [
              { type: "paragraph", text: "Ansible относится к инструментам **Configuration Management** (управление конфигурацией внутри ОС). В реальном продакшне он работает в связке с **Terraform**: Terraform создаёт виртуальные машины, сети и диски через API облака, а Ansible заходит на созданные машины по SSH и настраивает внутри ОС пакеты, Nginx, пользователей и безопасность." },
              {
                type: "glossary",
                items: [
                  { term: "Control Node", desc: "Управляющая машина (ноутбук инженера, bastion-хост или CI-раннер), с которой запускается Ansible." },
                  { term: "Managed Node", desc: "Целевой сервер, которым управляет Ansible по SSH без установки агента." },
                  { term: "Идемпотентность", desc: "Свойство операции давать одинаковый результат при 1 и при 100 повторных запусках без побочных эффектов." },
                  { term: "Configuration Drift", desc: "Расхождение между реальным состоянием сервера и тем, что описано в коде репозитория." }
                ]
              }
            ]
          }
        ]
      },

      // 2. [theory] Inventory и разовые команды Ansible
      {
        id: "m10-l02-inventory-adhoc",
        kind: "theory",
        category: "Ansible · Теория",
        title: "Inventory и разовые команды Ansible",
        durationMin: 13,
        steps: [
          {
            title: "Зачем нужен Inventory и как группировать хосты",
            estMin: 3,
            blocks: [
              { type: "paragraph", text: "**Inventory** — это «телефонная книга» вашей инфраструктуры: файл (обычно `inventory.ini` или `hosts.yml`), в котором перечислены адреса серверов, параметры SSH-подключения и их логические группы." },
              { type: "paragraph", text: "Вместо того чтобы помнить IP-адреса десятков машин, вы объединяете их по ролям (`[web]`, `[db]`, `[monitoring]`) и по окружениям (`prod`, `stage`). Группы можно даже вкладывать друг в друга через секцию `:children`, а общие SSH-настройки выносить в `:vars`." },
              { type: "code", lang: "ini", runnable: false, code: "[web]\nweb-01 ansible_host=10.0.1.11\nweb-02 ansible_host=10.0.1.12\n\n[db]\ndb-01 ansible_host=10.0.1.21\n\n[prod:children]\nweb\ndb\n\n[prod:vars]\nansible_user=devops\nansible_ssh_private_key_file=~/.ssh/id_ed25519" }
            ]
          },
          {
            title: "Паттерны выбора хостов и ansible.cfg",
            estMin: 3,
            blocks: [
              { type: "paragraph", text: "Указывать `-i inventory.ini` в каждой команде быстро надоедает. В корне проекта обычно кладут файл `ansible.cfg`, где фиксируют путь к inventory по умолчанию, пользователя и отключение интерактивного вопроса о fingerprint хоста (для CI)." },
              { type: "code", lang: "ini", runnable: false, code: "[defaults]\ninventory = ./inventory.ini\nremote_user = devops\nhost_key_checking = False\nforks = 10" },
              {
                type: "visual-files",
                title: "Паттерны адресации хостов в командах Ansible",
                variant: "mint",
                rows: [
                  { name: "all", note: "Все хосты из текущего inventory", status: "good" },
                  { name: "web", note: "Только серверы из группы [web]", status: "" },
                  { name: "web:db", note: "Объединение двух групп (и web, и db)", status: "" },
                  { name: "prod:!db", note: "Все хосты из prod, кроме группы db", status: "" },
                  { name: "web-01", note: "Один конкретный хост по алиасу", status: "" }
                ]
              }
            ]
          },
          {
            title: "Ad-hoc команды: быстрая диагностика парка серверов",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "**Ad-hoc (разовые) команды** запускают один конкретный модуль Ansible на выбранной группе серверов без написания YAML-плейбука. Это идеальный инструмент для быстрой проверки доступности, свободного места на дисках, аптайма или экстренного перезапуска сервиса сразу на 20 машинах." },
              { type: "paragraph", text: "Синтаксис простой: `ansible <группа> -i <inventory> -m <модуль> [-a '<аргументы>'] [-b]`. Флаг `-b` (`--become`) включает выполнение через `sudo`." },
              { type: "code", lang: "bash", code: "ansible all -m ping\nansible web -m command -a \"uptime\"" },
              { type: "case", title: "Из практики: `ansible -m ping` — это НЕ ICMP ping!", text: "На собеседованиях часто ловят вопросом: что проверяет `ansible all -m ping`? Многие отвечают «сетевой ICMP ping». На самом деле модуль `ping` открывает полноценное SSH-соединение, логинится под `ansible_user`, запускает Python на удалённой машине и возвращает JSON `{\"ping\": \"pong\"}`. Если порт 22 закрыт или сломан Python — модуль упадёт, даже если обычный ICMP `ping` проходит!" }
            ]
          },
          {
            title: "Когда использовать Ad-hoc, а когда Playbook",
            estMin: 3,
            blocks: [
              { type: "callout", variant: "warn", title: "Не превращайте Ad-hoc в продакшн-деплой", text: "Разовые команды хороши для разведки (`ping`, `setup`, проверка диска `df -h`) и разовой починки инцидента. Но всё, что меняет конфигурацию надолго, должно жить в Git в виде **Playbook** — иначе завтра вы забудете, какую команду запускали." },
              {
                type: "glossary",
                items: [
                  { term: "Inventory", desc: "Список управляемых хостов, их IP, групп и переменных подключения (INI, YAML или Dynamic Inventory из облака)." },
                  { term: "Ad-hoc команда", desc: "Однострочный запуск одного модуля Ansible без создания плейбука." },
                  { term: "ansible_host / ansible_user", desc: "Специальные переменные inventory, задающие реальный IP-адрес и SSH-логин для алиаса хоста." },
                  { term: "forks", desc: "Количество серверов, на которых Ansible выполняет задачи параллельно (по умолчанию 5)." }
                ]
              }
            ]
          }
        ]
      },

      // 3. [practice] Практика: inventory и разовые команды
      {
        id: "m10-l03-practice-inventory",
        kind: "practice",
        category: "Практика · Модуль 10",
        title: "Практика: inventory и разовые команды",
        durationMin: 7,
        lab: {
          goal: "Описать группы `[web]` и `[db]` в `inventory.ini`, проверить доступность всех серверов модулем `ping` и выполнить ad-hoc команду по группе `web`.",
          briefing: "Вы подготовили управляющую ноду в каталоге `/home/devops/ansible-inv`. Сейчас `inventory.ini` пуст.\n\n1. Запишите в `inventory.ini` группы `[web]` (хост `web-01 ansible_host=10.0.1.11`) и `[db]` (хост `db-01 ansible_host=10.0.1.21`).\n2. Проверьте SSH и Python на всех серверах: `ansible all -i inventory.ini -m ping`.\n3. Выполните разовую команду для группы `web`: `ansible web -i inventory.ini -m command -a \"uptime\"`.",
          hints: [
            "Создать `inventory.ini` можно через `nano inventory.ini` или через `echo` с `>` и `>>`.",
            "Проверьте содержимое: `cat inventory.ini` — в файле должны быть секции `[web]` и `[db]`.",
            "Запустите `ansible all -i inventory.ini -m ping` и `ansible web -i inventory.ini -m command -a \"uptime\"`."
          ],
          solution: "echo \"[web]\" > inventory.ini\necho \"web-01 ansible_host=10.0.1.11\" >> inventory.ini\necho \"[db]\" >> inventory.ini\necho \"db-01 ansible_host=10.0.1.21\" >> inventory.ini\nansible all -i inventory.ini -m ping\nansible web -i inventory.ini -m command -a \"uptime\"",
          envSpec: {
            hostname: "ansible-ctrl",
            initialCwd: "/home/devops/ansible-inv",
            initialFiles: {
              "/home/devops/ansible-inv/inventory.ini": "# Добавьте группы [web] и [db]\n"
            }
          },
          checks: [
            {
              label: "В inventory.ini описаны группы [web] и [db] с хостами",
              check: (e) => {
                const txt = e.files["/home/devops/ansible-inv/inventory.ini"] || "";
                return txt.includes("[web]") && txt.includes("[db]") && txt.includes("10.0.1.11") && txt.includes("10.0.1.21");
              }
            },
            {
              label: "Выполнена проверка доступности: ansible all -i inventory.ini -m ping",
              check: (e) => e.history.some((c) => c.includes("ansible") && c.includes("all") && c.includes("ping"))
            },
            {
              label: "Выполнена ad-hoc команда для группы web",
              check: (e) => e.history.some((c) => c.includes("ansible") && c.includes("web") && c.includes("-m"))
            }
          ]
        }
      },

      // 4. [theory] Плейбуки и задачи: сервер по описанию
      {
        id: "m10-l04-playbooks-tasks",
        kind: "theory",
        category: "Ansible · Теория",
        title: "Плейбуки и задачи: сервер по описанию",
        durationMin: 15,
        steps: [
          {
            title: "Анатомия Playbook: Plays, Hosts, Become и Tasks",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "**Playbook** — это YAML-файл, который описывает желаемое состояние серверов. Один файл может содержать один или несколько **Play** (сценариев): например, первый Play настраивает группу `db`, а второй — группу `web`." },
              { type: "paragraph", text: "Ключевые директивы на уровне Play: `hosts` (каким серверам применять сценарий), `become: true` (повысить права через `sudo` для системных действий вроде `apt` или записи в `/etc`), и `tasks` (упорядоченный список задач, выполняемых сверху вниз)." },
              { type: "code", lang: "yaml", runnable: false, code: "---\n- name: Configure Nginx web servers\n  hosts: web\n  become: true\n  tasks:\n    - name: Install nginx package\n      ansible.builtin.apt:\n        name: nginx\n        state: present\n        update_cache: true\n\n    - name: Deploy index page\n      ansible.builtin.copy:\n        src: files/index.html\n        dest: /var/www/html/index.html\n        mode: \"0644\"\n\n    - name: Ensure nginx is running and enabled\n      ansible.builtin.service:\n        name: nginx\n        state: started\n        enabled: true" }
            ]
          },
          {
            title: "Главные встроенные модули (FQCN) и почему важен state",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "В современном Ansible принято писать полное имя модуля (**FQCN** — Fully Qualified Collection Name): например, `ansible.builtin.apt` вместо короткого `apt`. Это исключает конфликты имён при подключении сторонних коллекций." },
              {
                type: "visual-files",
                title: "Базовый арсенал модулей DevOps-инженера",
                variant: "mint",
                rows: [
                  { name: "ansible.builtin.apt / dnf", note: "Установка/удаление пакетов: state: present | absent | latest", status: "good" },
                  { name: "ansible.builtin.service / systemd", note: "Управление службами: state: started | stopped | reloaded, enabled: true", status: "good" },
                  { name: "ansible.builtin.copy / template", note: "Доставка статического файла или Jinja2-шаблона с правами owner/mode", status: "" },
                  { name: "ansible.builtin.file", note: "Создание директорий (state: directory), симлинков и прав доступа", status: "" },
                  { name: "ansible.builtin.user / lineinfile", note: "Управление пользователями и точечная правка строк в конфигах", status: "" }
                ]
              },
              { type: "callout", variant: "warn", title: "Ловушка `state: latest`", text: "Не используйте `state: latest` для системных пакетов в проде без веской причины! При следующем плановом запуске плейбук молча обновит Nginx или PostgreSQL до мажорной версии и может сломать конфиг. Фиксируйте `state: present` или точную версию пакета." }
            ]
          },
          {
            title: "Запуск плейбука, теги и ограничение хостов (--limit)",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "Для запуска используется `ansible-playbook`. Перед раскаткой на весь флот полезно проверить синтаксис (`--syntax-check`) или ограничить запуск одним канареечным сервером через `--limit web-01`. Попробуйте создать минимальный плейбук и выполнить его прямо в терминале:" },
              { type: "code", lang: "bash", code: "echo \"- name: Demo play\" > demo.yml\necho \"  hosts: web\" >> demo.yml\necho \"  tasks:\" >> demo.yml\nansible-playbook demo.yml" },
              { type: "case", title: "Из практики: YAML-отступы и `shell` вместо модулей", text: "Две самые частые ошибки новичков: во-первых, табуляция вместо 2 пробелов в YAML (Ansible сразу выдаёт ошибку парсинга); во-вторых, попытка вставить `ansible.builtin.shell: apt install -y nginx && systemctl start nginx`. Такой таск неидемпотентен, не умеет работать в `--check` режиме и ломает отчётность PLAY RECAP. Всегда ищите специализированный модуль, а `command`/`shell` оставляйте на самый крайний случай." }
            ]
          },
          {
            title: "Словарик плейбуков",
            estMin: 3,
            blocks: [
              {
                type: "glossary",
                items: [
                  { term: "Playbook", desc: "YAML-сценарий, состоящий из одного или нескольких Play, описывающих настройку групп хостов." },
                  { term: "become: true", desc: "Директива повышения привилегий (обычно через sudo) для выполнения задач от root." },
                  { term: "FQCN", desc: "Полное имя модуля с указанием коллекции, например `ansible.builtin.copy`." },
                  { term: "PLAY RECAP", desc: "Итоговая сводка после выполнения плейбука: сколько задач `ok`, `changed`, `unreachable`, `failed`." }
                ]
              }
            ]
          }
        ]
      },

      // 5. [practice] Практика: первый плейбук
      {
        id: "m10-l05-practice-playbook",
        kind: "practice",
        category: "Практика · Модуль 10",
        title: "Практика: первый плейбук",
        durationMin: 8,
        lab: {
          goal: "Создать плейбук `web.yml` для группы `web` с повышением прав (`become: true`) и задачами настройки Nginx, затем выполнить его через `ansible-playbook`.",
          briefing: "В `/home/devops/ansible-play` уже есть рабочий `inventory.ini`.\n\n1. Создайте файл `web.yml` со следующими элементами: `hosts: web`, `become: true`, секция `tasks:` и задача с модулем `apt` или `service` для `nginx`.\n2. Запустите плейбук: `ansible-playbook -i inventory.ini web.yml`.\n3. Убедитесь, что PLAY RECAP завершился без ошибок (`failed=0`).",
          hints: [
            "Можно открыть встроенный редактор командой `nano web.yml` или собрать файл командами `echo`.",
            "Обязательно укажите `hosts: web`, `become: true` и секцию `tasks:` с упоминанием `nginx`.",
            "Запустите `ansible-playbook -i inventory.ini web.yml`."
          ],
          solution: "echo \"- name: Setup Nginx\" > web.yml\necho \"  hosts: web\" >> web.yml\necho \"  become: true\" >> web.yml\necho \"  tasks:\" >> web.yml\necho \"    - name: Install nginx\" >> web.yml\necho \"      ansible.builtin.apt:\" >> web.yml\necho \"        name: nginx\" >> web.yml\necho \"        state: present\" >> web.yml\nansible-playbook -i inventory.ini web.yml",
          envSpec: {
            hostname: "ansible-ctrl",
            initialCwd: "/home/devops/ansible-play",
            initialFiles: {
              "/home/devops/ansible-play/inventory.ini": "[web]\nweb-01 ansible_host=10.0.1.11\nweb-02 ansible_host=10.0.1.12\n"
            }
          },
          checks: [
            {
              label: "Создан плейбук web.yml с hosts: web, become: true и tasks:",
              check: (e) => {
                const txt = e.files["/home/devops/ansible-play/web.yml"] || "";
                return txt.includes("hosts:") && txt.includes("web") && txt.includes("become:") && txt.includes("tasks:");
              }
            },
            {
              label: "В задачах web.yml описана настройка nginx",
              check: (e) => (e.files["/home/devops/ansible-play/web.yml"] || "").includes("nginx")
            },
            {
              label: "Плейбук web.yml успешно выполнен через ansible-playbook",
              check: (e) => e.ansible.ranPlaybooks.some((p) => p.includes("web.yml"))
            }
          ]
        }
      },

      // 6. [theory] Переменные, факты, шаблоны Jinja2 и handlers
      {
        id: "m10-l06-vars-templates-handlers",
        kind: "theory",
        category: "Ansible · Теория",
        title: "Переменные, факты, шаблоны Jinja2 и handlers",
        durationMin: 16,
        steps: [
          {
            title: "Переменные и приоритет (group_vars, host_vars, extra-vars)",
            estMin: 3,
            blocks: [
              { type: "paragraph", text: "Хардкодить порты, домены и лимиты памяти прямо в задачах — плохая практика: для `stage` нужен один домен, для `prod` — другой. В Ansible переменные выносят в отдельные файлы по структуре каталогов:" },
              {
                type: "visual-files",
                title: "Где живут переменные (от низкого приоритета к высокому)",
                variant: "mint",
                rows: [
                  { name: "roles/<role>/defaults/main.yml", note: "Безопасные значения по умолчанию — легко переопределить", status: "" },
                  { name: "group_vars/all.yml и group_vars/web.yml", note: "Общие переменные и настройки для конкретной группы хостов", status: "good" },
                  { name: "host_vars/web-01.yml", note: "Точечное переопределение для одного конкретного сервера", status: "" },
                  { name: "-e \"app_port=9000\" (extra-vars)", note: "Самый высокий приоритет: побеждает всё остальное при запуске", status: "warn" }
                ]
              }
            ]
          },
          {
            title: "Факты (Ansible Facts): автосбор данных о сервере",
            estMin: 3,
            blocks: [
              { type: "paragraph", text: "Перед началом любого Play вы видите шаг `TASK [Gathering Facts]`. В этот момент Ansible автоматически запускает модуль `setup` и собирает сотни параметров каждого сервера: версию ОС (`ansible_distribution`), число ядер CPU (`ansible_processor_vcpus`), объём RAM (`ansible_memtotal_mb`) и сетевые интерфейсы (`ansible_default_ipv4.address`)." },
              { type: "paragraph", text: "Эти факты можно использовать прямо в условиях `when` и в шаблонах: например, автоматически выставить `worker_processes {{ ansible_processor_vcpus }};` для Nginx на любом железе." }
            ]
          },
          {
            title: "Шаблоны Jinja2 (.j2): динамические конфиги",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "Модуль `ansible.builtin.copy` копирует файл «как есть». А модуль **`ansible.builtin.template`** пропускает файл `.j2` через шаблонизатор **Jinja2**, подставляя переменные `{{ var }}`, условия `{% if ... %}` и циклы `{% for ... %}`:" },
              { type: "code", lang: "jinja", runnable: false, code: "# templates/app.conf.j2\nserver {\n    listen {{ nginx_listen_port | default(80) }};\n    server_name {{ app_domain }};\n\n    location / {\n        proxy_pass http://127.0.0.1:{{ app_port }};\n        proxy_read_timeout {{ proxy_timeout | default('30s') }};\n    }\n}" },
              { type: "callout", variant: "mint", title: "Фильтр default() спасает от падений", text: "Запись `{{ nginx_listen_port | default(80) }}` гарантирует, что шаблон сгенерируется корректно, даже если кто-то забыл задать переменную в новом окружении." }
            ]
          },
          {
            title: "Handlers, notify и безопасная выкатка (serial, --check --diff)",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "Если просто поставить в конце плейбука задачу `service: name=nginx state=restarted`, Nginx будет перезапускаться при КАЖДОМ прогоне, даже если конфиг не менялся. Для реакции строго на изменения существуют **Handlers**." },
              { type: "paragraph", text: "Задача с директивой `notify: Reload nginx` вызывает одноимённый handler **только если** задача вернула статус `changed`. Более того, если три разные задачи вызвали `notify: Reload nginx`, сам handler выполнится ровно **один раз** в самом конце Play." },
              { type: "code", lang: "yaml", runnable: false, code: "- name: Update web config safely\n  hosts: web\n  become: true\n  serial: 1  # обновляем строго по 1 серверу (rolling update)\n  tasks:\n    - name: Render nginx config\n      ansible.builtin.template:\n        src: templates/app.conf.j2\n        dest: /etc/nginx/sites-enabled/app.conf\n      notify: Reload nginx\n  handlers:\n    - name: Reload nginx\n      ansible.builtin.service:\n        name: nginx\n        state: reloaded" },
              { type: "case", title: "Из практики: `serial: 1` и `--check --diff` перед продом", text: "Опытный инженер никогда не раскатывает правку Nginx вслепую на 20 серверов сразу. Сначала запускают `ansible-playbook site.yml --check --diff` — Ansible показывает построчный diff будущего конфига, не меняя ни байта на серверах. А директива `serial: 1` (или `serial: \"25%\"`) гарантирует: если на первом сервере упадёт валидация `nginx -t`, Ansible остановит выкатку, и остальные 19 серверов продолжат обслуживать трафик!" }
            ]
          },
          {
            title: "Словарик переменных и шаблонов",
            estMin: 2,
            blocks: [
              {
                type: "glossary",
                items: [
                  { term: "Jinja2 (.j2)", desc: "Шаблонизатор для генерации конфигов с переменными `{{ }}`, условиями и циклами." },
                  { term: "Handler / notify", desc: "Отложенное действие (reload/restart), срабатывающее в конце Play только при статусе `changed`." },
                  { term: "serial", desc: "Размер «пачки» хостов для поэтапного обновления (rolling update) без одновременного простоя всего кластера." },
                  { term: "--check --diff", desc: "Режим сухого прогона (dry-run) с выводом построчных различий в файлах." }
                ]
              }
            ]
          }
        ]
      },

      // 7. [practice] Практика: переменные, шаблоны, handlers
      {
        id: "m10-l07-practice-templates-handlers",
        kind: "practice",
        category: "Практика · Модуль 10",
        title: "Практика: переменные, шаблоны, handlers",
        durationMin: 9,
        lab: {
          goal: "Вынести `app_port` в `group_vars/web.yml`, написать шаблон `templates/app.conf.j2`, добавить `notify` и `handlers` в `deploy.yml`, прогнать `--check --diff` и применить плейбук.",
          briefing: "В `/home/devops/ansible-tpl` лежит `inventory.ini`.\n\n1. Создайте `group_vars/web.yml` с переменной `app_port: 8080`.\n2. Создайте шаблон `templates/app.conf.j2`, в котором используется подстановка `{{ app_port }}` (например, `proxy_pass http://127.0.0.1:{{ app_port }};`).\n3. Создайте `deploy.yml` с `hosts: web`, `tasks:` (модуль `template` + `notify: Reload nginx`) и секцией `handlers:` (`Reload nginx`).\n4. Прогоните сухой тест `ansible-playbook -i inventory.ini deploy.yml --check --diff`, а затем примените `ansible-playbook -i inventory.ini deploy.yml`.",
          hints: [
            "Создайте директории: `mkdir -p group_vars templates`.",
            "В `templates/app.conf.j2` обязательно используйте `{{ app_port }}`.",
            "В `deploy.yml` должны присутствовать `hosts:`, `tasks:`, `notify:` и `handlers:`. Сначала запустите с `--check --diff`, затем без флага `--check`."
          ],
          solution: "mkdir -p group_vars templates\necho \"app_port: 8080\" > group_vars/web.yml\necho \"proxy_pass http://127.0.0.1:{{ app_port }};\" > templates/app.conf.j2\necho \"- name: Deploy Nginx config\" > deploy.yml\necho \"  hosts: web\" >> deploy.yml\necho \"  become: true\" >> deploy.yml\necho \"  tasks:\" >> deploy.yml\necho \"    - name: Render config\" >> deploy.yml\necho \"      ansible.builtin.template:\" >> deploy.yml\necho \"        src: templates/app.conf.j2\" >> deploy.yml\necho \"        dest: /etc/nginx/sites-enabled/app.conf\" >> deploy.yml\necho \"      notify: Reload nginx\" >> deploy.yml\necho \"  handlers:\" >> deploy.yml\necho \"    - name: Reload nginx\" >> deploy.yml\necho \"      ansible.builtin.service:\" >> deploy.yml\necho \"        name: nginx\" >> deploy.yml\necho \"        state: reloaded\" >> deploy.yml\nansible-playbook -i inventory.ini deploy.yml --check --diff\nansible-playbook -i inventory.ini deploy.yml",
          envSpec: {
            hostname: "ansible-ctrl",
            initialCwd: "/home/devops/ansible-tpl",
            initialFiles: {
              "/home/devops/ansible-tpl/inventory.ini": "[web]\nweb-01 ansible_host=10.0.1.11\n"
            }
          },
          checks: [
            {
              label: "Созданы group_vars/web.yml (app_port) и templates/app.conf.j2 с {{ app_port }}",
              check: (e) => (e.files["/home/devops/ansible-tpl/group_vars/web.yml"] || "").includes("app_port") && (e.files["/home/devops/ansible-tpl/templates/app.conf.j2"] || "").includes("{{ app_port }}")
            },
            {
              label: "В deploy.yml настроены template, notify и handlers",
              check: (e) => {
                const txt = e.files["/home/devops/ansible-tpl/deploy.yml"] || "";
                return txt.includes("template") && txt.includes("notify:") && txt.includes("handlers:");
              }
            },
            {
              label: "Выполнен dry-run (--check --diff) и боевой запуск deploy.yml",
              check: (e) => e.history.some((c) => c.includes("deploy.yml") && c.includes("--check")) && e.history.some((c) => c.includes("ansible-playbook") && c.includes("deploy.yml") && !c.includes("--check"))
            }
          ]
        }
      },

      // 8. [practice] Миссия: ночная правка на сервере (конфиг-дрейф)
      {
        id: "m10-l08-mission-drift",
        kind: "practice",
        category: "Миссия · Модуль 10",
        title: "Миссия: ночная правка на сервере (конфиг-дрейф)",
        durationMin: 9,
        lab: {
          goal: "Обнаружить ночную ручную правку на сервере, перенести её в Jinja2-шаблон и переменные Ansible, проверить через `--check --diff` и синхронизировать конфиг без потери фикса.",
          briefing: "🚨 **Инцидент (Config Drift):** Ночью дежурный инженер спас оплату от 504-х ошибок — он зашёл на сервер по SSH и вручную добавил `proxy_read_timeout 60s;` в `/etc/nginx/sites-enabled/app.conf`, но забыл закоммитить это в репозиторий Ansible (`/home/devops/ansible-drift`). Если сейчас просто запустить плейбук — Ansible **затрёт** ночной фикс и авария вернётся!\n\n1. Осмотрите боевой конфиг: `cat /etc/nginx/sites-enabled/app.conf` и сравните с `cat templates/app.conf.j2`.\n2. Перенесите директиву `proxy_read_timeout 60s;` в шаблон `templates/app.conf.j2` (чтобы код догнал реальность).\n3. Выполните сухой прогон: `ansible-playbook -i inventory.ini site.yml --check --diff`.\n4. Примените синхронизированный плейбук: `ansible-playbook -i inventory.ini site.yml`.",
          hints: [
            "Проверьте оба файла: `cat /etc/nginx/sites-enabled/app.conf` и `cat templates/app.conf.j2`.",
            "Добавьте `proxy_read_timeout 60s;` внутрь `templates/app.conf.j2` (через `nano templates/app.conf.j2` или `sed -i 's/proxy_pass http:\\/\\/127.0.0.1:8080;/proxy_pass http:\\/\\/127.0.0.1:8080;\\n    proxy_read_timeout 60s;/'`, либо `echo`). Проще: `sed -i 's/proxy_read_timeout 10s;/proxy_read_timeout 60s;/g' templates/app.conf.j2`!",
            "После правки шаблона запустите `ansible-playbook -i inventory.ini site.yml --check --diff` и затем `ansible-playbook -i inventory.ini site.yml`."
          ],
          solution: "cat /etc/nginx/sites-enabled/app.conf\nsed -i 's/proxy_read_timeout 10s;/proxy_read_timeout 60s;/g' templates/app.conf.j2\nansible-playbook -i inventory.ini site.yml --check --diff\nansible-playbook -i inventory.ini site.yml",
          envSpec: {
            hostname: "web-01-prod",
            initialCwd: "/home/devops/ansible-drift",
            initialFiles: {
              "/etc/nginx/sites-enabled/app.conf": "server {\n  listen 80;\n  location / {\n    proxy_pass http://127.0.0.1:8080;\n    proxy_read_timeout 60s;\n  }\n}",
              "/home/devops/ansible-drift/inventory.ini": "[web]\nweb-01 ansible_host=10.0.1.11\n",
              "/home/devops/ansible-drift/templates/app.conf.j2": "server {\n  listen 80;\n  location / {\n    proxy_pass http://127.0.0.1:8080;\n    proxy_read_timeout 10s;\n  }\n}",
              "/home/devops/ansible-drift/site.yml": "- name: Sync Nginx config\n  hosts: web\n  become: true\n  tasks:\n    - name: Render nginx template\n      ansible.builtin.template:\n        src: templates/app.conf.j2\n        dest: /etc/nginx/sites-enabled/app.conf\n"
            }
          },
          checks: [
            {
              label: "Ночной фикс proxy_read_timeout 60s; перенесён в templates/app.conf.j2",
              check: (e) => {
                const tpl = e.files["/home/devops/ansible-drift/templates/app.conf.j2"] || "";
                return tpl.includes("proxy_read_timeout 60s;") && !tpl.includes("proxy_read_timeout 10s;");
              }
            },
            {
              label: "Выполнена предварительная проверка --check --diff",
              check: (e) => e.history.some((c) => c.includes("site.yml") && c.includes("--check"))
            },
            {
              label: "Плейбук site.yml применён после устранения дрейфа",
              check: (e) => e.history.some((c) => c.includes("ansible-playbook") && c.includes("site.yml") && !c.includes("--check")) && e.ansible.ranPlaybooks.some((p) => p.includes("site.yml"))
            }
          ]
        }
      },

      // 9. [theory] Роли: структура и переиспользование
      {
        id: "m10-l09-roles",
        kind: "theory",
        category: "Ansible · Теория",
        title: "Роли: структура и переиспользование",
        durationMin: 14,
        steps: [
          {
            title: "Почему один большой site.yml перестаёт масштабироваться",
            estMin: 3,
            blocks: [
              { type: "paragraph", text: "Когда в одном `site.yml` набирается 500 строк — настройка Docker, Nginx, PostgreSQL, экспортёров Prometheus, фаервола и пользователей — файл становится нечитаемым. Копировать куски YAML между окружениями `stage` и `prod` приводит к расхождениям и багам." },
              { type: "paragraph", text: "**Роль (Role)** — это стандартный способ упаковать настройку одного логического компонента (например, `nginx`, `postgres`, `node_exporter`) в самодостаточный каталог. Ansible сам знает, где внутри роли искать задачи, шаблоны, handlers и переменные по умолчанию." }
            ]
          },
          {
            title: "Стандартное дерево каталогов роли",
            estMin: 4,
            blocks: [
              {
                type: "visual-files",
                title: "Анатомия роли roles/nginx/",
                variant: "mint",
                rows: [
                  { name: "roles/nginx/tasks/main.yml", note: "Точка входа: основной список задач роли", status: "good" },
                  { name: "roles/nginx/templates/app.conf.j2", note: "Jinja2-шаблоны (в модуле template достаточно указать src: app.conf.j2)", status: "good" },
                  { name: "roles/nginx/handlers/main.yml", note: "Handlers роли (например, Reload nginx)", status: "" },
                  { name: "roles/nginx/defaults/main.yml", note: "Переменные по умолчанию с самым низким приоритетом", status: "" },
                  { name: "roles/nginx/files/", note: "Статические файлы для модуля copy (без шаблонизации)", status: "" },
                  { name: "roles/nginx/vars/main.yml", note: "Внутренние константы роли (высокий приоритет — используйте осторожно)", status: "warn" }
                ]
              },
              { type: "callout", variant: "mint", title: "defaults vs vars — частый вопрос на собесе", text: "Все настраиваемые параметры роли (порт, версия, путь) всегда кладите в **`defaults/main.yml`**, чтобы их можно было легко переопределить в `group_vars` проекта. `vars/main.yml` имеет настолько высокий приоритет, что переопределить его из `group_vars` НЕ получится." }
            ]
          },
          {
            title: "Подключение ролей и Ansible Galaxy",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "В главном плейбуке `site.yml` вместо сотен строк задач остаётся чистая декларация ролей (либо секция `roles:`, либо `ansible.builtin.include_role` внутри `tasks:`, если нужно применить условия или теги):" },
              { type: "code", lang: "yaml", runnable: false, code: "---\n- name: Provision web tier\n  hosts: web\n  become: true\n  roles:\n    - common\n    - nginx\n    - node_exporter" },
              { type: "case", title: "Из практики: внешние роли и requirements.yml", text: "Не обязательно писать каждую роль с нуля — в **Ansible Galaxy** есть проверенные роли сообщества (например, `geerlingguy.docker`). Но в продакшне их никогда не ставят «просто latest»: в репозитории фиксируют точные версии в `requirements.yml` (`version: 7.2.0`), чтобы завтрашний апдейт автора роли не сломал ваш кластер." }
            ]
          },
          {
            title: "Словарик ролей",
            estMin: 3,
            blocks: [
              {
                type: "glossary",
                items: [
                  { term: "Role", desc: "Модульная папка с фиксированной структурой (`tasks/`, `templates/`, `handlers/`, `defaults/`) для переиспользования." },
                  { term: "defaults/main.yml", desc: "Параметры роли по умолчанию, предназначенные для переопределения в конкретном окружении." },
                  { term: "Ansible Galaxy", desc: "Публичный каталог готовых ролей и коллекций (`requirements.yml`)." },
                  { term: "include_role / import_role", desc: "Динамическое или статическое подключение роли прямо внутри секции `tasks`." }
                ]
              }
            ]
          }
        ]
      },

      // 10. [practice] Практика: роли
      {
        id: "m10-l10-practice-roles",
        kind: "practice",
        category: "Практика · Модуль 10",
        title: "Практика: роли",
        durationMin: 9,
        lab: {
          goal: "Собрать структуру роли `roles/nginx/{tasks,templates,handlers,defaults}`, заполнить её файлы и запустить `site.yml`, подключающий эту роль.",
          briefing: "Разбейте монолитный плейбук на переиспользуемую роль в `/home/devops/ansible-roles`.\n\n1. Создайте директории роли: `roles/nginx/tasks`, `roles/nginx/templates`, `roles/nginx/handlers`, `roles/nginx/defaults`.\n2. Создайте файлы:\n   - `roles/nginx/defaults/main.yml` с переменной `nginx_port: 80`\n   - `roles/nginx/templates/app.conf.j2` с `listen {{ nginx_port }};`\n   - `roles/nginx/handlers/main.yml` с обработчиком `Reload nginx`\n   - `roles/nginx/tasks/main.yml` с задачей `template` и `notify: Reload nginx`\n3. Запустите готовый `site.yml`: `ansible-playbook -i inventory.ini site.yml`.",
          hints: [
            "Создайте каталоги явно: `mkdir -p roles/nginx/tasks roles/nginx/templates roles/nginx/handlers roles/nginx/defaults`.",
            "Заполните `defaults/main.yml`, `templates/app.conf.j2`, `handlers/main.yml`, `tasks/main.yml`.",
            "Проверьте `cat site.yml` и выполните `ansible-playbook -i inventory.ini site.yml`."
          ],
          solution: "mkdir -p roles/nginx/tasks roles/nginx/templates roles/nginx/handlers roles/nginx/defaults\necho \"nginx_port: 80\" > roles/nginx/defaults/main.yml\necho \"listen {{ nginx_port }};\" > roles/nginx/templates/app.conf.j2\necho \"- name: Reload nginx\" > roles/nginx/handlers/main.yml\necho \"- name: Render nginx config\" > roles/nginx/tasks/main.yml\necho \"  ansible.builtin.template:\" >> roles/nginx/tasks/main.yml\necho \"    src: app.conf.j2\" >> roles/nginx/tasks/main.yml\necho \"    dest: /etc/nginx/sites-enabled/app.conf\" >> roles/nginx/tasks/main.yml\necho \"  notify: Reload nginx\" >> roles/nginx/tasks/main.yml\nansible-playbook -i inventory.ini site.yml",
          envSpec: {
            hostname: "ansible-ctrl",
            initialCwd: "/home/devops/ansible-roles",
            initialFiles: {
              "/home/devops/ansible-roles/inventory.ini": "[web]\nweb-01 ansible_host=10.0.1.11\n",
              "/home/devops/ansible-roles/site.yml": "- name: Configure web servers via nginx role\n  hosts: web\n  become: true\n  tasks:\n    - name: Include nginx role\n      ansible.builtin.include_role:\n        name: nginx\n"
            }
          },
          checks: [
            {
              label: "Создана стандартная структура каталогов roles/nginx/(tasks, templates, handlers, defaults)",
              check: (e) =>
                e.dirs.has("/home/devops/ansible-roles/roles/nginx/tasks") &&
                e.dirs.has("/home/devops/ansible-roles/roles/nginx/templates") &&
                e.dirs.has("/home/devops/ansible-roles/roles/nginx/handlers") &&
                e.dirs.has("/home/devops/ansible-roles/roles/nginx/defaults")
            },
            {
              label: "Заполнены defaults/main.yml, templates/app.conf.j2, handlers/main.yml и tasks/main.yml",
              check: (e) =>
                (e.files["/home/devops/ansible-roles/roles/nginx/defaults/main.yml"] || "").includes("nginx_port") &&
                (e.files["/home/devops/ansible-roles/roles/nginx/templates/app.conf.j2"] || "").includes("nginx_port") &&
                (e.files["/home/devops/ansible-roles/roles/nginx/handlers/main.yml"] || "").includes("Reload nginx") &&
                (e.files["/home/devops/ansible-roles/roles/nginx/tasks/main.yml"] || "").includes("template")
            },
            {
              label: "Плейбук site.yml с ролью nginx успешно запущен",
              check: (e) => e.ansible.ranPlaybooks.some((p) => p.includes("site.yml"))
            }
          ]
        }
      },

      // 11. [theory] Ansible Vault: секреты в репозитории
      {
        id: "m10-l11-vault",
        kind: "theory",
        category: "Ansible · Теория",
        title: "Ansible Vault: секреты в репозитории",
        durationMin: 13,
        steps: [
          {
            title: "Почему нельзя коммитить пароли открытым текстом",
            estMin: 3,
            blocks: [
              { type: "paragraph", text: "Рано или поздно плейбуку потребуются чувствительные данные: пароль от PostgreSQL, приватный TLS-ключ, API-токен мониторинга. Положить их в обычный `group_vars/prod.yml` — грубейшее нарушение безопасности: даже если потом удалить файл, секрет навсегда останется в истории коммитов Git." },
              { type: "paragraph", text: "**Ansible Vault** встраивает шифрование **AES-256** прямо в рабочий процесс Ansible. Вы храните зашифрованные файлы в том же Git-репозитории, а пароль от Vault передаёте только во время запуска плейбука (вручную или из защищённых CI/CD Variables)." },
              { type: "case", title: "Из практики: утечка токена через публичный форк", text: "Один из разработчиков случайно переключил внутренний репозиторий автоматизации в публичный на 12 минут. Боты-сканеры GitHub перехватили открытый `db_password` за 40 секунд. Если бы секреты лежали в `vault.yml` под AES-256, злоумышленники получили бы только бесполезный блок hex-символов." }
            ]
          },
          {
            title: "Основные команды ansible-vault и паттерн vars + vault",
            estMin: 4,
            blocks: [
              {
                type: "visual-files",
                title: "Главные команды Ansible Vault",
                variant: "mint",
                rows: [
                  { name: "ansible-vault encrypt secrets.yml", note: "Шифрует существующий файл алгоритмом AES-256", status: "good" },
                  { name: "ansible-vault edit secrets.yml", note: "Безопасно расшифровывает в памяти, открывает редактор и шифрует обратно", status: "" },
                  { name: "ansible-vault view secrets.yml", note: "Показывает содержимое на экране без расшифровки на диск", status: "" },
                  { name: "ansible-vault rekey secrets.yml", note: "Смена мастер-пароля (ротация ключа при увольнении сотрудника)", status: "" }
                ]
              },
              { type: "paragraph", text: "Удобный продакшн-паттерн — разделять `group_vars/prod/` на два файла: открытый `vars.yml` (чтобы `git diff` и поиск по именам переменных работали удобно) и зашифрованный `vault.yml` с префиксом `vault_`:" },
              { type: "code", lang: "yaml", runnable: false, code: "# group_vars/prod/vars.yml (открытый файл в Git)\ndb_host: 10.0.1.21\ndb_user: shop_app\ndb_password: \"{{ vault_db_password }}\"\n\n# group_vars/prod/vault.yml (зашифрован через ansible-vault encrypt)\n# $ANSIBLE_VAULT;1.1;AES256\n# 633935663231..." }
            ]
          },
          {
            title: "Защита вывода логов: no_log: true",
            estMin: 3,
            blocks: [
              { type: "paragraph", text: "Даже если секрет зашифрован в Vault, при запуске плейбука с флагом `-v` или в логах CI/CD Ansible может напечатать подставленное значение пароля в stdout! Чтобы скрыть чувствительные параметры из логов, на задачу вешают `no_log: true`:" },
              { type: "code", lang: "yaml", runnable: false, code: "- name: Configure database user password\n  ansible.builtin.template:\n    src: db.env.j2\n    dest: /etc/app/db.env\n    mode: \"0600\"\n  no_log: true" },
              { type: "callout", variant: "warn", title: "Никогда не коммитьте .vault_pass!", text: "Если для удобства вы храните пароль от Vault в файле `.vault_pass` и запускаете `ansible-playbook --vault-password-file .vault_pass site.yml`, обязательно добавьте `.vault_pass` в `.gitignore` и поставьте права `chmod 600 .vault_pass`." }
            ]
          },
          {
            title: "Запуск и словарик Vault",
            estMin: 3,
            blocks: [
              { type: "paragraph", text: "Попробуйте создать файл секретов и зашифровать его прямо в интерактивном терминале:" },
              { type: "code", lang: "bash", code: "echo \"vault_db_password: SuperSecret123\" > demo_vault.yml\nansible-vault encrypt demo_vault.yml\ncat demo_vault.yml" },
              {
                type: "glossary",
                items: [
                  { term: "$ANSIBLE_VAULT;1.1;AES256", desc: "Заголовок файла, подтверждающий, что содержимое зашифровано Ansible Vault." },
                  { term: "--ask-vault-pass", desc: "Флаг `ansible-playbook`, запрашивающий пароль от Vault интерактивно." },
                  { term: "no_log: true", desc: "Директива задачи, запрещающая печатать аргументы и результат (пароли/токены) в вывод консоли." },
                  { term: "Vault ID", desc: "Механизм разных паролей Vault для разных окружений (`--vault-id prod@prompt`, `stage@prompt`)." }
                ]
              }
            ]
          }
        ]
      },

      // 12. [practice] Практика: секреты в Ansible Vault
      {
        id: "m10-l12-practice-vault",
        kind: "practice",
        category: "Практика · Модуль 10",
        title: "Практика: секреты в Ansible Vault",
        durationMin: 8,
        lab: {
          goal: "Вынести пароль из открытого `group_vars/prod/vars.yml` в зашифрованный `group_vars/prod/vault.yml` и прогнать плейбук с `--ask-vault-pass`.",
          briefing: "Аудит безопасности в `/home/devops/ansible-vault` нашёл открытый пароль в `group_vars/prod/vars.yml`.\n\n1. Зашифруйте файл `group_vars/prod/vault.yml` командой `ansible-vault encrypt group_vars/prod/vault.yml`.\n2. В открытом `group_vars/prod/vars.yml` замените открытый пароль `plain_prod_pass_123` на ссылку `{{ vault_db_password }}`.\n3. Запустите плейбук с запросом ключа Vault: `ansible-playbook -i inventory.ini site.yml --ask-vault-pass`.",
          hints: [
            "Сначала зашифруйте секрет: `ansible-vault encrypt group_vars/prod/vault.yml`.",
            "Замените пароль в `vars.yml`: `sed -i 's/plain_prod_pass_123/{{ vault_db_password }}/g' group_vars/prod/vars.yml`.",
            "Запустите `ansible-playbook -i inventory.ini site.yml --ask-vault-pass`."
          ],
          solution: "ansible-vault encrypt group_vars/prod/vault.yml\nsed -i 's/plain_prod_pass_123/{{ vault_db_password }}/g' group_vars/prod/vars.yml\nansible-playbook -i inventory.ini site.yml --ask-vault-pass",
          envSpec: {
            hostname: "ansible-ctrl",
            initialCwd: "/home/devops/ansible-vault",
            initialFiles: {
              "/home/devops/ansible-vault/inventory.ini": "[prod]\nprod-db-01 ansible_host=10.0.2.21\n",
              "/home/devops/ansible-vault/group_vars/prod/vars.yml": "db_host: 10.0.2.21\ndb_password: \"plain_prod_pass_123\"\n",
              "/home/devops/ansible-vault/group_vars/prod/vault.yml": "vault_db_password: \"plain_prod_pass_123\"\n",
              "/home/devops/ansible-vault/site.yml": "- name: Configure prod DB credentials\n  hosts: prod\n  become: true\n  tasks:\n    - name: Write db env\n      ansible.builtin.copy:\n        content: \"DB_PASS={{ db_password }}\"\n        dest: /etc/app/db.env\n      no_log: true\n"
            }
          },
          checks: [
            {
              label: "Файл group_vars/prod/vault.yml зашифрован через Ansible Vault",
              check: (e) => (e.files["/home/devops/ansible-vault/group_vars/prod/vault.yml"] || "").includes("$ANSIBLE_VAULT")
            },
            {
              label: "В открытом vars.yml убран plaintext-пароль и указана переменная {{ vault_db_password }}",
              check: (e) => {
                const txt = e.files["/home/devops/ansible-vault/group_vars/prod/vars.yml"] || "";
                return !txt.includes("plain_prod_pass_123") && txt.includes("{{ vault_db_password }}");
              }
            },
            {
              label: "Плейбук site.yml выполнен с флагом --ask-vault-pass",
              check: (e) => e.history.some((c) => c.includes("ansible-playbook") && c.includes("site.yml") && c.includes("vault")) && e.ansible.ranPlaybooks.some((p) => p.includes("site.yml"))
            }
          ]
        }
      },

      // 13. [practice] Финальный проект: новый регион на тех же ролях
      {
        id: "m10-l13-project-new-region",
        kind: "practice",
        category: "Финал модуля 10",
        title: "Финальный проект: новый регион на тех же ролях",
        durationMin: 11,
        lab: {
          goal: "Развернуть новый регион `eu-west` на существующих ролях без копирования кода: подготовить inventory, переменные региона, зашифрованный vault, проверить ping и раскатать `site.yml`.",
          briefing: "Компания открывает второй регион **eu-west**! В `/home/devops/ansible-prod` уже лежат готовые роли и `site.yml` для региона `ru-central`.\n\n1. Создайте структуру нового окружения: `inventories/eu/hosts.ini` (группы `[web]` с `eu-web-01 ansible_host=10.20.1.11` и `[db]` с `eu-db-01 ansible_host=10.20.1.21`).\n2. Создайте `inventories/eu/group_vars/all.yml` с переменной `region: eu-west`.\n3. Создайте `inventories/eu/group_vars/vault.yml` с `vault_api_token: eu_secret_99` и зашифруйте его через `ansible-vault encrypt`.\n4. Проверьте доступность хостов: `ansible all -i inventories/eu/hosts.ini -m ping`.\n5. Раскатайте инфраструктуру нового региона тем же `site.yml`: `ansible-playbook -i inventories/eu/hosts.ini site.yml --ask-vault-pass`.",
          hints: [
            "`mkdir -p inventories/eu/group_vars`",
            "Запишите `[web]` и `[db]` в `inventories/eu/hosts.ini`, `region: eu-west` в `inventories/eu/group_vars/all.yml`, создайте и зашифруйте `inventories/eu/group_vars/vault.yml`.",
            "Запустите `ansible all -i inventories/eu/hosts.ini -m ping` и `ansible-playbook -i inventories/eu/hosts.ini site.yml --ask-vault-pass`."
          ],
          solution: "mkdir -p inventories/eu/group_vars\necho \"[web]\" > inventories/eu/hosts.ini\necho \"eu-web-01 ansible_host=10.20.1.11\" >> inventories/eu/hosts.ini\necho \"[db]\" >> inventories/eu/hosts.ini\necho \"eu-db-01 ansible_host=10.20.1.21\" >> inventories/eu/hosts.ini\necho \"region: eu-west\" > inventories/eu/group_vars/all.yml\necho \"vault_api_token: eu_secret_99\" > inventories/eu/group_vars/vault.yml\nansible-vault encrypt inventories/eu/group_vars/vault.yml\nansible all -i inventories/eu/hosts.ini -m ping\nansible-playbook -i inventories/eu/hosts.ini site.yml --ask-vault-pass",
          envSpec: {
            hostname: "ansible-ctrl",
            initialCwd: "/home/devops/ansible-prod",
            initialFiles: {
              "/home/devops/ansible-prod/inventories/ru/hosts.ini": "[web]\nru-web-01 ansible_host=10.10.1.11\n[db]\nru-db-01 ansible_host=10.10.1.21\n",
              "/home/devops/ansible-prod/roles/nginx/tasks/main.yml": "- name: Configure regional nginx\n  ansible.builtin.service:\n    name: nginx\n    state: started\n",
              "/home/devops/ansible-prod/site.yml": "- name: Deploy region using shared roles\n  hosts: all\n  become: true\n  tasks:\n    - name: Apply nginx role\n      ansible.builtin.include_role:\n        name: nginx\n"
            }
          },
          checks: [
            {
              label: "Создан inventories/eu/hosts.ini ([web], [db]) и group_vars/all.yml (region: eu-west)",
              check: (e) => {
                const inv = e.files["/home/devops/ansible-prod/inventories/eu/hosts.ini"] || "";
                const vars = e.files["/home/devops/ansible-prod/inventories/eu/group_vars/all.yml"] || "";
                return inv.includes("[web]") && inv.includes("[db]") && vars.includes("eu-west");
              }
            },
            {
              label: "Секреты нового региона inventories/eu/group_vars/vault.yml зашифрованы",
              check: (e) => (e.files["/home/devops/ansible-prod/inventories/eu/group_vars/vault.yml"] || "").includes("$ANSIBLE_VAULT")
            },
            {
              label: "Выполнены ping и раскатка site.yml на inventory нового региона eu",
              check: (e) =>
                e.history.some((c) => c.includes("inventories/eu/hosts.ini") && c.includes("ping")) &&
                e.history.some((c) => c.includes("ansible-playbook") && c.includes("inventories/eu/hosts.ini") && c.includes("site.yml")) &&
                e.ansible.ranPlaybooks.some((p) => p.includes("site.yml"))
            }
          ]
        }
      },

      // 14. [exam] Квиз: Ansible (5 questions)
      {
        id: "m10-l14-exam",
        kind: "exam",
        category: "Квиз · Модуль 10",
        title: "Квиз: Ansible",
        durationMin: 5,
        passScore: 4,
        questions: [
          {
            q: "Что на самом деле проверяет команда `ansible all -m ping`?",
            options: [
              "SSH-подключение, аутентификацию и способность запустить Python-модуль на целевом хосте",
              "Только сетевую доступность через ICMP Echo Request",
              "Наличие установленного агента ansible-daemon на сервере"
            ],
            correctIndex: 0,
            explanation: "Ansible работает без агентов (agentless): модуль `ping` заходит по SSH, запускает Python и возвращает `{\"ping\": \"pong\"}`."
          },
          {
            q: "Что означает идемпотентность плейбука Ansible?",
            options: [
              "Повторный запуск плейбука на уже настроенном сервере ничего не ломает и возвращает `changed=0`",
              "Плейбук выполняется строго один раз и самоуничтожается",
              "Плейбук автоматически шифрует все файлы на сервере"
            ],
            correctIndex: 0,
            explanation: "Модули Ansible сравнивают текущее состояние с желаемым и вносят правки только при наличии отличий."
          },
          {
            q: "Когда срабатывает `handler` в Ansible?",
            options: [
              "Один раз в конце Play, и только если хотя бы одна задача с `notify` вернула статус `changed`",
              "Перед каждой задачей в секции `tasks`",
              "При каждом запуске плейбука независимо от изменений"
            ],
            correctIndex: 0,
            explanation: "Handlers предотвращают лишние перезапуски сервисов и срабатывают только при реальных изменениях конфигурации."
          },
          {
            q: "Куда правильно класть настраиваемые переменные по умолчанию внутри роли Ansible?",
            options: [
              "В `defaults/main.yml`, так как у них самый низкий приоритет и их легко переопределить в `group_vars`",
              "В `vars/main.yml`, чтобы их нельзя было переопределить",
              "Прямо в `inventory.ini` внутри папки роли"
            ],
            correctIndex: 0,
            explanation: "Переменные из `defaults/main.yml` специально созданы как безопасные значения по умолчанию, которые легко переопределить под окружение."
          },
          {
            q: "Какая комбинация защищает пароли в Git и в логах CI при работе с Ansible?",
            options: [
              "Шифрование файла секретов через `ansible-vault encrypt` + директива `no_log: true` на чувствительных задачах",
              "Кодирование пароля в Base64 и флаг `-vvv`",
              "Переименование файла в `.secrets_hidden.yml`"
            ],
            correctIndex: 0,
            explanation: "Ansible Vault шифрует файл алгоритмом AES-256, а `no_log: true` не даёт паролю попасть в вывод терминала и логи CI."
          }
        ]
      }
    ]
  },

  // =========================================================================
  // MODULE 11: TERRAFORM — ИНФРАСТРУКТУРА (13 items)
  // =========================================================================
  {
    id: "m11",
    num: "11",
    title: "Terraform: инфраструктура",
    interviewTopic: "Ansible & Terraform",
    lessons: [
      // 1. [theory] Terraform: зачем и как устроен код
      {
        id: "m11-l01-tf-intro",
        kind: "theory",
        category: "Terraform · Теория",
        title: "Terraform: зачем и как устроен код",
        durationMin: 14,
        videos: [
          { title: "TERRAFORM за 14 МИНУТ", url: "https://www.youtube.com/watch?v=7qUx-PgTWDU" }
        ],
        steps: [
          {
            title: "Проблема ClickOps: почему «накликать в консоли» опасно",
            estMin: 3,
            blocks: [
              { type: "paragraph", text: "Когда инфраструктуру создают руками через веб-консоль облака (это называют **ClickOps**), рано или поздно случается тупик: нужно поднять точный клон `prod` для нагрузочного тестирования или нового региона, а никто не помнит, какие 15 правил Security Group, подсетей, балансировщиков и прав IAM были накликаны за последний год." },
              { type: "paragraph", text: "**Terraform** переводит создание самой облачной инфраструктуры в код (**Provisioning**): сети VPC, подсети, виртуальные машины, управляемые базы данных PostgreSQL, S3-бакеты, DNS-записи и кластеры Kubernetes описываются в файлах `.tf` и версионируются в Git." },
              { type: "case", title: "Из практики: случайное удаление правил фаервола в консоли", text: "Инженер чистил тестовые ресурсы в облачной консоли и случайно удалил рабочую Security Group продакшна. Восстановить 28 правил вручную по памяти заняло полтора часа простоя. С Terraform достаточно было открыть Git и выполнить `terraform apply` — через 20 секунд все правила вернулись в точности до последнего порта." }
            ]
          },
          {
            title: "Декларативный подход и язык HCL",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "Terraform использует декларативный язык **HCL (HashiCorp Configuration Language)**. Вы описываете не шаги («вызови API создания сети, подожди 5 секунд, потом создай ВМ»), а **желаемое конечное состояние**. Terraform сам строит граф зависимостей (DAG) и решает, какие ресурсы создать последовательно, а какие — параллельно." },
              { type: "code", lang: "hcl", runnable: false, code: "terraform {\n  required_providers {\n    yandex = {\n      source  = \"yandex-cloud/yandex\"\n      version = \"~> 0.120\"\n    }\n  }\n}\n\nprovider \"yandex\" {\n  zone = \"ru-central1-a\"\n}\n\nresource \"yandex_vpc_network\" \"main\" {\n  name = \"shop-vpc\"\n}\n\nresource \"yandex_vpc_subnet\" \"app\" {\n  name           = \"shop-subnet-a\"\n  zone           = \"ru-central1-a\"\n  network_id     = yandex_vpc_network.main.id\n  v4_cidr_blocks = [\"10.10.0.0/24\"]\n}" },
              { type: "paragraph", text: "Обратите внимание на строку `network_id = yandex_vpc_network.main.id`. Так создаётся **неявная зависимость**: Terraform сам поймёт, что сначала нужно создать VPC `main`, получить её `id` от облака, и только потом создавать подсеть `app`." }
            ]
          },
          {
            title: "Провайдеры: один язык для любого облака и сервиса",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "Сам бинарник Terraform ничего не знает про AWS, Yandex Cloud или Cloudflare. Всю работу с конкретным API делают плагины — **провайдеры (Providers)**. В одном проекте можно комбинировать десятки провайдеров: создать сервер в Yandex Cloud, DNS-запись в Cloudflare, репозиторий в GitLab и дашборд в Grafana." },
              {
                type: "visual-files",
                title: "Анатомия блока resource в HCL",
                variant: "mint",
                rows: [
                  { name: "resource \"<ТИП>\" \"<ИМЯ>\"", note: "Например: resource \"yandex_compute_instance\" \"api\"", status: "good" },
                  { name: "Тип ресурса", note: "Определяется провайдером (yandex_vpc_network, aws_s3_bucket)", status: "" },
                  { name: "Локальное имя", note: "Уникальный идентификатор внутри модуля для ссылок (yandex_vpc_network.main.id)", status: "" },
                  { name: "Аргументы внутри { }", note: "Конфигурация ресурса: name, zone, cores, memory", status: "" }
                ]
              },
              { type: "callout", variant: "mint", title: "Фиксируйте версии провайдеров", text: "Ограничение `version = \"~> 0.120\"` и файл `.terraform.lock.hcl` в Git гарантируют, что у всей команды и в CI/CD скачается одна и та же версия плагина без неожиданных breaking changes." }
            ]
          },
          {
            title: "Словарик HCL и провайдеров",
            estMin: 3,
            blocks: [
              {
                type: "glossary",
                items: [
                  { term: "HCL", desc: "HashiCorp Configuration Language — читаемый декларативный язык описания инфраструктуры в файлах `.tf`." },
                  { term: "Provider", desc: "Плагин-адаптер, переводящий блоки HCL в HTTP API-вызовы конкретного облака или SaaS-сервиса." },
                  { term: "Resource", desc: "Базовый строительный блок инфраструктуры (ВМ, подсеть, БД, DNS-запись), жизненным циклом которого управляет Terraform." },
                  { term: "DAG (Граф зависимостей)", desc: "Направленный граф, по которому Terraform вычисляет порядок создания и удаления ресурсов." }
                ]
              }
            ]
          }
        ]
      },

      // 2. [theory] init, plan, apply, destroy
      {
        id: "m11-l02-lifecycle",
        kind: "theory",
        category: "Terraform · Теория",
        title: "init, plan, apply, destroy",
        durationMin: 14,
        videos: [
          { title: "ОБЛАЧНАЯ ИНФРАСТРУКТУРА НА ПАЛЬЦАХ", url: "https://www.youtube.com/watch?v=TCAfh6qicUA" }
        ],
        steps: [
          {
            title: "Четыре шага жизненного цикла инфраструктуры",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "Работа с любым проектом Terraform строится вокруг строгого и предсказуемого рабочего цикла. В отличие от скриптов, вы **всегда** видите точный план изменений до того, как в облаке будет затронут хоть один сервер." },
              {
                type: "visual-files",
                title: "Классический workflow Terraform",
                variant: "mint",
                rows: [
                  { name: "1. terraform init", note: "Скачивает провайдеры в .terraform/, подключает модули и backend state", status: "good" },
                  { name: "2. terraform fmt & validate", note: "Выравнивает стиль HCL и проверяет синтаксис и ссылки без обращения к облаку", status: "" },
                  { name: "3. terraform plan", note: "Сравнивает код, tfstate и реальное облако — выводит точный diff (+ / ~ / -)", status: "good" },
                  { name: "4. terraform apply", note: "Применяет изменения через API облака и обновляет state", status: "" },
                  { name: "5. terraform destroy", note: "Удаляет все описанные ресурсы в обратном порядке зависимостей", status: "warn" }
                ]
              }
            ]
          },
          {
            title: "Как читать вывод terraform plan (+, ~, -, -/+)",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "Умение внимательно читать вывод `terraform plan` — ключевой навык для сохранения продакшна. Каждый ресурс в плане помечен символом действия:" },
              {
                type: "list",
                items: [
                  "**`+ create`** (зелёный) — будет создан новый ресурс;",
                  "**`~ update in-place`** (жёлтый) — ресурс обновится «на лету» без удаления (например, добавили тег или правило фаервола);",
                  "**`- destroy`** (красный) — ресурс будет полностью удалён;",
                  "**`-/+ destroy and then create replacement`** (красный/зелёный) — **САМЫЙ ОПАСНЫЙ ЗНАК!** Изменился неизменяемый параметр (например, зона доступности диска или имя БД), и Terraform **уничтожит старый ресурс со всеми данными**, чтобы создать новый!"
                ]
              },
              { type: "case", title: "Из практики: `-/+` на боевой базе данных", text: "Инженер изменил одну строку в конфигурации Managed PostgreSQL и не вчитался в 80 строк `terraform plan`, пролистав сразу к `yes`. Внутри пряталась строка `forces replacement (-/+)`. Terraform удалил боевой кластер БД и создал чистый пустой. Правило продакшна: всегда ищите глазами `to destroy` и вешайте `lifecycle { prevent_destroy = true }` на критичные базы и диски!" }
            ]
          },
          {
            title: "Пробуем цикл команд в живом терминале",
            estMin: 3,
            blocks: [
              { type: "paragraph", text: "Давайте пройдём полный базовый цикл (`init` → `validate` → `plan` → `apply` → `state list`) прямо в интерактивном терминале:" },
              { type: "code", lang: "bash", code: "echo 'resource \"yandex_vpc_network\" \"demo\" {}' > demo.tf\nterraform init\nterraform validate\nterraform plan\nterraform apply\nterraform state list" },
              { type: "callout", variant: "mint", title: "Совет для CI/CD: сохраняйте план в файл", text: "В пайплайнах запускают `terraform plan -out=tfplan`, показывают план команде на ревью, а на шаге деплоя выполняют `terraform apply tfplan` — так гарантируется, что применится ровно тот план, который утвердили." }
            ]
          },
          {
            title: "Словарик жизненного цикла",
            estMin: 3,
            blocks: [
              {
                type: "glossary",
                items: [
                  { term: "terraform init", desc: "Инициализация рабочей директории: загрузка плагинов-провайдеров и настройка хранилища state." },
                  { term: "In-place update (~)", desc: "Обновление ресурса без его удаления и пересоздания." },
                  { term: "Forces replacement (-/+)", desc: "Пересоздание ресурса с удалением старого экземпляра — требует особой осторожности на БД и дисках." },
                  { term: "prevent_destroy", desc: "Мета-аргумент `lifecycle`, запрещающий Terraform удалять критичный ресурс даже при ошибке в коде." }
                ]
              }
            ]
          }
        ]
      },

      // 3. [practice] Практика: витрина кодом
      {
        id: "m11-l03-practice-first-tf",
        kind: "practice",
        category: "Практика · Модуль 11",
        title: "Практика: витрина кодом",
        durationMin: 8,
        lab: {
          goal: "Описать в `main.tf` сеть `yandex_vpc_network` и виртуальную машину `yandex_compute_instance`, затем провести полный цикл `init`, `validate`, `plan`, `apply` и проверить `terraform state list`.",
          briefing: "Поднимем первую витрину магазина кодом в каталоге `/home/devops/tf-shop`.\n\n1. Создайте `main.tf` с двумя ресурсами:\n   - `resource \"yandex_vpc_network\" \"shop_net\"` (имя `shop-vpc`)\n   - `resource \"yandex_compute_instance\" \"shop_web\"` (имя `shop-web-01`)\n2. Пройдите жизненный цикл: `terraform init` → `terraform validate` → `terraform plan` → `terraform apply`.\n3. Убедитесь, что оба ресурса попали в учёт: `terraform state list`.",
          hints: [
            "Можно создать `main.tf` через `nano main.tf` или командами `echo`.",
            "Проверьте формат заголовков ресурсов: `resource \"yandex_vpc_network\" \"shop_net\"` и `resource \"yandex_compute_instance\" \"shop_web\"`.",
            "Запустите подряд: `terraform init`, `terraform validate`, `terraform plan`, `terraform apply`, `terraform state list`."
          ],
          solution: "echo 'resource \"yandex_vpc_network\" \"shop_net\" {' > main.tf\necho '  name = \"shop-vpc\"' >> main.tf\necho '}' >> main.tf\necho 'resource \"yandex_compute_instance\" \"shop_web\" {' >> main.tf\necho '  name = \"shop-web-01\"' >> main.tf\necho '}' >> main.tf\nterraform init\nterraform validate\nterraform plan\nterraform apply\nterraform state list",
          envSpec: {
            hostname: "tf-workstation",
            initialCwd: "/home/devops/tf-shop",
            initialFiles: {
              "/home/devops/tf-shop/README.md": "# Shop Terraform project\nОпишите сеть и ВМ в main.tf\n"
            }
          },
          checks: [
            {
              label: "В main.tf описаны ресурсы yandex_vpc_network и yandex_compute_instance",
              check: (e) => {
                const tf = e.files["/home/devops/tf-shop/main.tf"] || "";
                return tf.includes('resource "yandex_vpc_network"') && tf.includes('resource "yandex_compute_instance"');
              }
            },
            {
              label: "Пройден цикл init → validate → plan → apply и ресурсы в state",
              check: (e) =>
                e.terraform.initialized &&
                e.terraform.planned &&
                e.terraform.applied &&
                e.terraform.resources.some((r) => r.startsWith("yandex_vpc_network.")) &&
                e.terraform.resources.some((r) => r.startsWith("yandex_compute_instance."))
            },
            {
              label: "Выполнена проверка terraform state list",
              check: (e) => e.history.some((c) => c.includes("terraform state list"))
            }
          ]
        }
      },

      // 4. [theory] Переменные, outputs и data sources
      {
        id: "m11-l04-vars-outputs-data",
        kind: "theory",
        category: "Terraform · Теория",
        title: "Переменные, outputs и data sources",
        durationMin: 15,
        steps: [
          {
            title: "Входные переменные (variables.tf) и файлы .tfvars",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "Хардкодить имена серверов, число ядер и размеры дисков прямо в `main.tf` — путь к копипасте. В Terraform код делают параметризованным с помощью блоков **`variable`** (обычно в `variables.tf`), а конкретные значения под окружение передают через файлы **`*.tfvars`** (`dev.tfvars`, `prod.tfvars`) или переменные среды `TF_VAR_<имя>`." },
              { type: "code", lang: "hcl", runnable: false, code: "# variables.tf\nvariable \"env_name\" {\n  type        = string\n  description = \"Имя окружения (dev, stage, prod)\"\n}\n\nvariable \"instance_cores\" {\n  type    = number\n  default = 2\n}\n\nvariable \"db_password\" {\n  type      = string\n  sensitive = true  # скрывает значение из вывода plan и apply!\n}" },
              { type: "callout", variant: "warn", title: "Секреты в .tfvars не коммитят в Git", text: "Флаг `sensitive = true` прячет пароль из консоли (`(sensitive value)`), но **не шифрует** его в state. Сами пароли передают через переменные среды CI (`TF_VAR_db_password`) и добавляют `secret.tfvars` в `.gitignore`." }
            ]
          },
          {
            title: "Outputs и locals: возвращаем полезные данные наружу",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "Когда Terraform создал облачные ресурсы, их сгенерированные параметры (внешний IP-адрес, DNS-имя балансировщика, ID сети) нужно получить для дальнейшей работы — например, чтобы передать в Ansible или другой модуль. Для этого служат блоки **`output`** в `outputs.tf`." },
              { type: "paragraph", text: "А для вычисляемых выражений, которые повторяются внутри конфигурации (например, единый префикс тегов `\"${var.project}-${var.env_name}\"`), используют блок **`locals {}`** — локальные переменные, которые нельзя переопределить снаружи." },
              { type: "code", lang: "hcl", runnable: false, code: "# outputs.tf\noutput \"public_ip\" {\n  description = \"Публичный IP-адрес веб-сервера\"\n  value       = yandex_compute_instance.web.network_interface[0].nat_ip_address\n}\n\noutput \"vpc_id\" {\n  value = yandex_vpc_network.main.id\n}" }
            ]
          },
          {
            title: "Data Sources: чтение уже существующих ресурсов",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "Не каждый ресурс нужно создавать заново. Например, базовый образ Ubuntu 24.04 уже существует в облаке, или корпоративную сеть VPC создала команда сетевой безопасности в другом репозитории. Чтобы **прочитать** параметры существующего объекта без управления его жизненным циклом, используют блок **`data`** (**Data Source**)." },
              { type: "code", lang: "hcl", runnable: false, code: "# Ищем свежий образ Ubuntu 24.04 в облаке (read-only)\ndata \"yandex_compute_image\" \"ubuntu\" {\n  family = \"ubuntu-2404-lts\"\n}\n\nresource \"yandex_compute_instance\" \"api\" {\n  name = \"${var.env_name}-api\"\n  boot_disk {\n    initialize_params {\n      image_id = data.yandex_compute_image.ubuntu.id\n    }\n  }\n}" },
              { type: "case", title: "Из практики: жёстко зашитый image_id сломал деплой через полгода", text: "Команда скопировала конкретный `image_id = \"fd8a91...\"` из документации. Через полгода облако архивировало старый образ, и при аварии новый сервер не смог подняться. Использование `data \"yandex_compute_image\"` (с контролем версии через `lifecycle { ignore_changes = [boot_disk[0].initialize_params[0].image_id] }`) избавляет от протухших ID и неожиданных пересозданий существующих ВМ." }
            ]
          },
          {
            title: "Стандартная раскладка файлов и словарик",
            estMin: 3,
            blocks: [
              {
                type: "visual-files",
                title: "Классическая структура файлов Terraform-проекта",
                variant: "mint",
                rows: [
                  { name: "versions.tf / providers.tf", note: "Версии Terraform, провайдеров и настройки облака", status: "" },
                  { name: "main.tf", note: "Основные ресурсы (resource) и источники данных (data)", status: "good" },
                  { name: "variables.tf + *.tfvars", note: "Объявление переменных и их значения для stage / prod", status: "good" },
                  { name: "outputs.tf", note: "Выходные значения (IP, ID, FQDN), доступные через terraform output", status: "" }
                ]
              },
              {
                type: "glossary",
                items: [
                  { term: "variable / .tfvars", desc: "Параметры конфигурации, позволяющие поднимать dev, stage и prod из одного кода." },
                  { term: "output", desc: "Выходные значения, которые Terraform печатает после `apply` и отдаёт команде `terraform output`." },
                  { term: "data source", desc: "Read-only запрос к API провайдера для получения параметров уже существующего ресурса." },
                  { term: "locals", desc: "Вычисляемые локальные константы внутри модуля для устранения дублирования выражений." }
                ]
              }
            ]
          }
        ]
      },

      // 5. [practice] Практика: стенд на переменных
      {
        id: "m11-l05-practice-vars",
        kind: "practice",
        category: "Практика · Модуль 11",
        title: "Практика: стенд на переменных",
        durationMin: 8,
        lab: {
          goal: "Вынести параметры стенда в `variables.tf`, создать `stage.tfvars`, описать `outputs.tf`, развернуть стенд с `-var-file=stage.tfvars` и вывести значения через `terraform output`.",
          briefing: "В `/home/devops/tf-vars` уже подготовлен `main.tf`, который ссылается на `var.env_name` и `var.instance_cores`.\n\n1. Создайте `variables.tf` с объявлениями `variable \"env_name\"` и `variable \"instance_cores\"`.\n2. Создайте файл значений `stage.tfvars` со строками `env_name = \"stage\"` и `instance_cores = 2`.\n3. Создайте `outputs.tf` с блоком `output \"public_ip\"`.\n4. Выполните: `terraform init`, `terraform plan -var-file=stage.tfvars`, `terraform apply -var-file=stage.tfvars` и `terraform output`.",
          hints: [
            "Проверьте `cat main.tf`, чтобы увидеть, какие переменные используются.",
            "Создайте `variables.tf`, `stage.tfvars` и `outputs.tf` через `echo` или `nano`.",
            "Передайте `-var-file=stage.tfvars` в `plan` и `apply`, затем вызовите `terraform output`."
          ],
          solution: "echo 'variable \"env_name\" { type = string }' > variables.tf\necho 'variable \"instance_cores\" { type = number }' >> variables.tf\necho 'env_name = \"stage\"' > stage.tfvars\necho 'instance_cores = 2' >> stage.tfvars\necho 'output \"public_ip\" { value = \"158.160.42.10\" }' > outputs.tf\nterraform init\nterraform plan -var-file=stage.tfvars\nterraform apply -var-file=stage.tfvars\nterraform output",
          envSpec: {
            hostname: "tf-workstation",
            initialCwd: "/home/devops/tf-vars",
            initialFiles: {
              "/home/devops/tf-vars/main.tf": "resource \"yandex_compute_instance\" \"app\" {\n  name  = \"${var.env_name}-app\"\n  cores = var.instance_cores\n}\n"
            }
          },
          checks: [
            {
              label: "Созданы variables.tf (env_name, instance_cores), stage.tfvars и outputs.tf",
              check: (e) => {
                const vars = e.files["/home/devops/tf-vars/variables.tf"] || "";
                const tfv = e.files["/home/devops/tf-vars/stage.tfvars"] || "";
                const out = e.files["/home/devops/tf-vars/outputs.tf"] || "";
                return vars.includes("env_name") && vars.includes("instance_cores") && tfv.includes("stage") && out.includes('output "public_ip"');
              }
            },
            {
              label: "Стенд спланирован и развёрнут с флагом -var-file=stage.tfvars",
              check: (e) =>
                e.terraform.applied &&
                e.history.some((c) => c.includes("terraform apply") && c.includes("stage.tfvars"))
            },
            {
              label: "Выполнена команда terraform output",
              check: (e) => e.history.some((c) => c.trim().startsWith("terraform output"))
            }
          ]
        }
      },

      // 6. [theory] State: учёт, общий state и блокировка
      {
        id: "m11-l06-state-locking",
        kind: "theory",
        category: "Terraform · Теория",
        title: "State: учёт, общий state и блокировка",
        durationMin: 16,
        steps: [
          {
            title: "Зачем Terraform файл состояния (terraform.tfstate)",
            estMin: 3,
            blocks: [
              { type: "paragraph", text: "Откуда Terraform знает, что блок `resource \"yandex_compute_instance\" \"api\"` соответствует виртуальной машине с ID `fhm8k2p91...` в облаке, и что вчера у неё было 2 ядра, а сегодня в коде стало 4? Вся эта связь хранится в JSON-файле **`terraform.tfstate`**." },
              { type: "paragraph", text: "**State** — это единый реестр учёта управляемых ресурсов. Без него Terraform не отличил бы свои ресурсы от чужих и при каждом запуске пытался бы создавать дубликаты." }
            ]
          },
          {
            title: "Почему локальный tfstate и Git — смертельно опасная идея",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "Новички иногда пытаются положить `terraform.tfstate` в Git, чтобы делиться им с командой. Делать это **категорически нельзя** по трём причинам:" },
              {
                type: "list",
                items: [
                  "**Секреты в открытом виде:** `tfstate` содержит пароли БД, приватные ключи и токены ресурсов в plain-text JSON, даже если на переменной стоял `sensitive = true`;",
                  "**Гонка изменений (Race Condition):** два инженера сделают `apply` одновременно — и перезапишут state друг друга, породив «осиротевшие» ресурсы или удаление прода;",
                  "**Устаревший файл:** забыл сделать `git pull` перед `apply` — откатил чужую инфраструктуру."
                ]
              },
              { type: "case", title: "Из практики: два одновременных apply сломали продакшн-сеть", text: "В стартапе хранили state локально и пересылали его друг другу в архиве. Два инженера одновременно раскатывали изменения в балансировщик — второй перезаписал state первого, а на следующий день Terraform решил, что новые правила маршрутизации «лишние», и снёс их. Переход на удалённый S3 Backend с блокировкой закрыл этот класс аварий навсегда." }
            ]
          },
          {
            title: "Remote State в S3 и State Locking",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "В командной разработке state всегда хранится в удалённом зашифрованном хранилище (**Remote Backend** — например, S3-бакет с версионированием) с включённой **блокировкой (State Locking)** через DynamoDB, YDB или встроенный lockfile S3. Пока один инженер или CI-джоба выполняет `apply`, state заблокирован — второй получит аккуратную ошибку `Error acquiring the state lock` и подождёт." },
              { type: "code", lang: "hcl", runnable: false, code: "terraform {\n  backend \"s3\" {\n    endpoints = {\n      s3       = \"https://storage.yandexcloud.net\"\n      dynamodb = \"https://docapi.serverless.yandexcloud.net/...\"\n    }\n    bucket         = \"company-tf-state\"\n    key            = \"prod/shop/terraform.tfstate\"\n    region         = \"ru-central1\"\n    dynamodb_table = \"tf-state-locks\"\n  }\n}" },
              { type: "callout", variant: "mint", title: "Изоляция стейтов по окружениям и слоям", text: "Не складывайте весь продакшн и стейдж в один гигантский `terraform.tfstate`. Разделяйте ключи (`stage/network/terraform.tfstate`, `prod/app/terraform.tfstate`) — тогда ошибка в стейдже физически не сможет задеть прод, а `plan` будет работать за секунды." }
            ]
          },
          {
            title: "Drift (дрейф конфигурации) и terraform import",
            estMin: 3,
            blocks: [
              { type: "paragraph", text: "Если кто-то зашёл в облачную консоль руками и поменял параметр ВМ или создал ресурс в обход кода, возникает **Infrastructure Drift** — расхождение между реальностью, state и `.tf`-файлами." },
              {
                type: "visual-files",
                title: "Инструменты работы со state и дрейфом",
                variant: "mint",
                rows: [
                  { name: "terraform state list / show", note: "Посмотреть список и детали всех ресурсов, учтённых в state", status: "good" },
                  { name: "terraform plan -refresh-only", note: "Проверить расхождения с облаком, ничего не меняя в инфраструктуре", status: "" },
                  { name: "terraform import / import {}", note: "Взять под управление Terraform ресурс, который раньше создали руками", status: "good" },
                  { name: "terraform state rm", note: "Убрать ресурс из учёта Terraform, НЕ удаляя его в облаке", status: "warn" }
                ]
              }
            ]
          },
          {
            title: "Словарик State",
            estMin: 2,
            blocks: [
              {
                type: "glossary",
                items: [
                  { term: "terraform.tfstate", desc: "JSON-файл соответствия между HCL-кодом и реальными объектами облака." },
                  { term: "Remote Backend (S3)", desc: "Удалённое централизованное хранилище state с шифрованием и версионированием." },
                  { term: "State Locking", desc: "Механизм блокировки state на время `plan`/`apply`, защищающий от параллельной порчи инфраструктуры." },
                  { term: "terraform import", desc: "Привязка существующего облачного ресурса к блоку `resource` в коде и запись его в state." }
                ]
              }
            ]
          }
        ]
      },

      // 7. [practice] Практика: общий учёт в S3
      {
        id: "m11-l07-practice-s3-state",
        kind: "practice",
        category: "Практика · Модуль 11",
        title: "Практика: общий учёт в S3",
        durationMin: 8,
        lab: {
          goal: "Настроить удалённый `backend \"s3\"` в `backend.tf`, защитить репозиторий от попадания `*.tfstate` через `.gitignore`, и выполнить `init`, `plan`, `apply`, `state list`.",
          briefing: "Вы переводите проект `/home/devops/tf-state` на командную работу.\n\n1. Создайте `backend.tf` с блоком `terraform { backend \"s3\" { bucket = \"company-tf-state\" key = \"prod/app.tfstate\" } }`.\n2. Создайте `.gitignore` и добавьте туда шаблоны `*.tfstate` и `.terraform/`.\n3. Выполните `terraform init`, `terraform plan`, `terraform apply` и проверьте список ресурсов через `terraform state list`.",
          hints: [
            "В `backend.tf` должны присутствовать `backend \"s3\"`, `bucket` и `key`.",
            "В `.gitignore` добавьте `*.tfstate` и `.terraform/`.",
            "После `terraform init` выполните `terraform plan`, `terraform apply` и `terraform state list`."
          ],
          solution: "echo 'terraform {' > backend.tf\necho '  backend \"s3\" {' >> backend.tf\necho '    bucket = \"company-tf-state\"' >> backend.tf\necho '    key    = \"prod/app.tfstate\"' >> backend.tf\necho '  }' >> backend.tf\necho '}' >> backend.tf\necho \"*.tfstate\" > .gitignore\necho \".terraform/\" >> .gitignore\nterraform init\nterraform plan\nterraform apply\nterraform state list",
          envSpec: {
            hostname: "tf-workstation",
            initialCwd: "/home/devops/tf-state",
            initialFiles: {
              "/home/devops/tf-state/main.tf": "resource \"yandex_vpc_network\" \"prod\" {\n  name = \"prod-vpc\"\n}\nresource \"yandex_compute_instance\" \"api\" {\n  name = \"prod-api-01\"\n}\n"
            }
          },
          checks: [
            {
              label: "Создан backend.tf с настройкой backend \"s3\", bucket и key",
              check: (e) => {
                const txt = e.files["/home/devops/tf-state/backend.tf"] || "";
                return txt.includes('backend "s3"') && txt.includes("bucket") && txt.includes("key");
              }
            },
            {
              label: "В .gitignore добавлены *.tfstate и .terraform/",
              check: (e) => {
                const gi = e.files["/home/devops/tf-state/.gitignore"] || "";
                return gi.includes("tfstate") && gi.includes(".terraform");
              }
            },
            {
              label: "Пройдены terraform init, plan, apply и state list",
              check: (e) =>
                e.terraform.initialized &&
                e.terraform.planned &&
                e.terraform.applied &&
                e.history.some((c) => c.includes("terraform state list"))
            }
          ]
        }
      },

      // 8. [practice] Миссия: стенд разъехался (drift recovery)
      {
        id: "m11-l08-mission-drift",
        kind: "practice",
        category: "Миссия · Модуль 11",
        title: "Миссия: стенд разъехался (drift recovery)",
        durationMin: 9,
        lab: {
          goal: "Выявить ручные изменения в облаке по отчёту аудита, синхронизировать `main.tf` с реальной конфигурацией (CPU `cores = 4` и ресурс `yandex_vpc_security_group \"web_sg\"`), и вернуть стенд под контроль Terraform.",
          briefing: "🚨 **Инцидент (Drift Recovery):** Во время распродажи дежурный зашёл в облачную консоль руками, увеличил ВМ `api` с 2 до 4 ядер (`cores = 4`) и создал группу безопасности `yandex_vpc_security_group \"web_sg\"` — но забыл обновить код в `/home/devops/tf-drift`. Если запустить `apply` сейчас, Terraform откатит ВМ обратно на 2 ядра и уронит прод под нагрузкой!\n\n1. Изучите отчёт аудита: `cat drift_report.txt` и текущий `cat main.tf`.\n2. Обновите `main.tf`: измените `cores = 2` на `cores = 4` и добавьте описание ресурса `resource \"yandex_vpc_security_group\" \"web_sg\"`.\n3. Инициализируйте, проверьте и примените синхронизированный код: `terraform init` → `terraform validate` → `terraform plan` → `terraform apply`.\n4. Убедитесь через `terraform state list`, что `yandex_vpc_security_group.web_sg` взят под учёт.",
          hints: [
            "Прочитайте `cat drift_report.txt` и `cat main.tf`.",
            "Замените `cores = 2` на `cores = 4` через `sed -i 's/cores = 2/cores = 4/g' main.tf` и допишите блок `resource \"yandex_vpc_security_group\" \"web_sg\"`.",
            "Прогоните `terraform init`, `terraform validate`, `terraform plan`, `terraform apply`, `terraform state list`."
          ],
          solution: "cat drift_report.txt\nsed -i 's/cores = 2/cores = 4/g' main.tf\necho 'resource \"yandex_vpc_security_group\" \"web_sg\" {' >> main.tf\necho '  name = \"prod-web-sg\"' >> main.tf\necho '}' >> main.tf\nterraform init\nterraform validate\nterraform plan\nterraform apply\nterraform state list",
          envSpec: {
            hostname: "tf-workstation",
            initialCwd: "/home/devops/tf-drift",
            initialFiles: {
              "/home/devops/tf-drift/drift_report.txt": "=== CLOUD DRIFT AUDIT ===\n1) yandex_compute_instance.api: real cores = 4 (in main.tf: cores = 2)\n2) Missing in code: resource \"yandex_vpc_security_group\" \"web_sg\" (name = \"prod-web-sg\")\nAction: sync main.tf before apply so Terraform does not downgrade prod!\n",
              "/home/devops/tf-drift/main.tf": "resource \"yandex_vpc_network\" \"main\" {\n  name = \"prod-vpc\"\n}\nresource \"yandex_compute_instance\" \"api\" {\n  name  = \"prod-api-01\"\n  cores = 2\n}\n"
            }
          },
          checks: [
            {
              label: "В main.tf синхронизированы cores = 4 и добавлен yandex_vpc_security_group \"web_sg\"",
              check: (e) => {
                const tf = e.files["/home/devops/tf-drift/main.tf"] || "";
                return tf.includes("cores = 4") && !tf.includes("cores = 2") && tf.includes('resource "yandex_vpc_security_group" "web_sg"');
              }
            },
            {
              label: "Выполнены validate, plan и apply",
              check: (e) => e.terraform.initialized && e.terraform.planned && e.terraform.applied && e.history.some((c) => c.includes("terraform validate"))
            },
            {
              label: "Ресурс yandex_vpc_security_group.web_sg учтён в state и проверен state list",
              check: (e) => e.terraform.resources.includes("yandex_vpc_security_group.web_sg") && e.history.some((c) => c.includes("terraform state list"))
            }
          ]
        }
      },

      // 9. [theory] Модули, for_each и moved
      {
        id: "m11-l09-modules-foreach-moved",
        kind: "theory",
        category: "Terraform · Теория",
        title: "Модули, for_each и moved",
        durationMin: 15,
        steps: [
          {
            title: "Модули Terraform: переиспользуемые кирпичики инфраструктуры",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "Когда компании нужно поднять типовой набор ресурсов (VPC + 3 подсети + NAT + Security Group + ВМ) для `dev`, `stage`, `prod` и нового европейского региона, копировать 300 строк HCL — прямой путь к ошибкам. **Модуль Terraform** — это обычная папка с `.tf`-файлами (`main.tf`, `variables.tf`, `outputs.tf`), которую можно вызывать как функцию сколько угодно раз с разными параметрами." },
              { type: "code", lang: "hcl", runnable: false, code: "module \"eu_region\" {\n  source     = \"./modules/region\"\n  region     = \"eu-west\"\n  cidr_block = \"10.20.0.0/16\"\n  nodes      = toset([\"web\", \"api\", \"worker\"])\n}" },
              { type: "paragraph", text: "Модули могут лежать как локально (`./modules/region`), так и в отдельном Git-репозитории с жёсткой фиксацией тега версии (`git::https://.../tf-modules.git//vpc?ref=v2.1.0`), либо в публичном **Terraform Registry**." }
            ]
          },
          {
            title: "Почему for_each безопаснее count (любимый вопрос на собесах)",
            estMin: 5,
            blocks: [
              { type: "paragraph", text: "Допустим, вы создаёте 3 сервера из списка `[\"web\", \"api\", \"worker\"]`. Если использовать **`count = length(var.nodes)`**, Terraform сохранит их в state по числовым индексам: `srv[0]` (`web`), `srv[1]` (`api`), `srv[2]` (`worker`)." },
              { type: "paragraph", text: "Теперь удалите первый элемент `\"web\"` из списка. Список сдвинется: индекс `[0]` станет `api`, а `[1]` — `worker`. Terraform увидит, что `srv[0]` и `srv[1]` «изменились», а `srv[2]` «исчез» — и **уничтожит и пересоздаст живые серверы `api` и `worker`**, которые вы даже не хотели трогать!" },
              { type: "code", lang: "hcl", runnable: false, code: "variable \"nodes\" {\n  type    = set(string)\n  default = [\"web\", \"api\", \"worker\"]\n}\n\n# Безопасно: ключи в state — srv[\"web\"], srv[\"api\"], srv[\"worker\"]\nresource \"yandex_compute_instance\" \"srv\" {\n  for_each = var.nodes\n  name     = \"prod-${each.key}\"\n}" },
              { type: "case", title: "Из практики: удаление одного IAM-пользователя из списка на count", text: "В продакшне список админов хранили в `list(string)` с `count`. Из компании ушёл первый человек в списке по алфавиту — его удалили. `count` сдвинул индексы всех остальных 12 инженеров, пересоздав их ключи доступа посреди рабочего дня. С `for_each` удаление одного ключа трогает строго один объект `user[\"alex\"]`." }
            ]
          },
          {
            title: "Безопасный рефакторинг через блок moved {}",
            estMin: 3,
            blocks: [
              { type: "paragraph", text: "Что делать, если вы решили навести порядок в коде: переименовать ресурс `app` в `api` или перенести его внутрь модуля `module.region`? По умолчанию Terraform подумает, что старый ресурс удалён, а новый надо создать с нуля (`-/+` — с простоем!)." },
              { type: "paragraph", text: "Блок **`moved {}`** прямо в HCL-коде сообщает Terraform: «Этот ресурс не удалили — его просто переименовали, аккуратно обнови адрес в state без пересоздания в облаке!»" },
              { type: "code", lang: "hcl", runnable: false, code: "moved {\n  from = yandex_compute_instance.app\n  to   = module.eu_region.yandex_compute_instance.srv[\"api\"]\n}" },
              { type: "callout", variant: "mint", title: "moved лучше ручного terraform state mv", text: "В отличие от ручной команды `terraform state mv`, блок `moved {}` проходит Code Review в Git и автоматически применяется в CI/CD — ничего не нужно делать руками в обход пайплайна." }
            ]
          },
          {
            title: "Словарик модулей и рефакторинга",
            estMin: 3,
            blocks: [
              {
                type: "glossary",
                items: [
                  { term: "Module", desc: "Инкапсулированный набор `.tf`-файлов с собственными `variables` и `outputs` для повторного использования." },
                  { term: "count", desc: "Создание N копий ресурса с индексами `[0], [1]...` — подходит только для условного вкл/выкл (`count = var.enabled ? 1 : 0`) или полностью идентичных безымянных объектов." },
                  { term: "for_each", desc: "Создание ресурсов по ключам map/set (`[\"web\"]`, `[\"api\"]`) — безопасно при удалении элементов из середины." },
                  { term: "moved {}", desc: "Декларативный блок рефакторинга адреса ресурса/модуля в state без пересоздания в облаке." }
                ]
              }
            ]
          }
        ]
      },

      // 10. [practice] Практика: модуль региона
      {
        id: "m11-l10-practice-module",
        kind: "practice",
        category: "Практика · Модуль 11",
        title: "Практика: модуль региона",
        durationMin: 9,
        lab: {
          goal: "Создать переиспользуемый модуль `modules/region/main.tf` с использованием `for_each`, подключить его в корневом `main.tf` через `module \"eu_region\"` и развернуть через `init`/`validate`/`plan`/`apply`.",
          briefing: "Вынесите типовой регион в модуль в `/home/devops/tf-mod`.\n\n1. Создайте каталог `modules/region` и файл `modules/region/main.tf` с ресурсом `yandex_compute_instance` `\"node\"`, использующим `for_each = var.nodes`.\n2. Создайте `modules/region/variables.tf` с `variable \"nodes\"`.\n3. В корневом `main.tf` подключите модуль: блок `module \"eu_region\"` с `source = \"./modules/region\"`.\n4. Выполните `terraform init`, `terraform validate`, `terraform plan` и `terraform apply`.",
          hints: [
            "`mkdir -p modules/region`",
            "В `modules/region/main.tf` обязательно укажите `resource \"yandex_compute_instance\" \"node\"` и `for_each = var.nodes`.",
            "В корневом `main.tf` добавьте `module \"eu_region\" { source = \"./modules/region\" }`, затем запустите `terraform init`, `validate`, `plan`, `apply`."
          ],
          solution: "mkdir -p modules/region\necho 'variable \"nodes\" { default = [\"web\", \"api\"] }' > modules/region/variables.tf\necho 'resource \"yandex_compute_instance\" \"node\" {' > modules/region/main.tf\necho '  for_each = toset(var.nodes)' >> modules/region/main.tf\necho '  name     = \"eu-${each.key}\"' >> modules/region/main.tf\necho '}' >> modules/region/main.tf\necho 'module \"eu_region\" {' > main.tf\necho '  source = \"./modules/region\"' >> main.tf\necho '}' >> main.tf\nterraform init\nterraform validate\nterraform plan\nterraform apply",
          envSpec: {
            hostname: "tf-workstation",
            initialCwd: "/home/devops/tf-mod",
            initialFiles: {
              "/home/devops/tf-mod/README.md": "# Regional Module Lab\nСоздайте modules/region/ и вызовите его из main.tf\n"
            }
          },
          checks: [
            {
              label: "Создан модуль modules/region/main.tf с for_each и variables.tf",
              check: (e) => {
                const m = e.files["/home/devops/tf-mod/modules/region/main.tf"] || "";
                const v = e.files["/home/devops/tf-mod/modules/region/variables.tf"] || "";
                return m.includes("for_each") && m.includes('resource "yandex_compute_instance"') && v.includes('variable "nodes"');
              }
            },
            {
              label: "В корневом main.tf подключён module \"eu_region\" с source = \"./modules/region\"",
              check: (e) => {
                const root = e.files["/home/devops/tf-mod/main.tf"] || "";
                return root.includes('module "eu_region"') && root.includes("./modules/region");
              }
            },
            {
              label: "Выполнены terraform init, validate, plan и apply",
              check: (e) => e.terraform.initialized && e.terraform.planned && e.terraform.applied && e.history.some((c) => c.includes("terraform validate"))
            }
          ]
        }
      },

      // 11. [theory] Связка: Terraform создаёт, Ansible настраивает
      {
        id: "m11-l11-tf-ansible-bridge",
        kind: "theory",
        category: "Terraform · Теория",
        title: "Связка: Terraform создаёт, Ansible настраивает",
        durationMin: 13,
        steps: [
          {
            title: "Чёткое разделение ответственности в продакшне",
            estMin: 3,
            blocks: [
              { type: "paragraph", text: "Terraform и Ansible не конкуренты, а идеальные напарники. У каждого своя сильная сторона, и попытка заставить один инструмент делать работу другого приводит к боли:" },
              {
                type: "visual-files",
                title: "Граница ответственности Terraform ↔ Ansible",
                variant: "mint",
                rows: [
                  { name: "Terraform (День 0 · Provisioning)", note: "Облачные API: VPC, подсети, Security Groups, ВМ, балансировщики, Managed DB, S3", status: "good" },
                  { name: "Мост (Bridge)", note: "IP-адреса и хосты из `terraform output` → `inventory.ini` / Dynamic Inventory", status: "" },
                  { name: "Ansible (День 1–N · Config Mgmt)", note: "SSH внутрь ВМ: пакеты, Nginx, конфиги, пользователи, секреты, обновления ОС", status: "good" }
                ]
              }
            ]
          },
          {
            title: "Три способа передать хосты из Terraform в Ansible",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "Как только Terraform поднял новые виртуальные машины, их публичные или приватные IP нужно автоматически отдать Ansible — без ручного копирования:" },
              {
                type: "list",
                items: [
                  "**Генерация `inventory.ini` через `local_file` + `templatefile()`:** Terraform сам рендерит готовый `ansible/inventory.ini` прямо во время `apply`;",
                  "**Чтение через `terraform output -json` в CI/CD:** шаг деплоя забирает IP из `terraform output` и передаёт в `ansible-playbook`;",
                  "**Dynamic Inventory (продвинутый прод):** плагин Ansible сам ходит в API облака по тегам (`env=prod, role=web`) и на лету строит список хостов."
                ]
              },
              { type: "code", lang: "hcl", runnable: false, code: "# Генерация inventory.ini средствами Terraform\nresource \"local_file\" \"ansible_inventory\" {\n  filename = \"../ansible/inventory.ini\"\n  content = templatefile(\"${path.module}/inventory.tftpl\", {\n    web_ips = [for s in yandex_compute_instance.web : s.network_interface[0].nat_ip_address]\n  })\n}" }
            ]
          },
          {
            title: "Почему не стоит использовать provisioner \"remote-exec\" в Terraform",
            estMin: 3,
            blocks: [
              { type: "case", title: "Из практики: сломанный provisioner держит ВМ в статусе tainted", text: "Раньше в старых статьях советовали запускать Ansible прямо из блока `provisioner \"local-exec\"` внутри `resource \"yandex_compute_instance\"`. Сама HashiCorp официально признала `provisioner` **крайней мерой (last resort)**: если на 10-й минуте настройки ВМ моргнёт SSH, Terraform пометит целую виртуальную машину как сломанную (`tainted`) и при следующем `apply` **удалит и пересоздаст** её! Запускайте Terraform и Ansible двумя последовательными шагами в CI/CD или Makefile." },
              { type: "callout", variant: "mint", title: "Проверка связки в пайплайне", text: "Идеальный CI-пайплайн выглядит так: Stage 1 (`terraform plan` → ручной апрув → `terraform apply`) → Stage 2 (экспорт inventory из outputs) → Stage 3 (`ansible all -m ping` → `ansible-playbook site.yml`)." }
            ]
          },
          {
            title: "Словарик связки",
            estMin: 3,
            blocks: [
              {
                type: "glossary",
                items: [
                  { term: "Provisioning", desc: "Создание базовой облачной инфраструктуры (сети, ВМ, диски) средствами Terraform." },
                  { term: "templatefile()", desc: "Встроенная функция Terraform для рендеринга текстового файла (например, `inventory.ini`) по шаблону." },
                  { term: "Dynamic Inventory", desc: "Плагин Ansible, запрашивающий актуальные IP серверов напрямую из API облака по тегам." },
                  { term: "Tainted resource", desc: "Помеченный как дефектный ресурс в state, который Terraform пересоздаст при следующем `apply`." }
                ]
              }
            ]
          }
        ]
      },

      // 12. [practice] Финал модуля: стенд нового региона
      {
        id: "m11-l12-project-region",
        kind: "practice",
        category: "Финал модуля 11",
        title: "Финал модуля: стенд нового региона",
        durationMin: 11,
        lab: {
          goal: "Развернуть стенд нового региона с S3 backend, модулем и переменными, получить IP из `terraform output`, сгенерировать `ansible/inventory.ini` и проверить связку через `ansible -m ping`.",
          briefing: "Финальная задача модуля в `/home/devops/region-stack` — объединяем Terraform и Ansible в единый процесс!\n\n1. Настройте удалённый state: создайте `backend.tf` с `backend \"s3\"` (`bucket = \"shop-tf-state\"`).\n2. Пройдите цикл Terraform с переменными региона `eu.tfvars`: `terraform init` → `terraform validate` → `terraform plan -var-file=eu.tfvars` → `terraform apply -var-file=eu.tfvars`.\n3. Получите выходные данные: `terraform output` (обратите внимание на `public_ip = \"158.160.42.10\"`).\n4. Сгенерируйте файл `ansible/inventory.ini` с группой `[web]` и хостом `eu-web-01 ansible_host=158.160.42.10`.\n5. Проверьте, что Ansible видит созданный Terraform сервер: `ansible all -i ansible/inventory.ini -m ping`.",
          hints: [
            "`echo 'terraform { backend \"s3\" { bucket = \"shop-tf-state\" } }' > backend.tf`",
            "`terraform init`, `terraform validate`, `terraform plan -var-file=eu.tfvars`, `terraform apply -var-file=eu.tfvars`, `terraform output`.",
            "`mkdir -p ansible`, запишите `[web]` и `eu-web-01 ansible_host=158.160.42.10` в `ansible/inventory.ini` и запустите `ansible all -i ansible/inventory.ini -m ping`."
          ],
          solution: "echo 'terraform { backend \"s3\" { bucket = \"shop-tf-state\" } }' > backend.tf\nterraform init\nterraform validate\nterraform plan -var-file=eu.tfvars\nterraform apply -var-file=eu.tfvars\nterraform output\nmkdir -p ansible\necho \"[web]\" > ansible/inventory.ini\necho \"eu-web-01 ansible_host=158.160.42.10\" >> ansible/inventory.ini\nansible all -i ansible/inventory.ini -m ping",
          envSpec: {
            hostname: "devops-runner",
            initialCwd: "/home/devops/region-stack",
            initialFiles: {
              "/home/devops/region-stack/eu.tfvars": "region = \"eu-west\"\n",
              "/home/devops/region-stack/main.tf": "resource \"yandex_vpc_network\" \"eu_vpc\" {\n  name = \"eu-vpc\"\n}\nresource \"yandex_compute_instance\" \"eu_web\" {\n  name = \"eu-web-01\"\n}\n"
            }
          },
          checks: [
            {
              label: "Настроен S3 backend и выполнен apply с eu.tfvars + terraform output",
              check: (e) =>
                (e.files["/home/devops/region-stack/backend.tf"] || "").includes('backend "s3"') &&
                e.terraform.applied &&
                e.history.some((c) => c.includes("terraform apply") && c.includes("eu.tfvars")) &&
                e.history.some((c) => c.trim().startsWith("terraform output"))
            },
            {
              label: "Сгенерирован ansible/inventory.ini с группой [web] и IP 158.160.42.10 из output",
              check: (e) => {
                const inv = e.files["/home/devops/region-stack/ansible/inventory.ini"] || "";
                return inv.includes("[web]") && inv.includes("158.160.42.10");
              }
            },
            {
              label: "Проверена связка Terraform → Ansible через ansible -i ansible/inventory.ini -m ping",
              check: (e) => e.history.some((c) => c.includes("ansible") && c.includes("ansible/inventory.ini") && c.includes("ping"))
            }
          ]
        }
      },

      // 13. [exam] Квиз: Terraform (5 questions)
      {
        id: "m11-l13-exam",
        kind: "exam",
        category: "Квиз · Модуль 11",
        title: "Квиз: Terraform",
        durationMin: 5,
        passScore: 4,
        questions: [
          {
            q: "Что означает символ `-/+` рядом с ресурсом в выводе `terraform plan`?",
            options: [
              "Ресурс будет уничтожен и создан заново (forces replacement), что может привести к потере данных",
              "Ресурс обновится на месте без простоя",
              "Ресурс будет проигнорирован"
            ],
            correctIndex: 0,
            explanation: "`-/+` означает destroy and then create replacement — самый внимательный момент при проверке плана для БД и дисков."
          },
          {
            q: "Почему `terraform.tfstate` нельзя коммитить в Git-репозиторий?",
            options: [
              "В нём хранятся секреты в открытом JSON и нет блокировки (locking) при параллельной работе команды",
              "Git не поддерживает JSON-файлы",
              "Terraform удаляет .git при каждом plan"
            ],
            correctIndex: 0,
            explanation: "В командной работе state хранят в удалённом зашифрованном S3 backend с State Locking."
          },
          {
            q: "Почему для создания списка серверов `for_each` безопаснее `count`?",
            options: [
              "При удалении элемента из середины списка `for_each` удалит только его, не сдвигая индексы и не пересоздавая остальные серверы",
              "`count` работает только с AWS",
              "`for_each` не записывает ресурсы в state"
            ],
            correctIndex: 0,
            explanation: "В `count` адреса привязаны к числовым индексам `[0], [1], [2]`, которые сдвигаются при удалении элемента."
          },
          {
            q: "Для чего в Terraform используется блок `data` (Data Source)?",
            options: [
              "Для чтения параметров уже существующего в облаке ресурса без управления его жизненным циклом",
              "Для создания новой базы данных PostgreSQL",
              "Для шифрования файлов `.tfvars`"
            ],
            correctIndex: 0,
            explanation: "Data Source выполняет read-only запрос к API провайдера (например, чтобы найти ID свежего образа ОС или существующей VPC)."
          },
          {
            q: "Зачем нужен блок `moved {}` в коде Terraform?",
            options: [
              "Чтобы переименовать ресурс или перенести его в модуль без удаления и пересоздания в облаке",
              "Чтобы перенести виртуальную машину в другое облако",
              "Чтобы очистить удалённый S3-бакет"
            ],
            correctIndex: 0,
            explanation: "Блок `moved {}` декларативно обновляет адрес ресурса внутри `tfstate` при рефакторинге кода."
          }
        ]
      }
    ]
  },

  // =========================================================================
  // MODULE 12: KUBERNETES — ОСНОВЫ (14 items)
  // =========================================================================
  {
    id: "m12",
    num: "12",
    title: "Kubernetes: основы",
    interviewTopic: "Kubernetes",
    lessons: [
      // 1. [theory] Зачем оркестратор и как устроен кластер
      {
        id: "m12-l01-orchestrator-arch",
        kind: "theory",
        category: "Kubernetes · Теория",
        title: "Зачем оркестратор и как устроен кластер",
        durationMin: 16,
        videos: [
          { title: "KUBERNETES ЗА 13 МИНУТ", url: "https://www.youtube.com/watch?v=mGle3dZSCVE" }
        ],
        steps: [
          {
            title: "Почему Docker Compose перестаёт хватать в продакшне",
            estMin: 3,
            blocks: [
              { type: "paragraph", text: "Docker Compose отлично работает на ноутбуке и на одном сервере. Но что произойдёт, если единственный физический хост с Compose потеряет питание или у него сгорит SSD? Весь продакшн ляжет. А если нагрузка выросла в 5 раз — Compose не умеет сам разложить копии контейнера по десяти разным машинам и раскидать трафик между ними." },
              { type: "paragraph", text: "**Kubernetes (K8s)** — это оркестратор контейнеров: он объединяет десятки серверов (**Worker Nodes**) в единый отказоустойчивый кластер. Вы описываете желаемое состояние («хочу 3 копии API-сервиса»), а Kubernetes сам выбирает свободные серверы, следит за здоровьем, перезапускает упавшие контейнеры и выкатывает обновления без секунды простоя." },
              { type: "case", title: "Из практики: падение целой стойки в дата-центре", text: "В компании с Docker Compose падение одного хоста означало 40 минут ночного восстановления руками. После переезда на кластер Kubernetes с 6 воркерами в трёх зонах доступности одна из нод внезапно отключилась из-за аварии питания. За 35 секунд Kubernetes сам пересоздал все её 18 подов на соседних живых нодах, а клиенты даже не заметили скачка ошибок." }
            ]
          },
          {
            title: "Control Plane (мозг кластера) и Worker Nodes (рабочие машины)",
            estMin: 5,
            blocks: [
              { type: "paragraph", text: "Кластер Kubernetes всегда делится на два уровня: **Control Plane** (принимает решения и хранит состояние) и **Worker Nodes** (на них реально крутятся ваши приложения в контейнерах)." },
              {
                type: "visual-files",
                title: "Компоненты Control Plane → Worker Node",
                variant: "mint",
                rows: [
                  { name: "kube-apiserver", note: "Единая HTTP/REST точка входа: принимает команды kubectl, проверяет права и валидирует YAML", status: "good" },
                  { name: "etcd", note: "Распределённая key-value база: единственный источник правды о всём кластере", status: "good" },
                  { name: "kube-scheduler", note: "Подбирает лучшую Worker-ноду для нового Пода с учётом свободных CPU и RAM", status: "" },
                  { name: "kube-controller-manager", note: "Набор циклов сверки: следит, чтобы факт (2 пода) совпадал с желаемым (3 пода)", status: "" },
                  { name: "kubelet + containerd (Worker)", note: "Агент на каждой ноде получает задачу от apiserver и запускает контейнеры через CRI", status: "good" },
                  { name: "kube-proxy (Worker)", note: "Поддерживает сетевые правила маршрутизации трафика к Сервисам", status: "" }
                ]
              }
            ]
          },
          {
            title: "Что происходит под капотом за 1 секунду после kubectl apply",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "Это классический вопрос с технических собеседований — запомните точную цепочку (причём **никто не ходит в etcd напрямую**, все компоненты общаются строго через `kube-apiserver`):" },
              {
                type: "list",
                items: [
                  "1. `kubectl` отправляет YAML-манифест в **`kube-apiserver`** → apiserver проверяет аутентификацию/RBAC и сохраняет объект Deployment в **`etcd`**;",
                  "2. **`kube-controller-manager`** видит новый Deployment → создаёт ReplicaSet → создаёт записи Pod (пока без назначенной ноды);",
                  "3. **`kube-scheduler`** замечает Под без `nodeName`, выбирает подходящую ноду и записывает её имя через `apiserver` в `etcd`;",
                  "4. **`kubelet`** на выбранной Worker-ноде видит, что ему назначен новый Под, командует **`containerd`** скачать образ и запустить контейнер, и отчитывается обратно в `apiserver`."
                ]
              },
              { type: "code", lang: "bash", code: "kubectl get nodes\nkubectl get ns" }
            ]
          },
          {
            title: "Словарик архитектуры K8s",
            estMin: 4,
            blocks: [
              { type: "callout", variant: "warn", title: "Почему в проде Control Plane всегда нечётный (3 или 5 нод)?", text: "База `etcd` использует алгоритм консенсуса **Raft**, которому для работы нужно строгое большинство (кворум). Для 3 нод кворум = 2 (переживает падение 1 ноды). Кластер из 2 нод не имеет отказоустойчивости: упала одна — кворум потерян!" },
              {
                type: "glossary",
                items: [
                  { term: "Control Plane", desc: "Управляющий слой кластера: `kube-apiserver`, `etcd`, `kube-scheduler`, `kube-controller-manager`." },
                  { term: "Worker Node", desc: "Рабочий сервер, на котором `kubelet` и `containerd` запускают пользовательские Поды." },
                  { term: "etcd", desc: "Надёжная распределённая KV-база, хранящая всё состояние кластера Kubernetes." },
                  { term: "Reconciliation Loop", desc: "Бесконечный цикл контроллеров: сравнить желаемое состояние (Spec) с реальным (Status) и устранить разницу." }
                ]
              }
            ]
          }
        ]
      },

      // 2. [theory] kubectl и первый под
      {
        id: "m12-l02-kubectl-first-pod",
        kind: "theory",
        category: "Kubernetes · Теория",
        title: "kubectl и первый под",
        durationMin: 15,
        videos: [
          { title: "KUBERNETES ПОД КАПОТОМ", url: "https://www.youtube.com/watch?v=AMI-clBB2Uk" }
        ],
        steps: [
          {
            title: "Что такое Pod и почему Kubernetes не запускает голые контейнеры",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "Минимальная единица запуска в Kubernetes — не контейнер, а **Pod (Под)**. Под — это логическая обёртка вокруг одного (в 95% случаев) или нескольких тесно связанных контейнеров (например, приложение + sidecar-сборщик логов)." },
              { type: "paragraph", text: "Все контейнеры внутри одного Пода делят **общий сетевой неймспейс** (один IP-адрес и общение по `localhost`) и могут подключать общие тома (`emptyDir`) для обмена файлами. При этом у каждого Пода в кластере есть свой уникальный временный IP-адрес." },
              { type: "callout", variant: "mint", title: "Поды смертны (Ephemeral)", text: "Под никогда не «чинят» при падении ноды — его удаляют и создают новый с новым именем и новым IP. Поэтому одиночный Под используют только для быстрых экспериментов, а в проде Подами всегда управляет `Deployment`." }
            ]
          },
          {
            title: "Жизненный цикл Пода (Phases) и частые статусы ошибок",
            estMin: 4,
            blocks: [
              {
                type: "visual-files",
                title: "Состояния Пода в выводе kubectl get pods",
                variant: "mint",
                rows: [
                  { name: "Pending", note: "Под принят кластером, но ещё ждёт свободной ноды или скачивает образ", status: "" },
                  { name: "Running", note: "Контейнер(ы) запущены на ноде (проверяйте колонку READY: 1/1!)", status: "good" },
                  { name: "Succeeded / Failed", note: "Под завершил одноразовую задачу с кодом 0 (Succeeded) или ошибкой (Failed)", status: "" },
                  { name: "ImagePullBackOff", note: "Не удалось скачать образ: опечатка в имени/теге или нет прав к registry", status: "warn" },
                  { name: "CrashLoopBackOff", note: "Контейнер стартует и тут же падает с ошибкой — K8s перезапускает его с паузой", status: "warn" }
                ]
              }
            ]
          },
          {
            title: "Базовый набор команд kubectl: run, get, describe, logs",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "Утилита **`kubectl`** — ваш главный пульт управления кластером (параметры подключения и контексты кластеров она берёт из `~/.kube/config`). Освойте четыре команды, с которых начинается диагностика любой проблемы:" },
              { type: "code", lang: "bash", code: "kubectl run demo-nginx --image=nginx:1.25-alpine\nkubectl get pods\nkubectl describe pod demo-nginx\nkubectl logs demo-nginx" },
              { type: "case", title: "Из практики: `describe` vs `logs` — с чего начинать разбор аварии?", text: "Запомните золотое правило диагностики: если Под в статусе `Pending` или `ImagePullBackOff`, то контейнер ещё даже **не запускался** — в `kubectl logs` будет пусто! Сначала смотрите секцию `Events:` в конце **`kubectl describe pod <имя>`**. А если Под в `CrashLoopBackOff` — контейнер стартовал и упал сам, значит причина внутри **`kubectl logs <имя>`** (или `kubectl logs <имя> --previous` для логов прошлого падения)." }
            ]
          },
          {
            title: "Словарик Пода и kubectl",
            estMin: 3,
            blocks: [
              {
                type: "glossary",
                items: [
                  { term: "Pod", desc: "Минимальная единица планирования в K8s: 1 или несколько контейнеров с общим IP и томами." },
                  { term: "kubeconfig (~/.kube/config)", desc: "Файл настроек `kubectl`: адреса кластеров, сертификаты и текущий контекст." },
                  { term: "kubectl describe", desc: "Подробная карточка объекта и его хронология событий (`Events`) — главный инструмент поиска причин сбоя запуска." },
                  { term: "Sidecar", desc: "Вспомогательный контейнер в том же Поде (прокси, сборщик логов/метрик), работающий рядом с основным приложением." }
                ]
              }
            ]
          }
        ]
      },

      // 3. [practice] Практика: первый день в кластере
      {
        id: "m12-l03-practice-first-day",
        kind: "practice",
        category: "Практика · Модуль 12",
        title: "Практика: первый день в кластере",
        durationMin: 7,
        lab: {
          goal: "Осмотреть ноды кластера, запустить свой первый под `web-demo` из образа `nginx:1.25-alpine`, проверить его состояние, события (`describe`) и логи (`logs`).",
          briefing: "Добро пожаловать в ваш первый кластер Kubernetes!\n\n1. Проверьте, какие узлы доступны в кластере: `kubectl get nodes`.\n2. Запустите тестовый под: `kubectl run web-demo --image=nginx:1.25-alpine`.\n3. Убедитесь, что под перешёл в статус `Running`: `kubectl get pods`.\n4. Изучите подробности и события пода (`kubectl describe pod web-demo`) и его вывод (`kubectl logs web-demo`).",
          hints: [
            "`kubectl get nodes` покажет Control Plane и Worker-ноды.",
            "`kubectl run web-demo --image=nginx:1.25-alpine`",
            "`kubectl get pods`, `kubectl describe pod web-demo`, `kubectl logs web-demo`."
          ],
          solution: "kubectl get nodes\nkubectl run web-demo --image=nginx:1.25-alpine\nkubectl get pods\nkubectl describe pod web-demo\nkubectl logs web-demo",
          envSpec: {
            hostname: "k8s-admin",
            initialCwd: "/home/devops"
          },
          checks: [
            {
              label: "Проверены узлы кластера через kubectl get nodes",
              check: (e) => e.history.some((c) => c.includes("kubectl get nodes") || c.includes("kubectl get no"))
            },
            {
              label: "Запущен под web-demo в статусе Running",
              check: (e) => e.k8s.pods.some((p) => p.name === "web-demo" && p.status === "Running")
            },
            {
              label: "Выполнена диагностика пода: kubectl describe pod web-demo и kubectl logs web-demo",
              check: (e) =>
                e.history.some((c) => c.includes("kubectl describe") && c.includes("web-demo")) &&
                e.history.some((c) => c.includes("kubectl logs") && c.includes("web-demo"))
            }
          ]
        }
      },

      // 4. [theory] Deployment: копии, самовосстановление и обновление
      {
        id: "m12-l04-deployment",
        kind: "theory",
        category: "Kubernetes · Теория",
        title: "Deployment: копии, самовосстановление и обновление",
        durationMin: 15,
        steps: [
          {
            title: "Зачем нужна матрёшка Deployment → ReplicaSet → Pod",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "Если запустить одиночный Под и его процесс упадёт вместе с Worker-нодой, Под исчезнет навсегда. Чтобы приложение жило вечно и держало нагрузку, в Kubernetes используют контроллер **`Deployment`**." },
              { type: "paragraph", text: "Устроено это как трёхуровневая матрёшка: **Deployment** управляет версиями релизов (и хранит историю для отката) → создаёт **ReplicaSet** для текущей версии → **ReplicaSet** следит, чтобы в кластере всегда работало ровно `replicas: N` здоровых **Подов**. Удалите один Под руками — контроллер за долю секунды поднимет замену (**Self-healing**)." },
              {
                type: "visual-files",
                title: "Иерархия управления stateless-приложением",
                variant: "mint",
                rows: [
                  { name: "Deployment (web-api)", note: "Описывает желаемый образ, число реплик и стратегию обновления", status: "good" },
                  { name: "↳ ReplicaSet (web-api-7f8d9c)", note: "Гарантирует ровно N копий Подов конкретной ревизии", status: "" },
                  { name: "   ↳ Pod (web-api-7f8d9c-x4k2p)", note: "Реальные контейнеры, разложенные по разным Worker-нодам", status: "good" }
                ]
              }
            ]
          },
          {
            title: "RollingUpdate: обновление без единой секунды простоя",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "Когда вы меняете образ в Deployment с `api:v1` на `api:v2`, Kubernetes по умолчанию использует стратегию **`RollingUpdate`**: создаёт новый ReplicaSet для `v2`, поднимает 1 новый Под, дожидается его готовности, и только после этого останавливает 1 старый Под `v1`. Так постепенно обновляются все копии." },
              { type: "paragraph", text: "Поведением управляют два параметра: **`maxSurge`** (сколько лишних подов можно поднять сверх желаемого числа во время релиза) и **`maxUnavailable`** (сколько подов допустимо иметь недоступными — `0` гарантирует полную мощность без просадки)." },
              { type: "code", lang: "yaml", runnable: false, code: "apiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: backend\nspec:\n  replicas: 3\n  strategy:\n    type: RollingUpdate\n    rollingUpdate:\n      maxSurge: 1\n      maxUnavailable: 0\n  selector:\n    matchLabels:\n      app: backend\n  template:\n    metadata:\n      labels:\n        app: backend\n    spec:\n      containers:\n        - name: backend\n          image: registry.local/backend:v2.1.0" }
            ]
          },
          {
            title: "Масштабирование и мгновенный откат (rollout undo)",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "Благодаря тому, что Deployment сохраняет предыдущий ReplicaSet (с 0 реплик), откат неудачного релиза выполняется за пару секунд одной командой `kubectl rollout undo deploy/<имя>` — старые Поды мгновенно поднимаются обратно." },
              { type: "case", title: "Из практики: баг в релизе в час пик и спасение через rollout undo", text: "В пятницу в 17:30 выкатили новую версию корзины `v2.4.0` — через минуту графики 500-х ошибок взлетели вверх. Вместо того чтобы срочно править код и ждать 12 минут пересборки CI, дежурный выполнил `kubectl rollout undo deploy/cart` — за 8 секунд трафик вернулся на проверенный `v2.3.9`, а баг спокойно разобрали в понедельник." },
              { type: "callout", variant: "warn", title: "Не используйте тег :latest в Deployment!", text: "Если в манифесте указано `image: my-app:latest`, Kubernetes при обновлении не увидит, что строка изменилась, а `rollout undo` вернёт всё тот же перезаписанный `:latest`. Всегда указывайте иммутабельные теги вроде `v1.4.2` или git commit SHA." }
            ]
          },
          {
            title: "Словарик Deployment",
            estMin: 3,
            blocks: [
              {
                type: "glossary",
                items: [
                  { term: "Deployment", desc: "Высокоуровневый контроллер для stateless-приложений: реплики, самовосстановление, RollingUpdate и откаты." },
                  { term: "ReplicaSet", desc: "Внутренний контроллер, поддерживающий точное число копий Подов одной версии." },
                  { term: "RollingUpdate", desc: "Плавная пошаговая замена старых Подов на новые без остановки сервиса." },
                  { term: "kubectl rollout undo", desc: "Мгновенный откат Deployment на предыдущую рабочую ревизию ReplicaSet." }
                ]
              }
            ]
          }
        ]
      },

      // 5. [practice] Практика: бэкенд под присмотром
      {
        id: "m12-l05-practice-deployment",
        kind: "practice",
        category: "Практика · Модуль 12",
        title: "Практика: бэкенд под присмотром",
        durationMin: 8,
        lab: {
          goal: "Развернуть Deployment `backend` из `backend-deploy.yaml`, масштабировать его до 3 реплик, проверить статус выкатки (`rollout status`) и убедиться, что все 3 пода работают.",
          briefing: "Переводим бэкенд под управление Deployment в `/home/devops/k8s-deploy`.\n\n1. Примените манифест: `kubectl apply -f backend-deploy.yaml`.\n2. Увеличьте число реплик до 3 для отказоустойчивости: `kubectl scale deploy/backend --replicas=3`.\n3. Проверьте статус релиза (`kubectl rollout status deploy/backend`) и убедитесь в списке подов (`kubectl get pods`).",
          hints: [
            "`kubectl apply -f backend-deploy.yaml`",
            "`kubectl scale deploy/backend --replicas=3`",
            "`kubectl rollout status deploy/backend` и `kubectl get pods`."
          ],
          solution: "kubectl apply -f backend-deploy.yaml\nkubectl scale deploy/backend --replicas=3\nkubectl rollout status deploy/backend\nkubectl get pods",
          envSpec: {
            hostname: "k8s-admin",
            initialCwd: "/home/devops/k8s-deploy",
            initialFiles: {
              "/home/devops/k8s-deploy/backend-deploy.yaml": "apiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: backend\nspec:\n  replicas: 1\n  selector:\n    matchLabels:\n      app: backend\n  template:\n    metadata:\n      labels:\n        app: backend\n    spec:\n      containers:\n        - name: backend\n          image: nginx:1.25-alpine\n"
            }
          },
          checks: [
            {
              label: "Deployment backend применён и масштабирован до 3/3 готовых реплик",
              check: (e) => e.k8s.deployments.some((d) => d.name === "backend" && d.replicas === 3 && d.readyReplicas === 3)
            },
            {
              label: "В кластере запущено 3 пода backend-* в статусе Running",
              check: (e) => e.k8s.pods.filter((p) => p.name.startsWith("backend-") && p.status === "Running").length === 3
            },
            {
              label: "Проверены rollout status и список подов (kubectl get pods)",
              check: (e) =>
                e.history.some((c) => c.includes("kubectl rollout") && c.includes("backend")) &&
                e.history.some((c) => c.includes("kubectl get pods") || c.includes("kubectl get po"))
            }
          ]
        }
      },

      // 6. [theory] Манифесты, метки и селекторы
      {
        id: "m12-l06-manifests-labels",
        kind: "theory",
        category: "Kubernetes · Теория",
        title: "Манифесты, метки и селекторы",
        durationMin: 14,
        steps: [
          {
            title: "Четыре обязательных поля любого YAML-манифеста",
            estMin: 3,
            blocks: [
              { type: "paragraph", text: "Императивные команды вроде `kubectl run` хороши только для отладки. В реальной работе весь кластер описывается декларативными YAML-манифестами в Git (подход **GitOps**), чтобы любой мог увидеть историю изменений и применить их командой `kubectl apply -f`." },
              {
                type: "visual-files",
                title: "Каркас любого объекта Kubernetes",
                variant: "mint",
                rows: [
                  { name: "apiVersion", note: "Версия API группы: v1 (Pod, Service, ConfigMap), apps/v1 (Deployment), networking.k8s.io/v1 (Ingress)", status: "good" },
                  { name: "kind", note: "Тип ресурса: Pod, Deployment, Service, ConfigMap, Secret, Ingress", status: "good" },
                  { name: "metadata", note: "Паспорт объекта: name, namespace, labels (метки) и annotations (заметки)", status: "" },
                  { name: "spec", note: "Желаемое состояние объекта: образ, реплики, порты, селекторы", status: "good" }
                ]
              }
            ]
          },
          {
            title: "Labels (метки) и Selectors (селекторы): клей всего Kubernetes",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "В Kubernetes объекты почти никогда не ссылаются друг на друга по жёсткому имени или IP. Связь между Deployment и его Подами, а также между Service и Подами строится на парах **ключ=значение — метках (`labels`)** и фильтрах поиска — **селекторах (`selector`)**." },
              { type: "code", lang: "yaml", runnable: false, code: "apiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: api\n  labels:\n    app: api\n    tier: backend\nspec:\n  replicas: 2\n  selector:\n    matchLabels:\n      app: api          # <-- ДОЛЖНО точно совпадать с template.metadata.labels!\n  template:\n    metadata:\n      labels:\n        app: api        # <-- метка, которую получит каждый созданный Под\n        env: prod\n    spec:\n      containers:\n        - name: api\n          image: nginx:1.25-alpine" },
              { type: "callout", variant: "warn", title: "Классическая ошибка: несовпадение selector и labels", text: "Если в `spec.selector.matchLabels` написано `app: api-v1`, а в `spec.template.metadata.labels` — `app: api`, Kubernetes **отклонит манифест с ошибкой валидации** (`selector does not match template labels`). А в `Service` ошибка ещё коварнее: Service создастся без ошибок, но его список Endpoints окажется пустым, и запросы зависнут!" }
            ]
          },
          {
            title: "Labels vs Annotations и группировка ресурсов",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "Часто путают `labels` и `annotations`. Запомните простое различие:" },
              {
                type: "list",
                items: [
                  "**`labels`** — короткие структурированные теги для **поиска и связывания** объектов (`app: billing`, `env: prod`, `version: v2`). По ним работают селекторы и фильтрация `kubectl get pods -l app=billing`;",
                  "**`annotations`** — произвольные метаданные для людей и внешних инструментов (ссылка на Git-коммит, настройки Ingress Controller, команды Prometheus `prometheus.io/scrape: \"true\"`). По аннотациям нельзя делать selector."
                ]
              },
              { type: "case", title: "Из практики: «призрачные» поды после смены метки", text: "Инженер вручную сменил метку `app=api` на `app=api-debug` на одном сбойном Поде, чтобы снять с него трафик и спокойно подебажить. Deployment сразу заметил, что подов с `app=api` стало меньше на один, и мгновенно поднял новый здоровый Под вместо изолированного! Такой трюк с метками — популярный способ расследовать баг в живом контейнере без простоя клиентов." }
            ]
          },
          {
            title: "Словарик манифестов и меток",
            estMin: 3,
            blocks: [
              {
                type: "glossary",
                items: [
                  { term: "apiVersion / kind", desc: "Заголовок манифеста, определяющий схему и тип создаваемого ресурса Kubernetes." },
                  { term: "Labels", desc: "Пары ключ-значение в `metadata.labels`, используемые для идентификации и группировки ресурсов." },
                  { term: "Selector (matchLabels)", desc: "Фильтр, по которому Deployment или Service находит свои целевые Поды." },
                  { term: "Annotations", desc: "Дополнительные неиндексируемые метаданные для контроллеров, мониторинга и документации." }
                ]
              }
            ]
          }
        ]
      },

      // 7. [practice] Практика: порядок в манифестах
      {
        id: "m12-l07-practice-manifests",
        kind: "practice",
        category: "Практика · Модуль 12",
        title: "Практика: порядок в манифестах",
        durationMin: 8,
        lab: {
          goal: "Найти и исправить рассинхронизацию меток (`matchLabels` vs `template.metadata.labels`) в `api-deploy.yaml`, применить манифест и убедиться, что Deployment `api` запущен на 2 репликах.",
          briefing: "В `/home/devops/k8s-yaml` лежит `api-deploy.yaml`, который не проходит ревью: в `spec.selector.matchLabels` указано `app: api-old`, тогда как Поды в `template.metadata.labels` помечены как `app: api`!\n\n1. Осмотрите манифест: `cat api-deploy.yaml`.\n2. Исправьте селектор, чтобы везде была единая метка `app: api` (уберите `api-old`).\n3. Примените исправленный манифест: `kubectl apply -f api-deploy.yaml`.\n4. Проверьте Deployment и Поды: `kubectl get deploy` и `kubectl get pods`.",
          hints: [
            "Прочитайте файл: `cat api-deploy.yaml`.",
            "Замените `api-old` на `api` командой `sed -i 's/api-old/api/g' api-deploy.yaml` или через `nano api-deploy.yaml`.",
            "Примените `kubectl apply -f api-deploy.yaml`, затем `kubectl get deploy` и `kubectl get pods`."
          ],
          solution: "cat api-deploy.yaml\nsed -i 's/api-old/api/g' api-deploy.yaml\nkubectl apply -f api-deploy.yaml\nkubectl get deploy\nkubectl get pods",
          envSpec: {
            hostname: "k8s-admin",
            initialCwd: "/home/devops/k8s-yaml",
            initialFiles: {
              "/home/devops/k8s-yaml/api-deploy.yaml": "apiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: api\nspec:\n  replicas: 2\n  selector:\n    matchLabels:\n      app: api-old\n  template:\n    metadata:\n      labels:\n        app: api\n    spec:\n      containers:\n        - name: api\n          image: nginx:1.25-alpine\n"
            }
          },
          checks: [
            {
              label: "В api-deploy.yaml согласованы selector и labels (app: api, без api-old)",
              check: (e) => {
                const y = e.files["/home/devops/k8s-yaml/api-deploy.yaml"] || "";
                return y.includes("app: api") && !y.includes("api-old");
              }
            },
            {
              label: "Deployment api применён и работает на 2/2 репликах",
              check: (e) => e.k8s.deployments.some((d) => d.name === "api" && d.replicas === 2 && d.readyReplicas === 2)
            },
            {
              label: "Выполнена проверка kubectl get deploy",
              check: (e) => e.history.some((c) => c.includes("kubectl get deploy"))
            }
          ]
        }
      },

      // 8. [theory] Сервисы: постоянный адрес для подов
      {
        id: "m12-l08-services-dns",
        kind: "theory",
        category: "Kubernetes · Теория",
        title: "Сервисы: постоянный адрес для подов",
        durationMin: 15,
        steps: [
          {
            title: "Почему нельзя обращаться к Подам напрямую по IP",
            estMin: 3,
            blocks: [
              { type: "paragraph", text: "Представьте, что фронтенд ходит в бэкенд по IP-адресу Пода `10.244.1.18`. Через час вы выкатываете новый релиз (или падает нода) — старый Под удаляется, а новый получает `10.244.2.44`. Фронтенд тут же ломается! Более того, при 5 репликах бэкенда нужно ещё и балансировать трафик между всеми 5 IP." },
              { type: "paragraph", text: "Эту задачу решает объект **`Service`**: он выдаёт группе Подов **постоянный виртуальный IP (ClusterIP)**, **постоянное DNS-имя** и встроенный **L4-балансировщик**. Service автоматически отслеживает все готовые Поды, подходящие под его `selector`, и держит актуальный список их адресов в объекте `Endpoints` / `EndpointSlice`." }
            ]
          },
          {
            title: "Три главных типа Service: ClusterIP, NodePort и LoadBalancer",
            estMin: 4,
            blocks: [
              {
                type: "visual-files",
                title: "Сравнение типов Kubernetes Service",
                variant: "mint",
                rows: [
                  { name: "ClusterIP (по умолчанию)", note: "Внутренний IP, видимый только внутри кластера — стандарт для API, БД и микросервисов", status: "good" },
                  { name: "NodePort", note: "Открывает порт 30000–32767 на КАЖДОЙ ноде кластера — удобно для отладки, редко напрямую в проде", status: "" },
                  { name: "LoadBalancer", note: "Просит облачного провайдера создать внешний L4-балансировщик с публичным IP", status: "good" }
                ]
              },
              { type: "code", lang: "yaml", runnable: false, code: "apiVersion: v1\nkind: Service\nmetadata:\n  name: catalog-svc\nspec:\n  type: ClusterIP\n  selector:\n    app: catalog\n  ports:\n    - port: 80         # порт самого Service (куда стучатся клиенты)\n      targetPort: 8080 # порт внутри контейнера Пода" }
            ]
          },
          {
            title: "CoreDNS: как Поды находят друг друга по имени",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "В каждом кластере Kubernetes работает внутренний DNS-сервер **CoreDNS**. Как только вы создаёте Service `catalog-svc` в namespace `shop`, CoreDNS автоматически регистрирует запись:" },
              { type: "paragraph", text: "`catalog-svc.shop.svc.cluster.local`" },
              { type: "paragraph", text: "Если другой Под живёт в **том же** namespace `shop`, ему достаточно стучаться просто по короткому имени `http://catalog-svc`! Если из другого namespace — достаточно `http://catalog-svc.shop`. Попробуйте посмотреть системные сервисы в кластере прямо сейчас:" },
              { type: "code", lang: "bash", code: "kubectl get svc" },
              { type: "case", title: "Из практики: перепутали port и targetPort", text: "Новичок описал `Service` для Go-сервиса (который слушает `:8080`), указав `port: 80`, но забыл `targetPort: 8080` (по умолчанию `targetPort` равен `port`). В итоге все запросы уходили на 80-й порт контейнера и падали с `Connection refused`. Всегда проверяйте: `port` — входная дверь Сервиса, `targetPort` — порт, который реально слушает процесс внутри контейнера." }
            ]
          },
          {
            title: "Словарик Сервисов и DNS",
            estMin: 4,
            blocks: [
              {
                type: "glossary",
                items: [
                  { term: "Service", desc: "Стабильная сетевая точка входа (IP + DNS + L4-балансировка) перед динамической группой Подов." },
                  { term: "ClusterIP", desc: "Тип Service по умолчанию: доступен только внутри кластера." },
                  { term: "CoreDNS", desc: "Встроенный DNS-сервер кластера, разрешающий `<svc>.<ns>.svc.cluster.local` в ClusterIP." },
                  { term: "Endpoints / EndpointSlice", desc: "Динамический список реальных IP:port всех готовых Подов, выбранных селектором Сервиса." }
                ]
              }
            ]
          }
        ]
      },

      // 9. [practice] Практика: постоянные адреса
      {
        id: "m12-l09-practice-services",
        kind: "practice",
        category: "Практика · Модуль 12",
        title: "Практика: постоянные адреса",
        durationMin: 8,
        lab: {
          goal: "Развернуть Deployment `catalog`, создать манифест `catalog-svc.yaml` (`kind: Service`, `selector: app: catalog`, `port: 80`, `targetPort: 8080`), применить его и проверить `kubectl get svc`.",
          briefing: "В `/home/devops/k8s-svc` лежит манифест `catalog-deploy.yaml`, но к нему ещё не создан `Service`.\n\n1. Примените Deployment: `kubectl apply -f catalog-deploy.yaml`.\n2. Создайте файл `catalog-svc.yaml` с `kind: Service`, `name: catalog-svc`, `selector` (`app: catalog`), `port: 80` и `targetPort: 8080`.\n3. Примените сервис: `kubectl apply -f catalog-svc.yaml`.\n4. Проверьте выданный ClusterIP командой `kubectl get svc`.",
          hints: [
            "Сначала поднимите деплоймент: `kubectl apply -f catalog-deploy.yaml`.",
            "Создайте `catalog-svc.yaml` через `nano` или `echo` с `kind: Service`, `name: catalog-svc`, `selector:`, `app: catalog`, `port: 80`, `targetPort: 8080`.",
            "Выполните `kubectl apply -f catalog-svc.yaml` и `kubectl get svc`."
          ],
          solution: "kubectl apply -f catalog-deploy.yaml\necho \"apiVersion: v1\" > catalog-svc.yaml\necho \"kind: Service\" >> catalog-svc.yaml\necho \"metadata:\" >> catalog-svc.yaml\necho \"  name: catalog-svc\" >> catalog-svc.yaml\necho \"spec:\" >> catalog-svc.yaml\necho \"  selector:\" >> catalog-svc.yaml\necho \"    app: catalog\" >> catalog-svc.yaml\necho \"  ports:\" >> catalog-svc.yaml\necho \"    - port: 80\" >> catalog-svc.yaml\necho \"      targetPort: 8080\" >> catalog-svc.yaml\nkubectl apply -f catalog-svc.yaml\nkubectl get svc",
          envSpec: {
            hostname: "k8s-admin",
            initialCwd: "/home/devops/k8s-svc",
            initialFiles: {
              "/home/devops/k8s-svc/catalog-deploy.yaml": "apiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: catalog\nspec:\n  replicas: 2\n  selector:\n    matchLabels:\n      app: catalog\n  template:\n    metadata:\n      labels:\n        app: catalog\n    spec:\n      containers:\n        - name: catalog\n          image: nginx:1.25-alpine\n"
            }
          },
          checks: [
            {
              label: "Создан манифест catalog-svc.yaml с selector (app: catalog), port и targetPort",
              check: (e) => {
                const y = e.files["/home/devops/k8s-svc/catalog-svc.yaml"] || "";
                return y.includes("kind: Service") && y.includes("selector:") && y.includes("app: catalog") && y.includes("targetPort: 8080");
              }
            },
            {
              label: "В кластере работают Deployment catalog и Service catalog-svc",
              check: (e) =>
                e.k8s.deployments.some((d) => d.name === "catalog" && d.readyReplicas === 2) &&
                e.k8s.services.some((s) => s.name === "catalog-svc")
            },
            {
              label: "Выполнена проверка kubectl get svc",
              check: (e) => e.history.some((c) => c.includes("kubectl get svc") || c.includes("kubectl get services"))
            }
          ]
        }
      },

      // 10. [theory] Настройки, секреты и пространства имён
      {
        id: "m12-l10-configmap-secret-ns",
        kind: "theory",
        category: "Kubernetes · Теория",
        title: "Настройки, секреты и пространства имён",
        durationMin: 15,
        steps: [
          {
            title: "Принцип 12-Factor: один образ — разные конфиги (ConfigMap)",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "Золотое правило контейнеров: никогда не зашивайте URL базы данных, таймауты и флаги окружения (`APP_ENV=prod`) внутрь Docker-образа. Один и тот же собранный образ `shop-api:v1.4.2` должен без пересборки работать в `dev`, `stage` и `prod` — меняются только внешние настройки." },
              { type: "paragraph", text: "Для открытых настроек в Kubernetes служит объект **`ConfigMap`**. Данные из него можно пробросить внутрь Пода двумя способами: как переменные окружения (`envFrom` / `env`) или смонтировать как файлы в папку (`volumes` → `volumeMounts`, например `/etc/nginx/nginx.conf`)." },
              { type: "code", lang: "yaml", runnable: false, code: "apiVersion: v1\nkind: ConfigMap\nmetadata:\n  name: shop-config\n  namespace: staging\ndata:\n  APP_ENV: \"staging\"\n  LOG_LEVEL: \"info\"\n  DB_HOST: \"pg-stage.internal\"" }
            ]
          },
          {
            title: "Secret и миф о шифровании в Base64",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "Для паролей, API-ключей и TLS-сертификатов в Kubernetes есть отдельный объект **`Secret`** (хранится в `tmpfs` памяти ноды и может ограничиваться правами RBAC отдельно от ConfigMap)." },
              { type: "callout", variant: "warn", title: "Осторожно! Base64 — это НЕ шифрование!", text: "В YAML-манифесте поля `Secret.data` просто закодированы в **Base64** (`echo 'cGFzcw==' | base64 -d` мгновенно выдаст пароль!). Поэтому открытые манифесты `Secret` **нельзя** коммитить в Git. В продакшне используют **External Secrets Operator** (тянет секреты из HashiCorp Vault / AWS Secrets Manager) или **SealedSecrets / SOPS**, плюс включают Encryption at Rest в `etcd`." },
              { type: "case", title: "Из практики: `kubectl apply` на ConfigMap не перезапускает Под автоматически", text: "Инженер обновил переменную `API_TIMEOUT` в `ConfigMap`, которая передавалась в Под через `envFrom`, и удивился, почему сервис продолжает работать со старым таймаутом. Переменные окружения читаются процессом **только при старте контейнера**! Чтобы Под подхватил новый `env`, нужно выполнить `kubectl rollout restart deploy/<name>` (или использовать утилиту Reloader / хеш конфига в аннотациях Helm)." }
            ]
          },
          {
            title: "Namespaces: виртуальные «комнаты» внутри одного кластера",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "**Namespace (пространство имён)** логически делит один физический кластер на изолированные среды или проекты (`dev`, `staging`, `prod`, `monitoring`, `kube-system`). В разных namespace могут одновременно существовать одноимённые сервисы `api-svc` без конфликта имён." },
              {
                type: "visual-files",
                title: "Системные и рабочие Namespaces",
                variant: "mint",
                rows: [
                  { name: "default", note: "Пространство по умолчанию, если не указан флаг -n <namespace>", status: "" },
                  { name: "kube-system", note: "Системные компоненты кластера (CoreDNS, kube-proxy, CNI) — не трогать без причины", status: "warn" },
                  { name: "staging / prod / shop", note: "Пользовательские namespace для команд, квот CPU/RAM (ResourceQuota) и прав RBAC", status: "good" }
                ]
              },
              { type: "code", lang: "bash", code: "kubectl get ns\nkubectl create namespace demo-ns\nkubectl create secret generic demo-creds\nkubectl get ns\nkubectl get secrets" }
            ]
          },
          {
            title: "Словарик конфигураций и изоляции",
            estMin: 3,
            blocks: [
              {
                type: "glossary",
                items: [
                  { term: "ConfigMap", desc: "Объект хранения несекретных конфигураций (ключ-значение или целые файлы конфигов)." },
                  { term: "Secret", desc: "Объект для паролей, токенов и TLS-сертификатов (в YAML закодирован Base64 — не коммитить открыто!)." },
                  { term: "Namespace", desc: "Логическая изоляция ресурсов, имён, квот и прав доступа внутри одного кластера." },
                  { term: "External Secrets / Vault", desc: "Продакшн-подход безопасной доставки секретов в кластер из внешнего хранилища." }
                ]
              }
            ]
          }
        ]
      },

      // 11. [practice] Практика: настройки снаружи
      {
        id: "m12-l11-practice-configs",
        kind: "practice",
        category: "Практика · Модуль 12",
        title: "Практика: настройки снаружи",
        durationMin: 8,
        lab: {
          goal: "Создать namespace `staging`, применить ConfigMap `shop-config` из `app-config.yaml`, создать Secret `db-secret` и проверить все созданные ресурсы.",
          briefing: "Выносим настройки и секреты наружу из контейнера в `/home/devops/k8s-cfg`.\n\n1. Создайте пространство имён `staging`: `kubectl create namespace staging`.\n2. Примените готовый манифест ConfigMap: `kubectl apply -f app-config.yaml`.\n3. Создайте секрет базы данных: `kubectl create secret generic db-secret`.\n4. Проверьте созданные объекты: `kubectl get ns`, `kubectl get cm`, `kubectl get secrets`.",
          hints: [
            "`kubectl create namespace staging`",
            "`kubectl apply -f app-config.yaml` и `kubectl create secret generic db-secret`",
            "`kubectl get ns`, `kubectl get cm`, `kubectl get secrets`."
          ],
          solution: "kubectl create namespace staging\nkubectl apply -f app-config.yaml\nkubectl create secret generic db-secret\nkubectl get ns\nkubectl get cm\nkubectl get secrets",
          envSpec: {
            hostname: "k8s-admin",
            initialCwd: "/home/devops/k8s-cfg",
            initialFiles: {
              "/home/devops/k8s-cfg/app-config.yaml": "apiVersion: v1\nkind: ConfigMap\nmetadata:\n  name: shop-config\ndata:\n  APP_ENV: staging\n  LOG_LEVEL: info\n"
            }
          },
          checks: [
            {
              label: "Создано пространство имён staging",
              check: (e) => (e.k8s.namespaces || []).includes("staging")
            },
            {
              label: "Применён ConfigMap shop-config",
              check: (e) => (e.k8s.configmaps || []).some((c) => c.name === "shop-config")
            },
            {
              label: "Создан Secret db-secret и проверены ресурсы через kubectl get",
              check: (e) =>
                (e.k8s.secrets || []).some((s) => s.name === "db-secret") &&
                e.history.some((c) => c.includes("kubectl get cm") || c.includes("kubectl get configmap"))
            }
          ]
        }
      },

      // 12. [practice] Миссия: Под не поднимается
      {
        id: "m12-l12-mission-imagepull",
        kind: "practice",
        category: "Миссия · Модуль 12",
        title: "Миссия: Под не поднимается",
        durationMin: 9,
        lab: {
          goal: "Диагностировать ошибку `ImagePullBackOff` на Поде `payments-bad-1` через `kubectl describe pod`, исправить сломанный тег образа в `payments-deploy.yaml` на `v1.4.2`, переприменить манифест и убедиться, что все поды `Running`.",
          briefing: "🚨 **Инцидент в кластере:** После ночного релиза платёжный сервис `payments` не поднялся! Манифесты лежат в `/home/devops/k8s-incident`.\n\n1. Проверьте состояние подов: `kubectl get pods`.\n2. Расследуйте причину сбоя через `kubectl describe pod payments-bad-1` (обратите внимание на образ в `Events`).\n3. В файле `payments-deploy.yaml` замените ошибочный тег `v999-nonexistent` на рабочий тег `v1.4.2`.\n4. Примените исправленный манифест: `kubectl apply -f payments-deploy.yaml` и убедитесь через `kubectl get pods`, что оба пода `payments` перешли в `Running` (`1/1`).",
          hints: [
            "`kubectl get pods` и `kubectl describe pod payments-bad-1` покажут точное имя сломанного образа.",
            "Исправьте тег в манифесте: `sed -i 's/v999-nonexistent/v1.4.2/g' payments-deploy.yaml`.",
            "Примените `kubectl apply -f payments-deploy.yaml` и проверьте `kubectl get pods`."
          ],
          solution: "kubectl get pods\nkubectl describe pod payments-bad-1\nsed -i 's/v999-nonexistent/v1.4.2/g' payments-deploy.yaml\nkubectl apply -f payments-deploy.yaml\nkubectl get pods",
          envSpec: {
            hostname: "k8s-admin",
            initialCwd: "/home/devops/k8s-incident",
            initialFiles: {
              "/home/devops/k8s-incident/payments-deploy.yaml": "apiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: payments\nspec:\n  replicas: 2\n  selector:\n    matchLabels:\n      app: payments\n  template:\n    metadata:\n      labels:\n        app: payments\n    spec:\n      containers:\n        - name: payments\n          image: registry.local/payments:v999-nonexistent\n"
            },
            k8s: {
              nodes: [
                { name: "k8s-cp-01", status: "Ready", roles: "control-plane", version: "v1.30.2" },
                { name: "k8s-wk-01", status: "Ready", roles: "worker", version: "v1.30.2" },
                { name: "k8s-wk-02", status: "Ready", roles: "worker", version: "v1.30.2" }
              ],
              namespaces: ["default", "kube-system"],
              deployments: [
                { name: "payments", replicas: 2, readyReplicas: 0, image: "registry.local/payments:v999-nonexistent", age: "4m" }
              ],
              pods: [
                {
                  name: "payments-bad-1",
                  image: "registry.local/payments:v999-nonexistent",
                  ready: "0/1",
                  status: "ImagePullBackOff",
                  restarts: 0,
                  age: "4m",
                  events: [
                    "  Normal   Scheduled  Successfully assigned default/payments-bad-1 to k8s-wk-01",
                    "  Warning  Failed     Failed to pull image \"registry.local/payments:v999-nonexistent\": manifest unknown",
                    "  Warning  Failed     Error: ImagePullBackOff (use stable tag v1.4.2)"
                  ]
                },
                {
                  name: "payments-bad-2",
                  image: "registry.local/payments:v999-nonexistent",
                  ready: "0/1",
                  status: "ImagePullBackOff",
                  restarts: 0,
                  age: "4m",
                  events: [
                    "  Warning  Failed     Error: ImagePullBackOff (use stable tag v1.4.2)"
                  ]
                }
              ],
              services: [
                { name: "kubernetes", ns: "default", type: "ClusterIP", clusterIp: "10.96.0.1", ports: "443/TCP" },
                { name: "payments-svc", ns: "default", type: "ClusterIP", clusterIp: "10.96.18.4", ports: "80/TCP" }
              ],
              ingresses: [],
              configmaps: [],
              secrets: [],
              pvcs: [],
              hpas: [],
              rbac: [],
              helmReleases: []
            }
          },
          checks: [
            {
              label: "Проведена диагностика сбойного пода через kubectl describe",
              check: (e) => e.history.some((c) => c.includes("kubectl describe") && c.includes("payments"))
            },
            {
              label: "В payments-deploy.yaml образ исправлен на тег v1.4.2",
              check: (e) => {
                const y = e.files["/home/devops/k8s-incident/payments-deploy.yaml"] || "";
                return y.includes("v1.4.2") && !y.includes("v999-nonexistent");
              }
            },
            {
              label: "Deployment payments восстановлен (2/2 Ready) и все поды в статусе Running",
              check: (e) =>
                e.k8s.deployments.some((d) => d.name === "payments" && d.readyReplicas === 2) &&
                e.k8s.pods.filter((p) => p.name.startsWith("payments-") && p.status === "Running").length === 2
            }
          ]
        }
      },

      // 13. [practice] Финал модуля: сервис переезжает в кластер
      {
        id: "m12-l13-project-cluster-move",
        kind: "practice",
        category: "Финал модуля 12",
        title: "Финал модуля: сервис переезжает в кластер",
        durationMin: 11,
        lab: {
          goal: "Перенести сервис магазина в Kubernetes: создать namespace `shop`, секрет `shop-db-secret`, применить `configmap.yaml`, `deploy.yaml` и `svc.yaml`, промасштабировать `shop-api` до 3 реплик и проверить кластер.",
          briefing: "Финальный проект модуля в `/home/devops/shop-k8s` — переводим наш магазин с одиночной ВМ в кластер Kubernetes!\n\n1. Создайте пространство имён `shop` (`kubectl create namespace shop`) и секрет БД (`kubectl create secret generic shop-db-secret`).\n2. Примените все три манифеста: `kubectl apply -f configmap.yaml`, `kubectl apply -f deploy.yaml`, `kubectl apply -f svc.yaml`.\n3. Промасштабируйте `shop-api` до 3 реплик: `kubectl scale deploy/shop-api --replicas=3`.\n4. Проверьте работающие поды и сервис: `kubectl get pods` и `kubectl get svc`.",
          hints: [
            "`kubectl create namespace shop` и `kubectl create secret generic shop-db-secret`.",
            "`kubectl apply -f configmap.yaml`, `kubectl apply -f deploy.yaml`, `kubectl apply -f svc.yaml`.",
            "`kubectl scale deploy/shop-api --replicas=3`, `kubectl get pods`, `kubectl get svc`."
          ],
          solution: "kubectl create namespace shop\nkubectl create secret generic shop-db-secret\nkubectl apply -f configmap.yaml\nkubectl apply -f deploy.yaml\nkubectl apply -f svc.yaml\nkubectl scale deploy/shop-api --replicas=3\nkubectl get pods\nkubectl get svc",
          envSpec: {
            hostname: "k8s-admin",
            initialCwd: "/home/devops/shop-k8s",
            initialFiles: {
              "/home/devops/shop-k8s/configmap.yaml": "apiVersion: v1\nkind: ConfigMap\nmetadata:\n  name: shop-config\ndata:\n  APP_ENV: prod\n",
              "/home/devops/shop-k8s/deploy.yaml": "apiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: shop-api\nspec:\n  replicas: 1\n  selector:\n    matchLabels:\n      app: shop-api\n  template:\n    metadata:\n      labels:\n        app: shop-api\n    spec:\n      containers:\n        - name: api\n          image: nginx:1.25-alpine\n",
              "/home/devops/shop-k8s/svc.yaml": "apiVersion: v1\nkind: Service\nmetadata:\n  name: shop-api-svc\nspec:\n  selector:\n    app: shop-api\n  ports:\n    - port: 80\n      targetPort: 8080\n"
            }
          },
          checks: [
            {
              label: "Созданы Namespace shop, ConfigMap shop-config и Secret shop-db-secret",
              check: (e) =>
                (e.k8s.namespaces || []).includes("shop") &&
                (e.k8s.configmaps || []).some((c) => c.name === "shop-config") &&
                (e.k8s.secrets || []).some((s) => s.name === "shop-db-secret")
            },
            {
              label: "Deployment shop-api работает на 3/3 репликах Running",
              check: (e) =>
                e.k8s.deployments.some((d) => d.name === "shop-api" && d.replicas === 3 && d.readyReplicas === 3) &&
                e.k8s.pods.filter((p) => p.name.startsWith("shop-api-") && p.status === "Running").length === 3
            },
            {
              label: "Создан Service shop-api-svc и проверен список подов и сервисов",
              check: (e) =>
                e.k8s.services.some((s) => s.name === "shop-api-svc") &&
                e.history.some((c) => c.includes("kubectl get svc"))
            }
          ]
        }
      },

      // 14. [exam] Квиз: Kubernetes — основы (5 questions)
      {
        id: "m12-l14-exam",
        kind: "exam",
        category: "Квиз · Модуль 12",
        title: "Квиз: Kubernetes — основы",
        durationMin: 5,
        passScore: 4,
        questions: [
          {
            q: "Какой компонент Control Plane является единственным хранилищем всего состояния кластера Kubernetes?",
            options: [
              "Распределённая key-value база `etcd`",
              "Агент `kubelet` на воркер-нодах",
              "Локальный файл `/etc/hosts`"
            ],
            correctIndex: 0,
            explanation: "Всё желаемое и текущее состояние объектов хранится в `etcd`, а доступ к нему идёт исключительно через `kube-apiserver`."
          },
          {
            q: "С какой команды стоит начать диагностику Пода, зависшего в статусе `ImagePullBackOff`?",
            options: [
              "`kubectl describe pod <name>` — посмотреть секцию `Events` с точной ошибкой загрузки образа",
              "`kubectl logs <name>` — посмотреть логи приложения",
              "`kubectl scale` — добавить больше реплик"
            ],
            correctIndex: 0,
            explanation: "При `ImagePullBackOff` контейнер ещё не запустился, поэтому в `logs` будет пусто — причина всегда описана в `Events` вывода `kubectl describe pod`."
          },
          {
            q: "Каким образом объект `Service` находит нужные Поды для маршрутизации трафика?",
            options: [
              "По совпадению `spec.selector` Сервиса с метками `metadata.labels` Подов",
              "По жёстко заданному IP-адресу первого Пода",
              "По имени Docker-образа контейнера"
            ],
            correctIndex: 0,
            explanation: "Service динамически обновляет Endpoints всех готовых Подов, чьи метки совпадают с его `selector`."
          },
          {
            q: "Что произойдёт, если в `Deployment` удалить один из трёх работающих Подов командой `kubectl delete pod`?",
            options: [
              "ReplicaSet немедленно заметит нехватку и создаст новый Под вместо удалённого (self-healing)",
              "Deployment уменьшит `replicas` до 2 навсегда",
              "Упадёт весь кластер"
            ],
            correctIndex: 0,
            explanation: "Цикл сверки ReplicaSet гарантирует поддержание ровно заданного в `spec.replicas` числа Подов."
          },
          {
            q: "Безопасно ли коммитить стандартный YAML-манифест `kind: Secret` напрямую в публичный Git-репозиторий?",
            options: [
              "Нет, значения в нём лишь закодированы в Base64 (легко декодируются обратно) — нужны External Secrets / Vault / SealedSecrets",
              "Да, Kubernetes автоматически шифрует YAML алгоритмом AES-256 до коммита",
              "Да, Base64 невозможно расшифровать без ключа"
            ],
            correctIndex: 0,
            explanation: "Base64 — это кодирование, а не шифрование. Любой может декодировать строку командой `base64 -d`."
          }
        ]
      }
    ]
  }
];
