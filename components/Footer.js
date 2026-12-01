// components/Footer.js
import Link from 'next/link'

export default function Footer() {
  return (
    <footer className="bg-blue-900 text-white mt-16">
      <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Brand */}
        <div>
          <h3 className="text-xl font-bold font-serif mb-3 text-yellow-400">Priyam Boutique</h3>
          <p className="text-blue-200 text-sm leading-relaxed">
            Your trusted destination for premium sarees, Chudidhars, kurtis and more — crafted for the modern Indian woman.
          </p>
        </div>

        {/* Quick Links */}
        <div>
          <h4 className="font-semibold mb-3 text-yellow-400">Quick Links</h4>
          <ul className="space-y-2 text-sm text-blue-200">
            <li><Link href="/" className="hover:text-white transition">Home</Link></li>
            <li><Link href="/shop" className="hover:text-white transition">Shop</Link></li>
            <li><Link href="/wishlist" className="hover:text-white transition">Wishlist</Link></li>
            <li><Link href="/cart" className="hover:text-white transition">Cart</Link></li>
            <li><Link href="/contact" className="hover:text-white transition">Contact Us</Link></li>
            {/* <li><Link href="/my-orders" className="hover:text-white transition">My Orders</Link></li> */}
            {/* <li><Link href="/track" className="hover:text-white transition">Track Order</Link></li> */}
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h4 className="font-semibold mb-3 text-yellow-400">Contact Us</h4>
          <ul className="space-y-2 text-sm text-blue-200">
            <li>📞 +91 0461-00000</li>
            <li>📧 priyamboutique@gmail.com</li>
            <li>📍 Tuticorin, Tamil Nadu, India</li>
            <li>
              <a
                href="https://wa.me/0461-00000"
                target="_blank"
                rel="noreferrer"
                className="inline-block mt-2 bg-green-500 text-white px-4 py-1.5 rounded-full text-xs font-semibold hover:bg-green-600 transition"
              >
                WhatsApp Us
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-blue-800 py-4 px-6 text-blue-400 text-xs relative flex items-center">

  {/* LEFT: Admin */}
  <div className="absolute left-6">
    <Link
      href="/admin/login"
      title="Admin"
      className="opacity-20 hover:opacity-80 transition-opacity"
      style={{ fontSize: '18px', lineHeight: 1 }}
    >
      🔒
    </Link>
  </div>

  {/* CENTER: Copyright */}
  <span className="mx-auto text-center">
    © 2025 Priyam Boutique. All rights reserved. | Made with ❤️ in India
  </span>

</div>
    </footer>
  )
}
