import { LANGS, setLang, useLang } from './i18n'

export function LangSwitch({ className = '' }: { className?: string }) {
  const l = useLang()
  return (
    <div role="group" aria-label="Language" className={`flex rounded-[10px] border border-line-strong p-0.5 text-[13px] ${className}`}>
      {LANGS.map(({ id, label }) => (
        <button key={id} type="button" onClick={() => setLang(id)} aria-pressed={l === id} className={`h-8 min-w-9 rounded-[7px] px-1.5 font-semibold ${l === id ? 'bg-pine text-white' : 'text-moss hover:text-pine'}`}>
          {label}
        </button>
      ))}
    </div>
  )
}
