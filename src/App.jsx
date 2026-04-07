import { useState } from 'react'
import InputForm from './components/InputForm'
import DiagramCanvas from './components/DiagramCanvas'
import ExportToolbar from './components/ExportToolbar'
import Loader from './components/Loader'
import ErrorState from './components/ErrorState'

export default function App() {
  const [view, setView] = useState('landing') // landing | loading | viewer | error
  const [diagramXml, setDiagramXml] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [inputText, setInputText] = useState('')

  async function handleGenerate(text) {
    setInputText(text)
    setView('loading')
    setErrorMessage('')

    try {
      const res = await fetch('/api/generate-diagram', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      })

      const data = await res.json()

      if (!res.ok || data.error) {
        setErrorMessage(data.error || 'Failed to generate diagram')
        setView('error')
        return
      }

      setDiagramXml(data.xml)
      setView('viewer')
    } catch (err) {
      setErrorMessage('Network error. Please check your connection and try again.')
      setView('error')
    }
  }

  function handleRetry() {
    if (inputText) {
      handleGenerate(inputText)
    } else {
      setView('landing')
    }
  }

  function handleNewDiagram() {
    setView('landing')
    setDiagramXml('')
    setInputText('')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-900 text-white">
      <header className="border-b border-white/10 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <h1
            className="text-xl font-bold tracking-tight cursor-pointer"
            onClick={handleNewDiagram}
          >
            <span className="text-indigo-400">Arch</span>Draw
          </h1>
          {view === 'viewer' && (
            <button
              onClick={handleNewDiagram}
              className="text-sm px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 transition"
            >
              New Diagram
            </button>
          )}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6">
        {view === 'landing' && <InputForm onGenerate={handleGenerate} />}
        {view === 'loading' && <Loader />}
        {view === 'error' && (
          <ErrorState message={errorMessage} onRetry={handleRetry} />
        )}
        {view === 'viewer' && (
          <div className="py-6 space-y-4">
            <ExportToolbar xml={diagramXml} />
            <DiagramCanvas xml={diagramXml} />
          </div>
        )}
      </main>
    </div>
  )
}
