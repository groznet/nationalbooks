(() => {
  const API_POSTS = 'https://jsonplaceholder.typicode.com/posts';
  const API_COMMENTS = 'https://jsonplaceholder.typicode.com/comments';

  const state = {
    posts: [],
    commentsCountByPost: {},
    filtered: [],
    currentPage: 1,
    perPage: 24,
    sort: 'title-asc',
    query: ''
  };

  const els = {
    grid: document.getElementById('catalog-grid'),
    skeletonTpl: document.getElementById('skeleton-template'),
    error: document.getElementById('catalog-error'),
    empty: document.getElementById('empty-state'),
    count: document.getElementById('results-count'),
    pagination: document.getElementById('pagination'),
    search: document.getElementById('search'),
    sort: document.getElementById('sort'),
    perPage: document.getElementById('perPage')
  };

  function renderSkeletons(count) {
    if (!els.grid || !els.skeletonTpl) return;
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i++) frag.appendChild(els.skeletonTpl.content.cloneNode(true));
    els.grid.appendChild(frag);
  }

  function createBookCard(post, commentsCount) {
    const card = document.createElement('article');
    card.className = 'group overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900';

    const cover = document.createElement('div');
    cover.className = 'relative h-32 w-full bg-gradient-to-br from-brand-200/40 via-brand-100/30 to-white dark:from-brand-700/20 dark:via-slate-800/30 dark:to-slate-900';
    cover.innerHTML = '<div class="absolute right-3 top-3 rounded bg-white/80 px-2 py-0.5 text-xs text-slate-700 shadow-sm ring-1 ring-slate-200/60 backdrop-blur dark:bg-slate-900/60 dark:text-slate-300 dark:ring-slate-800/60">ID ' + post.id + '</div>';
    card.appendChild(cover);

    const body = document.createElement('div');
    body.className = 'p-4';
    const title = document.createElement('h3');
    title.className = 'line-clamp-2 text-base font-semibold text-slate-900 group-hover:text-brand-700 dark:text-slate-100';
    title.textContent = post.title;
    const desc = document.createElement('p');
    desc.className = 'mt-2 line-clamp-3 text-sm text-slate-600 dark:text-slate-400';
    desc.textContent = post.body;
    const meta = document.createElement('div');
    meta.className = 'mt-3 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400';
    meta.innerHTML = `<span>Отзывы: <strong>${commentsCount}</strong></span><span>Автор #${post.userId}</span>`;
    const cta = document.createElement('a');
    cta.href = '/service/' + post.id;
    cta.className = 'mt-4 inline-flex items-center rounded-md bg-brand-600 px-3 py-2 text-sm font-semibold text-white hover:bg-brand-700';
    cta.textContent = 'Подробнее';
    body.appendChild(title); body.appendChild(desc); body.appendChild(meta); body.appendChild(cta);
    card.appendChild(body);
    return card;
  }

  function applyFilters() {
    const q = state.query.trim().toLowerCase();
    let list = state.posts;
    if (q) {
      list = list.filter(p => (p.title && p.title.toLowerCase().includes(q)) || (p.body && p.body.toLowerCase().includes(q)));
    }
    // Sorting
    const getCount = (id) => state.commentsCountByPost[id] || 0;
    switch (state.sort) {
      case 'title-desc':
        list = [...list].sort((a, b) => b.title.localeCompare(a.title));
        break;
      case 'comments-desc':
        list = [...list].sort((a, b) => getCount(b.id) - getCount(a.id));
        break;
      case 'comments-asc':
        list = [...list].sort((a, b) => getCount(a.id) - getCount(b.id));
        break;
      case 'title-asc':
      default:
        list = [...list].sort((a, b) => a.title.localeCompare(b.title));
    }
    state.filtered = list;
  }

  function renderPage() {
    if (!els.grid) return;
    const total = state.filtered.length;
    els.count.textContent = String(total);
    const pages = Math.max(1, Math.ceil(total / state.perPage));
    if (state.currentPage > pages) state.currentPage = pages;
    const start = (state.currentPage - 1) * state.perPage;
    const slice = state.filtered.slice(start, start + state.perPage);

    els.grid.innerHTML = '';
    if (slice.length === 0) {
      els.empty.classList.remove('hidden');
    } else {
      els.empty.classList.add('hidden');
      const frag = document.createDocumentFragment();
      slice.forEach(p => frag.appendChild(createBookCard(p, state.commentsCountByPost[p.id] || 0)));
      els.grid.appendChild(frag);
    }
    renderPagination(pages);
  }

  function renderPagination(pages) {
    if (!els.pagination) return;
    const btn = (label, page, disabled = false, current = false) => {
      const a = document.createElement('button');
      a.type = 'button';
      a.dataset.page = String(page);
      a.textContent = label;
      a.disabled = disabled;
      a.className = 'min-w-9 rounded-md border px-3 py-1.5 text-sm ' +
        (current ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200');
      return a;
    };
    const frag = document.createDocumentFragment();
    const prev = btn('Назад', Math.max(1, state.currentPage - 1), state.currentPage === 1);
    frag.appendChild(prev);
    for (let p = 1; p <= pages; p++) {
      const isCurrent = p === state.currentPage;
      frag.appendChild(btn(String(p), p, false, isCurrent));
    }
    const next = btn('Вперёд', Math.min(pages, state.currentPage + 1), state.currentPage === pages);
    frag.appendChild(next);
    els.pagination.innerHTML = '';
    els.pagination.appendChild(frag);
  }

  function attachEvents() {
    // Debounce search
    let t;
    els.search.addEventListener('input', (e) => {
      clearTimeout(t);
      t = setTimeout(() => {
        state.query = e.target.value;
        state.currentPage = 1;
        applyFilters();
        renderPage();
      }, 200);
    });
    els.sort.addEventListener('change', (e) => {
      state.sort = e.target.value;
      state.currentPage = 1;
      applyFilters();
      renderPage();
    });
    els.perPage.addEventListener('change', (e) => {
      state.perPage = parseInt(e.target.value, 10) || 24;
      state.currentPage = 1;
      renderPage();
    });
    els.pagination.addEventListener('click', (e) => {
      const target = e.target;
      if (target && target.dataset && target.dataset.page) {
        const nextPage = parseInt(target.dataset.page, 10);
        if (!Number.isNaN(nextPage)) {
          state.currentPage = nextPage;
          renderPage();
        }
      }
    });
  }

  async function loadData() {
    renderSkeletons(12);
    try {
      const [postsRes, commentsRes] = await Promise.all([
        fetch(API_POSTS),
        fetch(API_COMMENTS)
      ]);
      if (!postsRes.ok || !commentsRes.ok) throw new Error('Ошибка загрузки данных');
      const posts = await postsRes.json();
      const comments = await commentsRes.json();
      state.posts = posts;
      state.commentsCountByPost = comments.reduce((acc, c) => {
        acc[c.postId] = (acc[c.postId] || 0) + 1;
        return acc;
      }, {});
      applyFilters();
      renderPage();
    } catch (err) {
      console.error(err);
      els.grid.innerHTML = '';
      els.error.textContent = 'Не удалось загрузить каталог. Попробуйте обновить страницу.';
      els.error.classList.remove('hidden');
    }
  }

  function init() {
    attachEvents();
    loadData();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

