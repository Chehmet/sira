# Для разработчиков / Contributor guide

[Руководство пользователя / User guide](README.md)

## Русский

Сайт запускается без сборки на Node.js 22 или новее. Из корня репозитория выполните:

~~~sh
npm start
npm test
~~~

На Windows можно использовать `npm.cmd`. Для изменений в комнатах выполните также `node tools/check-rooms.mjs` с доступным `@electric-sql/pglite`. Этот сценарий поднимает тестовую базу, проверяет роли ведущего и игрока, 50/50, отправку ответа и итог раунда.

| Где | Что менять |
| --- | --- |
| [`docs/content.js`](docs/content.js) | Книги, главы, сравнение, аяты и женские истории. |
| [`docs/questions.js`](docs/questions.js) | Вопросы, варианты, объяснения и привязка к печатным страницам. |
| [`docs/prophets.js`](docs/prophets.js), [`docs/family.js`](docs/family.js) | Биографии, родство и ссылки на источники. Стабильные ID используются в ссылках. |
| [`docs/quiz.js`](docs/quiz.js), [`docs/editor.js`](docs/editor.js), [`docs/tree.js`](docs/tree.js) | Интерфейсы квиза, редактора и древа. |
| [`docs/rooms.js`](docs/rooms.js), [`supabase/schema.sql`](supabase/schema.sql) | Синхронная игра и серверные операции. Проверяйте в тестовом проекте. |

Добавляйте тексты на RU и EN и проверяйте, что источник подтверждает конкретное утверждение. Для хадисов используются «Сахихи» аль-Бухари и Муслима. Номера в банке относятся к печатным страницам. Перед pull request проверьте оба языка, изменённый сценарий на телефоне и компьютере и, если изменился интерфейс, обновите снимки в [`docs/guide`](docs/guide/).

GitHub Pages публикует `main /docs`. В [`docs/config.js`](docs/config.js) находятся публичные данные уже подключённого проекта Supabase. Секретные ключи и пароли хранятся в настройках сервиса.

Для обновления существующего проекта «Сиры» выполни обновлённый [schema.sql](supabase/schema.sql) в Supabase SQL Editor перед публикацией фронтенда. Скрипт добавляет таймеры и бонусы к существующей схеме. Комнаты и ответы сохраняются.

## English

Run the site with Node.js 22 or later. No build is required:

~~~sh
npm start
npm test
~~~

Use `npm.cmd` on Windows if needed. For room changes, also run `node tools/check-rooms.mjs` with `@electric-sql/pglite` available. It tests host and player roles, 50/50, answer submission, and results against a disposable test database.

| File | What to change |
| --- | --- |
| [`docs/content.js`](docs/content.js) | Books, chapters, comparisons, Quran excerpts, and women’s stories. |
| [`docs/questions.js`](docs/questions.js) | Questions, options, explanations, and printed page references. |
| [`docs/prophets.js`](docs/prophets.js), [`docs/family.js`](docs/family.js) | Biographies, relationships, and citations. Keep IDs stable for shared links. |
| [`docs/quiz.js`](docs/quiz.js), [`docs/editor.js`](docs/editor.js), [`docs/tree.js`](docs/tree.js) | Quiz, editor, and family tree views. |
| [`docs/rooms.js`](docs/rooms.js), [`supabase/schema.sql`](supabase/schema.sql) | Live rooms and database functions. Test changes in a test project. |

Add both RU and EN text and verify that each source supports the claim it accompanies. Hadith come from Sahih al-Bukhari and Sahih Muslim. The question bank uses printed page numbers. Before opening a pull request, test both languages and the changed flow on desktop and mobile. Update illustrations in [`docs/guide`](docs/guide/) when the UI changes.

GitHub Pages publishes `main /docs`. [`docs/config.js`](docs/config.js) contains public settings for the connected Supabase project. Keep secret keys and passwords in the service settings.


For an existing Sira project, run the updated [schema.sql](supabase/schema.sql) in Supabase SQL Editor before publishing the frontend. The script adds timing and bonus fields to the existing schema and preserves rooms and answers.

## Издания и иллюстрации / Editions and credits

- Тахия аль-Исмаил / Tahia Al-Ismail. «Жизнь Мухаммада», «Ансар Фаундейшн», 2009.
- Рамазан Айваллы / Ramazan Ayvallı. «Жизнь Пророка Мухаммеда», Алматы, 2011, 3-е издание.
- [Ибн Хишам / Ibn Hisham](https://hadithunlocked.com/ibnhisham:134) — один из исторических источников для древа / one of the historical sources for the family tree.
- Иллюстрации на сайте созданы через ImageGen как ассоциации к историям / illustrations were generated with ImageGen as visual associations. Видеогид составлен из снимков интерфейса / the video guide uses actual interface captures.
- [Генератор QR / QR generator](docs/vendor/LICENSE.txt) (MIT).
