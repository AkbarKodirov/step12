import { LANGS, setLang, useLang } from './i18n'

export function LangSwitch({ className = '' }: { className?: string }) {
  const l = useLang()
  return (
    <div role="group" aria-label="Language" className={`flex rounded-[13px] bg-soft p-1 text-[13px] ${className}`}>
      {LANGS.map(({ id, label }) => (
        <button key={id} type="button" onClick={() => setLang(id)} aria-pressed={l === id} className={`h-8 min-w-9 rounded-[9px] px-1.5 font-semibold ${l === id ? 'bg-card text-pine shadow-[0_1px_3px_rgb(3_10_24/0.2)]' : 'text-moss hover:text-pine'}`}>
          {label}
        </button>
      ))}
    </div>
  )
}
