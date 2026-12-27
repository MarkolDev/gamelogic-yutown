# Yutown: git clone и установка

Игра: https://tggame.markol.fun/ · бот: @YutownGameBot

## Всё напрямую на VPS, без Fedora

Сначала загрузите из чата архив `Yutown-GitHub-Ready.zip` в `/root/Yutown-GitHub-Ready.zip` на VPS с помощью SFTP в SSH-клиенте. Затем выполните на VPS:

```bash
git clone https://github.com/MarkolDev/gamelogic-yutown.git
cd gamelogic-yutown
python3 import-release.py /root/Yutown-GitHub-Ready.zip --push
sudo bash quick-install.sh
```

`--push` требует авторизации GitHub на VPS и доступа к `main`. Если прав GitHub на VPS нет, игру можно установить **без GitHub push**, используя уже загруженный ZIP:

```bash
git clone https://github.com/MarkolDev/gamelogic-yutown.git
cd gamelogic-yutown
sudo bash quick-install.sh /root/Yutown-GitHub-Ready.zip
```

Во втором варианте игра ставится, но недостающие исходники не публикуются в репозитории. Дальнейший `git clone` без ZIP начнёт работать только после успешного импорта в GitHub.

## Один раз: загрузить полную версию игры в GitHub

В репозитории до импорта находятся только часть клиента и файлы подготовки. Чтобы обычный `git clone` содержал **весь** сервер и все ресурсы, на своём компьютере с архивом выполните:

```bash
git clone https://github.com/MarkolDev/gamelogic-yutown.git
cd gamelogic-yutown
python3 import-release.py /путь/к/Yutown-Telegram.zip --push
```

Импорт поддерживает также `Yutown-GitHub-Ready.zip` без вложенной папки Yutown. Сценарий берёт игровой клиент, сервер, деплой, ресурсы и тесты, но не публикует секреты, .env или код отдельного Worker. Для `--push` нужен GitHub-доступ с правом записи.

## Затем на Ubuntu VPS

Требования: DNS A-запись `tggame.markol.fun` на VPS, доступные 80/443, Node.js **24 LTS** и npm. Сначала проверьте `/usr/bin/node --version`; глобальную версию Node.js на сервере с другими проектами не перезаписывайте без проверки.

```bash
git clone https://github.com/MarkolDev/gamelogic-yutown.git
cd gamelogic-yutown && sudo bash quick-install.sh
```

Сценарий предложит **скрытый ввод** токена @YutownGameBot, выведет из него ключ веб-приложения, запустит systemd-службу `yutown`, добавит отдельный nginx-хост и настроит сертификат. Существующие конфигурации для того же домена автоматически не перезаписываются. Проверка:

```bash
curl -fsS https://tggame.markol.fun/api/health
```

Ожидается `{"ok":true,"mode":"telegram"}`.

Если полную версию ещё не импортировали в GitHub, можно установить напрямую из проверенного оригинального ZIP, переданного на VPS: `sudo bash quick-install.sh /root/Yutown-Telegram.zip`.

## Обновление

После публикации обновлённого кода: `git pull && sudo bash quick-install.sh`. Ключ и игровые данные остаются на сервере, отдельно от релизов. Для бэкапа: `sudo bash deploy/ubuntu/backup.sh`.

**Важно:** Telegram-бот и вебхук запускаются отдельно через Cloudflare Workers из `MarkolDev/tgbot-yutown`. Установка сайта не публикует Worker. Подробности и подключение Telegram — в `DEPLOY.md`.
