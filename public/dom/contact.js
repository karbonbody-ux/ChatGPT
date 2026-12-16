const phone = '+78422424537';
const telegram = 'https://t.me/+79269425044';
const email = 'i@nowitsky.ru';
const topics = [
  ['Построить дом', 'Хочу построить каркасный дом. С чего начнём?'],
  ['Улучшить дом', 'Хочу обсудить работы в своём доме. Какие размеры и фотографии вам прислать?'],
  ['Терраса или пристройка', 'Хочу расширить дом или добавить террасу. Поможете выбрать конструкцию и оценить объём работ?'],
  ['Сравнить сметы', 'Хочу сравнить сметы на строительство. Поможете разобраться, какие работы и материалы в них учтены?']
];

const icon = (path) => '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="' + path + '"/></svg>';
const plane = icon('M21 4 2 11l7 2.5L18 7l-7 8 7.5 5L21 4ZM9 13.5l.6 5 3.4-2.2');
const envelope = icon('M3 5h18v14H3z M3 6l9 7 9-7');
const receiver = icon('M7 3H4a1 1 0 0 0-1 1 17 17 0 0 0 17 17 1 1 0 0 0 1-1v-3l-5-2.5-2 2a15 15 0 0 1-6.5-6.5l2-2Z');
const copy = icon('M9 8h11v13H9z M5 17H4V3h11v1');

function draftLinks(topic, body) {
  const text = encodeURIComponent(body);
  const mail = 'mailto:' + email + '?subject=' + encodeURIComponent(topic) + '&body=' + text;
  const chat = telegram + '?text=' + text;
  // Do not silently cut off longer lists in mail clients with short URL limits.
  const longMail = mail.length > 1950;
  const longChat = chat.length > 7000 || body.length > 3900;
  return {mail: longMail ? 'mailto:' + email : mail, chat: longChat ? telegram : chat, longMail, longChat};
}

export function setupContact(dialog, getQuestions) {
  const $ = sel => dialog.querySelector(sel);
  dialog.setAttribute('aria-labelledby', 'contact-title');
  dialog.innerHTML = `
    <div class="ct-inner">
      <div class="ct-top"><span>Александр Новицкий</span>
        <button type="button" class="ct-close" aria-label="Закрыть контакты" autofocus>${icon('M5 5l14 14M19 5 5 19')}</button>
      </div>
      <h2 id="contact-title">Обсудить дом</h2>
      <p class="ct-region">Ульяновск и область, Москва и Подмосковье</p>
      <div class="ct-direct" aria-label="Контакты">
        <a href="tel:${phone}">${receiver}+7 (8422) 424-537</a>
        <a href="${telegram}" target="_blank" rel="noopener noreferrer">${plane}Telegram</a>
        <a href="mailto:${email}">${envelope}${email}</a>
      </div>
      <label class="ct-label" for="ct-topic">Что хотите сделать?</label>
      <select id="ct-topic">${topics.map(([title],i) => '<option value="'+i+'">'+title+'</option>').join('')}</select>
      <label class="ct-label" for="ct-body">Ваше сообщение</label>
      <textarea id="ct-body" rows="4" maxlength="1600" placeholder="Расскажите о задаче и месте строительства"></textarea>
      <div class="ct-saved" hidden>
        <label><input type="checkbox" id="ct-include"><span></span></label>
        <ol hidden></ol>
      </div>
      <p id="ct-notice"></p>
      <div class="ct-actions">
        <a class="ct-chat" target="_blank" rel="noopener noreferrer">${plane}В Telegram</a>
        <a class="ct-mail">${envelope}На почту</a>
      </div>
      <button type="button" class="ct-copy">${copy}Скопировать текст</button>
      <div class="ct-feedback" role="status"></div>
      <textarea id="ct-manual" aria-label="Текст для копирования" rows="5" readonly hidden></textarea>
    </div>`;
  const topic = $('#ct-topic'), body = $('#ct-body'), include = $('#ct-include');
  const feedback = $('.ct-feedback'), manual = $('#ct-manual');
  const drafts = topics.map(([,message]) => 'Александр, здравствуйте! ' + message);
  let questions = [];
  body.value = drafts[0];
  function compose() {
    const extra = include.checked && questions.length
      ? 'Мои вопросы\n' + questions.map((q,i) => (i+1) + '. ' + q).join('\n')
      : '';
    return [body.value.trim(), extra].filter(Boolean).join('\n\n');
  }
  function update() {
    manual.hidden = true;
    feedback.textContent = '';
    const message = compose();
    const links = draftLinks(topics[topic.selectedIndex][0], message);
    $('.ct-chat').href = links.chat;
    $('.ct-mail').href = links.mail;
    $('.ct-copy').disabled = !message;
    $('.ct-saved ol').hidden = !include.checked;
    $('#ct-notice').textContent = links.longChat
      ? 'Скопируйте длинное сообщение и вставьте его в чат или письмо.'
      : links.longMail
        ? 'Для письма скопируйте текст. В Telegram он откроется как черновик.'
        : 'Сообщение отправите сами в чате или почтовом приложении. Там же можно приложить фото и смету.';
  }
  function syncQuestions() {
    const latest = getQuestions().map(s => s.trim()).filter(Boolean);
    if (JSON.stringify(latest) !== JSON.stringify(questions)) include.checked = false;
    questions = latest;
    $('.ct-saved').hidden = !questions.length;
    $('.ct-saved span').textContent = 'Добавить сохранённые вопросы (' + questions.length + ')';
    $('.ct-saved ol').replaceChildren(...questions.map(q => {
      const li = document.createElement('li');
      li.textContent = q;
      return li;
    }));
    update();
  }
  topic.addEventListener('change', () => {
    body.value = drafts[topic.selectedIndex];
    update();
  });
  body.addEventListener('input', () => {
    drafts[topic.selectedIndex] = body.value;
    update();
  });
  include.addEventListener('change', update);
  $('.ct-close').addEventListener('click', () => dialog.close());
  $('.ct-copy').addEventListener('click', async () => {
    const text = compose();
    try {
      await navigator.clipboard.writeText(text);
      feedback.textContent = 'Текст скопирован';
    } catch {
      manual.value = text;
      manual.hidden = false;
      manual.focus();
      manual.select();
      feedback.textContent = 'Текст выделен. Выберите «Скопировать».';
    }
  });
  new MutationObserver(() => {
    if (dialog.open) {
      dialog.scrollTop = 0;
      syncQuestions();
    }
  }).observe(dialog, { attributes:true, attributeFilter:['open'] });
  if (dialog.open) syncQuestions();
}
