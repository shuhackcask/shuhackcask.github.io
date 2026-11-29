'use strict';

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const colors = {
  voice: ['#a790ff', '#6bcefa', '#ebc4ff'],
  memory: ['#76e9c8', '#61aef6', '#caf6ef'],
  pet: ['#eab0ef', '#a587ee', '#ffd1b7'],
  radar: ['#7abdfb', '#7df1d5', '#d0ddff'],
  game: ['#f0a3cf', '#9765eb', '#ffc49b'],
  plan: ['#baa6fa', '#7edadd', '#e2cffb']
};

function draw(container, motif, pointer = 0) {
  const canvas = container.querySelector('canvas');
  const {width, height} = canvas.getBoundingClientRect();
  if (width < 1 || height < 1) return;
  const scale = Math.min(devicePixelRatio || 1, 2);
  const pixelsWide = Math.round(width * scale);
  const pixelsHigh = Math.round(height * scale);
  if (canvas.width !== pixelsWide) canvas.width = pixelsWide;
  if (canvas.height !== pixelsHigh) canvas.height = pixelsHigh;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.clearRect(0, 0, width, height);
  ctx.lineWidth = 1;
  ctx.shadowBlur = 0;
  const [accent, secondary, light] = colors[motif];
  const cx = width / 2;
  const cy = height / 2;
  const unit = Math.min(width / 310, height / 137);
  const ring = (x, y, radius, fill, stroke) => {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.stroke(); }
  };
  const path = (points, stroke) => {
    ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.strokeStyle = stroke;
    ctx.stroke();
  };
  const box = (x, y, w, h, radius, fill, stroke) => {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.stroke(); }
  };

  ctx.fillStyle = '#ddceff20';
  const grid = Math.max(13, Math.round(17 * unit));
  for (let y = (height % grid) / 2; y < height; y += grid) {
    for (let x = (width % grid) / 2; x < width; x += grid) ctx.fillRect(x, y, 1, 1);
  }

  if (motif === 'voice') {
    const gradient = ctx.createLinearGradient(0, cy, width, cy);
    gradient.addColorStop(0, '#6bcefa00');
    gradient.addColorStop(.27, secondary);
    gradient.addColorStop(.56, accent);
    gradient.addColorStop(.78, light);
    gradient.addColorStop(1, '#ebc4ff00');
    path([[0, cy], [width, cy]], '#cec0fa25');
    for (let i = 0; i < 58; i++) {
      const n = i / 57;
      const amplitude = Math.sin(n * Math.PI) ** 1.35 * height * .34;
      const bar = amplitude * (.12 + .26 * Math.abs(Math.sin(i * 1.35 + pointer)));
      path([[n * width, cy - bar], [n * width, cy + bar]], '#d8c7ff38');
    }
    ctx.shadowColor = accent;
    ctx.shadowBlur = 15 * unit;
    for (let line = 0; line < 12; line++) {
      const points = Array.from({length: 115}, (_, i) => {
        const n = i / 114;
        const a = Math.sin(n * Math.PI) ** 1.65;
        const phase = n * 16 - line * .26 + pointer;
        const y = Math.sin(phase) * .28 + Math.sin(n * 29 + line * .34 - pointer * .4) * .12;
        return [n * width, cy + a * y * height];
      });
      ctx.lineWidth = line === 1 || line === 9 ? 1.45 : .65;
      ctx.globalAlpha = line === 1 || line === 9 ? .94 : .43;
      path(points, gradient);
    }
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
    ctx.lineWidth = 1;
    for (const x of [.13, .3, .65, .84]) ring(width * x, cy, 2.2 * unit, light);
    return;
  }

  if (motif === 'memory' || motif === 'radar') {
    const size = Math.min(height * .4, width * .23);
    const x = cx + pointer * 7 * unit;
    for (const radius of [.36, .70, 1, 1.26]) ring(x, cy, size * radius, null, `${accent}40`);
    path([[x - size * 1.6, cy], [x + size * 1.6, cy]], `${accent}36`);
    path([[x, cy - size * 1.2], [x, cy + size * 1.2]], `${accent}36`);
    const nodes = Array.from({length: 12}, (_, i) => {
      const angle = i * Math.PI / 6 + pointer * .12;
      const radius = [.69, 1, 1.25, .36][i % 4] * size;
      return [x + Math.cos(angle) * radius, cy + Math.sin(angle) * radius];
    });
    if (motif === 'radar') {
      const values = [.26, .57, .42, .64, .55, .77, .65, .89];
      const points = values.map((v, i) => [width * (.10 + i * .113), height * (.9 - .66 * v)]);
      ctx.beginPath();
      points.forEach(([px, py], i) => i ? ctx.lineTo(px, py) : ctx.moveTo(px, py));
      ctx.lineTo(points.at(-1)[0], height * .94);
      ctx.lineTo(points[0][0], height * .94);
      const area = ctx.createLinearGradient(0, height * .27, 0, height * .94);
      area.addColorStop(0, `${secondary}58`);
      area.addColorStop(1, `${secondary}00`);
      ctx.fillStyle = area;
      ctx.fill();
      ctx.lineWidth = 1.8;
      path(points, secondary);
      points.forEach(([px, py]) => ring(px, py, 2.25 * unit, light));
    } else {
      nodes.forEach((node, i) => {
        path([[x, cy], node, nodes[(i + 4) % 12]], `${secondary}64`);
        ring(...node, (i % 3 === 0 ? 3.8 : 2.1) * unit, i % 2 ? accent : secondary);
      });
      ctx.shadowColor = accent;
      ctx.shadowBlur = 20 * unit;
      ring(x, cy, 5.5 * unit, light);
    }
    return;
  }

  if (motif === 'pet') {
    const cat = [
      '0110000000110', '0121000001210', '0122100012210', '0122211122210',
      '0122222222210', '1222222222221', '1224222224221', '1222223222221',
      '1232233322321', '0122222222210', '0011111111100'
    ];
    const pixel = Math.min(height * .065, width * .049);
    const left = cx - 6.5 * pixel + pointer * 8 * unit;
    const top = cy - 5.5 * pixel;
    const palette = [null, '#e0a7eb', '#744c99', '#ffc4c9', '#fff4fc'];
    ctx.shadowColor = '#eab0ef70';
    ctx.shadowBlur = 22 * unit;
    cat.forEach((row, y) => [...row].forEach((value, x) => {
      if (value === '0') return;
      ctx.fillStyle = palette[value];
      ctx.fillRect(left + x * pixel, top + y * pixel, pixel + .25, pixel + .25);
    }));
    ctx.shadowBlur = 0;
    for (const [dx, dy] of [[-.31, .18], [.32, -.25], [.25, .25], [-.24, -.22]]) {
      const x = cx + width * dx;
      const y = cy + height * dy;
      path([[x - 4, y], [x + 4, y]], light);
      path([[x, y - 4], [x, y + 4]], light);
    }
    return;
  }

  if (motif === 'game') {
    const cell = Math.min(height * .19, width * .1);
    const values = [2, 4, 0, 2, 8, 16, 4, 0, 0, 8, 32, 2, 2, 0, 4, 8];
    box(cx - 2.17 * cell, cy - 2.17 * cell, 4.34 * cell, 4.34 * cell, 8, '#171126bb', `${accent}55`);
    values.forEach((value, i) => {
      const x = cx + (i % 4 - 2) * cell + 1.5;
      const y = cy + (Math.floor(i / 4) - 2) * cell + 1.5;
      box(x, y, cell - 3, cell - 3, 4, value ? `${value >= 16 ? light : accent}${value >= 16 ? 'a0' : '4d'}` : '#382a49', null);
      if (!value) return;
      ctx.fillStyle = value >= 16 ? '#2b1532' : '#fff0fb';
      ctx.font = `700 ${cell * .45}px system-ui`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(value, x + cell / 2 - 1.5, y + cell / 2 - 1.5);
    });
    return;
  }

  const nodes = [[-.30, .15], [-.10, -.21], [.10, .16], [.30, -.18]].map(([x, y]) => [cx + width * x, cy + height * y]);
  nodes.slice(0, -1).forEach(([x, y], i) => {
    const [nextX, nextY] = nodes[i + 1];
    const middle = (x + nextX) / 2;
    path([[x, y], [middle, y], [middle, nextY], [nextX, nextY]], `${secondary}9e`);
    ring(middle, nextY, 2.5 * unit, light);
  });
  nodes.forEach(([x, y], i) => {
    const w = Math.min(width * .14, 70);
    const tone = i % 2 ? secondary : accent;
    box(x - w / 2, y - w / 3, w, w * .67, 5, '#272238', `${tone}a0`);
    box(x - w * .29, y - w * .13, w * .18, w * .26, 2, `${tone}d0`, null);
    path([[x, y - w * .07], [x + w * .28, y - w * .07]], tone);
    path([[x, y + w * .08], [x + w * .2, y + w * .08]], `${tone}75`);
  });
}

