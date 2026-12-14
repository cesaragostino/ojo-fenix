const header = document.querySelector('header')
const menu = document.querySelector('.menu')
const links = [...document.querySelectorAll('nav a')]
const sections = links.map(link => document.querySelector(link.hash))

function updateHeader() {
  header.classList.toggle('solid', window.scrollY > 48)
  const current = sections.findLastIndex(section => section.getBoundingClientRect().top <= 130)
  links.forEach((link, i) => {
    if (i === current) link.setAttribute('aria-current', 'location')
    else link.removeAttribute('aria-current')
  })
}
function toggleMenu(open) {
  header.classList.toggle('open', open)
  menu.setAttribute('aria-expanded', String(open))
  menu.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú')
}

updateHeader()
window.addEventListener('scroll', updateHeader, { passive: true })
window.addEventListener('resize', updateHeader)
menu.addEventListener('click', () => toggleMenu(!header.classList.contains('open')))
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleMenu(false)
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && header.classList.contains('open')) {
    toggleMenu(false)
    menu.focus()
  }
})
header.addEventListener('focusout', event => {
  if (!header.contains(event.relatedTarget)) toggleMenu(false)
})

const sound = document.querySelector('.sound')
const label = sound.querySelector('.sound-label')
const video = document.querySelector('video')
const experience = document.querySelector('#experience')
const errorMessage = document.querySelector('.audio-error')
const recordings = document.querySelectorAll('audio')
const audioFiles = new Map()
let pendingAudio

// Un archivo local permite desplazarse incluso si el servidor ignora Range.
function loadRecording(audio) {
  if (!audioFiles.has(audio)) {
    const file = fetch(audio.src).then(response => {
      if (!response.ok) throw new Error('Audio no disponible')
      return response.blob()
    }).then(blob => URL.createObjectURL(blob))
    audioFiles.set(audio, file)
  }
  return audioFiles.get(audio)
}

function silenceOthers(active) {
  pendingAudio = null
  for (const audio of recordings) {
    if (audio !== active) audio.pause()
  }
}

async function togglePlayback(audio, slider) {
  if (audio === pendingAudio) {
    pendingAudio = null
    return
  }
  if (!audio.paused) return audio.pause()
  silenceOthers(audio)
  errorMessage.textContent = ''
  try {
    if (location.protocol !== 'file:' && !audio.src.startsWith('blob:')) {
      pendingAudio = audio
      const url = await loadRecording(audio)
      if (pendingAudio !== audio) return
      pendingAudio = null
      audio.src = url
    }
    if (!audio.readyState) audio.currentTime = slider.valueAsNumber
    await audio.play()
  } catch (error) {
    if (error.name === 'AbortError') return
    if (pendingAudio === audio) pendingAudio = null
    audioFiles.delete(audio)
    if (audio.id === 'cuencos') label.textContent = 'Reintentar audio'
    errorMessage.textContent = 'No se pudo cargar la grabación. Volvé a intentarlo.'
  }
}

for (const track of document.querySelectorAll('.track')) {
  const audio = document.getElementById(track.dataset.audio)
  const name = track.querySelector('span').textContent.toLowerCase()
  const button = track.querySelector('button')
  const slider = track.querySelector('input')
  const time = track.querySelector('time')

  function updateTime(position) {
    slider.value = position
    slider.style.setProperty('--progress', 100 * slider.value / slider.max + '%')
    const seconds = Math.max(0, Math.ceil(slider.max - slider.value))
    time.textContent = '0:' + String(seconds).padStart(2, '0')
    time.dateTime = 'PT' + seconds + 'S'
  }

  function updateControls() {
    const playing = !audio.paused
    button.querySelector('use').setAttribute('href', playing ? '#pause' : '#play')
    button.setAttribute('aria-label', (playing ? 'Pausar ' : 'Escuchar ') + name)
    track.classList.toggle('playing', playing)
    if (audio.id === 'cuencos') {
      sound.setAttribute('aria-pressed', String(playing))
      label.textContent = playing ? 'Pausar cuencos' : 'Escuchar cuencos'
    }
  }

  const toggle = () => togglePlayback(audio, slider)
  if (audio.id === 'cuencos') sound.addEventListener('click', toggle)
  button.addEventListener('click', toggle)
  audio.addEventListener('play', updateControls)
  audio.addEventListener('pause', updateControls)
  audio.addEventListener('timeupdate', () => updateTime(audio.ended ? 0 : audio.currentTime))
  slider.addEventListener('input', () => {
    if (audio.readyState) audio.currentTime = slider.valueAsNumber
    updateTime(slider.valueAsNumber)
  })
}

document.querySelector('[data-video]').addEventListener('click', () => {
  silenceOthers()
  experience.showModal()
  // Los controles nativos permiten iniciar el video si el navegador bloquea la reproducción.
  video.play().catch(() => {})
})
experience.addEventListener('close', () => {
  video.pause()
  video.currentTime = 0
})

const services = {
  presencial: {
    type: 'Presencial · 3 días de seguimiento',
    photo: 'encuentro',
    text: [
      'Empezamos con una charla para que puedas contarme qué te trae a la sesión. Mientras descansás en la camilla, trabajo con sahumos y cuencos tibetanos.',
      'Durante los tres días siguientes continúo la armonización desde mi espacio y seguimos en contacto para conversar sobre lo que surja.'
    ]
  },
  distancia: {
    type: 'A distancia · 7 días consecutivos',
    photo: 'instrumentos',
    text: [
      'Coordinamos cuándo empezar y hablamos sobre lo que te gustaría trabajar. Antes de comenzar te pido por privado tu nombre completo, tu fecha de nacimiento y una foto reciente.',
      'Trabajo desde mi espacio durante siete días seguidos y te voy guiando a lo largo del proceso. Podés escribirme para compartir lo que te pasa y hacerme preguntas.'
    ]
  },
  sonido: {
    type: 'Presencial · Individual o grupal',
    photo: 'grupal',
    text: [
      'Te invito a buscar una posición cómoda y a prestar atención a tu respiración. De a poco voy sumando los sonidos de los cuencos tibetanos y del gong.',
      'Entre cada sonido hay momentos de silencio. Podés quedarte en la escucha, sin necesidad de saber meditar ni de sentir algo en particular.'
    ]
  }
}

const service = document.querySelector('#service')
document.querySelectorAll('[data-service]').forEach(button => {
  button.addEventListener('click', () => {
    const { type, photo, text } = services[button.dataset.service]
    const name = button.closest('article').querySelector('h3').textContent
    service.querySelector('img').src = 'media/' + photo + '.webp'
    service.querySelector('.kicker').textContent = type
    service.querySelector('h2').textContent = name
    service.querySelector('#details').replaceChildren(...text.map(paragraph => {
      const p = document.createElement('p')
      p.textContent = paragraph
      return p
    }))
    const message = 'Hola Olga, me interesa la sesión de ' + name.toLowerCase() + '. ¿Me contás los valores y la disponibilidad?'
    service.querySelector('a').href = 'https://wa.me/5491130453104?text=' + encodeURIComponent(message)
    service.showModal()
    service.scrollTop = 0
  })
})

document.querySelectorAll('dialog').forEach(dialog => {
  dialog.querySelector('.close').addEventListener('click', () => dialog.close())
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return
    const rect = dialog.getBoundingClientRect()
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close()
  })
})
