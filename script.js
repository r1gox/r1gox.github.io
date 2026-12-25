(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  // Selector de pantallas de la portada.
  const device = $('.device');
  const deviceImage = device ? $('img', device) : null;
  const pickButtons = $$('[data-pick]');
  pickButtons.forEach(button => {
    button.addEventListener('click', () => {
      if (!device || !deviceImage) return;
      device.dataset.d = button.dataset.pick || 'pc';
      deviceImage.src = button.dataset.src || deviceImage.src;
      deviceImage.alt = button.dataset.alt || '';
      pickButtons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    });
  });

  // Galería: usa exclusivamente el diálogo de capturas.
  const gallery = $('dialog[aria-label="Captura ampliada"]');
  const galleryImage = gallery ? $('img', gallery) : null;
  const previousButton = $('#prev');
  const nextButton = $('#next');
  const closeGalleryButton = $('#shut');
  let galleryItems = [];
  let galleryIndex = 0;
  let touchStartX = null;

  const showGalleryImage = index => {
    if (!galleryImage || !galleryItems.length) return;
    galleryIndex = (index + galleryItems.length) % galleryItems.length;
    const item = galleryItems[galleryIndex];
    const image = $('img', item);
    galleryImage.src = item.href;
    galleryImage.alt = image ? image.alt : '';
  };

  $$('.shot').forEach(anchor => {
    anchor.addEventListener('click', event => {
      event.preventDefault();
      if (!gallery || !galleryImage) return;
      galleryItems = $$('.shot', anchor.parentElement);
      showGalleryImage(galleryItems.indexOf(anchor));
      if (!gallery.open) gallery.showModal();
    });
  });

  if (previousButton) previousButton.addEventListener('click', () => showGalleryImage(galleryIndex - 1));
  if (nextButton) nextButton.addEventListener('click', () => showGalleryImage(galleryIndex + 1));
  if (closeGalleryButton && gallery) closeGalleryButton.addEventListener('click', () => gallery.close());
  if (gallery) {
    gallery.addEventListener('click', event => {
      if (event.target === gallery) gallery.close();
    });
    gallery.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft') showGalleryImage(galleryIndex - 1);
      if (event.key === 'ArrowRight') showGalleryImage(galleryIndex + 1);
    });
    gallery.addEventListener('touchstart', event => {
      touchStartX = event.touches.length ? event.touches[0].clientX : null;
    }, { passive: true });
    gallery.addEventListener('touchend', event => {
      if (touchStartX === null || !event.changedTouches.length) return;
      const delta = event.changedTouches[0].clientX - touchStartX;
      if (Math.abs(delta) > 50) showGalleryImage(galleryIndex + (delta < 0 ? 1 : -1));
      touchStartX = null;
    }, { passive: true });
  }

  // Año del pie de página.
  const year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  // Filtros de proyectos.
  const projectRows = $$('#proyectos .row');
  $$('[data-f]').forEach(button => {
    button.addEventListener('click', () => {
      $$('[data-f]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      projectRows.forEach(row => {
        row.hidden = button.dataset.f !== 'Todos' && row.dataset.p !== button.dataset.f;
      });
    });
  });

  // Imágenes que no estén disponibles.
  $$('.shot img').forEach(image => {
    image.addEventListener('error', () => image.parentElement.classList.add('missing'));
    if (image.complete && !image.naturalWidth && image.loading !== 'lazy') {
      image.parentElement.classList.add('missing');
    }
  });

  // Tema claro / oscuro.
  const root = document.documentElement;
  const themeButton = $('#theme');
  try {
    const savedTheme = localStorage.getItem('tema');
    if (savedTheme === 'light' || savedTheme === 'dark') root.dataset.theme = savedTheme;
  } catch (_) {}
  if (themeButton) {
    themeButton.addEventListener('click', () => {
      const currentIsDark = root.dataset.theme
        ? root.dataset.theme === 'dark'
        : window.matchMedia('(prefers-color-scheme: dark)').matches;
      root.dataset.theme = currentIsDark ? 'light' : 'dark';
      try { localStorage.setItem('tema', root.dataset.theme); } catch (_) {}
    });
  }

  // Barra de progreso, navegación activa y botón para volver arriba.
  const progressBar = $('#bar');
  const topButton = $('#top');
  const navLinks = $$('nav a[href^="#"]');
  const updateScrollUI = () => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    if (progressBar) progressBar.style.transform = 'scaleX(' + (maxScroll > 0 ? window.scrollY / maxScroll : 0) + ')';
    if (topButton) topButton.hidden = window.scrollY < 600;
    let currentLink = null;
    navLinks.forEach(link => {
      const target = $(link.getAttribute('href'));
      if (target && target.getBoundingClientRect().top < 140) currentLink = link;
    });
    navLinks.forEach(link => link.classList.toggle('on', link === currentLink));
  };
  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

  // Pestañas de características.
  const tabs = $$('[data-tab]');
  const panes = $$('.bento[role="tabpanel"]');
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => {
      tabs.forEach((item, itemIndex) => {
        item.setAttribute('aria-selected', String(itemIndex === index));
      });
      panes.forEach((pane, paneIndex) => {
        pane.hidden = paneIndex !== index;
      });
    });
  });

  // Buscador de preguntas frecuentes.
  const questionSearch = $('#q');
  const noQuestions = $('#none');
  const normalize = value => value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  if (questionSearch) {
    questionSearch.addEventListener('input', () => {
      let visibleCount = 0;
      $$('section.faq details').forEach(detail => {
        detail.hidden = !normalize(detail.textContent).includes(normalize(questionSearch.value));
        if (!detail.hidden) visibleCount++;
      });
      if (noQuestions) noQuestions.hidden = visibleCount > 0;
    });
  }

  // Rotación automática de la portada, desactivada al elegir manualmente.
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let rotationTimer = null;
  let rotationIndex = 0;
  if (!reducedMotion && pickButtons.length > 1) {
    rotationTimer = window.setInterval(() => {
      rotationIndex = (rotationIndex + 1) % pickButtons.length;
      pickButtons[rotationIndex].click();
    }, 4500);
    pickButtons.forEach(button => {
      button.addEventListener('click', event => {
        if (event.isTrusted && rotationTimer !== null) {
          window.clearInterval(rotationTimer);
          rotationTimer = null;
        }
      });
    });
  }

  // Ondas decorativas de la portada.
  const waves = $('#waves');
  if (waves) {
    const context = waves.getContext('2d');
    if (context) {
      const drawWaves = time => {
        const width = waves.clientWidth;
        const height = waves.clientHeight;
        if (!width || !height) {
          if (!reducedMotion) window.requestAnimationFrame(drawWaves);
          return;
        }
        const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
        waves.width = Math.round(width * pixelRatio);
        waves.height = Math.round(height * pixelRatio);
        context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
        context.clearRect(0, 0, width, height);
        context.strokeStyle = '#c9a6ff';
        context.lineWidth = 1;
        for (let line = 0; line < 5; line++) {
          context.beginPath();
          for (let x = 0; x <= width; x += 12) {
            const y = height * (0.55 + line * 0.08) + Math.sin(x / 140 + time / 1400 + line) * 26;
            if (x === 0) context.moveTo(x, y);
            else context.lineTo(x, y);
          }
          context.stroke();
        }
        if (!reducedMotion) window.requestAnimationFrame(drawWaves);
      };
      drawWaves(0);
    }
  }

  // Última versión de Rynox desde GitHub Releases.
  (async () => {
    const version = $('#rynox-version');
    const status = $('#rynox-update-status');
    const downloadLink = $('#rynox-apk');
    if (!version || !status || !downloadLink) return;
    try {
      const response = await fetch('https://api.github.com/repos/rigoxjz/RYNOX/releases/latest', {
        headers: { Accept: 'application/vnd.github+json' }
      });
      if (!response.ok) throw new Error('GitHub Releases respondió ' + response.status);
      const release = await response.json();
      const tag = release.tag_name || 'última versión';
      const tagVersion = tag.replace(/^v/i, '');
      const assets = Array.isArray(release.assets) ? release.assets : [];
      const apk = assets.find(asset => asset.name.toLowerCase() === ('rynox-v' + tagVersion + '.apk').toLowerCase())
        || assets.find(asset => asset.name.toLowerCase().endsWith('.apk'));
      version.textContent = 'Última versión disponible: ' + tag;
      if (apk && apk.browser_download_url) {
        downloadLink.href = apk.browser_download_url;
        downloadLink.removeAttribute('target');
        downloadLink.textContent = 'Descargar ' + tag;
        status.textContent = 'Actualizado automáticamente' +
          (release.published_at ? ' · ' + new Date(release.published_at).toLocaleDateString('es-MX') : '');
      } else {
        downloadLink.removeAttribute('href');
        downloadLink.textContent = 'APK no disponible';
        status.textContent = 'La versión está publicada, pero no se encontró el APK en sus archivos.';
      }
    } catch (error) {
      version.textContent = 'No se pudo consultar la versión más reciente.';
      status.textContent = 'Vuelve a intentarlo en unos minutos.';
      downloadLink.href = location.pathname + '#descargas';
      downloadLink.onclick = () => location.reload();
      downloadLink.textContent = 'Reintentar';
    }
  })();

  // Fichas informativas: diálogo independiente de la galería.
  const projects = {
    'kinox-pc': {
      platform: 'WINDOWS · 64 BITS',
      title: 'Kinox PC',
      description: 'Aplicación multimedia de escritorio para Windows que reúne películas, series y anime en una interfaz moderna y sencilla de usar.',
      features: [
        'Catálogo organizado por películas, series y anime.',
        'Reproducción multimedia integrada.',
        'Herramientas de soporte como FFmpeg y FFprobe para las funciones que las requieren.',
        'Dos ediciones disponibles: Portable y Setup.'
      ],
      url: ''
    },
    'kinox-web': {
      platform: 'WEB · NAVEGADOR',
      title: 'Kinox',
      description: 'Catálogo web en español para explorar películas, series y anime desde el navegador, sin instalar una aplicación.',
      features: [
        'Explora películas, series y anime.',
        'Consulta las fichas de los títulos disponibles.',
        'Acceso desde computadora, tableta o teléfono.',
        'No requiere instalación.'
      ],
      url: 'https://moviezone-teal.vercel.app/'
    },
    kinoxtv: {
      platform: 'ROKU · BRIGHTSCRIPT / SCENEGRAPH',
      title: 'KinoxTV',
      description: 'Canal privado para Roku con películas, canales de televisión por cable y televisión IPTV organizada por países. Su interfaz está pensada para navegar con el control remoto.',
      features: [
        'Catálogo de películas con portada, detalles, rating, géneros y reproducción.',
        'Canales de TV por cable mediante listas M3U.',
        'TV por países con canales IPTV.',
        'Buscador de películas e instrucciones dentro de la aplicación.',
        'Instalación por sideload desde el modo desarrollador de Roku; no está en Roku Channel Store.'
      ],
      url: ''
    },
    rynox: {
      platform: 'ANDROID · APK',
      title: 'Rynox',
      description: 'Reproductor de música para Android con una interfaz inspirada en Apple Music.',
      features: [
        'Reproducción en segundo plano.',
        'Letras sincronizadas.',
        'Descargas para escuchar sin conexión.',
        'Interfaz adaptada a dispositivos Android.'
      ],
      url: ''
    }
  };

  const projectDialog = $('#project-info');
  if (projectDialog) {
    const platformNode = $('#project-info-platform', projectDialog);
    const titleNode = $('#project-info-title', projectDialog);
    const descriptionNode = $('#project-info-description', projectDialog);
    const featuresNode = $('#project-info-features', projectDialog);
    const projectLink = $('#project-info-link', projectDialog);
    const closeProject = () => {
      if (projectDialog.open) projectDialog.close();
    };

    $$('[data-project-info]').forEach(button => {
      button.addEventListener('click', () => {
        const project = projects[button.dataset.projectInfo];
        if (!project) return;
        platformNode.textContent = project.platform;
        titleNode.textContent = project.title;
        descriptionNode.textContent = project.description;
        featuresNode.replaceChildren();
        project.features.forEach(feature => {
          const item = document.createElement('div');
          item.className = 'project-feature';
          item.textContent = feature;
          featuresNode.appendChild(item);
        });
        projectLink.hidden = !project.url;
        projectLink.href = project.url || '#';
        if (!projectDialog.open) projectDialog.showModal();
      });
    });

    const closeButton = $('.project-close', projectDialog);
    const dismissButton = $('#project-info-dismiss', projectDialog);
    if (closeButton) closeButton.addEventListener('click', closeProject);
    if (dismissButton) dismissButton.addEventListener('click', closeProject);
    projectDialog.addEventListener('click', event => {
      if (event.target === projectDialog) closeProject();
    });
    projectDialog.addEventListener('cancel', () => {});
  }
})();

// Recorrido de Rynox.
document.querySelectorAll('[data-tour]').forEach(button => button.addEventListener('click', () => {
  const image = document.getElementById('tour-img');
  image.src = 'Screenshots/Rinox' + button.dataset.tour + '.JPG';
  image.alt = 'Rynox: ' + button.textContent;
  document.querySelectorAll('[data-tour]').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
}));
