import { LogOut, X } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import logoImg from '../../assets/logo.png'
import { SIDEBAR_MENU_ITEMS } from '../../constants/menuItems'

function Sidebar({ isOpen, onClose, onRequestLogout }) {
  const baseItemClass =
    'flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[12.5px] font-medium transition'
  const activeItemClass =
    'border border-[#e3b966]/35 bg-gradient-to-r from-[#85101c] to-[#5e0810] text-white shadow-[0_4px_12px_rgba(0,0,0,0.28)]'
  const inactiveItemClass =
    'border border-transparent text-[#f0dede]/85 hover:bg-white/8 hover:text-white'

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-xs lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[248px] shrink-0 flex-col border-r border-[#d4a359]/25 bg-gradient-to-b from-[#4f050c] via-[#370308] to-[#240205] text-white shadow-2xl transition-transform duration-300 lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Subtle silk highlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(165,24,42,0.45),transparent_55%)]"
        />

        {/* Mobile Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close sidebar"
          className="absolute top-3 right-3 z-20 rounded-lg p-1.5 text-white/75 hover:bg-white/10 hover:text-white lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Brand Logo */}
        <div className="relative z-10 flex items-center justify-center px-5 pt-4 pb-3">
          <img
            src={logoImg}
            alt="Outline Belle"
            className="h-16 w-auto object-contain drop-shadow-[0_4px_12px_rgba(0,0,0,0.45)]"
          />
        </div>

        {/* Navigation Menu */}
        <nav className="relative z-10 flex-1 space-y-0.5 overflow-y-auto px-2.5 py-1 [scrollbar-color:rgba(227,185,102,0.3)_transparent] [scrollbar-width:thin]">
          {SIDEBAR_MENU_ITEMS.map(({ id, label, path, icon: Icon }) => (
            <NavLink
              key={id}
              to={path}
              onClick={onClose}
              className={({ isActive }) =>
                `${baseItemClass} ${isActive ? activeItemClass : inactiveItemClass}`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? 'text-[#f3c66c]' : 'text-[#e3b966]/80'
                    }`}
                    strokeWidth={1.85}
                  />
                  <span className="truncate">{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Bottom Logout Button */}
        <div className="relative z-10 border-t border-[#e3b966]/20 p-3">
          <button
            type="button"
            onClick={() => {
              onClose()
              onRequestLogout?.()
            }}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#e3b966]/35 bg-gradient-to-r from-[#7c0a16] to-[#52040c] px-4 py-2.5 text-xs font-semibold text-white shadow-[0_4px_14px_rgba(0,0,0,0.3)] transition hover:border-[#f3c66c]/60 hover:brightness-110 active:scale-[0.99]"
          >
            <LogOut className="h-4 w-4 text-[#f3c66c]" strokeWidth={2} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  )
}

export default Sidebar
