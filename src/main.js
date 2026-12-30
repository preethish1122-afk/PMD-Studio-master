import './style.css'
import content from './content.json'
import { initGalleries } from './gallery.js'

// Local files (paths starting with "/") are served under the site base path, e.g. /PMDStudio/ on GitHub Pages.
const withBase = (path) => (path.startsWith('/') ? import.meta.env.BASE_URL + path.slice(1) : path)

const { site, navigation, projects } = content
site.heroImage = withBase(site.heroImage)
site.heroImageMobile = withBase(site.heroImageMobile)
const placeholderFloorPlans = [
  { image: withBase('/placeholder-floor-plan.svg'), title: 'Ground floor plan' },
  { image: withBase('/placeholder-upper-floor-plan.svg'), title: 'Upper floor plan' },
  { image: withBase('/placeholder-building-section.svg'), title: 'Building section' }
]
const slugify = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const instagramUrl = `https://www.instagram.com/${site.instagram.replace('@', '')}/`
const meta = (project) => [project.typology, project.year].filter(Boolean).join(' | ').replace(/-/g, '‑')
// Project page version: on PC the year drops to its own line under the type (see style.css).
const detailMeta = (project) => [project.typology, project.year].filter(Boolean).map((part) => `<span>${String(part).replace(/-/g, '‑')}</span>`).join('<span class="meta-sep"> | </span>')

projects.forEach((project) => {
  project.slug = slugify(project.title)
  project.image = withBase(project.image)
  project.gallery.forEach((item) => { item.image = withBase(item.image) })
  if (project.moodBoard) project.moodBoard = withBase(project.moodBoard)
})

const projectRow = (project, index) => {
  const slides = [{ image: project.image, alt: project.alt }, ...project.gallery]
  const multiple = slides.length > 1
  return `
  <article class="project-row" data-category="${project.category}" aria-label="${project.title}" inert>
    <div class="project-media${multiple ? ' is-multi' : ''}" data-slides="${slides.length}">
      <div class="slide-track"${multiple ? ' style="transform: translate3d(-100%, 0, 0)"' : ''}>
        ${multiple ? `<img src="${slides[slides.length - 1].image}" alt="" aria-hidden="true" loading="lazy" draggable="false">` : ''}
        ${slides.map((slide, slideIndex) => `<img src="${slide.image}" alt="${slide.alt}" loading="${index < 2 && slideIndex === 0 ? 'eager' : 'lazy'}" decoding="async"${slideIndex === 0 ? ' data-project-cover' : ''} draggable="false">`).join('')}
        ${multiple ? `<img src="${slides[0].image}" alt="" aria-hidden="true" loading="lazy" draggable="false">` : ''}
      </div>
      <a class="slide-link" href="#project/${project.slug}" draggable="false" aria-label="View ${project.title} project details"></a>
    </div>
    <div class="project-caption">
      <div class="project-name">
        <h3>${project.title}</h3>
        <p>${project.location}</p>
      </div>
      <div class="project-meta">
        <p class="project-location">${project.location}</p>
        <p class="project-meta-desktop">${meta(project)}</p>
        <p class="project-meta-mobile">${meta(project).replace(' | ', ' · ')}</p>
      </div>
      <a class="project-caption-link" href="#project/${project.slug}" aria-label="View ${project.title} project details"></a>
    </div>
  </article>`
}

const projectImages = (project) => {
  const gallery = project.title === 'Anthill'
    ? [
        ...project.gallery.filter(({ image }) => image.endsWith('/IMG_0799.JPEG')),
        ...project.gallery.filter(({ image }) => image.endsWith('/06-exterior-night.png')),
        ...project.gallery.filter(({ image }) => !image.endsWith('/IMG_0799.JPEG') && !image.endsWith('/06-exterior-night.png'))
      ]
    : project.gallery

  return [
    { image: project.image, alt: project.alt },
    ...gallery,
    ...(project.moodBoard ? [{ image: project.moodBoard, alt: `Mood board inspiration for ${project.title}` }] : []),
    ...(project.floorPlans ? placeholderFloorPlans.map((plan) => ({ image: plan.image, alt: `${plan.title} placeholder drawing for ${project.title}`, drawing: true })) : [])
  ]
}

