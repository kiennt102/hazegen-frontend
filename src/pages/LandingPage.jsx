import { useNavigate } from 'react-router-dom'
import {
  Layers, Image, Film, Clock, Zap, Lock, Globe, ChevronRight,
  ArrowRight, Cloud, Cpu, SlidersHorizontal,
} from 'lucide-react'

export default function LandingPage() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-void font-body overflow-x-hidden">
      {/* ── Navbar ── */}
      <nav className="fixed top-0 inset-x-0 z-50 border-b border-white/5 glass">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-burnt to-bitcoin flex items-center justify-center shadow-glow-sm">
              <Cloud className="w-4 h-4 text-white" />
            </div>
            <span className="font-heading font-semibold text-lg tracking-tight">
              Haze<span className="text-gradient">Gen</span>
            </span>
          </div>
          <div className="hidden md:flex items-center gap-8">
            {['Features', 'How It Works', 'Modes'].map((l) => (
              <a
                key={l}
                href={`#${l.toLowerCase().replace(/\s+/g, '-')}`}
                className="font-mono text-xs tracking-wider text-muted hover:text-bitcoin transition-colors duration-200"
              >
                {l.toUpperCase()}
              </a>
            ))}
          </div>
          <button
            onClick={() => navigate('/app')}
            className="btn-gradient text-white font-body font-semibold text-sm px-5 py-2 rounded-full shadow-glow-sm hover:shadow-glow-md hover:scale-105 transition-all duration-300"
          >
            Launch App
          </button>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="relative min-h-screen flex items-center justify-center pt-16 overflow-hidden">
        {/* Grid texture */}
        <div className="absolute inset-0 bg-grid-pattern opacity-60" />
        {/* Ambient glow */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-bitcoin opacity-5 blur-[150px] rounded-full pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-burnt opacity-5 blur-[120px] rounded-full pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-16 items-center py-24">
          {/* Left copy */}
          <div className="space-y-8">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 glass rounded-full px-4 py-1.5">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-bitcoin opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-bitcoin" />
              </span>
              <span className="font-mono text-xs tracking-widest text-muted uppercase">AI Haze Engine — Live</span>
            </div>

            <h1 className="font-heading font-bold text-4xl sm:text-5xl md:text-7xl leading-tight">
              Transform Vision<br />
              Into <span className="text-gradient">Atmospheric</span><br />
              Art
            </h1>

            <p className="text-muted text-lg leading-relaxed max-w-lg">
              HazeGen uses a neural network trained on real-world atmospheric scattering
              to add photorealistic haze to any image or video — in seconds.
            </p>

            <div className="flex flex-wrap gap-4">
              <button
                onClick={() => navigate('/app')}
                className="btn-gradient text-white font-semibold px-8 py-4 rounded-full shadow-glow-sm hover:shadow-glow-md hover:scale-105 transition-all duration-300 flex items-center gap-2"
              >
                Start Generating <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href="#how-it-works"
                className="border border-white/20 text-white font-semibold px-8 py-4 rounded-full hover:border-white hover:bg-white/5 transition-all duration-300 flex items-center gap-2"
              >
                How It Works <ChevronRight className="w-4 h-4" />
              </a>
            </div>

            {/* Mini stats */}
            <div className="flex gap-8 pt-4">
              {[['4', 'Generation Modes'], ['Real-time', 'SSE Streaming'], ['GPU', 'Accelerated']].map(([val, label]) => (
                <div key={label}>
                  <p className="font-mono font-medium text-bitcoin text-lg">{val}</p>
                  <p className="text-muted text-xs tracking-wide">{label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right — 3D orb graphic */}
          <div className="flex items-center justify-center relative h-[350px] md:h-[450px]">
            {/* Outer spinning ring */}
            <div className="absolute w-[300px] md:w-[380px] h-[300px] md:h-[380px] rounded-full border border-bitcoin/20 animate-spin-slow" />
            {/* Inner reverse ring */}
            <div className="absolute w-[220px] md:w-[280px] h-[220px] md:h-[280px] rounded-full border border-gold/15 animate-spin-rev" />
            {/* Core orb */}
            <div className="animate-float w-[160px] md:w-[200px] h-[160px] md:h-[200px] rounded-full bg-gradient-to-br from-burnt via-bitcoin to-gold shadow-glow-md flex items-center justify-center relative z-10">
              <Cloud className="w-16 md:w-20 h-16 md:h-20 text-white/90" />
              <div className="absolute inset-0 rounded-full bg-gradient-to-br from-white/10 to-transparent" />
            </div>
            {/* Floating stat cards */}
            <div className="absolute top-4 right-4 animate-bounce-3 delay-500 glass rounded-xl px-3 py-2 shadow-glow-sm">
              <p className="font-mono text-xs text-muted">Alpha</p>
              <p className="font-mono text-sm font-medium text-bitcoin">0.75</p>
            </div>
            <div className="absolute bottom-8 left-0 animate-bounce-4 glass rounded-xl px-3 py-2 shadow-glow-sm">
              <p className="font-mono text-xs text-muted">Depth-aware</p>
              <p className="font-mono text-sm font-medium text-gold">Enabled</p>
            </div>
          </div>
        </div>

        {/* Scroll hint */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-50">
          <span className="font-mono text-xs tracking-widest text-muted uppercase">Scroll</span>
          <div className="w-px h-8 bg-gradient-to-b from-muted to-transparent" />
        </div>
      </section>

      {/* ── Features ── */}
      <section id="features" className="bg-surface py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center space-y-4 mb-16">
            <p className="font-mono text-xs tracking-widest text-bitcoin uppercase">Capabilities</p>
            <h2 className="font-heading font-bold text-3xl md:text-5xl">
              Engineered for <span className="text-gradient">Precision</span>
            </h2>
            <p className="text-muted max-w-xl mx-auto leading-relaxed">
              Every pixel processed through a depth-aware scattering model trained on atmospheric physics.
            </p>
          </div>

          <div id="features" className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: Cpu,
                title: 'Neural Depth Estimation',
                desc: 'Depth Anything v2 extracts per-pixel distance maps so haze naturally occludes distant objects.',
                color: 'bitcoin',
              },
              {
                icon: SlidersHorizontal,
                title: 'Airlight Style Transfer',
                desc: 'A reference hazy image sets the atmospheric color palette — fog, smog, mist, or golden haze.',
                color: 'burnt',
              },
              {
                icon: Zap,
                title: 'GPU-Accelerated',
                desc: 'Single shared CUDA worker processes images and video frames at maximum throughput.',
                color: 'gold',
              },
              {
                icon: Lock,
                title: 'Local & Private',
                desc: 'Everything runs on your machine. No uploads to third-party servers. Your assets stay yours.',
                color: 'bitcoin',
              },
              {
                icon: Globe,
                title: 'SSE Streaming',
                desc: 'Batch processing streams results back one-by-one as each image completes — no waiting for the full queue.',
                color: 'burnt',
              },
              {
                icon: Clock,
                title: 'Timeline Control',
                desc: 'Assign different haze intensities to specific time segments within a single video.',
                color: 'gold',
              },
            ].map(({ icon: Icon, title, desc, color }) => (
              <div
                key={title}
                className="group relative bg-void border border-white/10 rounded-2xl p-8 hover:-translate-y-1 hover:border-bitcoin/50 hover:shadow-glow-lg transition-all duration-300 overflow-hidden"
              >
                <Icon className="absolute bottom-6 right-6 w-16 h-16 opacity-5 group-hover:opacity-10 transition-opacity duration-300" />
                <div className={`w-10 h-10 rounded-lg bg-${color}/20 border border-${color}/40 flex items-center justify-center mb-5`}>
                  <Icon className={`w-5 h-5 text-${color}`} />
                </div>
                <h3 className="font-heading font-semibold text-lg mb-2">{title}</h3>
                <p className="text-muted text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section id="how-it-works" className="bg-void py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center space-y-4 mb-16">
            <p className="font-mono text-xs tracking-widest text-bitcoin uppercase">Process</p>
            <h2 className="font-heading font-bold text-3xl md:text-5xl">
              Three Steps to <span className="text-gradient">Atmospheric</span>
            </h2>
          </div>

          <div className="relative max-w-3xl mx-auto space-y-0">
            {/* Vertical timeline line */}
            <div className="absolute left-7 top-0 bottom-0 w-px bg-gradient-to-b from-bitcoin via-burnt to-transparent" />

            {[
              {
                n: '01',
                title: 'Upload Your Media',
                desc: 'Drop in a clean image, a folder of images, or a video. Then provide a hazy reference image that captures the atmospheric style you want to emulate.',
              },
              {
                n: '02',
                title: 'Configure Haze Parameters',
                desc: 'Set the alpha (intensity 0–1) and optionally max_beta (depth sharpness). For videos, you can define per-segment timelines for dynamic haze effects.',
              },
              {
                n: '03',
                title: 'Download Results',
                desc: 'Single images return immediately as PNG. Batches stream back via SSE as each processes. Videos are encoded and returned as MP4.',
              },
            ].map(({ n, title, desc }, i) => (
              <div key={n} className="relative flex gap-8 pb-12 last:pb-0">
                {/* Node */}
                <div className="relative z-10 flex-shrink-0 w-14 h-14 rounded-full border border-bitcoin bg-void flex items-center justify-center shadow-glow-sm">
                  <span className="font-mono text-xs font-medium text-bitcoin">{n}</span>
                </div>
                {/* Content card with corner accents */}
                <div className="relative flex-1 bg-surface rounded-2xl p-6 border border-white/10 group hover:border-bitcoin/30 transition-all duration-300">
                  {/* Corner accents */}
                  <div className="absolute top-3 left-3 w-4 h-4 border-t border-l border-bitcoin/50" />
                  <div className="absolute bottom-3 right-3 w-4 h-4 border-b border-r border-bitcoin/50" />
                  <h3 className="font-heading font-semibold text-lg mb-2">{title}</h3>
                  <p className="text-muted text-sm leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Modes ── */}
      <section id="modes" className="bg-surface py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center space-y-4 mb-16">
            <p className="font-mono text-xs tracking-widest text-bitcoin uppercase">Generation Modes</p>
            <h2 className="font-heading font-bold text-3xl md:text-5xl">
              Four Ways to <span className="text-gradient">Generate</span>
            </h2>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {[
              {
                icon: Image,
                badge: 'IMAGE',
                title: 'Single Image',
                desc: 'Upload one clean image and one style reference. Get back a hazy PNG instantly. Perfect for testing and single-asset production.',
                endpoint: 'POST /api/haze/image',
              },
              {
                icon: Layers,
                badge: 'BATCH',
                title: 'Folder / Batch',
                desc: 'Upload multiple images at once. Results stream back one-by-one via Server-Sent Events so you see progress in real-time.',
                endpoint: 'POST /api/haze/folder',
              },
              {
                icon: Film,
                badge: 'VIDEO',
                title: 'Video — Fixed Alpha',
                desc: 'Apply a single uniform haze intensity across every frame of a video. Fast, simple, consistent.',
                endpoint: 'POST /api/haze/video',
              },
              {
                icon: Clock,
                badge: 'TIMELINE',
                title: 'Video — Timeline',
                desc: 'Define per-segment alpha values tied to timestamps. Fade haze in and out dramatically over time.',
                endpoint: 'POST /api/haze/video/timeline',
              },
            ].map(({ icon: Icon, badge, title, desc, endpoint }) => (
              <div
                key={title}
                className="group bg-void border border-white/10 rounded-2xl p-8 hover:-translate-y-1 hover:border-bitcoin/50 hover:shadow-glow-lg transition-all duration-300 flex gap-5"
              >
                <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-bitcoin/15 border border-bitcoin/40 flex items-center justify-center group-hover:shadow-glow-sm transition-all duration-300">
                  <Icon className="w-6 h-6 text-bitcoin" />
                </div>
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] tracking-widest text-burnt bg-burnt/10 border border-burnt/30 px-2 py-0.5 rounded">{badge}</span>
                    <h3 className="font-heading font-semibold text-lg">{title}</h3>
                  </div>
                  <p className="text-muted text-sm leading-relaxed">{desc}</p>
                  <p className="font-mono text-xs text-white/30 pt-1">{endpoint}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <button
              onClick={() => navigate('/app')}
              className="btn-gradient text-white font-semibold px-10 py-4 rounded-full shadow-glow-sm hover:shadow-glow-md hover:scale-105 transition-all duration-300 inline-flex items-center gap-2"
            >
              Open App <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="bg-void border-t border-white/5 py-10">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-gradient-to-br from-burnt to-bitcoin flex items-center justify-center">
              <Cloud className="w-3 h-3 text-white" />
            </div>
            <span className="font-heading font-semibold text-sm">HazeGen</span>
          </div>
          <p className="font-mono text-xs text-muted tracking-wide">
            Neural Atmospheric Haze Engine — HazeGen API
          </p>
          <div className="flex gap-6">
            {['Image', 'Batch', 'Video', 'Timeline'].map((m) => (
              <button
                key={m}
                onClick={() => navigate('/app')}
                className="font-mono text-xs text-muted hover:text-bitcoin transition-colors duration-200 uppercase tracking-wider"
              >
                {m}
              </button>
            ))}
          </div>
        </div>
      </footer>
    </div>
  )
}
