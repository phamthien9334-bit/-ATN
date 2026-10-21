import { useState, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FaLeaf, FaSearch, FaTimes, FaMapMarkerAlt, FaCalendarAlt, FaWeightHanging, FaPercent, FaSeedling } from "react-icons/fa";
import { useTranslation } from "react-i18next";
import { cassavaVarieties as viVarieties } from "../../data/cassavaVarieties";
import { cassavaVarieties as enVarieties } from "../../data/cassavaVarieties_en";
import AnimatedPage from "../../components/common/AnimatedPage";

export default function Varieties() {
  const { t, i18n } = useTranslation();
  const [searchParams] = useSearchParams();
  const [searchTerm, setSearchTerm] = useState(searchParams.get("q") || "");
  const [selectedVarietyId, setSelectedVarietyId] = useState(null);

  const varietiesData = useMemo(() => {
    if (i18n.language === 'en') return enVarieties;
    return viVarieties;
  }, [i18n.language]);

  const selectedVariety = useMemo(() => {
    if (!selectedVarietyId) return null;
    return varietiesData.find(v => v.id === selectedVarietyId) || null;
  }, [varietiesData, selectedVarietyId]);

  // Filter varieties based on search
  const filteredVarieties = varietiesData.filter(v => 
    v.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    v.origin.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.characteristics.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <AnimatedPage className="pb-20 overflow-hidden">
      {/* Modern Catalog Header */}
      <section className="relative w-full pt-32 pb-20 bg-gradient-to-br from-green-50 to-white overflow-hidden border-b border-gray-100">
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-blue-50/50 rounded-full blur-3xl translate-y-1/2 -translate-x-1/4 pointer-events-none"></div>

        <div className="relative z-10 max-w-[1920px] mx-auto px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-12">
          
          {/* Left: Text & Search */}
          <div className="w-full md:w-3/5 lg:w-1/2">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
            >

              <h1 className="text-3xl lg:text-5xl md:text-6xl lg:text-7xl font-black text-gray-900 mb-6 leading-tight uppercase">
                {t("var_ui.title_1")} <span className="text-primary">{t("var_ui.title_2")}</span> {t("var_ui.title_3")}
              </h1>
              <p className="text-xl text-gray-600 mb-10 max-w-xl leading-relaxed">
                {t("var_ui.desc")}
              </p>

              {/* Integrated Search Bar */}
              <div className="relative max-w-xl shadow-2xl shadow-primary/10 rounded-2xl">
                <div className="absolute inset-y-0 left-0 pl-6 flex items-center pointer-events-none">
                  <FaSearch className="text-gray-400 text-xl" />
                </div>
                <input
                  type="text"
                  className="block w-full pl-14 pr-6 py-5 bg-white border border-gray-200 rounded-2xl text-lg focus:ring-4 focus:ring-primary/20 focus:border-primary transition-all"
                  placeholder={t("var_ui.search_ph")}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </motion.div>
          </div>

          {/* Right: Abstract/Decorative Image */}
          <div className="w-full md:w-2/5 lg:w-1/2 relative hidden md:block">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, rotate: 5 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{ duration: 1 }}
              className="relative rounded-[3rem] overflow-hidden shadow-2xl shadow-gray-300/50 aspect-[4/3] w-full max-w-2xl ml-auto border-8 border-white"
            >
              <div className="absolute inset-0 bg-primary/20 z-10 mix-blend-overlay"></div>
              <img 
                src="/images/about_biology.png" 
                alt="Bộ sưu tập sắn" 
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
              />
            </motion.div>
          </div>
          
        </div>
      </section>

      {/* Grid Layout */}
      <section className="max-w-[1920px] mx-auto px-6 lg:px-8 py-10">
        {filteredVarieties.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-2xl text-gray-400 font-medium">{t("var_ui.no_result")}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {filteredVarieties.map((variety, idx) => (
              <motion.div
                key={variety.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: (idx % 10) * 0.05 }}
                className="bg-white rounded-3xl overflow-hidden shadow-md shadow-gray-200/50 hover:shadow-2xl hover:shadow-primary/30 transition-all duration-300 group flex flex-col border border-gray-200 hover:border-primary/40"
              >
                <div className="relative h-60 overflow-hidden bg-gradient-to-br from-green-50 via-teal-50/30 to-primary/10 flex items-center justify-center group-hover:from-primary/10 group-hover:to-primary/20 transition-colors duration-500">
                  <FaSeedling className="w-24 h-24 text-primary/40 group-hover:scale-110 group-hover:text-primary/60 transition-all duration-700 drop-shadow-md" />
                  <div className="absolute top-4 left-4 z-20 bg-white/80 backdrop-blur-md text-primary text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wider shadow-sm border border-primary/10">
                    {t("var_ui.id_prefix")}: #{variety.id.toString().padStart(2, '0')}
                  </div>
                </div>
                <div className="p-6 flex flex-col flex-grow">
                  <h3 className="text-2xl font-black text-gray-900 mb-2 group-hover:text-primary transition-colors">{variety.name}</h3>
                  <p className="text-sm text-gray-500 mb-4 line-clamp-2 flex-grow">{variety.origin}</p>
                  
                  <div className="flex justify-between items-center mt-4 pt-4 border-t border-gray-100">
                    <div className="flex gap-4">
                      <div className="flex flex-col">
                        <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">{t("var_ui.lbl_starch")}</span>
                        <span className="text-sm font-bold text-gray-700">{variety.starch}%</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">{t("var_ui.lbl_yield")}</span>
                        <span className="text-sm font-bold text-gray-700">{variety.yield} t/ha</span>
                      </div>
                    </div>
                    
                    <button 
                      onClick={() => setSelectedVarietyId(variety.id)}
                      className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-primary hover:bg-primary hover:text-white transition-colors"
                      title={t("var_ui.btn_view")}
                    >
                      <FaSearch />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {/* Modal / Popup Chi Tiết */}
      <AnimatePresence>
        {selectedVariety && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 md:p-12">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedVarietyId(null)}
              className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm cursor-pointer"
            ></motion.div>

            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 50 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 50 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="relative w-full max-w-5xl bg-white rounded-[2rem] overflow-hidden shadow-2xl flex flex-col md:flex-row max-h-[90vh]"
            >
              <button 
                onClick={() => setSelectedVarietyId(null)}
                className="absolute top-4 right-4 z-20 w-10 h-10 bg-white/20 hover:bg-white text-gray-800 backdrop-blur-md rounded-full flex items-center justify-center transition-colors shadow-lg"
              >
                <FaTimes className="text-xl" />
              </button>

              <div className="w-full md:w-2/5 h-64 md:h-auto relative shrink-0 bg-gradient-to-br from-green-600 to-teal-800 flex items-center justify-center overflow-hidden">
                <div className="absolute inset-0 bg-black/10"></div>
                <FaSeedling className="w-40 h-40 text-white/10 absolute -right-10 -bottom-10 rotate-12" />
                <FaSeedling className="w-32 h-32 text-white/90 relative z-10 drop-shadow-2xl" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-5 md:p-8 z-20">
                  <span className="text-primary font-bold tracking-widest uppercase text-sm mb-2">{t("var_ui.modal_badge")}</span>
                  <h2 className="text-2xl lg:text-4xl md:text-5xl font-black text-white">{selectedVariety.name}</h2>
                </div>
              </div>

              <div className="w-full md:w-3/5 p-5 md:p-12 overflow-y-auto bg-gray-50">
                <div className="flex items-center gap-3 mb-8">
                  <span className="w-12 h-1 bg-primary rounded-full"></span>
                  <h3 className="text-primary font-bold text-lg uppercase tracking-wider">{t("var_ui.modal_title")}</h3>
                  <span className="w-12 h-1 bg-primary rounded-full"></span>
                </div>

                <div className="space-y-8">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex gap-4 items-start">
                      <div className="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center shrink-0">
                        <FaLeaf className="text-green-500 text-lg" />
                      </div>
                      <div>
                        <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">{t("var_ui.lbl_origin")}</p>
                        <p className="text-gray-900 font-medium">{selectedVariety.origin}</p>
                      </div>
                    </div>

                    <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex gap-4 items-start">
                      <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center shrink-0">
                        <FaMapMarkerAlt className="text-blue-500 text-lg" />
                      </div>
                      <div>
                        <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">{t("var_ui.lbl_creator")}</p>
                        <p className="text-gray-900 font-medium">{selectedVariety.creator}</p>
                      </div>
                    </div>

                    <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex gap-4 items-start">
                      <div className="w-10 h-10 rounded-full bg-orange-50 flex items-center justify-center shrink-0">
                        <FaCalendarAlt className="text-orange-500 text-lg" />
                      </div>
                      <div>
                        <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">{t("var_ui.lbl_year")}</p>
                        <p className="text-gray-900 font-medium">{selectedVariety.year}</p>
                      </div>
                    </div>

                    <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex gap-4 items-start">
                      <div className="w-10 h-10 rounded-full bg-purple-50 flex items-center justify-center shrink-0">
                        <FaPercent className="text-purple-500 text-lg" />
                      </div>
                      <div>
                        <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">{t("var_ui.lbl_sy")}</p>
                        <p className="text-gray-900 font-medium">{t("var_ui.val_starch")}: {selectedVariety.starch}% <br/> {t("var_ui.val_yield")}: {selectedVariety.yield} t/ha</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-full -mr-10 -mt-10 pointer-events-none"></div>
                    <h4 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                      <FaLeaf className="text-primary" /> {t("var_ui.lbl_chars")}
                    </h4>
                    <div className="text-gray-600 leading-relaxed text-justify relative z-10 text-[1.05rem] whitespace-pre-line">
                      {selectedVariety.characteristics}
                    </div>
                  </div>
                </div>

              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </AnimatedPage>
  );
}