const projectRenders = (project) => projectImages(project).filter((item) => !/\.(?:jpe?g)$/i.test(item.image))
const projectSitePhotos = (project) => projectImages(project).filter((item) => /\.(?:jpe?g)$/i.test(item.image))

const galleryTab = (label, key, hasImages) => hasImages
  ? `<button type="button" class="project-gallery-tab" data-gallery-tab="${key}">${label}</button>`
  : ''

const galleryImages = (items) => items.map((item, index) => `
  <figure class="project-gallery-image${index === 0 ? ' is-active' : ''}" aria-hidden="${index === 0 ? 'false' : 'true'}">
    <img src="${item.image}" alt="${item.alt}" loading="${index === 0 ? 'eager' : 'lazy'}" decoding="async">
  </figure>`).join('')

const projectDetail = (project) => `
  <article class="page project-detail" data-page="project/${project.slug}" hidden>
    <header class="detail-header">
      <h2 class="stagger" style="--i: 1">${project.title}</h2>
      <p class="detail-location stagger" style="--i: 2">${project.location}</p>
      <p class="detail-meta stagger" style="--i: 3">${detailMeta(project)}</p>
    </header>
    <div class="detail-brief stagger" style="--i: 4">${project.brief.map((paragraph) => `<p>${paragraph}</p>`).join('')}</div>
    <nav class="project-gallery-tabs" aria-label="${project.title} project views">
      ${galleryTab('Renders', 'renders', projectRenders(project).length)}
      ${galleryTab('Site photographs', 'photos', projectSitePhotos(project).length)}
    </nav>
    <div class="project-gallery-panel" data-gallery-panel="renders">
      <button type="button" class="project-gallery-arrow project-gallery-arrow-prev" aria-label="Previous image">‹</button>
      <div class="project-gallery-images">${galleryImages(projectRenders(project))}</div>
      <button type="button" class="project-gallery-arrow project-gallery-arrow-next" aria-label="Next image">›</button>
    </div>
    <div class="project-gallery-panel project-gallery-photos" data-gallery-panel="photos" hidden>
      <button type="button" class="project-gallery-arrow project-gallery-arrow-prev" aria-label="Previous image">‹</button>
      <div class="project-gallery-images">${galleryImages(projectSitePhotos(project))}</div>
      <button type="button" class="project-gallery-arrow project-gallery-arrow-next" aria-label="Next image">›</button>
    </div>
  </article>`

document.querySelector('#app').innerHTML = `
  <header class="site-header">
    <a class="wordmark" href="#" aria-label="${site.name} home"><img src="${withBase('/pmd-logo.svg')}" alt=""></a>
    <nav class="main-nav" aria-label="Main navigation">
      ${navigation.map((item) => `<a href="#${item.target}" data-nav="${item.target}">${item.label}</a>`).join('')}
    </nav>
    <button class="menu-toggle" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="menu"><span></span><span></span><span></span></button>
  </header>
  <aside class="menu" id="menu" aria-hidden="true" inert>
    <div class="menu-inner">
      <nav class="menu-links" aria-label="Menu">
        ${navigation.map((item) => `<a href="#${item.target}">${item.label}</a>`).join('')}
      </nav>
      <div class="menu-group">
        <a href="mailto:${site.email}">${site.email}</a>
        <a href="${instagramUrl}" target="_blank" rel="noreferrer">Instagram ${site.instagram}</a>
      </div>
    </div>
  </aside>
  <main>
    <section class="page home" data-page="home" aria-label="${site.name}">
      <div class="hero-slide">
    <img src="${withBase('/home-cover.png')}" alt="" loading="eager" fetchpriority="high" decoding="async">
      </div>
      <nav class="home-project-list" aria-label="Projects">
        ${projects.map((project) => `<a href="#project/${project.slug}">${project.title}</a>`).join('')}
      </nav>
    </section>
    <section class="page projects" data-page="projects" aria-labelledby="projects-title" hidden>
      <div class="page-heading">
        <h2 id="projects-title">Projects</h2>
      </div>
      <div class="project-stage">
        <div class="project-list">${projects.map(projectRow).join('')}</div>
      </div>
    </section>
    <section class="page text-page" data-page="studio" aria-labelledby="studio-title" hidden>
      <h2 id="studio-title">Studio</h2>
      <p class="text-sub">${site.location}</p>
      <div class="text-body">${site.studio.map((paragraph) => `<p>${paragraph}</p>`).join('')}</div>
    </section>
    <section class="page text-page" data-page="info" aria-labelledby="info-title" hidden>
      <h2 id="info-title">Contact</h2>
      <p class="text-sub">Have a project in mind?</p>
      <dl class="info-list">
        <div><dt>Email</dt><dd><a href="mailto:${site.email}">${site.email}</a></dd></div>
        <div><dt>Phone</dt><dd><a href="tel:+918825578825">+91 88255 78825</a></dd></div>
        <div><dt>Instagram</dt><dd><a href="${instagramUrl}" target="_blank" rel="noreferrer">${site.instagram}</a></dd></div>
        <div><dt>Studio</dt><dd>${site.location}</dd></div>
      </dl>
    </section>
    ${projects.map(projectDetail).join('')}
  </main>
  <footer class="site-footer">
    <span>${site.name}</span>
    <span>${site.footerNote}</span>
    <a href="${instagramUrl}" target="_blank" rel="noreferrer">${site.instagram}</a>
  </footer>
`

