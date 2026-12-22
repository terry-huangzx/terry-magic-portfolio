import React, { useEffect, useRef, useState } from 'react'

// Salamander Grand Piano samples (Alexander Holm, CC-BY 3.0), in public/piano/.
// Notes between samples are pitch-shifted from the nearest one.
const SAMPLES = { 60: 'C4', 63: 'Ds4', 66: 'Fs4', 69: 'A4', 72: 'C5' }

// One octave, C4 to C5. Black-key `left` values match the original layout.
const WHITE = [60, 62, 64, 65, 67, 69, 71, 72]
const BLACK = [
  { midi: 61, left: '8%' },
  { midi: 63, left: '21%' },
  { midi: 66, left: '46%' },
  { midi: 68, left: '59%' },
  { midi: 70, left: '72%' },
]

let ctx = null
let buffersPromise = null

function getCtx() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)()
  return ctx
}

// Fetch and decode every sample once, the first time the piano is touched.
function loadBuffers() {
  if (!buffersPromise) {
    const ac = getCtx()
    const base = import.meta.env.BASE_URL
    buffersPromise = Promise.all(
      Object.entries(SAMPLES).map(async ([midi, name]) => {
        const res = await fetch(`${base}piano/${name}.mp3`)
        const buf = await ac.decodeAudioData(await res.arrayBuffer())
        return [Number(midi), buf]
      })
    ).then((pairs) => new Map(pairs))
  }
  return buffersPromise
}

function nearestSample(midi) {
  return Object.keys(SAMPLES)
    .map(Number)
    .reduce((best, s) => (Math.abs(s - midi) < Math.abs(best - midi) ? s : best))
}

async function playNote(midi) {
  const ac = getCtx()
  if (ac.state === 'suspended') await ac.resume()
  const buffers = await loadBuffers()
  const sampleMidi = nearestSample(midi)
  const src = ac.createBufferSource()
  src.buffer = buffers.get(sampleMidi)
  src.playbackRate.value = Math.pow(2, (midi - sampleMidi) / 12)
  const gain = ac.createGain()
  gain.gain.value = 0.8
  src.connect(gain).connect(ac.destination)
  src.start()
  // Returned function = lifting the key: damp the string instead of cutting it off.
  return () => {
    const t = ac.currentTime
    gain.gain.cancelScheduledValues(t)
    gain.gain.setValueAtTime(gain.gain.value, t)
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.4)
    src.stop(t + 0.45)
  }
}

const notes = ['C4','C sharp 4','D4','D sharp 4','E4','F4','F sharp 4','G4','G sharp 4','A4','A sharp 4','B4','C5']

export default function Piano({onNote}) {
  const [pressed, setPressed] = useState(() => new Set())
  const releases = useRef(new Map())
  const mouseDown = useRef(false)
  useEffect(() => {
    const held = releases.current
    return () => {
      for (const stop of held.values()) stop?.()
      held.clear()
    }
  }, [])

  const press = (midi) => {
    if (releases.current.has(midi)) return
    const pending = () => {}
    releases.current.set(midi, pending)
    onNote?.(midi)
    setPressed((p) => new Set(p).add(midi))
    playNote(midi).then((release) => {
      // Key may already be up by the time the samples finished loading.
      if (releases.current.get(midi) === pending) releases.current.set(midi, release)
      else release()
    }).catch(() => {
      if (releases.current.get(midi) === pending) release(midi)
    })
  }

  const release = (midi) => {
    if (!releases.current.has(midi)) return
    const fn = releases.current.get(midi)
    releases.current.delete(midi)
    if (fn) fn()
    setPressed((p) => {
      const n = new Set(p)
      n.delete(midi)
      return n
    })
  }

  const releaseAll = () => {
    mouseDown.current = false
    ;[...releases.current.keys()].forEach(release)
  }

  const keyProps = (midi) => ({
    role: 'button',
    tabIndex: 0,
    'aria-label': notes[midi-60],
    onKeyDown: (e) => {
      if (e.key==='Enter'||e.key===' ') {
        e.preventDefault()
        if (!e.repeat) press(midi)
      }
    },
    onKeyUp: (e) => { if (e.key==='Enter'||e.key===' ') release(midi) },
    onBlur: () => release(midi),
    onPointerDown: (e) => {
      e.preventDefault()
      e.stopPropagation()
      e.currentTarget.releasePointerCapture?.(e.pointerId)
      mouseDown.current = true
      press(midi)
    },
    // Drag across the keys for a glissando.
    onPointerEnter: () => mouseDown.current && press(midi),
    onPointerLeave: () => release(midi),
    onPointerUp: () => release(midi),
  })

  return (
    <div
      className="piano-keys"
      onPointerEnter={()=>loadBuffers().catch(()=>{buffersPromise=null})}
      onPointerUp={releaseAll}
      onPointerLeave={releaseAll}
      onPointerCancel={releaseAll}
    >
      {WHITE.map((m) => (
        <div key={m} className={`k-w${pressed.has(m) ? ' down' : ''}`} {...keyProps(m)} />
      ))}
      {BLACK.map(({ midi, left }) => (
        <div
          key={midi}
          className={`k-b${pressed.has(midi) ? ' down' : ''}`}
          style={{ left }}
          {...keyProps(midi)}
        />
      ))}
    </div>
  )
}
