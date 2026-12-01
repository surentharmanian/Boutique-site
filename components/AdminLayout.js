// components/AdminLayout.js
import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import { auth } from '../lib/firebase'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import toast from 'react-hot-toast'
import { FiPackage, FiShoppingBag, FiLogOut, FiExternalLink, FiSettings } from 'react-icons/fi'

export default function AdminLayout({ children, title }) {
  const router = useRouter()
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, user => {
      if (!user) router.replace('/admin/login')
      else setChecking(false)
    })
    return () => unsub()
  }, [])

  async function handleLogout() {
    await signOut(auth)
    toast.success('Logged out')
    router.push('/admin/login')
  }

  if (checking) return (
    <div className="min-h-screen bg-blue-50 flex items-center justify-center">
      <div className="text-center">
        <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-blue-400 text-sm">Verifying access...</p>
      </div>
    </div>
  )

  const navLinks = [
    { href: '/admin/products', label: 'Products', icon: <FiPackage size={16} /> },
    { href: '/admin/orders', label: 'Orders', icon: <FiShoppingBag size={16} /> },
    { href: '/admin/settings', label: 'Settings', icon: <FiSettings size={16} /> },
  ]

  return (
    <div className="min-h-screen bg-blue-50 flex">
      {/* Sidebar */}
      <aside className="w-56 bg-blue-900 flex flex-col py-8 px-5 fixed h-full z-40">
        <div className="mb-8">
          <p className="font-serif text-lg font-bold text-white">Priyam</p>
          <p className="text-xs text-yellow-400 tracking-[0.2em] uppercase mt-0.5">Admin Panel</p>
        </div>

        <nav className="flex-1 space-y-1">
          {navLinks.map(link => (
            <Link key={link.href} href={link.href}
              className={`flex items-center gap-3 px-4 py-2.5 text-sm transition rounded-xl ${
                router.pathname.startsWith(link.href)
                  ? 'bg-blue-700 text-white'
                  : 'text-blue-300 hover:text-white hover:bg-blue-800'
              }`}>
              {link.icon} {link.label}
            </Link>
          ))}
        </nav>

        <div className="space-y-1 pt-4 border-t border-blue-800">
          <Link href="/" target="_blank"
            className="flex items-center gap-3 px-4 py-2.5 text-sm text-blue-300 hover:text-white hover:bg-blue-800 transition rounded-xl">
            <FiExternalLink size={16} /> View Website
          </Link>
          <button onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-blue-300 hover:text-red-400 hover:bg-blue-800 transition rounded-xl">
            <FiLogOut size={16} /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-56 p-8">
        {title && (
          <div className="mb-6 pb-4 border-b border-blue-100">
            <h1 className="font-serif text-2xl font-bold text-blue-900">{title}</h1>
          </div>
        )}
        {children}
      </main>
    </div>
  )
}