const menu = document.querySelector('.menu')
const menuToggle = document.querySelector('.menu-toggle')

const updateScrollbarWidth = () => {
  const probe = document.createElement('div')
  probe.style.cssText = 'position:absolute;visibility:hidden;overflow:scroll;width:100px;height:100px'
  document.body.appendChild(probe)
  const scrollbarWidth = Math.max(0, probe.offsetWidth - probe.clientWidth)
  probe.remove()
  document.documentElement.style.setProperty('--scrollbar-width', `${scrollbarWidth}px`)
  document.documentElement.style.setProperty('--scrollbar-offset', `${-scrollbarWidth}px`)
}

updateScrollbarWidth()
window.addEventListener('resize', updateScrollbarWidth)

function setMenu(open) {
  document.body.classList.toggle('menu-open', open)
  menu.setAttribute('aria-hidden', String(!open))
  menu.toggleAttribute('inert', !open)
  menuToggle.setAttribute('aria-expanded', String(open))
  menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu')
}

menuToggle.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')))
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return
  if (openProjectsToggle) {
    const toggle = openProjectsToggle
    setProjectsDropdown(toggle, false)
    toggle.focus()
    return
  }
  setMenu(false)
})
menu.addEventListener('click', (event) => {
  if (!event.target.closest('a')) return
  setMenu(false)
})
window.matchMedia('(min-width: 701px)').addEventListener('change', (event) => { if (event.matches) setMenu(false) })

/* Vertical gestures switch projects. Horizontal gestures stay within the current project. */
const stage = document.querySelector('.project-stage')
const track = document.querySelector('.project-list')
const desktopProjects = window.matchMedia('(min-width: 769px)')
let currentProject
let projectFades = []
let wheelGesture = { time: -Infinity, distance: 0, consumed: false }

const visibleRows = () => [...track.querySelectorAll('.project-row:not([hidden])')]
const stageActive = () => desktopProjects.matches && document.body.dataset.view === 'projects' && !document.body.classList.contains('menu-open')

function setCurrentProject(row) {
  if (row === currentProject) return
  const previous = currentProject
  const moveFocus = previous?.contains(document.activeElement)
  if (previous) {
    previous.inert = true
    previous.classList.remove('is-current')
  }
  currentProject = row
  if (!row) return
  row.inert = false
  row.classList.add('is-current')
  if (moveFocus) row.querySelector('.slide-link').focus({ preventScroll: true })
  const rows = visibleRows()
  const index = rows.indexOf(row)
  for (const nearby of rows.slice(Math.max(0, index - 1), index + 2)) {
    nearby.querySelector('[data-project-cover]').loading = 'eager'
  }
}

function switchProject(direction) {
  if (projectFades.some((fade) => fade.pending || fade.playState === 'running')) return
  const rows = visibleRows()
  const next = rows[rows.indexOf(currentProject) + direction]
  if (!next || !currentProject) return
  const previous = currentProject
  setCurrentProject(next)
  if (!reduceMotion.matches) {
    const timing = { duration: 500, easing: 'ease-in-out' }
    projectFades = [
      previous.animate({ opacity: [1, 0] }, timing),
      next.animate({ opacity: [0, 1] }, timing),
    ]
  }
}

