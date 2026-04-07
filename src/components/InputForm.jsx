import { useState } from 'react'

const PLACEHOLDER = `A scalable web app with React frontend, Node.js backend, Redis cache, and PostgreSQL DB`

const EXAMPLES = [
  'React frontend connects to Node.js backend via API Gateway. Backend talks to PostgreSQL and Redis cache. Deployed on AWS with load balancer.',
  'Microservices architecture with API Gateway, Auth Service, User Service, Order Service, each with their own database. Message queue for async communication.',
  'Mobile app connects to GraphQL API. Backend uses serverless functions, DynamoDB for storage, S3 for file uploads, and CloudFront CDN.',
]

export default function InputForm({ onGenerate }) {
  const [text, setText] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    if (text.trim()) {
      onGenerate(text.trim())
    }
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-73px)] py-12">
      <div className="text-center mb-10 max-w-2xl">
        <h2 className="text-4xl font-bold mb-4">
          Describe your architecture,
          <br />
          <span className="text-indigo-400">get a diagram instantly</span>
        </h2>
        <p className="text-slate-400 text-lg">
          Write a plain-text description of your system architecture and let AI
          generate a professional draw.io diagram for you.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="w-full max-w-2xl space-y-4">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={PLACEHOLDER}
          rows={6}
          className="w-full rounded-xl bg-white/5 border border-white/10 px-5 py-4 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-y text-base"
        />
        <button
          type="submit"
          disabled={!text.trim()}
          className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed font-semibold text-lg transition"
        >
          Generate Diagram
        </button>
      </form>

      <div className="mt-10 w-full max-w-2xl">
        <p className="text-sm text-slate-500 mb-3">Try an example:</p>
        <div className="space-y-2">
          {EXAMPLES.map((ex, i) => (
            <button
              key={i}
              onClick={() => setText(ex)}
              className="block w-full text-left text-sm text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-lg px-4 py-3 transition"
            >
              {ex}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
