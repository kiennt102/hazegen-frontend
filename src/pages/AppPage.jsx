import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Image, Layers, Film, Clock, Cloud, ArrowLeft,
  Download, Plus, Trash2, CheckCircle, XCircle, Loader2,
} from 'lucide-react'
import FileDropZone from '../components/FileDropZone'
import AlphaSlider from '../components/AlphaSlider'

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000'

// Bypass ngrok browser warning interstitial page
const NGROK_HEADER = { 'ngrok-skip-browser-warning': 'true' }

function apiFetch(url, options = {}) {
  return fetch(url, {
    ...options,
    headers: { ...NGROK_HEADER, ...(options.headers || {}) },
  })
}

function useBackendStatus() {
  const [online, setOnline] = useState(null) // null = checking
  const check = useCallback(async () => {
    try {
      const res = await apiFetch(`${API}/api/health`, { signal: AbortSignal.timeout(4000) })
      setOnline(res.ok)
    } catch {
      setOnline(false)
    }
  }, [])
  useEffect(() => {
    check()
    const id = setInterval(check, 15000)
    return () => clearInterval(id)
  }, [check])
  return online
}

const MODES = [
  { id: 'image',    icon: Image,  label: 'Single Image',    badge: 'IMAGE' },
  { id: 'folder',   icon: Layers, label: 'Folder / Batch',  badge: 'BATCH' },
  { id: 'video',    icon: Film,   label: 'Video — Fixed',   badge: 'VIDEO' },
  { id: 'timeline', icon: Clock,  label: 'Video — Timeline',badge: 'TIMELINE' },
]