/* Images loop like a circle. Each multi-image row is laid out as
   [copy of last] [image 1] … [image N] [copy of first], so position = index + 1.
   Moving past either end slides onto the copy, then silently jumps to the real image. */
const SLIDE_DURATION = 1000

function placeSlide(media, position, animate) {
  const slideTrack = media.querySelector('.slide-track')
  slideTrack.style.transition = animate ? '' : 'none'
  slideTrack.style.transform = `translate3d(${-position * 100}%, 0, 0)`
  if (!animate) {
    void slideTrack.offsetWidth // apply the jump before transitions come back on
    slideTrack.style.transition = ''
  }
}

// Finish any pending jump from a copy back to the real image.
function settleSlide(media) {
  if (!media.settleTimer) return
  clearTimeout(media.settleTimer)
  media.settleTimer = null
  placeSlide(media, Number(media.dataset.index) + 1, false)
}

function goToSlide(row, direction) {
  if (!row) return
  const media = row.querySelector('.project-media')
  const total = Number(media.dataset.slides)
  if (total < 2) return
  settleSlide(media)
  const index = Number(media.dataset.index || 0)
  const position = index + 1 + direction
  const next = (index + direction + total) % total
  media.dataset.index = next
  placeSlide(media, position, true)
  if (position === 0 || position === total + 1) {
    media.settleTimer = setTimeout(() => settleSlide(media), SLIDE_DURATION)
  }
}

function resetStage(initialProject) {
  projectFades.forEach((fade) => fade.cancel())
  projectFades = []
  wheelGesture.time = -Infinity
  touchStart = null
  track.querySelectorAll('.project-media').forEach((media) => {
    clearTimeout(media.settleTimer)
    media.settleTimer = null
    media.dataset.index = 0
    if (Number(media.dataset.slides) > 1) placeSlide(media, 1, false)
  })
  if (!desktopProjects.matches) {
    track.querySelectorAll('.project-row').forEach((row) => {
      row.inert = false
      row.classList.remove('is-current')
    })
    currentProject = null
    return
  }
  setCurrentProject(initialProject)
}

desktopProjects.addEventListener('change', () => {
  if (document.body.dataset.view === 'projects') resetStage(visibleRows()[0])
})

window.addEventListener('wheel', (event) => {
  if (!stageActive() || event.ctrlKey) return
  const mode = event.deltaMode
  if (Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return
  if (event.cancelable) event.preventDefault()
  // Keep momentum and small reversals in the same gesture until input pauses.
  if (event.timeStamp - wheelGesture.time > 140) {
    wheelGesture = { distance: 0, consumed: false }
  }
  wheelGesture.time = event.timeStamp
  if (wheelGesture.consumed) return
  const unit = mode === 1 ? 16 : mode === 2 ? window.innerHeight : 1
  wheelGesture.distance += event.deltaY * unit
  if (Math.abs(wheelGesture.distance) < 45) return
  wheelGesture.consumed = true
  switchProject(Math.sign(wheelGesture.distance))
}, { passive: false })

let touchStart = null
const projectsPage = stage.closest('.projects')
projectsPage.addEventListener('touchstart', (event) => {
  touchStart = event.touches.length === 1 ? event.touches[0] : null
}, { passive: true })
projectsPage.addEventListener('touchcancel', () => { touchStart = null })
projectsPage.addEventListener('touchend', (event) => {
  const start = touchStart
  touchStart = null
  if (!start || !stageActive() || event.touches.length) return
  const end = [...event.changedTouches].find((touch) => touch.identifier === start.identifier)
  if (!end) return
  const dx = end.clientX - start.clientX
  const dy = end.clientY - start.clientY
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 40) return
  if (Math.abs(dx) > Math.abs(dy)) goToSlide(currentProject, dx < 0 ? 1 : -1)
  else switchProject(dy < 0 ? 1 : -1)
}, { passive: true })

document.addEventListener('keydown', (event) => {
  if (!stageActive() || event.altKey || event.ctrlKey || event.metaKey) return
  if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown'].includes(event.key)) {
    event.preventDefault()
    if (!event.repeat) switchProject(event.key.endsWith('Down') ? 1 : -1)
  }
  if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
    event.preventDefault()
    goToSlide(currentProject, event.key === 'ArrowRight' ? 1 : -1)
  }
})

/* Mouse: click an image to open the project, drag it sideways to change image. */
let drag = null
let suppressClick = false

