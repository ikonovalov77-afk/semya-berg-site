(function () {
  const DATA = window.BERG_SAGA_DATA;
  if (!DATA) return;

  const state = {
    bookFilter: 'all',
    searchQuery: '',
    spoilerSafe: false,
    allExpanded: false
  };

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getAtmosphereSvg(kind) {
    const icons = {
      pier: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 16c2 1.4 4 1.4 6 0s4-1.4 6 0 4 1.4 6 0"/><path d="M3 20c2 1.2 4 1.2 6 0s4-1.2 6 0 4 1.2 6 0"/><path d="M7 13V6l5-3 5 3v7"/><path d="M12 3v10"/></svg>',
      building: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 21h16M6 21V8l6-4 6 4v13"/><path d="M10 12h4M10 16h4"/></svg>',
      archive: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="18" height="4" rx="1"/><path d="M5 8v11a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8"/><path d="M10 13h4"/></svg>',
      compass: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><polygon points="15.5 8.5 13.5 13.5 8.5 15.5 10.5 10.5 15.5 8.5"/></svg>',
      bridge: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 17h18M6 17V7M18 17V7"/><path d="M6 8c3 4 9 4 12 0"/><path d="M12 11v6"/></svg>',
      music: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18.5" r="2.5"/><circle cx="17.5" cy="16.5" r="2.5"/></svg>'
    };
    return icons[kind] || icons.archive;
  }

  function makeToggleAction(openLabel, closeLabel, isOpen) {
    const label = isOpen ? closeLabel : openLabel;
    return `
      <span class="trigger-action">
        <span class="action-text" data-open-label="${escapeHtml(openLabel)}" data-close-label="${escapeHtml(closeLabel)}">${escapeHtml(label)}</span>
        <svg class="chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>
      </span>
    `;
  }

  function wrapSpoilerBlock(htmlContent, label) {
    return `
      <div class="spoiler-block" data-revealed="false">
        <div class="spoiler-real-content">${htmlContent}</div>
        <div class="spoiler-shield hidden">
          <div><strong>Скрыто режимом «Без спойлеров III–IV»</strong> — ${escapeHtml(label)}</div>
          <button type="button" class="spoiler-reveal-btn">Снять сургучную печать</button>
        </div>
      </div>
    `;
  }

  // --- Рендер 4 книг с архивными фото ---
  function renderBooks() {
    const container = document.getElementById('books-grid');
    container.innerHTML = DATA.books
      .map((book, idx) => {
        const isOpen = idx === 0;
        const chaptersHtml = book.chapters
          .map((ch) => `<li>${escapeHtml(ch)}</li>`)
          .join('');
        const themesHtml = book.themes
          .map((th) => `<span class="theme-stamp">${escapeHtml(th)}</span>`)
          .join('');

        let detailHtml = `
          <blockquote class="parchment-quote">${escapeHtml(book.epigraph)}</blockquote>
          <div class="book-detail-block">
            <h4>Линия саги в томе</h4>
            <p>${escapeHtml(book.summary)}</p>
          </div>
          <div class="book-detail-block">
            <h4>Знаковые главы</h4>
            <ul class="chapter-chips">${chaptersHtml}</ul>
          </div>
          <div class="book-detail-block">
            <h4>Исторический фон</h4>
            <p>${escapeHtml(book.historicalContext)}</p>
          </div>
          <div class="theme-stamps">${themesHtml}</div>
        `;

        if (book.spoilerLevel > 0) {
          detailHtml = wrapSpoilerBlock(
            detailHtml,
            `содержит события и развязку тома «${book.title}».`
          );
        }

        return `
          <article class="expand-card book-card" data-section="books" data-card-id="${book.id}" data-books="${book.id}" data-expanded="${isOpen}" data-search-text="${escapeHtml((book.title + ' ' + book.hook + ' ' + book.summary + ' ' + book.historicalContext + ' ' + book.chapters.join(' ')).toLowerCase())}">
            <button type="button" class="expand-trigger" aria-expanded="${isOpen}">
              <div class="book-card-head">
                <span class="book-spine-tag">${escapeHtml(book.volumeRoman)} · ${escapeHtml(book.code)}</span>
                <span class="book-years-stamp">${escapeHtml(book.years)}</span>
              </div>
              <figure class="book-photo-frame">
                <img src="${escapeHtml(book.image)}" alt="${escapeHtml(book.imageCaption)}" loading="lazy" />
                <figcaption>${escapeHtml(book.imageCaption)}</figcaption>
              </figure>
              <h3 class="book-card-title">${escapeHtml(book.title)}</h3>
              <div class="book-card-meta">Изд. «Захаров», ${escapeHtml(book.pubYear)} · ${escapeHtml(book.pages)} · ${escapeHtml(book.badge)}</div>
              <p class="book-card-hook">${escapeHtml(book.hook)}</p>
              <div class="card-toggle-bar">
                <span>Лист архива</span>
                ${makeToggleAction('Открыть досье тома', 'Свернуть досье', isOpen)}
              </div>
            </button>
            <div class="expand-body">
              <div class="expand-body-inner">${detailHtml}</div>
            </div>
          </article>
        `;
      })
      .join('');
  }

  // --- Рендер всех 10 героев с портретами и фото эпохи внутри карточки ---
  function renderCharacters() {
    const container = document.getElementById('characters-grid');
    container.innerHTML = DATA.characters
      .map((ch) => {
        const mediaHtml = `<img src="${escapeHtml(ch.portrait)}" alt="Архивный портрет: ${escapeHtml(ch.name)}" loading="lazy" />`;

        const fullStoryHtml = ch.fullStory
          .map((p) => `<p>${escapeHtml(p)}</p>`)
          .join('');

        const sceneFigureHtml = ch.sceneImage
          ? `<figure class="card-scene-figure">
               <img src="${escapeHtml(ch.sceneImage)}" alt="${escapeHtml(ch.sceneCaption)}" loading="lazy" />
               <figcaption>${escapeHtml(ch.sceneCaption)}</figcaption>
             </figure>`
          : '';

        const laterHtml = ch.laterStory
          ? wrapSpoilerBlock(
              `<p><strong>Дальнейшая судьба (III–IV тома):</strong> ${escapeHtml(ch.laterStory)}</p>`,
              `дальнейшая судьба героя в III–IV томах.`
            )
          : '';

        const connectionsHtml = ch.connections
          .map(
            (conn) =>
              `<button type="button" class="conn-chip" data-jump-char="${escapeHtml(conn.targetId)}">↳ ${escapeHtml(conn.label)}</button>`
          )
          .join('');

        return `
          <article id="char-${escapeHtml(ch.id)}" class="expand-card char-card" data-section="characters" data-card-id="char-${escapeHtml(ch.id)}" data-books="${escapeHtml(ch.books.join(' '))}" data-expanded="false" data-search-text="${escapeHtml((ch.name + ' ' + ch.birthName + ' ' + ch.role + ' ' + ch.shortBio + ' ' + ch.fullStory.join(' ') + ' ' + (ch.laterStory || '')).toLowerCase())}">
            <span class="brass-clip" aria-hidden="true"></span>
            <button type="button" class="expand-trigger" aria-expanded="false">
              <div class="char-photo-frame">${mediaHtml}</div>
              <div>
                <span class="char-branch-pill">${escapeHtml(ch.branchLabel)} · ${escapeHtml(ch.years)}</span>
                <h3 class="char-name">${escapeHtml(ch.name)}</h3>
                <div class="char-birth">${escapeHtml(ch.birthName)}</div>
                <div class="char-role">${escapeHtml(ch.role)}</div>
              </div>
              <p class="char-short">${escapeHtml(ch.shortBio)}</p>
              <div class="card-toggle-bar">
                <span>Личное дело</span>
                ${makeToggleAction('Открыть дело', 'Свернуть дело', false)}
              </div>
            </button>
            <div class="expand-body">
              <div class="expand-body-inner char-story">
                ${sceneFigureHtml}
                ${fullStoryHtml}
                ${laterHtml}
                <blockquote class="parchment-quote">${escapeHtml(ch.quote)}</blockquote>
                <div class="connections-row">${connectionsHtml}</div>
              </div>
            </div>
          </article>
        `;
      })
      .join('');
  }

  // --- Рендер скрапбука «Атмосфера и Темы» с фото в каждой карточке ---
  function renderScrapbookPanels() {
    const atmEl = document.getElementById('atmosphere-list');
    atmEl.innerHTML = DATA.atmosphere
      .map((item) => `
        <article class="expand-card mini-expand-card" data-section="scrapbook" data-card-id="${escapeHtml(item.id)}" data-books="book-1 book-2 book-3 book-4" data-expanded="false" data-search-text="${escapeHtml((item.place + ' ' + item.short + ' ' + item.detail).toLowerCase())}">
          <button type="button" class="expand-trigger" aria-expanded="false">
            <div class="mini-row-head">
              <div class="mini-row-left">
                <img class="mini-photo-thumb" src="${escapeHtml(item.image)}" alt="${escapeHtml(item.place)}" loading="lazy" />
                <div>
                  <div class="mini-title-row">
                    <span class="atm-badge-icon" aria-hidden="true">${getAtmosphereSvg(item.icon)}</span>
                    <span class="mini-title">${escapeHtml(item.place)}</span>
                  </div>
                  <div class="mini-era">${escapeHtml(item.era)}</div>
                </div>
              </div>
              ${makeToggleAction('Подробнее', 'Свернуть', false)}
            </div>
            <p class="mini-short">${escapeHtml(item.short)}</p>
          </button>
          <div class="expand-body">
            <div class="expand-body-inner">
              <div class="mini-expanded-split">
                <figure class="card-inset-photo small-inset">
                  <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.imageCaption)}" loading="lazy" />
                  <figcaption>${escapeHtml(item.imageCaption)}</figcaption>
                </figure>
                <p class="note-comment">${escapeHtml(item.detail)}</p>
              </div>
            </div>
          </div>
        </article>
      `)
      .join('');

    const themesEl = document.getElementById('themes-list');
    themesEl.innerHTML = DATA.themesAndReasons
      .map((item) => `
        <article class="expand-card mini-expand-card" data-section="scrapbook" data-card-id="${escapeHtml(item.id)}" data-books="book-1 book-2 book-3 book-4" data-expanded="false" data-search-text="${escapeHtml((item.title + ' ' + item.short + ' ' + item.detail).toLowerCase())}">
          <button type="button" class="expand-trigger" aria-expanded="false">
            <div class="mini-row-head">
              <div class="mini-row-left">
                <img class="mini-photo-thumb" src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" loading="lazy" />
                <div class="mini-title">${escapeHtml(item.title)}</div>
              </div>
              ${makeToggleAction('Раскрыть', 'Свернуть', false)}
            </div>
            <p class="mini-short">${escapeHtml(item.short)}</p>
          </button>
          <div class="expand-body">
            <div class="expand-body-inner">
              <div class="mini-expanded-split">
                <figure class="card-inset-photo small-inset">
                  <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.imageCaption)}" loading="lazy" />
                  <figcaption>${escapeHtml(item.imageCaption)}</figcaption>
                </figure>
                <p class="note-comment">${escapeHtml(item.detail)}</p>
              </div>
            </div>
          </div>
        </article>
      `)
      .join('');
  }

  // --- Рендер реальных прототипов и автора с архивными портретами ---
  function renderHistoricalFigures() {
    const container = document.getElementById('history-grid');
    container.innerHTML = DATA.historicalFigures
      .map((fig) => {
        const cls = fig.isAuthor ? 'expand-card history-card author-featured' : 'expand-card history-card';
        const isOpen = Boolean(fig.isAuthor);
        return `
          <article class="${cls}" data-section="history" data-card-id="${escapeHtml(fig.id)}" data-books="${escapeHtml(fig.books.join(' '))}" data-expanded="${isOpen}" data-search-text="${escapeHtml((fig.name + ' ' + fig.role + ' ' + fig.short + ' ' + fig.detail).toLowerCase())}">
            <button type="button" class="expand-trigger" aria-expanded="${isOpen}">
              <div class="history-head">
                <span class="book-spine-tag">${escapeHtml(fig.eraTag)}</span>
                <span class="book-years-stamp">${escapeHtml(fig.years)}</span>
              </div>
              <div class="history-profile-row">
                <figure class="history-photo-frame">
                  <img src="${escapeHtml(fig.image)}" alt="${escapeHtml(fig.imageCaption)}" loading="lazy" />
                </figure>
                <div class="history-profile-info">
                  <h3 class="history-name">${escapeHtml(fig.name)}</h3>
                  <div class="char-role">${escapeHtml(fig.role)}</div>
                  <p class="char-short">${escapeHtml(fig.short)}</p>
                </div>
              </div>
              <div class="card-toggle-bar">
                <span>${fig.isAuthor ? 'Об авторе и прототипе саги' : 'Историческая справка'}</span>
                ${makeToggleAction('Открыть справку', 'Свернуть справку', isOpen)}
              </div>
            </button>
            <div class="expand-body">
              <div class="expand-body-inner">
                <p class="note-comment"><strong>${escapeHtml(fig.imageCaption)}.</strong> ${escapeHtml(fig.detail)}</p>
              </div>
            </div>
          </article>
        `;
      })
      .join('');
  }

  // --- Рендер хроники с фото в заголовке и внутри карточки ---
  function renderTimeline() {
    const container = document.getElementById('timeline-list');
    container.innerHTML = DATA.timeline
      .map((item, idx) => {
        const isOpen = idx === 0;
        const bodyHtml = `
          <div class="timeline-expanded-layout">
            <figure class="card-inset-photo timeline-inset">
              <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.imageCaption)}" loading="lazy" />
              <figcaption>${escapeHtml(item.imageCaption)}</figcaption>
            </figure>
            <div class="timeline-split">
              <div class="split-box world-box">
                <h5>В стране и мире</h5>
                <p>${escapeHtml(item.world)}</p>
              </div>
              <div class="split-box family-box">
                <h5>В семье Берг и Гинзбург</h5>
                <p>${escapeHtml(item.family)}</p>
              </div>
            </div>
          </div>
        `;
        const wrappedBody =
          item.bookId === 'book-3' || item.bookId === 'book-4'
            ? wrapSpoilerBlock(bodyHtml, `хроника 3–4 томов (${item.year}).`)
            : bodyHtml;

        return `
          <article class="expand-card timeline-card" data-section="timeline" data-card-id="tl-${idx}" data-books="${escapeHtml(item.bookId)}" data-expanded="${isOpen}" data-search-text="${escapeHtml((item.year + ' ' + item.title + ' ' + item.world + ' ' + item.family).toLowerCase())}">
            <span class="timeline-dot" aria-hidden="true"></span>
            <button type="button" class="expand-trigger" aria-expanded="${isOpen}">
              <div class="timeline-head-row">
                <img class="timeline-thumb" src="${escapeHtml(item.image)}" alt="${escapeHtml(item.imageCaption)}" loading="lazy" />
                <span class="timeline-year">${escapeHtml(item.year)}</span>
                <span class="timeline-title">${escapeHtml(item.title)}</span>
                ${makeToggleAction('Сравнить веху', 'Свернуть веху', isOpen)}
              </div>
            </button>
            <div class="expand-body">
              <div class="expand-body-inner">${wrappedBody}</div>
            </div>
          </article>
        `;
      })
      .join('');
  }

  // --- Управление раскрытием карточек ---
  function setCardExpanded(card, expanded) {
    if (!card) return;
    card.setAttribute('data-expanded', String(expanded));
    const trigger = card.querySelector(':scope > .expand-trigger');
    if (trigger) {
      trigger.setAttribute('aria-expanded', String(expanded));
      const actionText = trigger.querySelector('.action-text');
      if (actionText) {
        const openLbl = actionText.dataset.openLabel || 'Открыть';
        const closeLbl = actionText.dataset.closeLabel || 'Свернуть';
        actionText.textContent = expanded ? closeLbl : openLbl;
      }
    }
  }

  const SECTION_LABELS = {
    books: ['Раскрыть все 4 тома', 'Свернуть все 4 тома'],
    characters: ['Раскрыть все личные дела', 'Свернуть все личные дела'],
    history: ['Раскрыть все исторические справки', 'Свернуть все исторические справки'],
    timeline: ['Раскрыть всю хронику', 'Свернуть всю хронику']
  };

  function syncSectionToggleBtn(sec, expanded) {
    const btn = document.querySelector(`[data-section-toggle="${sec}"]`);
    if (!btn || !SECTION_LABELS[sec]) return;
    btn.setAttribute('data-state', expanded ? 'open' : 'closed');
    btn.textContent = expanded ? SECTION_LABELS[sec][1] : SECTION_LABELS[sec][0];
  }

  function setAllExpanded(expanded, sectionFilter = null) {
    const selector = sectionFilter
      ? `.expand-card[data-section="${sectionFilter}"]`
      : '.expand-card';
    document.querySelectorAll(selector).forEach((card) => {
      if (!card.classList.contains('hidden')) {
        setCardExpanded(card, expanded);
      }
    });
    if (sectionFilter) {
      syncSectionToggleBtn(sectionFilter, expanded);
    } else {
      Object.keys(SECTION_LABELS).forEach((sec) => syncSectionToggleBtn(sec, expanded));
    }
  }

  // --- Фильтрация и поиск ---
  function applyFilters() {
    const q = state.searchQuery.trim().toLowerCase();
    const book = state.bookFilter;
    const allCards = document.querySelectorAll('.expand-card');
    let visibleCount = 0;

    allCards.forEach((card) => {
      const booksAttr = (card.getAttribute('data-books') || '').split(/\s+/);
      const textAttr = card.getAttribute('data-search-text') || card.textContent.toLowerCase();
      const matchesBook = book === 'all' || booksAttr.includes(book);
      const matchesQuery = !q || textAttr.includes(q);
      const visible = matchesBook && matchesQuery;
      card.classList.toggle('hidden', !visible);
      if (visible) {
        visibleCount++;
        if (q && visibleCount <= 5) {
          setCardExpanded(card, true);
        }
      }
    });

    const banner = document.getElementById('filter-banner');
    const bannerText = document.getElementById('filter-banner-text');
    if (book !== 'all' || q) {
      const bookTitles = {
        'book-1': 'Том I · Семья Берг',
        'book-2': 'Том II · Чаша страдания',
        'book-3': 'Том III · Крушение надежд',
        'book-4': 'Том IV · Это Америка'
      };
      const parts = [];
      if (book !== 'all') parts.push(`фильтр: «${bookTitles[book]}»`);
      if (q) parts.push(`поиск: «${state.searchQuery.trim()}»`);
      bannerText.textContent =
        visibleCount > 0
          ? `Активен ${parts.join(', ')} — найдено карточек: ${visibleCount}`
          : `По запросу (${parts.join(', ')}) ничего не найдено. Попробуйте «Рыбинск», «Илизаров», «Освенцим» или сбросьте фильтр.`;
      banner.classList.remove('hidden');
    } else {
      banner.classList.add('hidden');
    }
  }

  function applySpoilerMode() {
    document.querySelectorAll('.spoiler-block').forEach((block) => {
      const revealed = block.getAttribute('data-revealed') === 'true';
      const hide = state.spoilerSafe && !revealed;
      const realContent = block.querySelector('.spoiler-real-content');
      const shield = block.querySelector('.spoiler-shield');
      if (realContent) realContent.classList.toggle('hidden', hide);
      if (shield) shield.classList.toggle('hidden', !hide);
    });
  }

  function jumpToCharacter(charId) {
    const targetCard = document.getElementById(`char-${charId}`);
    if (!targetCard) return;
    if (targetCard.classList.contains('hidden')) {
      state.bookFilter = 'all';
      state.searchQuery = '';
      document.getElementById('saga-search').value = '';
      document.querySelectorAll('.pill-btn').forEach((b) =>
        b.classList.toggle('active', b.dataset.bookFilter === 'all')
      );
      applyFilters();
    }
    setCardExpanded(targetCard, true);
    targetCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
    targetCard.classList.remove('flash-focus');
    void targetCard.offsetWidth;
    targetCard.classList.add('flash-focus');
  }

  let activeTreeKey = null;

  function clearTreeSelection() {
    activeTreeKey = null;
    document.querySelectorAll('[data-tree-char], [data-tree-union]').forEach((el) =>
      el.classList.remove('active-tree-node')
    );
    const box = document.getElementById('tree-inline-dossier');
    if (box) box.setAttribute('data-open', 'false');
  }

  function showTreeCharacter(charId, triggerEl) {
    const key = 'char:' + charId;
    if (activeTreeKey === key) {
      clearTreeSelection();
      return;
    }
    const ch = DATA.characters.find((x) => x.id === charId);
    const box = document.getElementById('tree-inline-dossier');
    const content = document.getElementById('tree-inline-content');
    if (!ch || !box || !content) return;

    activeTreeKey = key;
    document.querySelectorAll('[data-tree-char], [data-tree-union]').forEach((el) =>
      el.classList.remove('active-tree-node')
    );
    if (triggerEl && triggerEl.classList.contains('tree-node')) {
      triggerEl.classList.add('active-tree-node');
    }

    const laterPart = ch.laterStory
      ? wrapSpoilerBlock(
          `<p class="note-comment" style="margin-top:8px;"><strong>В III–IV томах:</strong> ${escapeHtml(ch.laterStory)}</p>`,
          `дальнейшая судьба героя в III–IV томах.`
        )
      : '';

    content.innerHTML = `
      <div class="tree-inline-box">
        <div class="tree-inline-photos">
          <figure class="tree-inline-photo">
            <img src="${escapeHtml(ch.portrait)}" alt="${escapeHtml(ch.name)}" />
          </figure>
        </div>
        <div>
          <div class="tree-inline-head">
            <div>
              <span class="char-branch-pill">${escapeHtml(ch.branchLabel)} · ${escapeHtml(ch.years)}</span>
              <h4>${escapeHtml(ch.name)} <small style="font-weight:400;font-style:italic;color:#785921;">(${escapeHtml(ch.birthName)})</small></h4>
            </div>
            <button type="button" class="tree-inline-close" id="close-tree-dossier">Свернуть ✕</button>
          </div>
          <p class="note-comment">${escapeHtml(ch.fullStory.join(' '))}</p>
          ${laterPart}
          <div class="tree-inline-actions">
            <button type="button" class="tree-jump-full-btn" data-jump-char="${escapeHtml(ch.id)}">Перейти к полному досье и фото эпохи ↓</button>
          </div>
        </div>
      </div>
    `;
    applySpoilerMode();
    box.setAttribute('data-open', 'true');
  }

  function showTreeUnion(unionId, triggerEl) {
    const key = 'union:' + unionId;
    if (activeTreeKey === key) {
      clearTreeSelection();
      return;
    }
    const unions = {
      'pavel-avgusta': {
        title: 'Поздний союз: Павел Берг и Августа',
        tag: 'III–IV тома · Москва',
        text: 'После ухода из жизни Семёна Гинзбурга и Марии Берг в третьем томе («Августа и Павел») два овдовевших друга находят друг в друге тихую гавань. В четвёртом томе они вместе остаются в Москве, провожают детей в Америку и хранят память обеих ветвей семьи.',
        char1: 'pavel',
        label1: 'Дело Павла Берга ↓',
        char2: 'avgusta',
        label2: 'Дело Августы ↓'
      },
      'lilya-alesha': {
        title: 'Сквозной союз: Лиля Берг и Алёша Гинзбург',
        tag: 'III–IV тома · Москва → Нью-Йорк',
        text: 'Дочь Павла и сын Семёна сближаются после возвращения Лили из Албании. Алёша становится отцом для маленького Лёшки, а когда КГБ высылает поэта, Лиля подаёт на эмиграцию. В Нью-Йорке они вместе начинают жизнь с нуля: она подтверждает врачебный диплом, он пишет роман «Еврейская сага».',
        char1: 'lilya',
        label1: 'Дело Лили Берг ↓',
        char2: 'alesha',
        label2: 'Дело Алёши Гинзбурга ↓'
      }
    };
    const u = unions[unionId];
    const box = document.getElementById('tree-inline-dossier');
    const content = document.getElementById('tree-inline-content');
    if (!u || !box || !content) return;

    const p1 = DATA.characters.find((x) => x.id === u.char1);
    const p2 = DATA.characters.find((x) => x.id === u.char2);
    activeTreeKey = key;
    document.querySelectorAll('[data-tree-char], [data-tree-union]').forEach((el) =>
      el.classList.remove('active-tree-node')
    );
    if (triggerEl) triggerEl.classList.add('active-tree-node');

    const unionBody = wrapSpoilerBlock(
      `<p class="note-comment">${escapeHtml(u.text)}</p>`,
      `описание союза из III–IV томов.`
    );

    content.innerHTML = `
      <div class="tree-inline-box">
        <div class="tree-inline-photos dual-photos">
          <figure class="tree-inline-photo">
            <img src="${escapeHtml(p1 ? p1.portrait : '')}" alt="${escapeHtml(p1 ? p1.name : '')}" />
          </figure>
          <figure class="tree-inline-photo">
            <img src="${escapeHtml(p2 ? p2.portrait : '')}" alt="${escapeHtml(p2 ? p2.name : '')}" />
          </figure>
        </div>
        <div>
          <div class="tree-inline-head">
            <div>
              <span class="char-branch-pill">${escapeHtml(u.tag)}</span>
              <h4>${escapeHtml(u.title)}</h4>
            </div>
            <button type="button" class="tree-inline-close" id="close-tree-dossier">Свернуть ✕</button>
          </div>
          ${unionBody}
          <div class="tree-inline-actions">
            <button type="button" class="tree-jump-full-btn" data-jump-char="${escapeHtml(u.char1)}">${escapeHtml(u.label1)}</button>
            <button type="button" class="tree-jump-full-btn" data-jump-char="${escapeHtml(u.char2)}">${escapeHtml(u.label2)}</button>
          </div>
        </div>
      </div>
    `;
    applySpoilerMode();
    box.setAttribute('data-open', 'true');
  }

  function init() {
    renderBooks();
    renderCharacters();
    renderScrapbookPanels();
    renderHistoricalFigures();
    renderTimeline();
    applySpoilerMode();

    document.addEventListener('click', (e) => {
      const revealBtn = e.target.closest('.spoiler-reveal-btn');
      if (revealBtn) {
        e.stopPropagation();
        const block = revealBtn.closest('.spoiler-block');
        if (block) {
          block.setAttribute('data-revealed', 'true');
          applySpoilerMode();
        }
        return;
      }

      const closeTreeBtn = e.target.closest('#close-tree-dossier');
      if (closeTreeBtn) {
        e.stopPropagation();
        clearTreeSelection();
        return;
      }

      const treeCharBtn = e.target.closest('[data-tree-char]');
      if (treeCharBtn) {
        e.stopPropagation();
        showTreeCharacter(treeCharBtn.getAttribute('data-tree-char'), treeCharBtn);
        return;
      }

      const treeUnionBtn = e.target.closest('[data-tree-union]');
      if (treeUnionBtn) {
        e.stopPropagation();
        showTreeUnion(treeUnionBtn.getAttribute('data-tree-union'), treeUnionBtn);
        return;
      }

      const jumpBtn = e.target.closest('[data-jump-char]');
      if (jumpBtn) {
        e.stopPropagation();
        jumpToCharacter(jumpBtn.getAttribute('data-jump-char'));
        return;
      }

      const trigger = e.target.closest('.expand-trigger');
      if (trigger) {
        const card = trigger.closest('.expand-card');
        if (card) {
          const currentlyOpen = card.getAttribute('data-expanded') === 'true';
          setCardExpanded(card, !currentlyOpen);
        }
        return;
      }

      const sectionBtn = e.target.closest('[data-section-toggle]');
      if (sectionBtn) {
        const sec = sectionBtn.getAttribute('data-section-toggle');
        const willExpand = sectionBtn.getAttribute('data-state') !== 'open';
        setAllExpanded(willExpand, sec);
      }
    });

    document.querySelectorAll('.pill-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.bookFilter = btn.dataset.bookFilter;
        document.querySelectorAll('.pill-btn').forEach((b) =>
          b.classList.toggle('active', b === btn)
        );
        applyFilters();
      });
    });

    const searchInput = document.getElementById('saga-search');
    searchInput.addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      applyFilters();
    });

    document.getElementById('reset-filters-btn').addEventListener('click', () => {
      state.bookFilter = 'all';
      state.searchQuery = '';
      searchInput.value = '';
      document.querySelectorAll('.pill-btn').forEach((b) =>
        b.classList.toggle('active', b.dataset.bookFilter === 'all')
      );
      applyFilters();
    });

    const toggleAllBtn = document.getElementById('toggle-all-btn');
    function syncGlobalExpandBtn(expanded) {
      state.allExpanded = expanded;
      toggleAllBtn.setAttribute('data-expanded', String(expanded));
      toggleAllBtn.querySelector('.ctrl-label').textContent = expanded
        ? 'Свернуть всё'
        : 'Раскрыть всё';
    }

    toggleAllBtn.addEventListener('click', () => {
      const next = !state.allExpanded;
      setAllExpanded(next);
      syncGlobalExpandBtn(next);
    });

    document.getElementById('footer-expand-btn').addEventListener('click', () => {
      setAllExpanded(true);
      syncGlobalExpandBtn(true);
    });

    document.getElementById('footer-collapse-btn').addEventListener('click', () => {
      setAllExpanded(false);
      syncGlobalExpandBtn(false);
    });

    const spoilerBtn = document.getElementById('spoiler-toggle-btn');
    spoilerBtn.addEventListener('click', () => {
      state.spoilerSafe = !state.spoilerSafe;
      spoilerBtn.setAttribute('aria-pressed', String(state.spoilerSafe));
      if (!state.spoilerSafe) {
        document.querySelectorAll('.spoiler-block').forEach((b) =>
          b.setAttribute('data-revealed', 'false')
        );
      }
      applySpoilerMode();
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})();
