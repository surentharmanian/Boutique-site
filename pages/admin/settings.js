// pages/admin/settings.js
import { useEffect, useState } from 'react'
import AdminLayout from '../../components/AdminLayout'
import { DEFAULT_SETTINGS, getSettings, saveSettings } from '../../lib/settings'
import toast from 'react-hot-toast'
import { FiSave } from 'react-icons/fi'

export default function AdminSettings() {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    async function load() {
      const data = await getSettings()
      setSettings(data)
      setLoading(false)
    }
    load()
  }, [])

  function handleChange(key, value) {
    setSettings(prev => ({ ...prev, [key]: value }))
  }

  async function handleSave(e) {
    e.preventDefault()
    setSaving(true)
    try {
      await saveSettings(settings)
      toast.success('Settings saved successfully!')
    } catch (err) {
      toast.error('Failed to save settings')
      console.error(err)
    } finally {
      setSaving(false)
    }
  }

  if (loading) return (
    <AdminLayout title="Settings">
      <div className="space-y-3">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-24 bg-white rounded-2xl animate-pulse border border-blue-100" />
        ))}
      </div>
    </AdminLayout>
  )

  const inputClass = "w-full border border-blue-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition bg-white"
  const labelClass = "text-xs font-semibold text-blue-700 uppercase tracking-widest block mb-1.5"

  return (
    <AdminLayout title="Settings">
      <form onSubmit={handleSave} className="space-y-6 max-w-2xl">

        {/* ── SHIPPING SETTINGS ── */}
        <div className="bg-white rounded-2xl border border-blue-100 p-6">
          <h2 className="font-serif text-lg font-bold text-blue-900 mb-1">Shipping Settings</h2>
          <p className="text-xs text-blue-400 mb-5">These values are used in checkout to calculate shipping charges</p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className={labelClass}>Free Shipping Above (₹)</label>
              <input
                type="number" min="0"
                value={settings.freeShippingAbove}
                onChange={e => handleChange('freeShippingAbove', Number(e.target.value))}
                className={inputClass}
              />
              <p className="text-xs text-blue-300 mt-1">Orders above this get free shipping</p>
            </div>
            <div>
              <label className={labelClass}>Shipping Charge (₹)</label>
              <input
                type="number" min="0"
                value={settings.shippingCharge}
                onChange={e => handleChange('shippingCharge', Number(e.target.value))}
                className={inputClass}
              />
              <p className="text-xs text-blue-300 mt-1">Charged when below free shipping amount</p>
            </div>
            <div>
              <label className={labelClass}>COD Extra Fee (₹)</label>
              <input
                type="number" min="0"
                value={settings.codFee}
                onChange={e => handleChange('codFee', Number(e.target.value))}
                className={inputClass}
              />
              <p className="text-xs text-blue-300 mt-1">Added for Cash on Delivery orders</p>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-3">
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={settings.codEnabled}
                onChange={e => handleChange('codEnabled', e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-blue-200 peer-checked:bg-blue-600 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all" />
            </label>
            <span className="text-sm font-medium text-blue-800">Cash on Delivery enabled</span>
          </div>
        </div>

        {/* ── SHOP INFO ── */}
        <div className="bg-white rounded-2xl border border-blue-100 p-6">
          <h2 className="font-serif text-lg font-bold text-blue-900 mb-1">Shop Information</h2>
          <p className="text-xs text-blue-400 mb-5">This info appears on contact page, footer and WhatsApp links</p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Shop Name</label>
              <input
                value={settings.shopName}
                onChange={e => handleChange('shopName', e.target.value)}
                placeholder="Priyam Boutique"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Phone Number</label>
              <input
                value={settings.phone}
                onChange={e => handleChange('phone', e.target.value)}
                placeholder="+91 0461-00000"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>WhatsApp Number (with country code)</label>
              <input
                value={settings.whatsapp}
                onChange={e => handleChange('whatsapp', e.target.value)}
                placeholder="0461-00000"
                className={inputClass}
              />
              <p className="text-xs text-blue-300 mt-1">No + sign, no spaces. e.g. 0461-00000</p>
            </div>
            <div>
              <label className={labelClass}>Email</label>
              <input
                type="email"
                value={settings.email}
                onChange={e => handleChange('email', e.target.value)}
                placeholder="hello@priyamboutique.com"
                className={inputClass}
              />
            </div>
            <div className="md:col-span-2">
              <label className={labelClass}>Address</label>
              <input
                value={settings.address}
                onChange={e => handleChange('address', e.target.value)}
                placeholder="Chennai, Tamil Nadu, India"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Instagram URL</label>
              <input
                value={settings.instagramUrl}
                onChange={e => handleChange('instagramUrl', e.target.value)}
                placeholder="https://instagram.com/priyamboutique"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Facebook URL</label>
              <input
                value={settings.facebookUrl}
                onChange={e => handleChange('facebookUrl', e.target.value)}
                placeholder="https://facebook.com/priyamboutique"
                className={inputClass}
              />
            </div>
          </div>
        </div>

        {/* ── ANNOUNCEMENT BAR ── */}
        <div className="bg-white rounded-2xl border border-blue-100 p-6">
          <h2 className="font-serif text-lg font-bold text-blue-900 mb-1">Announcement Bar</h2>
          <p className="text-xs text-blue-400 mb-5">The scrolling text shown at the top of every page</p>
          <div>
            <label className={labelClass}>Announcement Text</label>
            <textarea
              value={settings.announcementText}
              onChange={e => handleChange('announcementText', e.target.value)}
              rows={3}
              placeholder="Free Shipping above ₹999 | COD Available | WhatsApp: +91 0461-00000"
              className={inputClass + ' resize-none'}
            />
            <p className="text-xs text-blue-300 mt-1">Use | to separate multiple announcements. They will scroll automatically.</p>
          </div>
        </div>

        {/* Save Button */}
        <button
          type="submit"
          disabled={saving}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-bold px-8 py-3 rounded-xl transition"
        >
          {saving
            ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            : <FiSave size={16} />
          }
          {saving ? 'Saving...' : 'Save Settings'}
        </button>

        <p className="text-xs text-blue-400">
          ⚡ Changes take effect immediately after saving — no restart needed.
        </p>
      </form>
    </AdminLayout>
  )
}