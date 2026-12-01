// lib/settings.js
// Fetches shop settings from Firestore
// Falls back to defaults if not set yet

import { db } from './firebase'
import { doc, getDoc, setDoc } from 'firebase/firestore'

export const DEFAULT_SETTINGS = {
  // Shipping
  freeShippingAbove: 999,
  shippingCharge: 80,
  codFee: 49,
  codEnabled: true,

  // Shop Info
  shopName: 'Priyam Boutique',
  phone: '+91 0461-00000',
  whatsapp: '0461-00000',
  email: 'hello@priyamboutique.com',
  address: 'Chennai, Tamil Nadu, India',
  instagramUrl: 'https://instagram.com/priyamboutique',
  facebookUrl: 'https://facebook.com/priyamboutique',

  // Announcement bar
  announcementText: 'Free Shipping above ₹999 | COD Available | WhatsApp: +91 0461-00000 | Easy 7-Day Returns',
}

export async function getSettings() {
  try {
    const snap = await getDoc(doc(db, 'settings', 'main'))
    if (snap.exists()) {
      return { ...DEFAULT_SETTINGS, ...snap.data() }
    }
    return DEFAULT_SETTINGS
  } catch (e) {
    console.error('Error fetching settings:', e)
    return DEFAULT_SETTINGS
  }
}

export async function saveSettings(data) {
  await setDoc(doc(db, 'settings', 'main'), data, { merge: true })
}