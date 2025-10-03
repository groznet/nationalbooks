(() => {
  const API_POSTS = 'https://jsonplaceholder.typicode.com/posts';
  const API_COMMENTS = 'https://jsonplaceholder.typicode.com/comments';

  /**
   * Render skeleton cards while loading
   */
  function renderSkeletons(container, count) {
    const tpl = document.getElementById('skeleton-template');
    if (!tpl) return;
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
      const node = tpl.content.cloneNode(true);
      frag.appendChild(node);
    }
    container.appendChild(frag);
  }

  /**
   * Create a single book card element
   */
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

    body.appendChild(title);
    body.appendChild(desc);
    body.appendChild(meta);
    body.appendChild(cta);
    card.appendChild(body);

    return card;
  }

  async function loadBooks() {
    const grid = document.getElementById('books-grid');
    const errorEl = document.getElementById('books-error');
    if (!grid) return;

    renderSkeletons(grid, 8);

    try {
      const [postsRes, commentsRes] = await Promise.all([
        fetch(API_POSTS),
        fetch(API_COMMENTS)
      ]);
      if (!postsRes.ok || !commentsRes.ok) throw new Error('Ошибка загрузки данных');
      const posts = await postsRes.json();
      const comments = await commentsRes.json();

      // Build comments count by postId
      const postIdToCommentsCount = comments.reduce((acc, c) => {
        acc[c.postId] = (acc[c.postId] || 0) + 1;
        return acc;
      }, {});

      // Take first 12 as sample popular books
      const top = posts.slice(0, 12);

      // Clear skeletons
      grid.innerHTML = '';

      const frag = document.createDocumentFragment();
      top.forEach(p => {
        const count = postIdToCommentsCount[p.id] || 0;
        frag.appendChild(createBookCard(p, count));
      });
      grid.appendChild(frag);
    } catch (err) {
      console.error(err);
      if (errorEl) {
        errorEl.textContent = 'Не удалось загрузить книги. Попробуйте обновить страницу.';
        errorEl.classList.remove('hidden');
      }
    }
  }

  // Initialize when DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadBooks);
  } else {
    loadBooks();
  }
})();

