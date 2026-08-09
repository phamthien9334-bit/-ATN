import React from 'react';
import { motion } from 'framer-motion';

export default function FadeInView({ children, delay = 0, className = '', threshold = 0.1 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: `-${threshold * 100}px` }}
      transition={{ duration: 0.7, delay: delay, ease: "easeOut" }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