const artworkObserver = new ResizeObserver(entries => {
  for (const {target} of entries) draw(target, target.dataset.artwork);
});

function registerArt(container, motif) {
  container.dataset.artwork = motif;
  draw(container, motif);
  artworkObserver.observe(container);
}

for (const artwork of document.querySelectorAll('[data-case-motif]')) registerArt(artwork, artwork.dataset.caseMotif);

const grid = document.querySelector('#project-grid');
if (grid) {
  const cards = [...grid.querySelectorAll('.project-card')];
  const projects = cards.map(card => ({
    card,
    cat: card.dataset.category,
    motif: card.dataset.motif,
    title: card.querySelector('h3').textContent,
    description: card.querySelector('p').textContent,
    tags: [...card.querySelectorAll('.tags li')].map(tag => tag.textContent),
    link: card.querySelector('.card-link').getAttribute('href')
  }));

  projects.forEach(project => registerArt(project.card.querySelector('.card-art'), project.motif));
  const filters = document.querySelectorAll('[data-filter]');
  for (const button of filters) button.addEventListener('click', () => {
    const category = button.dataset.filter;
    filters.forEach(filter => filter.setAttribute('aria-pressed', filter === button));
    let count = 0;
    for (const project of projects) {
      const visible = category === '全部' || project.cat === category;
      project.card.hidden = !visible;
      if (visible) count++;
    }
    document.querySelector('#results-count').textContent = `${count} 个作品`;
  });
  const views = document.querySelectorAll('[data-view]');
  for (const button of views) button.addEventListener('click', () => {
    views.forEach(view => view.setAttribute('aria-pressed', view === button));
    grid.classList.toggle('list-view', button.dataset.view === 'list');
  });

  const featured = JSON.parse(document.querySelector('#featured-data').textContent);
  const featureArt = document.querySelector('#feature-art');
  const featureLink = document.querySelector('#feature-link');
  const dots = [...document.querySelectorAll('[data-slide]')];
  let activeSlide = 0;
  function showSlide(i, animate = true) {
    activeSlide = (i + featured.length) % featured.length;
    const project = featured[activeSlide];
    featureLink.href = project.link;
    document.querySelector('#feature-title').textContent = project.title;
    document.querySelector('#feature-cat').textContent = project.cat;
    document.querySelector('#feature-count').textContent = `${String(activeSlide + 1).padStart(2, '0')} / ${String(featured.length).padStart(2, '0')}`;
    featureArt.className = `feature-art art-${project.motif}`;
    registerArt(featureArt, project.motif);
    dots.forEach((dot, index) => dot.setAttribute('aria-pressed', index === activeSlide));
    if (animate && !reducedMotion.matches) featureArt.animate([{opacity: .55}, {opacity: 1}], {duration: 250, easing: 'ease-out'});
  }
  dots.forEach((dot, i) => dot.addEventListener('click', () => showSlide(i)));
  document.querySelector('#feature-prev').addEventListener('click', () => showSlide(activeSlide - 1));
  document.querySelector('#feature-next').addEventListener('click', () => showSlide(activeSlide + 1));
  featureArt.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || reducedMotion.matches) return;
    const bounds = featureArt.getBoundingClientRect();
    draw(featureArt, featureArt.dataset.artwork, ((event.clientX - bounds.left) / bounds.width - .5) * 3.3);
  });
  featureArt.addEventListener('pointerleave', () => draw(featureArt, featureArt.dataset.artwork));
  showSlide(0, false);

  const search = document.querySelector('#search-dialog');
  const preview = document.querySelector('#preview-dialog');
  const input = document.querySelector('#search-input');
  const results = document.querySelector('#search-results');
  const previewArt = document.querySelector('#preview-art');
  function openPreview(project) {
    document.querySelector('#preview-title').textContent = project.title;
    document.querySelector('#preview-description').textContent = project.description;
    document.querySelector('#preview-link').href = project.link;
    const items = project.tags.map(tag => {
      const li = document.createElement('li');
      li.textContent = tag;
      return li;
    });
    document.querySelector('#preview-tags').replaceChildren(...items);
    previewArt.className = `preview-art art-${project.motif}`;
    preview.showModal();
    registerArt(previewArt, project.motif);
  }
  projects.forEach(project => project.card.querySelector('.card-preview').addEventListener('click', () => openPreview(project)));

  function updateSearch() {
    const terms = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const matches = projects.filter(({title, cat, description, tags}) => {
      const haystack = [title, cat, description, ...tags].join(' ').toLowerCase();
      return terms.every(term => haystack.includes(term));
    });
    document.querySelector('#search-status').textContent = matches.length ? `${matches.length} 个作品` : '没有匹配的作品';
    results.replaceChildren(...matches.map(project => {
      const li = document.createElement('li');
      const button = document.createElement('button');
      const category = document.createElement('span');
      button.type = 'button';
      button.textContent = project.title;
      category.textContent = project.cat;
      button.append(category);
      button.addEventListener('click', () => openPreview(project));
      li.append(button);
      return li;
    }));
    results.scrollTop = 0;
  }

  function openSearch() {
    if (preview.open) return;
    if (!search.open) search.showModal();
    input.focus();
  }
  document.querySelector('#open-search').addEventListener('click', openSearch);
  document.addEventListener('keydown', event => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      openSearch();
    }
  });
  input.addEventListener('input', updateSearch);
  search.addEventListener('keydown', event => {
    const matches = [...results.querySelectorAll('button')];
    const index = matches.indexOf(document.activeElement);
    if (!matches.length) return;
    if (document.activeElement === input && event.key === 'Enter') {
      event.preventDefault();
      matches[0].click();
    }
    if (['ArrowUp', 'ArrowDown'].includes(event.key) && (index >= 0 || document.activeElement === input)) {
      event.preventDefault();
      const next = event.key === 'ArrowDown' ? Math.min(index + 1, matches.length - 1) : index - 1;
      (matches[next] || input).focus();
    }
  });
  for (const dialog of [search, preview]) {
    dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    });
  }
  updateSearch();
}
