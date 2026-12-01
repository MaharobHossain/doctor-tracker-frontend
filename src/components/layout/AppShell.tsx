'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Activity,
  LayoutDashboard,
  LogOut,
  Menu,
  Stethoscope,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { ProtectedRoute } from './ProtectedRoute';

const NAV_ITEMS = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard, matchPrefix: '/dashboard' },
  { href: '/doctors', label: 'Doctors', icon: Stethoscope, matchPrefix: '/doctors' },
  { href: '/patients', label: 'Patients', icon: Users, matchPrefix: '/patients' },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isNavActive = (href: string, matchPrefix: string) => {
    if (href === '/') {
      return pathname === '/' || pathname === '/dashboard';
    }
    return pathname === href || pathname.startsWith(`${matchPrefix}/`);
  };

  return (
    <ProtectedRoute>
      <div className="flex min-h-screen flex-col bg-[#f8fafc]">
        <header className="sticky top-0 z-40 border-b border-slate-800 bg-[#0b0f19] text-white">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-8">
              <Link
                href="/"
                className="flex items-center gap-2.5 text-white transition-opacity hover:opacity-90"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-[#0b0f19]">
                  <Activity className="h-4.5 w-4.5" strokeWidth={2.25} />
                </span>
                <div className="leading-tight">
                  <span className="block text-sm font-semibold tracking-tight">
                    Doctor Tracker
                  </span>
                  <span className="block text-[11px] text-slate-400">
                    Clinical Admin
                  </span>
                </div>
              </Link>

              <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
                {NAV_ITEMS.map(({ href, label, icon: Icon, matchPrefix }) => {
                  const active = isNavActive(href, matchPrefix);
                  return (
                    <Link
                      key={href}
                      href={href}
                      className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                        active
                          ? 'bg-white text-[#0b0f19]'
                          : 'text-slate-300 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      {label}
                    </Link>
                  );
                })}
              </nav>
            </div>

            <div className="hidden items-center gap-4 md:flex">
              {user && (
                <div className="text-right">
                  <p className="text-xs font-medium text-white">{user.name}</p>
                  <p className="text-[11px] text-slate-400">{user.email}</p>
                </div>
              )}
              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-slate-500 hover:bg-slate-800 hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign out
              </button>
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="rounded-lg p-2 text-slate-300 hover:bg-white/10 hover:text-white md:hidden"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>

          {mobileMenuOpen && (
            <div className="border-t border-slate-800 bg-[#0b0f19] px-4 py-3 md:hidden">
              <nav className="flex flex-col gap-1">
                {NAV_ITEMS.map(({ href, label, icon: Icon, matchPrefix }) => {
                  const active = isNavActive(href, matchPrefix);
                  return (
                    <Link
                      key={href}
                      href={href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`inline-flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium ${
                        active
                          ? 'bg-white text-[#0b0f19]'
                          : 'text-slate-300 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      {label}
                    </Link>
                  );
                })}
              </nav>
              <div className="mt-3 flex items-center justify-between border-t border-slate-800 pt-3">
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium text-white">
                    {user?.name}
                  </p>
                  <p className="truncate text-[11px] text-slate-400">
                    {user?.email}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={logout}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign out
                </button>
              </div>
            </div>
          )}
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-7 sm:px-6 lg:px-8">
          {children}
        </main>

        <footer className="border-t border-slate-800 bg-[#0b0f19] text-slate-400">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs sm:flex-row sm:px-6 lg:px-8">
            <p className="font-medium text-slate-300">
              Doctor Tracker — Administrative Clinical Registry
            </p>
            <p>Protected Healthcare Operations Portal</p>
          </div>
        </footer>
      </div>
    </ProtectedRoute>
  );
}
