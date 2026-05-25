import { Link } from 'react-router-dom';
import { Crown, Instagram, Twitter, Facebook, Youtube, Mail, ArrowRight } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';

const Footer = () => {
  const [email, setEmail] = useState('');

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email) {
      toast.success('Thank you for subscribing!');
      setEmail('');
    }
  };

  return (
    <footer className="bg-obsidian-950 border-t border-obsidian-800/60 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Brand */}
          <div className="lg:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-5">
              <div className="w-8 h-8 bg-gradient-to-br from-gold-400 to-gold-600 rounded-lg flex items-center justify-center">
                <Crown className="w-4 h-4 text-obsidian-900" />
              </div>
              <span className="font-display text-2xl font-semibold text-slate-100">JYORA</span>
            </Link>
            <p className="text-slate-500 text-sm leading-relaxed mb-6">
              Curated luxury for the discerning. Every product, a statement. Every purchase, an experience.
            </p>
            <div className="flex items-center gap-3">
              {[Instagram, Twitter, Facebook, Youtube].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="w-9 h-9 rounded-lg bg-obsidian-800 border border-obsidian-700/60 flex items-center justify-center text-slate-500 hover:text-gold-400 hover:border-gold-500/40 transition-all duration-200"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-semibold text-slate-200 uppercase tracking-wider mb-5">Shop</h4>
            <ul className="space-y-3">
              {['New Arrivals', 'Best Sellers', 'Collections', 'Sale', 'Gift Cards'].map(item => (
                <li key={item}>
                  <Link to="/products" className="text-sm text-slate-500 hover:text-gold-400 transition-colors">{item}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Help */}
          <div>
            <h4 className="text-sm font-semibold text-slate-200 uppercase tracking-wider mb-5">Help</h4>
            <ul className="space-y-3">
              {['FAQ', 'Shipping Policy', 'Returns & Exchange', 'Track Order', 'Contact Us'].map(item => (
                <li key={item}>
                  <a href="#" className="text-sm text-slate-500 hover:text-gold-400 transition-colors">{item}</a>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="text-sm font-semibold text-slate-200 uppercase tracking-wider mb-5">Stay Updated</h4>
            <p className="text-sm text-slate-500 mb-4">Subscribe for exclusive offers and new arrivals.</p>
            <form onSubmit={handleSubscribe} className="flex gap-2">
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="Your email"
                className="flex-1 px-3 py-2.5 bg-obsidian-800 border border-obsidian-700/60 rounded-lg text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-gold-500/60 min-w-0"
              />
              <button type="submit" className="p-2.5 bg-gold-500 hover:bg-gold-400 text-obsidian-900 rounded-lg transition-colors">
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
            <div className="mt-6 flex items-center gap-3 flex-wrap">
              {['Visa', 'Mastercard', 'UPI', 'Razorpay'].map(pm => (
                <span key={pm} className="px-3 py-1 bg-obsidian-800 border border-obsidian-700/60 rounded text-xs text-slate-500">{pm}</span>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-obsidian-800/60 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-600">© 2025 JYORA Store. All rights reserved.</p>
          <div className="flex items-center gap-6">
            {['Privacy Policy', 'Terms of Service', 'Cookie Policy'].map(item => (
              <a key={item} href="#" className="text-xs text-slate-600 hover:text-slate-400 transition-colors">{item}</a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
