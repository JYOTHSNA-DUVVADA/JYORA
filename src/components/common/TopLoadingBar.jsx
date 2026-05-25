import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const TopLoadingBar = () => {
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const location = useLocation();

  useEffect(() => {
    setLoading(true);
    setProgress(30);
    const t1 = setTimeout(() => setProgress(70), 100);
    const t2 = setTimeout(() => setProgress(100), 400);
    const t3 = setTimeout(() => { setLoading(false); setProgress(0); }, 650);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, [location.pathname]);

  return (
    <AnimatePresence>
      {loading && (
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: progress / 100 }}
          exit={{ opacity: 0 }}
          className="fixed top-0 left-0 right-0 h-0.5 z-[9999] origin-left"
          style={{
            background: 'linear-gradient(90deg, #d4a017, #e8b84b, #d4a017)',
            boxShadow: '0 0 10px #d4a017, 0 0 5px #d4a017',
          }}
          transition={{ ease: 'easeInOut' }}
        />
      )}
    </AnimatePresence>
  );
};

export default TopLoadingBar;
