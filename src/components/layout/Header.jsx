import { useEffect, useRef, useState } from 'react'
import { Bell, ChevronDown, Menu, Search } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { SIDEBAR_MENU_ITEMS } from '../../constants/menuItems'
import { resolveMediaUrl } from '../../services/apiClient'

function Header({ admin, pendingAlertsCount = 0, onOpenSidebar }) {
  const navigate = useNavigate()
  const searchInputRef = useRef(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchFocused, setSearchFocused] = useState(false)

  const displayName = admin?.name || 'Admin'
  const initials = displayName
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  useEffect(() => {
    const handleKeyDown = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        searchInputRef.current?.focus()
      }
      if (event.key === 'Escape') {
        setSearchFocused(false)
        searchInputRef.current?.blur()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const trimmed = searchQuery.trim().toLowerCase()
  const matchingModules = trimmed
    ? SIDEBAR_MENU_ITEMS.filter((item) =>
        item.label.toLowerCase().includes(trimmed)
      )
    : []

  const handleSearchKeyDown = (e) => {
    if (e.key === 'Enter' && matchingModules.length > 0) {
      e.preventDefault()
      navigate(matchingModules[0].path)
      setSearchQuery('')
      setSearchFocused(false)
    }
  }

  return (
    <header className="relative flex h-16 shrink-0 items-center justify-between border-b border-[#eadfd5] bg-[#fbf7f3] px-4 sm:px-6">
      {/* Top-Right Decorative Crimson & Gold Silk Wave */}
      <svg
        aria-hidden="true"
        viewBox="0 0 420 64"
        preserveAspectRatio="none"
        className="pointer-events-none absolute top-0 right-0 hidden h-full w-[420px] md:block"
      >
        <defs>
          <linearGradient id="headerSilkWave" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#7a0a16" />
            <stop offset="55%" stopColor="#4f040b" />
            <stop offset="100%" stopColor="#320207" />
          </linearGradient>
          <linearGradient id="headerGoldTrim" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#f3c66c" />
            <stop offset="50%" stopColor="#c78f37" />
            <stop offset="100%" stopColor="#f3c66c" />
          </linearGradient>
        </defs>
        <path
          d="M15,0 C90,12 120,64 210,64 L420,64 L420,0 Z"
          fill="url(#headerSilkWave)"
        />
        <path
          d="M15,0 C90,12 120,64 210,64"
          fill="none"
          stroke="url(#headerGoldTrim)"
          strokeWidth="2.2"
        />
        <path
          d="M48,0 C110,14 138,52 218,64"
          fill="none"
          stroke="url(#headerGoldTrim)"
          strokeWidth="1"
          strokeOpacity="0.65"
        />
      </svg>

      {/* Left: Mobile Menu + Global Search */}
      <div className="relative z-30 flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenSidebar}
          aria-label="Open menu"
          className="rounded-lg border border-[#e3d7cc] bg-white p-2 text-[#4c040b] shadow-2xs hover:bg-[#f5ede6] lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="relative w-56 sm:w-80">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#7c6f68]"
            strokeWidth={2}
          />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setTimeout(() => setSearchFocused(false), 150)}
            onKeyDown={handleSearchKeyDown}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search modules... (Ctrl + K)"
            aria-label="Search modules"
            className="w-full rounded-full border border-[#e7ddd3] bg-[#f3ece5] py-2 pr-4 pl-10 text-xs text-[#2b1d1b] placeholder:text-[#867972] transition focus:border-[#8a1220]/40 focus:bg-white focus:ring-2 focus:ring-[#8a1220]/10 focus:outline-none sm:text-[13px]"
          />

          {searchFocused && trimmed && (
            <div className="absolute top-full left-0 z-50 mt-1.5 w-full overflow-hidden rounded-xl border border-[#eadfd5] bg-white py-1 shadow-lg">
              {matchingModules.length > 0 ? (
                matchingModules.map(({ id, label, path, icon: Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onMouseDown={() => {
                      navigate(path)
                      setSearchQuery('')
                      setSearchFocused(false)
                    }}
                    className="flex w-full cursor-pointer items-center gap-2.5 px-3.5 py-2 text-left text-xs font-medium text-[#2b1d1b] hover:bg-[#fcf6f0]"
                  >
                    <Icon className="h-4 w-4 text-[#7c0a16]" />
                    <span>{label}</span>
                  </button>
                ))
              ) : (
                <p className="px-3.5 py-2 text-xs text-[#7c6f68]">
                  No matching module found
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right: Notification Bell + Admin Profile */}
      <div className="relative z-10 flex items-center gap-4">
        <button
          type="button"
          onClick={() => navigate('/orders')}
          aria-label="Pending alerts"
          title="View pending orders & alerts"
          className="relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[#4c040b] transition hover:bg-black/5 md:text-white/90 md:hover:bg-white/10"
        >
          <Bell className="h-5 w-5" strokeWidth={1.85} />
          {pendingAlertsCount > 0 && (
            <span className="absolute top-1 right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#e11d48] px-1 text-[10px] font-bold text-white ring-2 ring-[#fbf7f3] md:ring-[#4f040b]">
              {pendingAlertsCount}
            </span>
          )}
        </button>

        <span className="hidden h-6 w-px bg-[#d6c8bc] sm:block md:bg-white/20" />

        <button
          type="button"
          onClick={() => navigate('/profile')}
          className="flex cursor-pointer items-center gap-2.5 rounded-full py-1 pr-1 pl-1 text-left transition hover:bg-black/5 md:hover:bg-white/10"
        >
          <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-[#f3c66c]/70 bg-gradient-to-br from-[#7c0a16] to-[#3d0309] text-xs font-bold text-[#f3c66c] shadow-sm">
            {admin?.avatar ? (
              <img
                src={resolveMediaUrl(admin.avatar)}
                alt={displayName}
                className="h-full w-full object-cover"
              />
            ) : (
              initials
            )}
          </div>
          <div className="hidden leading-tight sm:block">
            <p className="text-xs font-semibold text-[#2b1d1b] md:text-white">
              {displayName}
            </p>
            <p className="text-[11px] text-[#7c6f68] md:text-white/75">
              Super Admin
            </p>
          </div>
          <ChevronDown className="hidden h-4 w-4 text-[#7c6f68] sm:block md:text-white/80" />
        </button>
      </div>
    </header>
  )
}

export default Header
