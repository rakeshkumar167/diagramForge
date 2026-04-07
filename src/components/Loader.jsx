export default function Loader() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-73px)]">
      <div className="relative w-16 h-16 mb-6">
        <div className="absolute inset-0 rounded-full border-4 border-indigo-500/20" />
        <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-indigo-500 animate-spin" />
      </div>
      <p className="text-lg text-slate-300">Generating your diagram...</p>
      <p className="text-sm text-slate-500 mt-2">This may take a few seconds</p>
    </div>
  )
}
