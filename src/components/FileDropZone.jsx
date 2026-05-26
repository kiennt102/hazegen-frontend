import { useRef } from 'react'
import { Upload } from 'lucide-react'

export default function FileDropZone({ label, accept, multiple = false, files, onChange }) {
  const inputRef = useRef(null)

  function handleDrop(e) {
    e.preventDefault()
    const dropped = multiple ? [...e.dataTransfer.files] : [e.dataTransfer.files[0]]
    onChange(multiple ? dropped : dropped[0])
  }

  function handleChange(e) {
    const selected = multiple ? [...e.target.files] : e.target.files[0]
    onChange(selected)
  }

  const isEmpty = multiple ? !files?.length : !files

  return (
    <div
      onDrop={handleDrop}
      onDragOver={(e) => e.preventDefault()}
      onClick={() => inputRef.current?.click()}
      className="group relative border border-dashed border-white/20 rounded-xl p-6 flex flex-col items-center justify-center gap-3 cursor-pointer hover:border-bitcoin/50 hover:bg-bitcoin/5 transition-all duration-300 min-h-[120px]"
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={handleChange}
      />
      {isEmpty ? (
        <>
          <div className="w-10 h-10 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center group-hover:border-bitcoin/40 group-hover:bg-bitcoin/10 transition-all duration-300">
            <Upload className="w-5 h-5 text-muted group-hover:text-bitcoin transition-colors duration-300" />
          </div>
          <div className="text-center">
            <p className="font-body text-sm text-white/70">{label}</p>
            <p className="font-mono text-xs text-muted mt-0.5">Click or drag & drop</p>
          </div>
        </>
      ) : (
        <div className="text-center space-y-1">
          <div className="w-10 h-10 rounded-lg bg-bitcoin/15 border border-bitcoin/40 flex items-center justify-center mx-auto mb-2">
            <Upload className="w-5 h-5 text-bitcoin" />
          </div>
          {multiple ? (
            <p className="font-mono text-sm text-bitcoin">{files.length} file{files.length !== 1 ? 's' : ''} selected</p>
          ) : (
            <p className="font-mono text-sm text-bitcoin truncate max-w-[200px]">{files.name}</p>
          )}
          <p className="font-mono text-xs text-muted">Click to change</p>
        </div>
      )}
    </div>
  )
}
