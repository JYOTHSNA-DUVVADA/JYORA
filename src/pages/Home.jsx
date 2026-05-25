import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';
import { ArrowRight, Star, Shield, Truck, RefreshCw, Headphones, Sparkles } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { productAPI, categoryAPI } from '../services/api';
import ProductCard from '../components/product/ProductCard';
import { SkeletonCard } from '../components/common/Skeleton';

gsap.registerPlugin(ScrollTrigger);

const HERO_TEXTS = ['Discover Luxury', 'Curated Excellence', 'Premium Quality', 'Timeless Style'];

const TESTIMONIALS = [
  { name: 'Arjun Mehta', role: 'Fashion Designer', text: 'JYORA has completely transformed my wardrobe. The quality is unmatched and the curation is impeccable.', rating: 5, avatar: 'AM' },
  { name: 'Priya Sharma', role: 'Entrepreneur', text: 'Every purchase from JYORA feels like a premium unboxing experience. Customer service is extraordinary.', rating: 5, avatar: 'PS' },
  { name: 'Rohan Kapoor', role: 'Tech Executive', text: 'The attention to detail is phenomenal. JYORA understands what premium really means.', rating: 5, avatar: 'RK' },
];

const FEATURES = [
  { icon: Truck, title: 'Free Shipping', desc: 'On orders above ₹999' },
  { icon: RefreshCw, title: 'Easy Returns', desc: '30-day return policy' },
  { icon: Shield, title: 'Secure Payment', desc: '100% secure transactions' },
  { icon: Headphones, title: '24/7 Support', desc: 'Round the clock assistance' },
];

const CATEGORIES = [
  { name: 'Electronics', emoji: '⚡', color: 'from-blue-600/20 to-blue-900/10', border: 'border-blue-500/20' },
  { name: 'Fashion', emoji: '👔', color: 'from-purple-600/20 to-purple-900/10', border: 'border-purple-500/20' },
  { name: 'Home Decor', emoji: '🏡', color: 'from-amber-600/20 to-amber-900/10', border: 'border-amber-500/20' },
  { name: 'Beauty', emoji: '✨', color: 'from-rose-600/20 to-rose-900/10', border: 'border-rose-500/20' },
  { name: 'Sports', emoji: '🏋️', color: 'from-emerald-600/20 to-emerald-900/10', border: 'border-emerald-500/20' },
  { name: 'Books', emoji: '📚', color: 'from-sky-600/20 to-sky-900/10', border: 'border-sky-500/20' },
];

const SectionWrapper = ({ children, className = '' }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6 }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

