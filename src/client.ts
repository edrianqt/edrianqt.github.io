import './cinema.css'
import './gallery.css'
import './world.css'
import './chapters.css'
import { chapters } from './chapters.ts'
import { fit } from './fit.ts'
import { figure } from './figure.ts'
import { glide } from './glide.ts'
import { tale } from './tale.ts'
import { cipher } from './cipher.ts'
import { atmosphere } from './atmosphere.ts'
import { enhance } from './gallery.ts'

import { draft, letter, matches, reachable } from './logic.ts'
import { mount } from './scene/controller.ts'

const el = <T extends HTMLElement = HTMLElement>(s: string, root: ParentNode = document) =>
  root.querySelector<T>(s)!
const all = <T extends HTMLElement = HTMLElement>(s: string, root: ParentNode = document) =>
  Array.from(root.querySelectorAll<T>(s))
const params = () => new URLSearchParams(location.search)
const root = document.documentElement
const motion = matchMedia('(prefers-reduced-motion: reduce)')

import { screening } from './screening.ts'
import './screening.css'
function navigation() {
  const menu = el('.hamburger'),
    nav = el('nav'),
    gear = el('[aria-controls="prefs"]'),
    panel = el('#prefs')
  const close = () => {
    nav.classList.remove('open')
    panel.hidden = true
    gear.ariaExpanded = menu.ariaExpanded = 'false'
  }
  for (const b of [gear, menu]) {
    b.onclick = () => {
      const open = b.ariaExpanded !== 'true'
      close()
      if (open) {
        b.ariaExpanded = 'true'
        if (b === menu) {
          nav.classList.add('open')
          el('a', nav).focus()
        } else {
          panel.hidden = false
          el('select', panel).focus()
        }
      }
    }
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && (nav.classList.contains('open') || !panel.hidden)) {
      const trigger = panel.hidden ? menu : gear
      close()
      trigger.focus()
    }
  })
  document.addEventListener('click', (e) => {
    if (!(e.target as Element).closest('#prefs,button[aria-controls="prefs"],.hamburger')) close()
  })
  document.addEventListener('focusin', (e) => {
    if (!(e.target as Element).closest('header')) close()
  })
  matchMedia('(max-width:760px)').addEventListener('change', close)
  const picker = el<HTMLSelectElement>('#quality')
  const scene = el('[data-scene]')
  const status = (s: string) => (el('#mode').textContent = s)
  const report = () =>
    status(
      motion.matches ? 'Reduced motion · Static' : picker.selectedOptions[0].text + ' · No active scene',
    )
  try {
    const stored = localStorage.getItem('afterlight')
    if (stored && ['auto', 'low', 'static'].includes(stored)) picker.value = stored
  } catch {
    /* Storage is optional. */
  }
  root.dataset.quality = picker.value
  picker.onchange = () => {
    root.dataset.quality = picker.value
    try {
      localStorage.setItem('afterlight', picker.value)
    } catch {
      /* In-memory setting remains available. */
    }
    document.dispatchEvent(new Event('graphics'))
    if (!scene) report()
  }
  if (scene) mount(scene, motion, status)
  else {
    report()
    motion.addEventListener('change', report)
  }
}
function archive() {
  const search = el<HTMLInputElement>('#search')
  if (!search) return
  const buttons = all<HTMLButtonElement>('[data-filter]'),
    rows = all('.workrow'),
    preview = el('#preview')
  let filter = '',
    current = ''
  function show(row?: HTMLElement) {
    preview.hidden = !row
    if (!row) return
    const img = el<HTMLImageElement>('img', row)
    if (current === img.src) return
    current = img.src
    const target = el<HTMLImageElement>('img', preview)
    target.hidden = false
    target.nextElementSibling!.setAttribute('hidden', '')
    target.srcset = img.srcset
    target.src = img.src
    target.alt = img.alt
    el('p', preview).textContent = el('h3', row).textContent
    if (!motion.matches && root.dataset.quality !== 'static')
      preview.animate(
        [
          { opacity: 0.45, transform: 'translateY(5px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 210, easing: 'ease-out' },
      )
  }
  function update(method?: 'pushState' | 'replaceState') {
    const q = search.value
    if (method) {
      const url = new URL(location.href)
      for (const [name, value] of [
        ['q', q],
        ['type', filter],
      ])
        if (value) url.searchParams.set(name, value)
        else url.searchParams.delete(name)
      history[method](null, '', url)
    }
    buttons.forEach((btn) => (btn.ariaPressed = String(btn.dataset.filter === filter)))
    rows.forEach((row) => (row.hidden = !matches(q, filter, row.dataset.kind!, row.dataset.words!)))
    const visible = rows.filter((r) => !r.hidden)
    el('#count').textContent = visible.length + ' project' + (visible.length === 1 ? '' : 's')
    el('#empty').hidden = !!visible.length
    show(visible[0])
  }
  function restore() {
    if (Number.isInteger(history.state?.screening)) return
    const p = params()
    search.value = (p.get('q') || '').slice(0, 90)
    filter = buttons.find((b) => b.dataset.filter === p.get('type'))?.dataset.filter || ''
    update()
  }
  restore()
  window.addEventListener('popstate', restore)
  window.addEventListener('pageshow', () => {
    restore()
    const active = document.activeElement?.closest<HTMLElement>('.workrow')
    if (active && !active.hidden) show(active)
    else if (history.state?.project) {
      const target = rows.find(
        (r) => el<HTMLAnchorElement>('.entry', r).pathname === history.state.project,
      )
      if (target && !target.hidden) el('.entry', target).focus({ preventScroll: true })
    }
  })
  buttons.forEach(
    (b) =>
      (b.onclick = () => {
        if (filter !== b.dataset.filter) {
          filter = b.dataset.filter!
          update('pushState')
        }
      }),
  )
  search.oninput = () => update('replaceState')
  el('#empty button').onclick = () => {
    filter = ''
    search.value = ''
    update('pushState')
    search.focus()
  }
  for (const row of rows) {
    el('.entry', row).addEventListener('click', (e) => {
      if (!e.metaKey && !e.ctrlKey && !e.shiftKey)
        history.replaceState({ project: el<HTMLAnchorElement>('.entry', row).pathname }, '')
    })
    row.onpointermove = (ev) => {
      if (ev.pointerType !== 'touch') show(row)
    }
    row.addEventListener('focusin', () => show(row))
  }
}
async function copy(value: string, status: HTMLElement, fallback: () => void) {
  try {
    await navigator.clipboard.writeText(value)
    status.textContent = 'Copied.'
  } catch {
    status.textContent = 'Copy unavailable. Select and copy the text manually.'
    fallback()
  }
}
function contact() {
  const email = el('.copy')
  if (email)
    email.onclick = () =>
      void copy(email.dataset.copy!, email.nextElementSibling as HTMLElement, () => {
        const selection = window.getSelection()
        selection?.selectAllChildren(email.previousElementSibling!)
      })
  const form = el<HTMLFormElement>('form')
  if (!form) return
  const name = el<HTMLInputElement>('[name=name]', form),
    from = el<HTMLInputElement>('[name=email]', form),
    topic = el<HTMLSelectElement>('[name=topic]', form),
    message = el<HTMLTextAreaElement>('[name=message]', form)
  const panel = el('#draft'),
    result = el('#copyresult'),
    fallback = el<HTMLTextAreaElement>('textarea', panel)
  const context = params().get('project')
  const selected = Number(params().get('topic') ?? 1)
  if (topic.options[selected]) topic.selectedIndex = selected
  if (context) {
    const option = all<HTMLOptionElement>('option[data-project]').find(
      (o) => o.dataset.project === context,
    )
    if (option) {
      message.value = 'I’m interested in a project like ' + option.textContent + '. '
      topic.selectedIndex = option.dataset.kind === 'Interactive' ? 2 : 1
    }
  }
  // Phones often reload this tab on the way back from the mail app. Keep what
  // was typed for as long as the tab is open, and nowhere else.
  const fields = [name, from, message, topic]
  const key = 'letter'
  const keep = () => {
    try {
      if (fields.slice(0, 3).some((f) => f.value))
        sessionStorage.setItem(key, JSON.stringify([location.search, ...fields.map((f) => f.value)]))
      else sessionStorage.removeItem(key)
    } catch {
      // Private modes may refuse storage. The form still works.
    }
  }
  try {
    const [where, ...kept] = letter(sessionStorage.getItem(key))
    kept.forEach((value, i) => {
      // A link that names a topic beats the topic chosen on an earlier visit.
      if (value && (fields[i] !== topic || where === location.search)) fields[i].value = value
    })
  } catch {
    // As above.
  }
  form.onchange = keep
  form.oninput = (e) => {
    keep()
    panel.hidden = true
    fallback.hidden = true
    result.textContent = ''
    const field = e.target as HTMLInputElement
    field.removeAttribute('aria-invalid')
    const id = field.getAttribute('aria-describedby')
    if (id) el('#' + id).textContent = ''
  }
  form.onsubmit = (e) => {
    e.preventDefault()
    const invalid = [name, from, message].filter(
      (f) => !f.value.trim() || !f.validity.valid || (f === from && !reachable(f.value)),
    )
    for (const f of invalid) {
      f.ariaInvalid = 'true'
      el('#' + f.getAttribute('aria-describedby')).textContent =
        f === from ? 'Enter a valid email address.' : f === name ? 'Enter your name.' : 'Add a message.'
    }
    if (invalid.length) {
      invalid[0].focus()
      return
    }
    const link = el<HTMLAnchorElement>('a', panel)
    const data = draft(
      link.href.slice(7).split('?')[0],
      name.value,
      from.value,
      topic.value,
      message.value,
    )
    link.href = data.href
    const full = topic.value + '\n\n' + data.body
    el('#copydraft').onclick = () =>
      void copy(full, result, () => {
        fallback.value = full
        fallback.hidden = false
        fallback.select()
      })
    panel.hidden = false
    el('p', panel).focus()
  }
}
function skills() {
  const skill = el<HTMLInputElement>('#skill')
  if (!skill) return
  skill.oninput = () => {
    const groups = all('details')
    groups.forEach((d) => (d.hidden = !matches(skill.value, '', '', d.textContent || '')))
    const visible = groups.filter((d) => !d.hidden)
    if (visible.length) visible[0].setAttribute('open', '')
    el('#skillstatus').textContent = visible.length ? '' : 'No matching skills. Try another keyword.'
  }
}
function media() {
  const images = new Set(all<HTMLImageElement>('.shot img'))
  const failed = (image: HTMLImageElement) => {
    images.delete(image)
    image.hidden = true
    image.nextElementSibling!.removeAttribute('hidden')
  }
  const check = () => {
    for (const image of images)
      if (image.complete && image.currentSrc && !image.naturalWidth) failed(image)
  }
  for (const image of images) image.onerror = () => failed(image)
  check()
  // A picture that broke before this script ran may be trying another size by now.
  // Browsers report no error when that second try fails, so look again for a while.
  let looks = 12
  const again = setInterval(() => {
    check()
    if (!--looks) clearInterval(again)
  }, 1500)
}
navigation()

archive()
screening(motion)
contact()
skills()
media()
root.classList.add('ready')
atmosphere(motion)
enhance(motion)
chapters(motion)
fit()
figure(motion)
glide(motion)
tale(motion)
cipher(motion)
