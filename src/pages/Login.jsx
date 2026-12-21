import { useState } from 'react'
import {
  BarChart3,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  LogIn,
  Mail,
  ShieldCheck,
  ShoppingCart,
  User,
} from 'lucide-react'
import loginBg from '../assets/login-bg.jpg'
import logoImg from '../assets/logo.png'
import { loginAdmin } from '../services/adminAuthService'

const FEATURES = [
  {
    icon: ShoppingCart,
    line1: 'Smart',
    line2: 'Management',
  },
  {
    icon: BarChart3,
    line1: 'Powerful',
    line2: 'Analytics',
  },
  {
    icon: ShieldCheck,
    line1: 'Secure &',
    line2: 'Reliable',
  },
]

function Login({ onLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      const data = await loginAdmin({ email, password })
      onLogin?.(data)
    } catch (err) {
      setError(err.message || 'Authentication failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="relative flex min-h-screen w-full items-center justify-center bg-cover bg-center bg-no-repeat px-4 py-8 sm:px-8 lg:px-12"
      style={{ backgroundImage: `url(${loginBg})` }}
    >
      <div className="mx-auto flex w-full max-w-[1220px] flex-col items-center justify-between gap-10 lg:flex-row lg:gap-8">
        {/* Left Brand Showcase */}
        <section className="flex w-full max-w-[520px] flex-col items-center rounded-2xl bg-[#4c040b]/85 px-6 py-8 text-center backdrop-blur-sm lg:w-[48%] lg:-translate-y-12 lg:bg-transparent lg:px-0 lg:py-0 lg:backdrop-blur-none">
          <img
            src={logoImg}
            alt="Outline Belle"
            className="h-30 w-auto object-contain drop-shadow-[0_6px_18px_rgba(0,0,0,0.45)] sm:h-36"
          />

          <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.4)] sm:text-[40px] sm:leading-tight">
            E-Commerce <span className="text-[#f3c66c]">Admin</span> Panel
          </h1>

          <div className="mt-2.5 flex w-full max-w-[420px] items-center justify-center gap-3">
            <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#e8be6b]/75" />
            <p className="whitespace-nowrap text-xs font-normal tracking-wider text-white/95 sm:text-sm">
              Manage &bull; Grow &bull; Succeed
            </p>
            <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#e8be6b]/75" />
          </div>

          <div className="mt-5 grid w-full max-w-[470px] grid-cols-3 gap-3 sm:gap-4">
            {FEATURES.map(({ icon: Icon, line1, line2 }) => (
              <div
                key={line1}
                className="flex flex-col items-center justify-center rounded-xl border border-[#e3b966]/30 bg-[#3a0308]/60 px-2.5 py-3.5 text-center shadow-[inset_0_1px_0_rgba(255,225,160,0.12)] backdrop-blur-sm transition hover:border-[#f3c66c]/55"
              >
                <Icon className="h-7 w-7 text-[#f3c66c]" strokeWidth={1.85} />
                <span className="mt-2 text-xs font-medium leading-snug text-white/95 sm:text-[13px]">
                  {line1}
                  <br />
                  {line2}
                </span>
              </div>
            ))}
          </div>

          <p className="mt-5 font-script text-2xl tracking-wide text-[#f3c66c] drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)] sm:text-[28px]">
            Building a Better Shopping Experience...
          </p>
        </section>

        {/* Right Login Card */}
        <section className="flex w-full justify-center lg:w-[48%] lg:justify-end">
          <div className="relative w-full max-w-[445px] overflow-hidden rounded-2xl border border-[#d6ae65]/70 bg-gradient-to-br from-[#fffdfb] via-[#fdf9f4] to-[#f7ede3] px-7 py-8 shadow-[0_24px_60px_rgba(45,6,10,0.22)] sm:px-9 sm:py-9">
            {/* Top-Right Decorative Crimson & Gold Corner */}
            <svg
              aria-hidden="true"
              viewBox="0 0 140 140"
              className="pointer-events-none absolute top-0 right-0 h-28 w-28"
            >
              <defs>
                <linearGradient id="cornerCrimsonTop" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#860c18" />
                  <stop offset="100%" stopColor="#4c030a" />
                </linearGradient>
                <linearGradient id="cornerGoldTop" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#f5d284" />
                  <stop offset="50%" stopColor="#c9933b" />
                  <stop offset="100%" stopColor="#f1c770" />
                </linearGradient>
              </defs>
              <path
                d="M12,0 C48,38 92,82 140,118 L140,0 Z"
                fill="url(#cornerCrimsonTop)"
              />
              <path
                d="M12,0 C48,38 92,82 140,118"
                fill="none"
                stroke="url(#cornerGoldTop)"
                strokeWidth="2.5"
              />
              <path
                d="M36,0 C68,32 102,66 140,94"
                fill="none"
                stroke="url(#cornerGoldTop)"
                strokeWidth="1.2"
                strokeOpacity="0.8"
              />
            </svg>

            {/* Bottom-Left Decorative Crimson & Gold Corner */}
            <svg
              aria-hidden="true"
              viewBox="0 0 140 140"
              className="pointer-events-none absolute bottom-0 left-0 h-24 w-24"
            >
              <defs>
                <linearGradient id="cornerCrimsonBottom" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#4c030a" />
                  <stop offset="100%" stopColor="#860c18" />
                </linearGradient>
                <linearGradient id="cornerGoldBottom" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#f1c770" />
                  <stop offset="50%" stopColor="#c9933b" />
                  <stop offset="100%" stopColor="#f5d284" />
                </linearGradient>
              </defs>
              <path
                d="M0,22 C36,68 78,104 128,140 L0,140 Z"
                fill="url(#cornerCrimsonBottom)"
              />
              <path
                d="M0,22 C36,68 78,104 128,140"
                fill="none"
                stroke="url(#cornerGoldBottom)"
                strokeWidth="2.5"
              />
              <path
                d="M0,50 C30,84 64,114 102,140"
                fill="none"
                stroke="url(#cornerGoldBottom)"
                strokeWidth="1.2"
                strokeOpacity="0.8"
              />
            </svg>

            {/* Card Content */}
            <div className="relative z-10 flex flex-col items-center">
              <img
                src={logoImg}
                alt="Outline Belle"
                className="h-24 w-auto object-contain sm:h-28"
              />

              <h2 className="mt-2 font-serif text-[28px] font-bold tracking-tight text-[#1a1414] sm:text-[32px]">
                Admin <span className="text-[#7c0a16]">Login</span>
              </h2>
              <p className="mt-1 text-sm text-[#6b6562]">
                Sign in to your account to continue
              </p>

              {error && (
                <div
                  role="alert"
                  className="mt-4 w-full rounded-lg border border-[#fecaca] bg-[#fef2f2] px-3.5 py-2.5 text-center text-xs font-medium text-[#b91c1c]"
                >
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-6 w-full space-y-3.5">
                {/* Email Field */}
                <div className="relative flex items-center">
                  <User
                    className="pointer-events-none absolute left-3.5 h-[18px] w-[18px] text-[#3a3330]"
                    strokeWidth={1.75}
                  />
                  <input
                    type="email"
                    name="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter Email Address"
                    aria-label="Email Address"
                    className="w-full rounded-lg border border-[#e3dbd1] bg-[#f9f6f2] py-3 pr-11 pl-11 text-sm text-[#1f1918] placeholder:text-[#8c847e] transition focus:border-[#8a1220] focus:bg-white focus:ring-2 focus:ring-[#8a1220]/15 focus:outline-none"
                  />
                  <Mail
                    className="pointer-events-none absolute right-3.5 h-[18px] w-[18px] text-[#4b4340]"
                    strokeWidth={1.75}
                  />
                </div>

                {/* Password Field */}
                <div className="relative flex items-center">
                  <Lock
                    className="pointer-events-none absolute left-3.5 h-[18px] w-[18px] text-[#3a3330]"
                    strokeWidth={1.75}
                  />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    autoComplete="current-password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter Password"
                    aria-label="Password"
                    className="w-full rounded-lg border border-[#e3dbd1] bg-[#f9f6f2] py-3 pr-11 pl-11 text-sm text-[#1f1918] placeholder:text-[#8c847e] transition focus:border-[#8a1220] focus:bg-white focus:ring-2 focus:ring-[#8a1220]/15 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[#4b4340] transition hover:bg-[#ede4da] hover:text-[#1f1918]"
                  >
                    {showPassword ? (
                      <Eye className="h-[18px] w-[18px]" strokeWidth={1.75} />
                    ) : (
                      <EyeOff className="h-[18px] w-[18px]" strokeWidth={1.75} />
                    )}
                  </button>
                </div>

                {/* Remember Me */}
                <div className="flex items-center pt-0.5">
                  <label className="flex cursor-pointer items-center gap-2 text-xs text-[#3a3330] select-none sm:text-[13px]">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="h-4 w-4 cursor-pointer rounded border-[#d6cdc2] accent-[#7c0a16]"
                    />
                    <span>Remember Me</span>
                  </label>
                </div>

                {/* Login Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="mt-2 flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#5e040d] via-[#7c0a16] to-[#58040c] py-3 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(104,6,16,0.32)] transition hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {loading ? (
                    <Loader2 className="h-[18px] w-[18px] animate-spin" />
                  ) : (
                    <LogIn className="h-[18px] w-[18px]" strokeWidth={2} />
                  )}
                  <span>{loading ? 'Signing In...' : 'Login'}</span>
                </button>
              </form>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

export default Login
