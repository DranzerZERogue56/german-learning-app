'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BookOpen, MessageCircle, Mic, Home, TrendingUp } from 'lucide-react'
import clsx from 'clsx'

const links = [
  { href: '/',          label: 'Dashboard',  icon: Home },
  { href: '/learn',     label: 'Learn',      icon: BookOpen },
  { href: '/practice',  label: 'Practice',   icon: MessageCircle },
  { href: '/podcast',   label: 'Podcast',    icon: Mic },
  { href: '/progress',  label: 'Progress',   icon: TrendingUp },
]

export default function Navigation() {
  const pathname = usePathname()

  return (
    <nav className="w-56 shrink-0 bg-slate-900 border-r border-slate-800 flex flex-col h-screen sticky top-0">
      {/* Logo */}
      <div className="px-5 py-6 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <span className="text-2xl font-bold text-amber-400">DE</span>
          <div>
            <p className="text-sm font-semibold text-white leading-tight">Deutsch</p>
            <p className="text-xs text-slate-400">Lernen</p>
          </div>
        </div>
        {/* German flag stripe */}
        <div className="mt-3 flex h-1 rounded-full overflow-hidden gap-px">
          <div className="flex-1 bg-slate-900 border border-slate-700" />
          <div className="flex-1 bg-red-600" />
          <div className="flex-1 bg-amber-400" />
        </div>
      </div>

      {/* Nav links */}
      <ul className="flex-1 p-3 space-y-1">
        {links.map(({ href, label, icon: Icon }) => {
          const active = href === '/' ? pathname === '/' : pathname.startsWith(href)
          return (
            <li key={href}>
              <Link
                href={href}
                className={clsx(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                  active
                    ? 'bg-amber-400/10 text-amber-400'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                )}
              >
                <Icon size={16} />
                {label}
              </Link>
            </li>
          )
        })}
      </ul>

      {/* Footer */}
      <div className="p-4 border-t border-slate-800">
        <p className="text-xs text-slate-500 text-center">A1 → B2 Journey</p>
      </div>
    </nav>
  )
}