// ── Single Image Mode ──────────────────────────────────────────────────────────
function SingleImageMode({ backendOnline }) {
  const [content, setContent] = useState(null)
  const [style, setStyle]     = useState(null)
  const [alpha, setAlpha]     = useState(0.5)
  const [maxBeta, setMaxBeta] = useState(8.0)
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')
  const [preview, setPreview] = useState(null)
  const [resultUrl, setResultUrl] = useState(null)

  async function handleSubmit(e) {
    e.preventDefault()
    if (!content || !style) { setError('Please select both images.'); return }
    setError(''); setLoading(true); setResultUrl(null); setPreview(null)
    const fd = new FormData()
    fd.append('content_image', content)
    fd.append('style_image', style)
    fd.append('alpha', alpha)
    fd.append('max_beta', maxBeta)
    try {
      const res = await apiFetch(`${API}/api/haze/image`, { method: 'POST', body: fd })
      if (!res.ok) throw new Error(`Server error: ${res.status}`)
      const blob = await res.blob()
      const url  = URL.createObjectURL(blob)
      setPreview(url)
      setResultUrl(url)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="font-body text-sm text-white/70">Clean Image</label>
          <FileDropZone label="Upload content image" accept="image/*" files={content} onChange={setContent} />
        </div>
        <div className="space-y-2">
          <label className="font-body text-sm text-white/70">Style Reference (Hazy)</label>
          <FileDropZone label="Upload style image" accept="image/*" files={style} onChange={setStyle} />
        </div>
      </div>

      <AlphaSlider value={alpha} onChange={setAlpha} />

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="font-body text-sm text-white/70">Depth Sharpness (Max Beta)</label>
          <span className="font-mono text-sm text-bitcoin">{maxBeta.toFixed(1)}</span>
        </div>
        <input
          type="range" min="1" max="20" step="0.5" value={maxBeta}
          onChange={(e) => setMaxBeta(parseFloat(e.target.value))}
          className="w-full h-2 appearance-none rounded-full cursor-pointer"
          style={{ background: `linear-gradient(to right, #1D4ED8 ${(maxBeta-1)/19*100}%, #1E293B ${(maxBeta-1)/19*100}%)` }}
        />
      </div>

      {error && (
        <div className="flex items-center gap-2 text-red-400 bg-red-400/10 border border-red-400/30 rounded-lg px-4 py-3">
          <XCircle className="w-4 h-4 flex-shrink-0" />
          <span className="text-sm font-mono">{error}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={loading || !backendOnline}
        className="w-full btn-gradient text-white font-semibold py-3.5 rounded-full shadow-glow-sm hover:shadow-glow-md hover:scale-[1.01] transition-all duration-300 disabled:opacity-50 disabled:scale-100 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Processing…</> : 'Generate Hazy Image'}
      </button>

      {preview && (
        <div className="space-y-4">
          <div className="border border-white/10 rounded-xl overflow-hidden">
            <img src={preview} alt="Hazy result" className="w-full object-contain max-h-[500px]" />
          </div>
          <a
            href={resultUrl}
            download={`hazy_alpha_${alpha.toFixed(3)}.png`}
            className="w-full flex items-center justify-center gap-2 border border-bitcoin/50 text-bitcoin font-semibold py-3 rounded-full hover:bg-bitcoin/10 hover:shadow-glow-sm transition-all duration-300"
          >
            <Download className="w-4 h-4" /> Download PNG
          </a>
        </div>
      )}
    </form>
  )
}

// ── Folder / Batch Mode ───────────────────────────────────────────────────────
function FolderMode({ backendOnline }) {
  const [contents, setContents] = useState([])
  const [style, setStyle]       = useState(null)
  const [alpha, setAlpha]       = useState(0.5)
  const [maxBeta, setMaxBeta]   = useState(8.0)
  const [streaming, setStreaming] = useState(false)
  const [results, setResults]   = useState([])
  const [done, setDone]         = useState(false)
  const [error, setError]       = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    if (!contents.length || !style) { setError('Please select images and a style.'); return }
    setError(''); setStreaming(true); setResults([]); setDone(false)

    const fd = new FormData()
    contents.forEach((f) => fd.append('content_images', f))
    fd.append('style_image', style)
    fd.append('alpha', alpha)
    fd.append('max_beta', maxBeta)

    try {
      const res = await apiFetch(`${API}/api/haze/folder`, { method: 'POST', body: fd })
      if (!res.ok) throw new Error(`Server error: ${res.status}`)
      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let buf = ''
      while (true) {
        const { done: d, value } = await reader.read()
        if (d) break
        buf += decoder.decode(value, { stream: true })
        const lines = buf.split('\n\n')
        buf = lines.pop()
        for (const line of lines) {
          if (!line.startsWith('data: ')) continue
          const payload = JSON.parse(line.slice(6))
          if (payload.done) { setDone(true); continue }
          setResults((prev) => [...prev, payload])
        }
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setStreaming(false)
    }
  }

  function downloadResult(r) {
    const link = document.createElement('a')
    link.href = `data:image/png;base64,${r.image_b64}`
    link.download = `hazy_${r.filename}`
    link.click()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="font-body text-sm text-white/70">Content Images (Multiple)</label>
          <FileDropZone label="Upload images" accept="image/*" multiple files={contents} onChange={setContents} />
        </div>
        <div className="space-y-2">
          <label className="font-body text-sm text-white/70">Style Reference (Hazy)</label>
          <FileDropZone label="Upload style image" accept="image/*" files={style} onChange={setStyle} />
        </div>
      </div>

      <AlphaSlider value={alpha} onChange={setAlpha} />

      {error && (
        <div className="flex items-center gap-2 text-red-400 bg-red-400/10 border border-red-400/30 rounded-lg px-4 py-3">
          <XCircle className="w-4 h-4 flex-shrink-0" />
          <span className="text-sm font-mono">{error}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={streaming || !backendOnline}
        className="w-full btn-gradient text-white font-semibold py-3.5 rounded-full shadow-glow-sm hover:shadow-glow-md hover:scale-[1.01] transition-all duration-300 disabled:opacity-50 disabled:scale-100 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {streaming ? <><Loader2 className="w-4 h-4 animate-spin" /> Streaming Results…</> : 'Process Batch'}
      </button>

      {results.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs text-muted uppercase tracking-wider">Results</span>
            {done && (
              <span className="flex items-center gap-1 font-mono text-xs text-bitcoin">
                <CheckCircle className="w-3 h-3" /> All done
              </span>
            )}
          </div>
          <div className="grid gap-3 max-h-[500px] overflow-y-auto pr-1">
            {results.map((r) => (
              <div key={r.index} className="flex items-center gap-4 bg-surface border border-white/10 rounded-xl p-3 hover:border-bitcoin/30 transition-colors duration-200">
                {r.status === 'ok' ? (
                  <img src={`data:image/png;base64,${r.image_b64}`} alt={r.filename} className="w-16 h-16 object-cover rounded-lg flex-shrink-0" />
                ) : (
                  <div className="w-16 h-16 rounded-lg bg-red-400/10 border border-red-400/30 flex items-center justify-center flex-shrink-0">
                    <XCircle className="w-6 h-6 text-red-400" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="font-mono text-sm text-white truncate">{r.filename}</p>
                  <p className="font-mono text-xs text-muted">{r.index + 1} / {r.total}</p>
                  {r.status === 'error' && <p className="font-mono text-xs text-red-400 mt-0.5">{r.error}</p>}
                </div>
                {r.status === 'ok' && (
                  <button
                    type="button"
                    onClick={() => downloadResult(r)}
                    className="flex-shrink-0 w-8 h-8 rounded-lg bg-bitcoin/15 border border-bitcoin/40 flex items-center justify-center hover:bg-bitcoin/25 hover:shadow-glow-sm transition-all duration-200"
                  >
                    <Download className="w-4 h-4 text-bitcoin" />
                  </button>
                )}
              </div>
            ))}
            {streaming && (
              <div className="flex items-center gap-3 px-4 py-3">
                <Loader2 className="w-4 h-4 text-bitcoin animate-spin" />
                <span className="font-mono text-xs text-muted">Processing next image…</span>
              </div>
            )}
          </div>
        </div>
      )}
    </form>
  )
}

function b64ToBlob(b64, mime) {
  const bytes = atob(b64)
  const arr = new Uint8Array(bytes.length)
  for (let i = 0; i < bytes.length; i++) arr[i] = bytes.charCodeAt(i)
  return new Blob([arr], { type: mime })
}

function VideoProgressBar({ status, progress }) {
  const isTranscoding = status === 'transcoding'
  const isProcessing  = status === 'processing'
  if (!isTranscoding && !isProcessing) return null
  return (
    <div className="space-y-2 bg-surface border border-white/10 rounded-xl px-4 py-3">
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-2 font-mono text-xs text-muted">
          <Loader2 className="w-3 h-3 animate-spin text-bitcoin" />
          {isTranscoding
            ? 'Converting codec to H.264…'
            : `Processing frame ${progress.current} / ${progress.total}`}
        </span>
        <span className="font-mono text-xs text-bitcoin font-semibold">
          {isTranscoding ? '—' : `${progress.percent}%`}
        </span>
      </div>
      <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-burnt to-bitcoin rounded-full transition-all duration-300"
          style={{ width: isTranscoding ? '5%' : `${progress.percent}%` }}
        />
      </div>
    </div>
  )
}

// ── Video Fixed Mode ──────────────────────────────────────────────────────────
function VideoFixedMode({ backendOnline }) {
  const [video, setVideo]     = useState(null)
  const [style, setStyle]     = useState(null)
  const [alpha, setAlpha]     = useState(0.5)
  const [maxBeta, setMaxBeta] = useState(8.0)
  const [status, setStatus]   = useState('')
  const [progress, setProgress] = useState({ current: 0, total: 0, percent: 0 })
  const [error, setError]     = useState('')
  const [resultUrl, setResultUrl] = useState(null)
  const [fileName, setFileName]   = useState('')

  const isProcessing = status === 'transcoding' || status === 'processing'

  async function handleSubmit(e) {
    e.preventDefault()
    if (!video || !style) { setError('Please select a video and a style image.'); return }
    setError(''); setStatus('transcoding'); setProgress({ current: 0, total: 0, percent: 0 }); setResultUrl(null)
    const fd = new FormData()
    fd.append('video', video)
    fd.append('style_image', style)
    fd.append('alpha', alpha)
    fd.append('max_beta', maxBeta)
    try {
      const res = await apiFetch(`${API}/api/haze/video`, { method: 'POST', body: fd })
      if (!res.ok) throw new Error(`Server error: ${res.status}`)
      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let buf = ''
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        buf += decoder.decode(value, { stream: true })
        const lines = buf.split('\n\n')
        buf = lines.pop()
        for (const line of lines) {
          if (!line.startsWith('data: ')) continue
          const payload = JSON.parse(line.slice(6))
          if (payload.status === 'error') throw new Error(payload.error)
          if (payload.status === 'transcoding') setStatus('transcoding')
          if (payload.status === 'processing') {
            setStatus('processing')
            setProgress({ current: payload.progress, total: payload.total, percent: payload.percent })
          }
          if (payload.status === 'done') {
            const blob = b64ToBlob(payload.video_b64, 'video/mp4')
            setResultUrl(URL.createObjectURL(blob))
            setFileName(payload.filename)
            setStatus('done')
          }
        }
      }
    } catch (err) {
      setError(err.message)
      setStatus('')
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="font-body text-sm text-white/70">Input Video</label>
          <FileDropZone label="Upload video file" accept="video/*" files={video} onChange={setVideo} />
        </div>
        <div className="space-y-2">
          <label className="font-body text-sm text-white/70">Style Reference (Hazy)</label>
          <FileDropZone label="Upload style image" accept="image/*" files={style} onChange={setStyle} />
        </div>
      </div>

      <AlphaSlider value={alpha} onChange={setAlpha} />

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="font-body text-sm text-white/70">Depth Sharpness (Max Beta)</label>
          <span className="font-mono text-sm text-bitcoin">{maxBeta.toFixed(1)}</span>
        </div>
        <input
          type="range" min="1" max="20" step="0.5" value={maxBeta}
          onChange={(e) => setMaxBeta(parseFloat(e.target.value))}
          className="w-full h-2 appearance-none rounded-full cursor-pointer"
          style={{ background: `linear-gradient(to right, #1D4ED8 ${(maxBeta-1)/19*100}%, #1E293B ${(maxBeta-1)/19*100}%)` }}
        />
      </div>

      {error && (
        <div className="flex items-center gap-2 text-red-400 bg-red-400/10 border border-red-400/30 rounded-lg px-4 py-3">
          <XCircle className="w-4 h-4 flex-shrink-0" />
          <span className="text-sm font-mono">{error}</span>
        </div>
      )}

      <VideoProgressBar status={status} progress={progress} />

      <button
        type="submit"
        disabled={isProcessing || !backendOnline}
        className="w-full btn-gradient text-white font-semibold py-3.5 rounded-full shadow-glow-sm hover:shadow-glow-md hover:scale-[1.01] transition-all duration-300 disabled:opacity-50 disabled:scale-100 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {isProcessing ? <><Loader2 className="w-4 h-4 animate-spin" /> Processing…</> : 'Generate Hazy Video'}
      </button>

      {resultUrl && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-bitcoin font-mono text-xs">
            <CheckCircle className="w-4 h-4" /> Done! Video ready.
          </div>
          <video src={resultUrl} controls className="w-full rounded-xl border border-white/10" />
          <a
            href={resultUrl}
            download={fileName}
            className="w-full flex items-center justify-center gap-2 border border-bitcoin/50 text-bitcoin font-semibold py-3 rounded-full hover:bg-bitcoin/10 hover:shadow-glow-sm transition-all duration-300"
          >
            <Download className="w-4 h-4" /> Download MP4
          </a>
        </div>
      )}
    </form>
  )
}

// ── Video Timeline Mode ───────────────────────────────────────────────────────
function TimelineMode({ backendOnline }) {
  const [video, setVideo]         = useState(null)
  const [style, setStyle]         = useState(null)
  const [defaultAlpha, setDefault] = useState(0.5)
  const [maxBeta, setMaxBeta]     = useState(8.0)
  const [segments, setSegments]   = useState([{ start: '0:0', end: '0:30', alpha: 0.7 }])
  const [status, setStatus]       = useState('')
  const [progress, setProgress]   = useState({ current: 0, total: 0, percent: 0 })
  const [error, setError]         = useState('')
  const [resultUrl, setResultUrl] = useState(null)
  const [fileName, setFileName]   = useState('')

  const isProcessing = status === 'transcoding' || status === 'processing'

  function addSegment() {
    setSegments((s) => [...s, { start: '0:0', end: '0:30', alpha: 0.5 }])
  }
  function removeSegment(i) {
    setSegments((s) => s.filter((_, idx) => idx !== i))
  }
  function updateSegment(i, field, val) {
    setSegments((s) => s.map((seg, idx) => idx === i ? { ...seg, [field]: val } : seg))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!video || !style) { setError('Please select a video and a style image.'); return }
    setError(''); setStatus('transcoding'); setProgress({ current: 0, total: 0, percent: 0 }); setResultUrl(null)

    const timeline = JSON.stringify({ segments })
    const fd = new FormData()
    fd.append('video', video)
    fd.append('style_image', style)
    fd.append('timeline', timeline)
    fd.append('default_alpha', defaultAlpha)
    fd.append('max_beta', maxBeta)

    try {
      const res = await apiFetch(`${API}/api/haze/video/timeline`, { method: 'POST', body: fd })
      if (!res.ok) throw new Error(`Server error: ${res.status}`)
      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let buf = ''
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        buf += decoder.decode(value, { stream: true })
        const lines = buf.split('\n\n')
        buf = lines.pop()
        for (const line of lines) {
          if (!line.startsWith('data: ')) continue
          const payload = JSON.parse(line.slice(6))
          if (payload.status === 'error') throw new Error(payload.error)
          if (payload.status === 'transcoding') setStatus('transcoding')
          if (payload.status === 'processing') {
            setStatus('processing')
            setProgress({ current: payload.progress, total: payload.total, percent: payload.percent })
          }
          if (payload.status === 'done') {
            const blob = b64ToBlob(payload.video_b64, 'video/mp4')
            setResultUrl(URL.createObjectURL(blob))
            setFileName(payload.filename)
            setStatus('done')
          }
        }
      }
    } catch (err) {
      setError(err.message)
      setStatus('')
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="font-body text-sm text-white/70">Input Video</label>
          <FileDropZone label="Upload video file" accept="video/*" files={video} onChange={setVideo} />
        </div>
        <div className="space-y-2">
          <label className="font-body text-sm text-white/70">Style Reference (Hazy)</label>
          <FileDropZone label="Upload style image" accept="image/*" files={style} onChange={setStyle} />
        </div>
      </div>

      <AlphaSlider value={defaultAlpha} onChange={setDefault} label="Default Alpha (frames outside segments)" />

      {/* Timeline segments */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <p className="font-body text-sm text-white/70">Timeline Segments</p>
          <button
            type="button"
            onClick={addSegment}
            className="flex items-center gap-1.5 font-mono text-xs text-bitcoin hover:text-gold transition-colors duration-200"
          >
            <Plus className="w-3.5 h-3.5" /> Add Segment
          </button>
        </div>

        {/* Header row */}
        <div className="grid grid-cols-[1fr_1fr_100px_32px] gap-3 px-1">
          {['Start (M:S)', 'End (M:S)', 'Alpha', ''].map((h) => (
            <span key={h} className="font-mono text-xs text-muted">{h}</span>
          ))}
        </div>

        {segments.map((seg, i) => (
          <div key={i} className="grid grid-cols-[1fr_1fr_100px_32px] gap-3 items-center">
            <input
              type="text"
              value={seg.start}
              onChange={(e) => updateSegment(i, 'start', e.target.value)}
              placeholder="0:10"
              className="bg-surface border-b-2 border-white/20 focus:border-bitcoin h-10 px-3 text-sm font-mono text-white placeholder:text-white/30 focus:outline-none transition-colors duration-200 rounded-t-lg"
            />
            <input
              type="text"
              value={seg.end}
              onChange={(e) => updateSegment(i, 'end', e.target.value)}
              placeholder="1:00"
              className="bg-surface border-b-2 border-white/20 focus:border-bitcoin h-10 px-3 text-sm font-mono text-white placeholder:text-white/30 focus:outline-none transition-colors duration-200 rounded-t-lg"
            />
            <div className="flex items-center gap-2">
              <input
                type="number"
                min="0"
                max="1"
                step="0.05"
                value={seg.alpha}
                onChange={(e) => updateSegment(i, 'alpha', parseFloat(e.target.value))}
                className="w-full bg-surface border-b-2 border-white/20 focus:border-bitcoin h-10 px-3 text-sm font-mono text-bitcoin focus:outline-none transition-colors duration-200 rounded-t-lg"
              />
            </div>
            <button
              type="button"
              onClick={() => removeSegment(i)}
              disabled={segments.length === 1}
              className="w-8 h-8 rounded-lg bg-red-500/10 border border-red-500/30 flex items-center justify-center hover:bg-red-500/20 hover:border-red-500/50 transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <Trash2 className="w-3.5 h-3.5 text-red-400" />
            </button>
          </div>
        ))}

        {/* Preview JSON */}
        <details className="mt-2">
          <summary className="font-mono text-xs text-muted cursor-pointer hover:text-white/50 transition-colors">
            Preview timeline JSON
          </summary>
          <pre className="mt-2 bg-surface border border-white/10 rounded-xl p-4 font-mono text-xs text-muted overflow-auto">
            {JSON.stringify({ segments }, null, 2)}
          </pre>
        </details>
      </div>

      {error && (
        <div className="flex items-center gap-2 text-red-400 bg-red-400/10 border border-red-400/30 rounded-lg px-4 py-3">
          <XCircle className="w-4 h-4 flex-shrink-0" />
          <span className="text-sm font-mono">{error}</span>
        </div>
      )}

      <VideoProgressBar status={status} progress={progress} />

      <button
        type="submit"
        disabled={isProcessing || !backendOnline}
        className="w-full btn-gradient text-white font-semibold py-3.5 rounded-full shadow-glow-sm hover:shadow-glow-md hover:scale-[1.01] transition-all duration-300 disabled:opacity-50 disabled:scale-100 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {isProcessing ? <><Loader2 className="w-4 h-4 animate-spin" /> Processing…</> : 'Generate Timeline Video'}
      </button>

      {resultUrl && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-bitcoin font-mono text-xs">
            <CheckCircle className="w-4 h-4" /> Done! Video ready.
          </div>
          <video src={resultUrl} controls className="w-full rounded-xl border border-white/10" />
          <a
            href={resultUrl}
            download={fileName}
            className="w-full flex items-center justify-center gap-2 border border-bitcoin/50 text-bitcoin font-semibold py-3 rounded-full hover:bg-bitcoin/10 hover:shadow-glow-sm transition-all duration-300"
          >
            <Download className="w-4 h-4" /> Download MP4
          </a>
        </div>
      )}
    </form>
  )
}

// ── App Page Shell ─────────────────────────────────────────────────────────────
export default function AppPage() {
  const navigate = useNavigate()
  const [activeMode, setActiveMode] = useState('image')
  const backendOnline = useBackendStatus()

  const ModeComponent = {
    image:    SingleImageMode,
    folder:   FolderMode,
    video:    VideoFixedMode,
    timeline: TimelineMode,
  }[activeMode]

  const activeInfo = MODES.find((m) => m.id === activeMode)

  const dotColor = backendOnline === null ? 'bg-yellow-400' : backendOnline ? 'bg-bitcoin' : 'bg-red-500'
  const statusText = backendOnline === null ? 'connecting…' : backendOnline ? (import.meta.env.VITE_API_URL ? new URL(import.meta.env.VITE_API_URL).host : 'localhost:8000') : 'offline'

  return (
    <div className="min-h-screen bg-void font-body">
      {/* ── Top bar ── */}
      <div className="fixed top-0 inset-x-0 z-50 border-b border-white/5 glass">
        <div className="max-w-7xl mx-auto px-6 h-14 flex items-center gap-4">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-muted hover:text-white transition-colors duration-200 group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform duration-200" />
            <span className="font-mono text-xs tracking-wider uppercase">Back</span>
          </button>
          <div className="w-px h-5 bg-white/10" />
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-gradient-to-br from-burnt to-bitcoin flex items-center justify-center shadow-glow-sm">
              <Cloud className="w-3 h-3 text-white" />
            </div>
            <span className="font-heading font-semibold text-sm">
              HazeGen <span className="text-gradient">Studio</span>
            </span>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              {backendOnline && <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${dotColor} opacity-75`} />}
              <span className={`relative inline-flex rounded-full h-2 w-2 ${dotColor}`} />
            </span>
            <span className="font-mono text-xs text-muted">{statusText}</span>
          </div>
        </div>
      </div>

      {/* ── Offline banner ── */}
      {backendOnline === false && (
        <div className="fixed top-14 inset-x-0 z-40 bg-red-500/15 border-b border-red-500/30 px-6 py-2 flex items-center justify-center gap-2">
          <XCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
          <span className="font-mono text-xs text-red-300">Backend đang offline — các tính năng generate bị tắt cho đến khi server khởi động.</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-6 pt-20 pb-12">
        <div className="grid lg:grid-cols-[260px_1fr] gap-8">
          {/* ── Sidebar mode selector ── */}
          <aside className="space-y-2 lg:sticky lg:top-20 lg:self-start">
            <p className="font-mono text-xs tracking-widest text-muted uppercase px-1 mb-4">Generation Mode</p>
            {MODES.map(({ id, icon: Icon, label, badge }) => {
              const active = activeMode === id
              return (
                <button
                  key={id}
                  onClick={() => setActiveMode(id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all duration-200 group
                    ${active
                      ? 'bg-bitcoin/15 border border-bitcoin/50 shadow-glow-sm'
                      : 'border border-transparent hover:bg-white/5 hover:border-white/10'
                    }`}
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-200
                    ${active ? 'bg-bitcoin/30 border border-bitcoin/60' : 'bg-white/5 border border-white/10 group-hover:border-white/20'}`}
                  >
                    <Icon className={`w-4 h-4 ${active ? 'text-bitcoin' : 'text-muted group-hover:text-white'}`} />
                  </div>
                  <div>
                    <span className={`font-body text-sm ${active ? 'text-white font-medium' : 'text-muted group-hover:text-white'}`}>
                      {label}
                    </span>
                    <br />
                    <span className={`font-mono text-[10px] tracking-widest ${active ? 'text-bitcoin' : 'text-white/20'}`}>
                      {badge}
                    </span>
                  </div>
                  {active && <div className="ml-auto w-1 h-6 rounded-full bg-bitcoin" />}
                </button>
              )
            })}

            {/* Info panel */}
            <div className="mt-6 bg-surface border border-white/10 rounded-xl p-4 space-y-2">
              <p className="font-mono text-xs tracking-widest text-muted uppercase">API Endpoint</p>
              <p className="font-mono text-xs text-bitcoin break-all">
                {activeMode === 'image'    && 'POST /api/haze/image'}
                {activeMode === 'folder'   && 'POST /api/haze/folder'}
                {activeMode === 'video'    && 'POST /api/haze/video'}
                {activeMode === 'timeline' && 'POST /api/haze/video/timeline'}
              </p>
            </div>
          </aside>

          {/* ── Main panel ── */}
          <main>
            {/* Mode header */}
            <div className="mb-8 pb-6 border-b border-white/10">
              <div className="flex items-center gap-3 mb-2">
                <span className="font-mono text-xs tracking-widest text-burnt bg-burnt/10 border border-burnt/30 px-2 py-0.5 rounded uppercase">
                  {activeInfo.badge}
                </span>
                <h1 className="font-heading font-bold text-2xl">{activeInfo.label}</h1>
              </div>
              <p className="text-muted text-sm">
                {activeMode === 'image'    && 'Generate a single hazy image from a clean source and a style reference.'}
                {activeMode === 'folder'   && 'Upload multiple images — results stream back in real-time via SSE.'}
                {activeMode === 'video'    && 'Apply uniform haze across every frame of a video with one alpha value.'}
                {activeMode === 'timeline' && 'Define per-segment haze intensity mapped to video timestamps.'}
              </p>
            </div>

            {/* Card wrapper */}
            <div className="bg-surface border border-white/10 rounded-2xl p-8 shadow-glow-lg">
              <ModeComponent key={activeMode} backendOnline={backendOnline} />
            </div>
          </main>
        </div>
      </div>
    </div>
  )
}
