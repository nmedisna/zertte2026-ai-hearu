# Данные

- `lessons_sample.json` — 4 урока веб-платформы (экспорт `src/web/js/lessons-data.js`): теплопроводность,
  закон Ома, закон отражения света (физика, 8 класс), фотосинтез (биология, 6 класс). Каждый урок содержит
  адаптированный текст с цветовой разметкой, 5 вопросов теста и «билингвальный мостик» с фото жестов.
- `samples/photosynthesis_ru.txt` — пример сложного учебного предложения для проверки бота:
  `cd src/bot && python test_prompt.py ../../data/samples/photosynthesis_ru.txt`.

Персональных данных здесь нет.

Пересобрать JSON после правки уроков:

```bash
node -e 'const fs=require("fs");const L=new Function(fs.readFileSync("src/web/js/lessons-data.js","utf8")+";return LESSONS_DATA;")();fs.writeFileSync("data/lessons_sample.json",JSON.stringify(L,null,2))'
```
