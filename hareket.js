// Scroll motion for the Hesaplio site: phones settle into place, the home screen scrolls inside the
// first phone, themes change as the page moves, and amounts count up. With "reduce motion" on, the
// page stays still and only the theme picture follows the scroll.
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
  const tilted = [...document.querySelectorAll('[data-tilt]')]
  const screen = document.querySelector('.sc-long')
  const hero = document.querySelector('.hero')
  const track = document.querySelector('.themes-track')
  const shots = [...document.querySelectorAll('.theme-phone img')]
  const names = [...document.querySelectorAll('.theme-names li')]
  let shown = -1

  function frame() {
    queued = false
    const vh = innerHeight
    if (!still) {
      for (const el of tilted) {
        const r = el.getBoundingClientRect()
        // -1 above the middle of the screen, 0 in the middle, 1 below it.
        const t = clamp((r.top + r.height / 2 - vh / 2) / (vh * 0.75), -1, 1)
        el.style.setProperty('--t', t.toFixed(4))
      }
      if (screen && hero) {
        const p = clamp(scrollY / Math.max(1, hero.offsetTop + hero.offsetHeight * 0.85), 0, 1)
        screen.style.setProperty('--p', p.toFixed(4))
      }
    }
    if (track && shots.length) {
      const r = track.getBoundingClientRect()
      const p = clamp(-r.top / Math.max(1, r.height - vh), 0, 0.9999)
      const i = Math.floor(p * shots.length)
      if (i !== shown) {
        shots.forEach((s, k) => s.classList.toggle('on', k === i))
        names.forEach((n, k) => n.classList.toggle('on', k === i))
        shown = i
      }
    }
  }
  // A tapped theme name goes straight to its own part of the page: gliding there would flash every theme on the way.
  names.forEach((n, k) => n.querySelector('button').addEventListener('click', () => {
    const r = track.getBoundingClientRect()
    scrollTo({ top: scrollY + r.top + (r.height - innerHeight) * (k + 0.5) / shots.length, behavior: 'instant' })
  }))
  let queued = false
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(frame) } }
  addEventListener('scroll', ask, { passive: true })
  addEventListener('resize', ask)
  frame()

  // Amounts count up from zero the first time they come into view.
  const money = new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  const whole = new Intl.NumberFormat('tr-TR')
  const write = (el, v) => {
    const n = el.dataset.decimals ? money.format(v) : whole.format(Math.round(v))
    el.textContent = (el.dataset.before || '') + n + (el.dataset.after || '')
  }
  const counters = [...document.querySelectorAll('[data-count]')]
  if (still || !('IntersectionObserver' in window)) return
  const seen = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue
      seen.unobserve(e.target)
      const el = e.target, end = +el.dataset.count, start = performance.now(), ms = 1400
      const step = (now) => {
        const k = clamp((now - start) / ms, 0, 1)
        write(el, end * (1 - Math.pow(1 - k, 3)))
        if (k < 1) requestAnimationFrame(step)
      }
      write(el, 0)
      requestAnimationFrame(step)
    }
  }, { threshold: 0.6 })
  counters.forEach((c) => seen.observe(c))
})()
