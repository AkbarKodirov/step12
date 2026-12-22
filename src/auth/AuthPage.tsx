import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { GoogleButton, inAppBrowser, openInRealBrowser } from './GoogleButton'
import { GOOGLE_CLIENT_ID, useAuth } from '../lib/auth'
import { NightScene } from './NightScene'
import { HumoLogo } from '../brand/HumoLogo'

function copyText(text: string) {
  try {
    if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(text).then(() => true, () => legacyCopy(text))
  } catch {
    /* fall through */
  }
  return Promise.resolve(legacyCopy(text))
}
function legacyCopy(text: string) {
  try {
    const t = document.createElement('textarea')
    t.value = text
    t.setAttribute('readonly', '')
    t.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px'
    document.body.appendChild(t)
    t.focus()
    t.select()
    t.setSelectionRange(0, text.length)
    const ok = document.execCommand('copy')
    document.body.removeChild(t)
    return ok
  } catch {
    return false
  }
}

/** Shown inside Instagram/Telegram in-app browsers: Google is blocked there, email works. */
function InAppBanner() {
  const [msg, setMsg] = useState('')
  const btn = 'btn btn-ghost mr-2 mt-2 min-h-11 touch-manipulation px-4 py-2 text-[14px]'
  return (
    <div className="mb-3 rounded-[10px] border border-line-strong bg-card p-3.5 text-[14px] leading-snug">
      <b>Sign up with email below, it takes a few seconds.</b> Want to use Google instead? Open Humo Prep in your phone browser.
      <div className="flex flex-wrap">
        <button
          type="button"
          className={btn}
          onClick={() => {
            const ok = openInRealBrowser(`${location.pathname}?google=1`)
            setMsg(ok ? 'Opening your browser…' : 'Tap Copy link, then paste it in Chrome or Safari.')
            setTimeout(() => setMsg('Tap Copy link, or use ⋯ → "Open in external browser".'), 2500)
          }}
        >
          Open in browser
        </button>
        <button
          type="button"
          className={btn}
          onClick={async () => {
            const ok = await copyText(`${location.origin}${location.pathname}?google=1`)
            setMsg(ok ? 'Copied! Paste it in Chrome or Safari.' : 'Could not copy. Press and hold the address to copy it.')
          }}
        >
          Copy link
        </button>
      </div>
      {msg && <p role="status" className="mt-2 text-[13px] font-medium">{msg}</p>}
    </div>
  )
}

export default function AuthPage({ mode }: { mode: 'login' | 'signup' }) {
  const { user, signInWithEmail } = useAuth()
  const nav = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  if (user) return <Navigate to="/app" replace />

  const signup = mode === 'signup'

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    if (form.password.length < 8) return setError('Use at least 8 characters for your password.')
    setBusy(true)
    try {
      await signInWithEmail(mode, form)
      nav('/app')
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  const banner = signup ? 'Create your account' : 'Log in to Humo Prep'

  return (
    <div className="paper grid min-h-svh grid-rows-[auto_1fr] lg:grid-rows-1 bg-cream text-pine lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <main className="flex flex-col px-4 py-6 sm:px-10">
        <Link to="/" className="self-start">
          <HumoLogo className="h-8" />
        </Link>
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10">
          <h1 className="headline">{banner}</h1>
          <p className="mt-2 text-[16px] text-moss">{signup ? 'It is free. No card needed.' : 'Your progress is where you left it.'}</p>

          <div className="mt-7 [&>div]:w-full [&_button]:w-full">
            {inAppBrowser() && <InAppBanner />}
            <GoogleButton size="lg" className="w-full" label={signup ? 'Sign up with Google' : 'Continue with Google'} />
          </div>
          {!GOOGLE_CLIENT_ID && <p className="mt-2 text-[13px] text-moss">Demo mode: Google sign-in opens a demo account until a client ID is configured.</p>}

          <div className="my-6 flex items-center gap-4 text-[13.5px] text-moss">
            <span className="h-px flex-1 bg-line-strong" />
            or use email
            <span className="h-px flex-1 bg-line-strong" />
          </div>

          <form onSubmit={submit} className="space-y-4" noValidate>
            {signup && (
              <label className="block">
                <span className="field-label">Full name</span>
                <input className="field" autoComplete="name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </label>
            )}
            <label className="block">
              <span className="field-label">Email</span>
              <input className="field" type="email" autoComplete="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </label>
            <label className="block">
              <span className="field-label">Password</span>
              <input
                className="field"
                type="password"
                autoComplete={signup ? 'new-password' : 'current-password'}
                required
                aria-describedby={signup ? 'password-hint' : undefined}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
              {signup && (
                <span id="password-hint" className="mt-1.5 block text-[13px] text-moss">
                  At least 8 characters
                </span>
              )}
            </label>
            {error && (
              <p role="alert" className="rounded-[10px] border border-red-700 bg-red-50 px-3.5 py-2.5 text-[14.5px] text-red-900">
                {error}
              </p>
            )}
            <button disabled={busy} className="btn btn-primary h-12 w-full text-[16px] disabled:opacity-60">
              {busy ? 'One moment…' : signup ? 'Create account' : 'Log in'}
            </button>
          </form>

          <p className="mt-6 text-[15px] text-moss">
            {signup ? 'Already have an account? ' : 'New to Humo Prep? '}
            <Link to={signup ? '/login' : '/signup'} className="font-semibold text-pine underline underline-offset-4">
              {signup ? 'Log in' : 'Create an account'}
            </Link>
          </p>
        </div>
        <p className="text-[13px] text-moss">
          By continuing you agree to the{' '}
          <Link to="/terms" className="underline underline-offset-2 hover:text-pine">Terms</Link> and{' '}
          <Link to="/privacy" className="underline underline-offset-2 hover:text-pine">Privacy Policy</Link> of Humo AI.
        </p>
      </main>

      <NightScene className="order-first h-36 sm:h-60 lg:order-none lg:m-4 lg:h-auto lg:rounded-[20px]" />
    </div>
  )
}