track.addEventListener('pointerdown', (event) => {
  if (event.pointerType !== 'mouse' || event.button !== 0) return
  const media = event.target.closest('.project-media.is-multi')
  if (!media) return
  settleSlide(media)
  drag = { media, startX: event.clientX, dx: 0, moved: false, index: Number(media.dataset.index || 0), width: media.clientWidth }
})

window.addEventListener('pointermove', (event) => {
  if (!drag) return
  drag.dx = event.clientX - drag.startX
  if (!drag.moved && Math.abs(drag.dx) > 6) {
    drag.moved = true
    drag.media.classList.add('is-dragging')
    document.body.classList.add('is-dragging')
    drag.media.querySelector('.slide-track').style.transition = 'none'
  }
  if (!drag.moved) return
  // Each time the drag covers a full image width, move on to the next image (looping round)
  // and keep following the mouse, so a long drag never stops at an end.
  const total = Number(drag.media.dataset.slides)
  const startIndex = drag.index
  while (drag.dx <= -drag.width) { drag.index = (drag.index + 1) % total; drag.startX -= drag.width; drag.dx += drag.width }
  while (drag.dx >= drag.width) { drag.index = (drag.index - 1 + total) % total; drag.startX += drag.width; drag.dx -= drag.width }
  if (drag.index !== startIndex) {
    drag.media.dataset.index = drag.index
  }
  drag.media.querySelector('.slide-track').style.transform = `translate3d(${-(drag.index + 1) * drag.width + drag.dx}px, 0, 0)`
})

window.addEventListener('pointerup', () => {
  if (!drag) return
  const { media, moved, dx, index, width } = drag
  drag = null
  if (!moved) return
  suppressClick = true
  setTimeout(() => { suppressClick = false }, 0)
  media.classList.remove('is-dragging')
  document.body.classList.remove('is-dragging')
  const slideTrack = media.querySelector('.slide-track')
  void slideTrack.offsetWidth // lock in the dragged position so the glide starts from where it was let go
  slideTrack.style.transition = ''
  const shift = Math.abs(dx) > width * 0.15 ? -Math.sign(dx) : 0
  if (shift) goToSlide(media.closest('.project-row'), shift)
  else placeSlide(media, index + 1, true) // not far enough: glide back
})

track.addEventListener('click', (event) => {
  if (suppressClick && event.target.closest('.slide-link')) event.preventDefault()
}, true)

let shownKey = null // page currently on screen

