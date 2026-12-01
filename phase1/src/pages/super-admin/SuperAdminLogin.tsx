import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, Eye, EyeOff, LockKeyhole, ShieldCheck } from 'lucide-react'
import { Logo } from '../../components/Logo'

export default function SuperAdminLogin() {
  const [email, setEmail] = useState('admin@sga-platform.com')
  const [password, setPassword] = useState('Admin@123')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()

  function submit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setBusy(true)
    // Frontend-only demo credentials. Replace with backend authentication in a later phase.
    if (email.trim().toLowerCase() !== 'admin@sga-platform.com' || password !== 'Admin@123') {
      setError('Invalid Super Admin email or password.')
      setBusy(false)
      return
    }
    localStorage.setItem('sga_super_admin_demo_auth', 'true')
    const opened = window.open(`${window.location.origin}/super-admin/dashboard`, '_blank', 'noopener,noreferrer')
    setBusy(false)
    if (!opened) navigate('/super-admin/dashboard')
  }

  return <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-paper px-4 py-10">
    <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-[var(--theme-primary-hex)]/10 blur-3xl" />
    <div className="pointer-events-none absolute -bottom-28 -right-20 h-96 w-96 rounded-full bg-[var(--theme-accent-hex)]/20 blur-3xl" />
    <div className="relative grid w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-2xl shadow-[var(--sidebar-start)]/10 md:grid-cols-2">
      <section className="hidden flex-col justify-between sga-sidebar p-10 text-white md:flex">
        <div><Logo dark size={44}/><div className="mt-20"><div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10"><ShieldCheck size={29}/></div><p className="text-xs font-semibold uppercase tracking-[.22em] text-[#e8cda0]">Platform control centre</p><h1 className="mt-3 max-w-sm text-4xl font-bold leading-tight text-white">Manage every business from one place.</h1><p className="mt-5 max-w-sm text-sm leading-6 text-white/65">A dedicated administration space for business accounts, subscriptions, licenses and platform activity.</p></div></div>
        <p className="text-xs text-white/45">Sri Ganesh Agencies · Super Admin Portal</p>
      </section>
      <section className="p-7 sm:p-10 lg:p-12">
        <div className="md:hidden"><Logo size={40}/></div>
        <div className="mt-8 md:mt-12"><div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-[var(--theme-primary-hex)]"><LockKeyhole size={22}/></div><p className="mt-6 text-xs font-bold uppercase tracking-[.18em] text-[var(--theme-primary-hex)]">Restricted access</p><h2 className="mt-2 text-3xl font-bold tracking-tight text-ink-900">Super Admin Login</h2><p className="mt-2 text-sm leading-6 text-ink-500">Sign in to access the platform administration dashboard.</p></div>
        <form onSubmit={submit} className="mt-8 space-y-5">
          <label className="block"><span className="mb-2 block text-sm font-semibold text-ink-800">Email address</span><input className="h-12 w-full rounded-xl border border-[rgb(var(--line-rgb))] px-4 text-sm outline-none transition focus:border-[var(--theme-primary-hex)] focus:ring-4 focus:ring-[var(--theme-primary-hex)]/10" type="email" autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)} required /></label>
          <label className="block"><span className="mb-2 block text-sm font-semibold text-ink-800">Password</span><span className="relative block"><input className="h-12 w-full rounded-xl border border-[rgb(var(--line-rgb))] px-4 pr-12 text-sm outline-none transition focus:border-[var(--theme-primary-hex)] focus:ring-4 focus:ring-[var(--theme-primary-hex)]/10" type={showPassword?'text':'password'} autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} required/><button type="button" onClick={()=>setShowPassword(v=>!v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-500" aria-label={showPassword?'Hide password':'Show password'}>{showPassword?<EyeOff size={18}/>:<Eye size={18}/>}</button></span></label>
          {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
          <button disabled={busy} className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--theme-primary-hex)] text-sm font-semibold text-white shadow-lg shadow-[var(--theme-primary-hex)]/20 transition hover:bg-[var(--theme-primary-dark-hex)] disabled:opacity-60">{busy?'Signing in…': 'Sign in to Super Admin'}<ArrowRight size={17}/></button>
        </form>
        <div className="mt-6 rounded-xl border border-[rgb(var(--line-rgb))] bg-[rgb(var(--surface-muted-rgb))] p-3"><p className="text-[11px] font-bold uppercase tracking-wider text-ink-500">Demo credentials</p><p className="mt-1 text-xs text-ink-600">admin@sga-platform.com</p><p className="text-xs text-ink-600">Admin@123</p></div>
        <p className="mt-6 text-center text-[11px] leading-5 text-ink-400">Demo login only. Secure authentication will be connected to the backend in a later phase.</p>
      </section>
    </div>
  </main>
}
