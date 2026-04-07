import { convertToGliffy } from '../utils/gliffyConverter'

function downloadFile(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export default function ExportToolbar({ xml }) {
  function handleDrawio() {
    downloadFile(xml, 'architecture.drawio', 'application/xml')
  }

  function handleSvg() {
    // Encode XML and open draw.io export
    const encoded = encodeURIComponent(xml)
    const url = `https://viewer.diagrams.net/export3.html?xml=${encoded}&format=svg`
    window.open(url, '_blank')
  }

  function handlePng() {
    const encoded = encodeURIComponent(xml)
    const url = `https://viewer.diagrams.net/export3.html?xml=${encoded}&format=png`
    window.open(url, '_blank')
  }

  function handleGliffy() {
    const gliffyJson = convertToGliffy(xml)
    downloadFile(
      JSON.stringify(gliffyJson, null, 2),
      'architecture.gliffy',
      'application/json'
    )
  }

  const buttons = [
    { label: '.drawio', onClick: handleDrawio },
    { label: '.svg', onClick: handleSvg },
    { label: '.png', onClick: handlePng },
    { label: 'Gliffy', onClick: handleGliffy },
  ]

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <span className="text-sm text-slate-400 mr-2">Export:</span>
      {buttons.map((btn) => (
        <button
          key={btn.label}
          onClick={btn.onClick}
          className="px-4 py-2 text-sm rounded-lg bg-white/10 hover:bg-white/20 transition font-medium"
        >
          {btn.label}
        </button>
      ))}
    </div>
  )
}
