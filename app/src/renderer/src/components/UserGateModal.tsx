import type React from 'react'
import { useState } from 'react'
import { saveUserProfile, syncUserRegistration, type KutuphanemUserProfile } from '../utils/userRegistry'
import pkg from '../../../../package.json'

interface UserGateModalProps {
  open: boolean
  onComplete: (profile: KutuphanemUserProfile) => void
}

export function UserGateModal({ open, onComplete }: UserGateModalProps): React.JSX.Element | null {
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [error, setError] = useState<string | null>(null)

  if (!open) return null

  function handleSubmit(e: React.FormEvent): void {
    e.preventDefault()
    const cleanFirst = firstName.trim().replace(/\s+/g, ' ')
    const cleanLast = lastName.trim().replace(/\s+/g, ' ')

    if (cleanFirst.length < 2) {
      setError('Lütfen en az 2 harfli adınızı girin.')
      return
    }
    if (cleanLast.length < 2) {
      setError('Lütfen en az 2 harfli soyadınızı girin.')
      return
    }

    setError(null)
    const profile = saveUserProfile(cleanFirst, cleanLast, pkg.version)
    void syncUserRegistration(profile)
    onComplete(profile)
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="user-gate-title"
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="bezel-outer w-full max-w-md shadow-2xl">
        <div
          className="bezel-inner p-6 sm:p-7"
          style={{ backgroundColor: 'var(--popover-bg)' }}
        >
          <div className="flex flex-col items-center text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-950 p-1.5 shadow-lg ring-2 ring-amber-400/50">
              <img
                src="./icons/icon-192.png"
                alt="Kütüphanem"
                className="h-full w-full rounded-xl object-cover"
              />
            </div>
            <h1 id="user-gate-title" className="mt-4 font-serif text-2xl font-bold text-stone-900">
              Kütüphanem&apos;e Hoş Geldiniz
            </h1>
            <p className="mt-1.5 text-xs sm:text-sm text-stone-500">
              Devam etmek için lütfen adınızı ve soyadınızı girin.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="gate-first-name" className="mb-1 block text-xs font-semibold text-stone-700">
                Adınız
              </label>
              <input
                id="gate-first-name"
                type="text"
                required
                autoFocus
                autoComplete="given-name"
                value={firstName}
                onChange={(e) => {
                  setFirstName(e.target.value)
                  if (error) setError(null)
                }}
                placeholder="Örn. Ahmet"
                className="w-full rounded-xl border border-stone-300 bg-white dark:bg-stone-900 px-3.5 py-2.5 text-sm text-stone-900 dark:text-stone-100 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>

            <div>
              <label htmlFor="gate-last-name" className="mb-1 block text-xs font-semibold text-stone-700">
                Soyadınız
              </label>
              <input
                id="gate-last-name"
                type="text"
                required
                autoComplete="family-name"
                value={lastName}
                onChange={(e) => {
                  setLastName(e.target.value)
                  if (error) setError(null)
                }}
                placeholder="Örn. Yılmaz"
                className="w-full rounded-xl border border-stone-300 bg-white dark:bg-stone-900 px-3.5 py-2.5 text-sm text-stone-900 dark:text-stone-100 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>

            {error && (
              <p role="alert" className="rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full rounded-xl bg-emerald-700 px-4 py-3 text-sm font-bold text-white shadow-md hover:bg-emerald-800 active:scale-[0.99] transition cursor-pointer"
            >
              Giriş Yap ve Başla →
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
