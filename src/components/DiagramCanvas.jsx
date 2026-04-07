import { useEffect, useRef, useState } from 'react'

export default function DiagramCanvas({ xml }) {
  const iframeRef = useRef(null)
  const [isFullscreen, setIsFullscreen] = useState(false)

  useEffect(() => {
    if (!xml) return

    function handleMessage(event) {
      if (event.origin !== 'https://viewer.diagrams.net') return

      let data
      try {
        data = JSON.parse(event.data)
      } catch {
        return
      }

      if (data.event === 'init') {
        iframeRef.current?.contentWindow.postMessage(
          JSON.stringify({
            action: 'load',
            xml: xml,
          }),
          '*'
        )
      }
    }

    window.addEventListener('message', handleMessage)
    return () => window.removeEventListener('message', handleMessage)
  }, [xml])

  function toggleFullscreen() {
    if (!isFullscreen) {
      iframeRef.current?.requestFullscreen?.()
    } else {
      document.exitFullscreen?.()
    }
  }

  useEffect(() => {
    function onFsChange() {
      setIsFullscreen(!!document.fullscreenElement)
    }
    document.addEventListener('fullscreenchange', onFsChange)
    return () => document.removeEventListener('fullscreenchange', onFsChange)
  }, [])

  const viewerUrl =
    'https://viewer.diagrams.net/?highlight=0000ff&layers=1&nav=1&title=diagram'

  return (
    <div className="relative rounded-xl overflow-hidden border border-white/10 bg-white">
      <button
        onClick={toggleFullscreen}
        className="absolute top-3 right-3 z-10 px-3 py-1.5 text-xs font-medium bg-slate-800/80 text-white rounded-lg hover:bg-slate-700 transition"
      >
        {isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
      </button>
      <iframe
        ref={iframeRef}
        src={viewerUrl}
        className="w-full border-0"
        style={{ height: 'calc(100vh - 220px)', minHeight: '500px' }}
        title="Architecture Diagram"
      />
    </div>
  )
}
