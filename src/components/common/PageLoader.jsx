import { motion } from 'framer-motion';
import { Crown } from 'lucide-react';

const PageLoader = () => (
  <div className="fixed inset-0 bg-obsidian-950 flex items-center justify-center z-50">
    <div className="text-center">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
        className="w-16 h-16 rounded-full border-2 border-obsidian-700 border-t-gold-400 mx-auto mb-4"
      />
      <div className="flex items-center gap-2 justify-center">
        <Crown className="w-5 h-5 text-gold-400" />
        <span className="font-display text-xl text-slate-300">JYORA</span>
      </div>
    </div>
  </div>
);

export default PageLoader;