function route() {
  const previousKey = shownKey
  const legacyRoutes = { top: '', work: 'projects', architecture: 'projects/architecture', contact: 'info' }
  let hash = window.location.hash.replace(/^#\/?/, '')
  if (hash in legacyRoutes) hash = legacyRoutes[hash]
  let pageKey = hash || 'home'
  let filter = ''
  const filterMatch = hash.match(/^projects\/([a-z0-9-]+)$/)
  if (filterMatch) { pageKey = 'projects'; filter = filterMatch[1] }

  let activePage = document.querySelector(`[data-page="${pageKey}"]`)
  if (!activePage) activePage = document.querySelector('[data-page="home"]')
  const activeKey = activePage.dataset.page
  shownKey = activeKey
  if (activeKey.startsWith('project/') && activeKey !== previousKey) staggerIn(activePage)

  document.querySelectorAll('[data-page]').forEach((page) => { page.hidden = page !== activePage })
  document.body.dataset.view = activeKey === 'home' ? 'home' : activeKey.startsWith('project/') ? 'project' : activeKey
  document.documentElement.classList.toggle('projects-presentation', activeKey === 'projects')
  window.scrollTo({ top: 0, behavior: 'instant' })
  requestAnimationFrame(updateScrollbarWidth)

  document.querySelectorAll('[data-nav]').forEach((link) => {
    const isCurrent = link.dataset.nav === activeKey || (link.dataset.nav === 'home' && activeKey.startsWith('project'))
    if (isCurrent) link.setAttribute('aria-current', 'page')
    else link.removeAttribute('aria-current')
  })

  if (activeKey === 'projects') {
    document.querySelectorAll('.project-row').forEach((row) => { row.hidden = Boolean(filter) && slugify(row.dataset.category) !== filter })
    document.querySelectorAll('[data-filter]').forEach((link) => {
      if (link.dataset.filter === filter) link.setAttribute('aria-current', 'true')
      else link.removeAttribute('aria-current')
    })
    // Coming back from a project page: return to that project instead of the first one.
    const rows = visibleRows()
    const returningProject = rows.find((row) => row.querySelector('.slide-link').getAttribute('href') === '#' + previousKey)
    resetStage(returningProject ?? rows[0])
  }

  setMenu(false)
}

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

function navigate() {
  const returningToHome = shownKey !== 'home' && (window.location.hash === '' || window.location.hash === '#' || window.location.hash === '#home')
  updateScrollbarWidth()
  route()
  if (reduceMotion.matches) return
  const incomingPage = document.querySelector('[data-page]:not([hidden])')
  incomingPage.classList.remove('is-page-entering')
  void incomingPage.offsetWidth
  incomingPage.classList.add('is-page-entering')
  if (incomingPage.dataset.page === 'home') animateHomeProjectTitles(returningToHome)
}

function animateHomeProjectTitles(returning) {
  const titles = [...document.querySelectorAll('.home-project-list a')]
  titles.forEach((title, index) => {
    title.classList.remove('is-project-title-entering', 'is-project-title-returning')
    title.style.setProperty('--title-index', index)
    void title.offsetWidth
    title.classList.add(returning ? 'is-project-title-returning' : 'is-project-title-entering')
  })
}

// Project page content arrives in sequence (title, details, description, first image).
function staggerIn(page) {
  if (reduceMotion.matches) return
  page.classList.remove('is-entering')
  void page.offsetWidth // restart the animation if the page is opened again
  page.classList.add('is-entering')
  clearTimeout(page.staggerTimer)
  page.staggerTimer = setTimeout(() => page.classList.remove('is-entering'), 1600)
}

/* Project pages: images and description fade up gently as they scroll into view (once each).
   The first image shows straight away, as the page opens. */
function initReveal() {
  if (!('IntersectionObserver' in window) || reduceMotion.matches) return
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return
      entry.target.classList.add('is-revealed')
      observer.unobserve(entry.target)
    })
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 })
  document.querySelectorAll('.project-detail').forEach((page) => {
    const items = [...page.querySelectorAll('.g-item')].slice(1)
    items.forEach((item) => { item.classList.add('reveal'); observer.observe(item) })
  })
}

function initProjectGalleries() {
  document.querySelectorAll('.project-detail').forEach((detail) => {
    const tabs = [...detail.querySelectorAll('[data-gallery-tab]')]
    const panels = [...detail.querySelectorAll('[data-gallery-panel]')]
    const activateTab = (key) => {
      tabs.forEach((tab) => tab.classList.toggle('is-active', tab.dataset.galleryTab === key))
      panels.forEach((panel) => { panel.hidden = panel.dataset.galleryPanel !== key })
    }
    tabs.forEach((tab) => tab.addEventListener('click', () => activateTab(tab.dataset.galleryTab)))
    activateTab('renders')

    panels.forEach((panel) => {
      const images = [...panel.querySelectorAll('.project-gallery-image')]
      let index = 0
      let startX = null
      const show = (next) => {
        const scrollPosition = { left: window.scrollX, top: window.scrollY }
        index = (next + images.length) % images.length
        images.forEach((image, imageIndex) => {
          image.classList.toggle('is-active', imageIndex === index)
          image.setAttribute('aria-hidden', String(imageIndex !== index))
        })
        requestAnimationFrame(() => window.scrollTo({ ...scrollPosition, behavior: 'instant' }))
      }
      panel.querySelector('.project-gallery-arrow-prev').addEventListener('click', () => show(index - 1))
      panel.querySelector('.project-gallery-arrow-next').addEventListener('click', () => show(index + 1))
      panel.addEventListener('pointerdown', (event) => { startX = event.clientX })
      panel.addEventListener('pointerup', (event) => {
        if (startX === null) return
        const distance = event.clientX - startX
        startX = null
        if (Math.abs(distance) > 45) show(index + (distance < 0 ? 1 : -1))
      })
      panel.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowLeft') show(index - 1)
        if (event.key === 'ArrowRight') show(index + 1)
      })
      panel.tabIndex = 0
    })
  })
}

initGalleries()
initReveal()
initProjectGalleries()
window.addEventListener('hashchange', navigate)
route()
if (!reduceMotion.matches) animateHomeProjectTitles(false)
