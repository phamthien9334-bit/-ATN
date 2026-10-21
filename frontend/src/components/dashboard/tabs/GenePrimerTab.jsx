import React from 'react';
import { motion } from 'framer-motion';
import PrimerTool from '../../tools/PrimerTool';

export default function GenePrimerTab({ sequence, gene, onSendToBlast }) {
  return (
    <motion.div 
      key="primer" 
      initial={{ opacity: 0, y: 12 }} 
      animate={{ opacity: 1, y: 0 }} 
      exit={{ opacity: 0, y: -12 }} 
      transition={{ duration: 0.22, ease: "easeOut" }}
      className="w-full"
    >
      <div className="bg-white/95 backdrop-blur-xl border border-gray-100 rounded-3xl p-6 md:p-8 shadow-sm mb-6">
        <PrimerTool 
          initialSequence={sequence || ''} 
          targetGene={gene}
          onSendToBlast={onSendToBlast}
        />
      </div>
    </motion.div>
  );
}
