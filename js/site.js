(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const semMovimento = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tocar = (v) => v.play().catch(() => {});

  /* menu no celular */
  const menuBtn = $('.menu-btn'), menu = $('#menu');
  const abrirMenu = (abrir) => { menu.classList.toggle('aberto', abrir); menuBtn.setAttribute('aria-expanded', abrir); };
  menuBtn.addEventListener('click', () => abrirMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', (e) => e.target.closest('a') && abrirMenu(false));
  addEventListener('keydown', (e) => e.key === 'Escape' && abrirMenu(false));

  /* bancada: projetos em destaque */
  const PALCO = {
    lastline: { video: 'lastline', capa: 'lastline-capa', texto: 'Gravação do site do LastLine, com os modos, o arsenal e os veículos em 3D.', link: 'https://lastline.app.br', rotulo: 'Abrir o LastLine' },
    montacerto: { video: 'montacerto', capa: 'montacerto-capa', texto: 'Seis respostas e o MontaCerto entrega a montagem completa, com preço.', link: 'https://montacerto.app.br', rotulo: 'Abrir o MontaCerto' },
    leverec: { img: 'leverec', alt: 'Tela do gravador LeveRec', texto: 'Um arquivo só, que grava a tela sem instalar nada.', link: '#baixar', rotulo: 'Baixar o LeveRec' },
    dino: { img: 'dino', alt: 'O robô bípede D.I.N.O. visto de três ângulos', texto: 'Robô bípede montado e programado do zero.', link: '#robotica', rotulo: 'Ver a robótica' },
  };
  const video = $('#palco-video'), foto = $('#palco-img'), pausar = $('#pausar'), abas = $$('[data-aba]');
  let pausadoPelaPessoa = semMovimento, palcoVisivel = false;
  const rotuloPausa = () => { pausar.textContent = video.paused ? 'Tocar vídeo' : 'Pausar vídeo'; };
  video.addEventListener('play', rotuloPausa);
  video.addEventListener('pause', rotuloPausa);
  pausar.addEventListener('click', () => {
    pausadoPelaPessoa = !video.paused;
    video.paused ? tocar(video) : video.pause();
  });

  function mostrar(aba) {
    const p = PALCO[aba.dataset.aba];
    abas.forEach((a) => { a.setAttribute('aria-selected', a === aba); a.tabIndex = a === aba ? 0 : -1; });
    $('#palco').setAttribute('aria-labelledby', aba.id);
    video.hidden = pausar.hidden = !p.video;
    foto.hidden = !p.img;
    if (p.video) {
      video.poster = `assets/img/${p.capa}.webp`;
      video.src = `assets/video/${p.video}.mp4`;
      if (!pausadoPelaPessoa) tocar(video);
      rotuloPausa();
    } else {
      video.pause();
      foto.src = `assets/img/${p.img}.webp`;
      foto.alt = p.alt;
    }
    $('#palco-texto').textContent = p.texto;
    const link = $('#palco-link');
    link.href = p.link;
    link.textContent = p.rotulo;
    const externo = p.link.startsWith('http');
    externo ? link.setAttribute('target', '_blank') : link.removeAttribute('target');
  }
  abas.forEach((aba, i) => {
    aba.addEventListener('click', () => mostrar(aba));
    aba.addEventListener('keydown', (e) => {
      const passo = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!passo) return;
      const proxima = abas[(i + passo + abas.length) % abas.length];
      proxima.focus();
      mostrar(proxima);
    });
  });

  /* vídeos só tocam quando estão na tela */
  rotuloPausa();
  const olho = new IntersectionObserver((itens) => itens.forEach(({ target, isIntersecting }) => {
    if (target === video) palcoVisivel = isIntersecting;
    if (!isIntersecting) return target.pause();
    if (semMovimento || target.hidden) return;
    if (target === video && pausadoPelaPessoa) return;
    tocar(target);
  }), { threshold: 0.35 });
  [video, ...$$('video.auto')].forEach((v) => olho.observe(v));

  /* listas de jogos e programas */
  const el = (tag, attrs = {}, ...filhos) => {
    const n = Object.assign(document.createElement(tag), attrs);
    n.append(...filhos);
    return n;
  };
  const cartao = (p) => {
    const link = el('a', { href: `https://gahsouzadev.github.io/${p.repo}/`, target: '_blank', rel: 'noopener' });
    if (p.img) link.append(el('img', { src: `assets/img/${p.img}.webp`, alt: '', loading: 'lazy', width: 800, height: 500 }));
    link.append(el('h3', { textContent: p.nome }), el('p', { textContent: p.texto }));
    return el('li', { className: p.img ? '' : 'so-texto' }, link);
  };
  $('#lista-jogos').append(...JOGOS.map(cartao));

  const lista = $('#lista-programas'), filtros = $('#filtros');
  const areas = ['Tudo', ...new Set(PROGRAMAS.map((p) => p.area))];
  const filtrar = (area) => {
    lista.replaceChildren(...PROGRAMAS.filter((p) => area === 'Tudo' || p.area === area).map(cartao));
    $$('button', filtros).forEach((b) => b.setAttribute('aria-pressed', b.textContent === area));
  };
  filtros.append(...areas.map((a) => el('button', { type: 'button', textContent: a, onclick: () => filtrar(a) })));
  filtrar('Tudo');

  /* ampliar imagens */
  const zoom = $('#zoom');
  $$('[data-ampliar]').forEach((b) => b.addEventListener('click', () => {
    const img = $('img', zoom);
    img.src = b.dataset.ampliar;
    img.alt = $('img', b).alt;
    zoom.showModal();
  }));
  zoom.addEventListener('click', (e) => e.target === zoom && zoom.close());

  /* YouTube só carrega quando a pessoa pede */
  $$('[data-yt]').forEach((b) => b.addEventListener('click', () => {
    b.replaceWith(el('iframe', {
      className: 'video-yt', title: 'Controle Universal V-1.0', allowFullscreen: true,
      allow: 'autoplay; encrypted-media; picture-in-picture',
      src: `https://www.youtube-nocookie.com/embed/${b.dataset.yt}?autoplay=1`,
    }));
  }));

  /* copiar e-mail */
  const copiar = $('#copiar');
  copiar.addEventListener('click', async () => {
    const original = `Copiar ${copiar.dataset.email}`;
    try {
      await navigator.clipboard.writeText(copiar.dataset.email);
      copiar.textContent = 'E-mail copiado';
      setTimeout(() => { copiar.textContent = original; }, 2200);
    } catch {
      copiar.textContent = copiar.dataset.email;
    }
  });

  /* número de repositórios atualizado pelo GitHub (se falhar, fica o do HTML) */
  fetch('https://api.github.com/users/GahSouzaDev')
    .then((r) => (r.ok ? r.json() : null))
    .then((u) => { if (u?.public_repos) $('#n-repos').textContent = u.public_repos; })
    .catch(() => {});
})();