const Home = () => {
  const [heroTextIdx, setHeroTextIdx] = useState(0);
  const [featured, setFeatured] = useState([]);
  const [trending, setTrending] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);
  const [loading, setLoading] = useState(true);
  const heroRef = useRef(null);
  const particlesRef = useRef(null);

  useEffect(() => {
    const interval = setInterval(() => {
      setHeroTextIdx(i => (i + 1) % HERO_TEXTS.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [f, t, b] = await Promise.all([
          productAPI.getFeatured(),
          productAPI.getTrending(),
          productAPI.getBestSellers()
        ]);
        setFeatured(f.data.products || []);
        setTrending(t.data.products || []);
        setBestSellers(b.data.products || []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  // GSAP particles
  useEffect(() => {
    if (!particlesRef.current) return;
    const particles = particlesRef.current.querySelectorAll('.particle');
    particles.forEach((p, i) => {
      gsap.to(p, {
        y: '-=30',
        x: `+=${Math.sin(i) * 20}`,
        opacity: 0,
        duration: 3 + Math.random() * 2,
        repeat: -1,
        delay: Math.random() * 3,
        ease: 'power1.inOut'
      });
    });
  }, []);

  const ProductSection = ({ title, subtitle, products, isLoading, viewAllLink }) => (
    <SectionWrapper>
      <div className="flex items-end justify-between mb-8">
        <div>
          <p className="text-xs font-medium text-gold-400 uppercase tracking-widest mb-2">{subtitle}</p>
          <h2 className="section-title">{title}</h2>
        </div>
        <Link to={viewAllLink || '/products'} className="btn-ghost text-sm gap-1 group">
          View All <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>
      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {[...Array(4)].map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {products.slice(0, 8).map((p, i) => <ProductCard key={p._id} product={p} index={i} />)}
        </div>
      )}
    </SectionWrapper>
  );

  return (
    <div className="overflow-hidden">
      {/* HERO */}
      <section ref={heroRef} className="relative min-h-screen flex items-center pt-16">
        {/* Background */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-obsidian-950 via-obsidian-900 to-obsidian-950" />
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-gold-500/5 rounded-full blur-3xl" />
          <div className="absolute top-0 right-0 w-96 h-96 bg-gold-500/3 rounded-full blur-3xl" />

          {/* Particles */}
          <div ref={particlesRef} className="absolute inset-0 overflow-hidden">
            {[...Array(20)].map((_, i) => (
              <div
                key={i}
                className="particle absolute w-1 h-1 bg-gold-400/30 rounded-full"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                }}
              />
            ))}
          </div>

          {/* Grid pattern */}
          <div className="absolute inset-0 opacity-[0.02]" style={{
            backgroundImage: `linear-gradient(rgba(212,160,23,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(212,160,23,0.5) 1px, transparent 1px)`,
            backgroundSize: '60px 60px'
          }} />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-20">
          <div className="max-w-3xl">
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center gap-2 px-4 py-2 bg-gold-500/10 border border-gold-500/30 rounded-full mb-8"
            >
              <Sparkles className="w-4 h-4 text-gold-400" />
              <span className="text-sm text-gold-400 font-medium">Premium Collection 2025</span>
            </motion.div>

            {/* Main heading */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1 }}
            >
              <h1 className="font-display text-6xl md:text-7xl lg:text-8xl font-light text-slate-100 mb-4 leading-tight">
                <span className="block">Where Taste</span>
                <span className="block">
                  <span className="gradient-text font-medium">Meets </span>
                  <motion.span
                    key={heroTextIdx}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="gradient-text font-medium"
                  >
                    {HERO_TEXTS[heroTextIdx]}
                  </motion.span>
                </span>
              </h1>
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="text-lg md:text-xl text-slate-400 mb-10 leading-relaxed max-w-xl"
            >
              Curated collections of extraordinary products for those who demand nothing but the finest.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="flex flex-wrap items-center gap-4"
            >
              <Link to="/products" className="btn-primary text-base px-8 py-4 gap-2 group shadow-gold">
                Explore Collection
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link to="/products?isTrending=true" className="btn-secondary text-base px-8 py-4">
                What's Trending
              </Link>
            </motion.div>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.6 }}
              className="flex items-center gap-10 mt-16"
            >
              {[['10K+', 'Products'], ['50K+', 'Customers'], ['4.9', 'Rating']].map(([num, label]) => (
                <div key={label}>
                  <p className="font-display text-2xl font-semibold text-gold-400">{num}</p>
                  <p className="text-sm text-slate-500">{label}</p>
                </div>
              ))}
            </motion.div>
          </div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-slate-600"
        >
          <span className="text-xs tracking-widest">SCROLL</span>
          <div className="w-px h-12 bg-gradient-to-b from-slate-600 to-transparent" />
        </motion.div>
      </section>

      {/* FEATURES BAR */}
      <section className="py-8 border-y border-obsidian-800/60 bg-obsidian-950/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {FEATURES.map(({ icon: Icon, title, desc }) => (
              <motion.div
                key={title}
                whileHover={{ y: -2 }}
                className="flex items-center gap-3"
              >
                <div className="w-10 h-10 bg-gold-500/10 border border-gold-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Icon className="w-4.5 h-4.5 text-gold-400 w-[18px] h-[18px]" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-200">{title}</p>
                  <p className="text-xs text-slate-500">{desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <SectionWrapper className="max-w-7xl mx-auto px-4 sm:px-6 py-20">
        <div className="text-center mb-12">
          <p className="text-xs font-medium text-gold-400 uppercase tracking-widest mb-3">Explore</p>
          <h2 className="section-title">Shop by Category</h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
          {CATEGORIES.map((cat, i) => (
            <motion.div
              key={cat.name}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.06 }}
              whileHover={{ y: -4, scale: 1.02 }}
            >
              <Link
                to={`/products?category=${cat.name.toLowerCase()}`}
                className={`block p-5 rounded-2xl bg-gradient-to-br ${cat.color} border ${cat.border} hover:border-gold-500/40 transition-all duration-300 text-center group`}
              >
                <div className="text-3xl mb-3 group-hover:scale-110 transition-transform duration-300 inline-block">
                  {cat.emoji}
                </div>
                <p className="text-sm font-medium text-slate-300">{cat.name}</p>
              </Link>
            </motion.div>
          ))}
        </div>
      </SectionWrapper>

      {/* FEATURED */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <ProductSection
          title="Featured Products"
          subtitle="Handpicked"
          products={featured}
          isLoading={loading}
          viewAllLink="/products?isFeatured=true"
        />
      </section>

      {/* TRENDING */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <ProductSection
          title="Trending Now"
          subtitle="Hot this week"
          products={trending}
          isLoading={loading}
          viewAllLink="/products?isTrending=true"
        />
      </section>

      {/* BEST SELLERS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <ProductSection
          title="Best Sellers"
          subtitle="Most loved"
          products={bestSellers}
          isLoading={loading}
          viewAllLink="/products?sort=popular"
        />
      </section>

      {/* BANNER */}
      <SectionWrapper className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-obsidian-800 to-obsidian-700 border border-gold-500/20 p-10 md:p-16">
          <div className="absolute inset-0 bg-radial-gold opacity-60" />
          <div className="absolute -right-20 -top-20 w-80 h-80 bg-gold-500/5 rounded-full blur-3xl" />
          <div className="relative text-center md:text-left md:max-w-xl">
            <p className="text-xs font-medium text-gold-400 uppercase tracking-widest mb-4">Limited Time</p>
            <h2 className="font-display text-4xl md:text-5xl font-light text-slate-100 mb-4">
              Get <span className="gradient-text font-semibold">30% Off</span><br />Your First Order
            </h2>
            <p className="text-slate-400 mb-8">Use code <span className="text-gold-400 font-mono font-semibold">JYORA30</span> at checkout. Valid for new customers only.</p>
            <Link to="/products" className="btn-primary text-base px-8 py-4">
              Shop Now & Save
            </Link>
          </div>
        </div>
      </SectionWrapper>

      {/* TESTIMONIALS */}
      <SectionWrapper className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="text-center mb-12">
          <p className="text-xs font-medium text-gold-400 uppercase tracking-widest mb-3">Social Proof</p>
          <h2 className="section-title">What Our Customers Say</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.15 }}
              viewport={{ once: true }}
              className="card p-6"
            >
              <div className="flex items-center gap-0.5 mb-4">
                {[...Array(t.rating)].map((_, j) => (
                  <Star key={j} className="w-4 h-4 text-gold-400 fill-gold-400" />
                ))}
              </div>
              <p className="text-slate-400 text-sm leading-relaxed mb-6 italic">"{t.text}"</p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gold-500/30 to-gold-700/20 flex items-center justify-center border border-gold-500/30">
                  <span className="text-gold-400 text-sm font-semibold">{t.avatar}</span>
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-200">{t.name}</p>
                  <p className="text-xs text-slate-500">{t.role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </SectionWrapper>
    </div>
  );
};

export default Home;
