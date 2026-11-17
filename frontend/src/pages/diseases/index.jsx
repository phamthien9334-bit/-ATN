import { useState, useEffect, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FaSearch } from "react-icons/fa";
import { useTranslation } from "react-i18next";
import { cassavaDiseases as viDiseases } from "../../data/cassavaDiseases";
import { cassavaDiseases as enDiseases } from "../../data/cassavaDiseases_en";
import AnimatedPage from "../../components/common/AnimatedPage";

export default function Diseases() {
  const { t, i18n } = useTranslation();
  const [searchParams] = useSearchParams();
  const [searchTerm, setSearchTerm] = useState(searchParams.get("q") || "");
  const [selectedCategory, setSelectedCategory] = useState("Tất cả");
  const [selectedDiseaseId, setSelectedDiseaseId] = useState(null);

  const diseasesData = useMemo(() => {
    if (i18n.language === 'en') return enDiseases;
    return viDiseases;
  }, [i18n.language]);

  const categories = useMemo(
    () => ["Tất cả", ...new Set(diseasesData.map((d) => d.category))],
    [diseasesData]
  );

  // Derive selected disease from id
  const selectedDisease = useMemo(() => {
    if (!selectedDiseaseId) return null;
    return diseasesData.find(d => d.id === selectedDiseaseId) || null;
  }, [diseasesData, selectedDiseaseId]);

  // Filter logic
  const filteredDiseases = diseasesData.filter((d) => {
    const matchCategory = selectedCategory === "Tất cả" || d.category === selectedCategory;
    const matchSearch =
      d.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.scientificName.toLowerCase().includes(searchTerm.toLowerCase());
    return matchCategory && matchSearch;
  });

  // Set default selection when filter changes
  useEffect(() => {
    if (filteredDiseases.length > 0) {
      if (!selectedDiseaseId || !filteredDiseases.find(d => d.id === selectedDiseaseId)) {
        setSelectedDiseaseId(filteredDiseases[0].id);
      }
    } else {
      setSelectedDiseaseId(null);
    }
  }, [filteredDiseases, selectedDiseaseId]);

  // Update selected category if language changes and the category no longer exists
  useEffect(() => {
    if (selectedCategory !== "Tất cả" && !categories.includes(selectedCategory)) {
      setSelectedCategory("Tất cả");
    }
  }, [categories, selectedCategory]);

  return (
    <AnimatedPage className="min-h-screen flex flex-col pt-24 font-sans bg-transparent">
      
      {/* Header Section */}
      <motion.section 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="bg-transparent py-8 px-6 lg:px-12 shrink-0 z-20 relative"
      >
        <div className="max-w-[1920px] mx-auto flex flex-col gap-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 text-primary font-bold tracking-wider uppercase text-sm mb-3">
                <span className="w-8 h-[2px] bg-primary"></span>
                {t("dis_ui.badge")}
              </div>
              <h1 className="text-2xl lg:text-4xl md:text-5xl font-black text-gray-900 leading-tight uppercase">
                {t("dis_ui.title_1")} <span className="text-primary">{t("dis_ui.title_2")}</span> {t("dis_ui.title_3")}
              </h1>
            </div>
            
            <div className="relative w-full md:w-96 shrink-0">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <FaSearch className="text-gray-400" />
              </div>
              <input
                type="text"
                className="block w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-md focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                placeholder={t("dis_ui.search_ph")}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-5 py-2.5 rounded-full font-bold whitespace-nowrap transition-all duration-300 ${
                  selectedCategory === cat
                    ? "bg-primary text-white shadow-md shadow-primary/30"
                    : "text-gray-700 hover:bg-primary/10 hover:text-primary"
                }`}
              >
                {cat === "Tất cả" ? t("dis_ui.tab_all") : cat}
              </button>
            ))}
          </div>
        </div>
      </motion.section>

      {/* Master-Detail Layout - Modern Web Scroll */}
      <section className="flex-grow flex flex-col lg:flex-row max-w-[1920px] mx-auto w-full items-start relative gap-6 px-4 lg:px-8">
        
        {/* Left Pane (Sticky Sidebar) */}
        <div className="w-full lg:w-1/3 xl:w-1/4 lg:sticky lg:top-[96px] h-auto lg:h-[calc(100vh-120px)] overflow-y-auto overscroll-contain custom-scrollbar z-10 pb-10">
          <div className="p-4">
            <p className="text-sm font-bold text-gray-500 mb-4 px-2 uppercase tracking-wide">
              {filteredDiseases.length} {t("dis_ui.lbl_results")}
            </p>
            {filteredDiseases.length === 0 ? (
              <p className="text-gray-400 text-center py-10">{t("dis_ui.no_result")}</p>
            ) : (
              <div className="flex flex-col gap-2">
                {filteredDiseases.map((disease) => {
                  const isSelected = selectedDisease?.id === disease.id;
                  return (
                    <button
                      key={disease.id}
                      onClick={() => {
                        setSelectedDiseaseId(disease.id);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className={`text-left p-4 rounded-2xl transition-all border ${
                        isSelected
                          ? "bg-white border-primary/30 shadow-md transform scale-[1.02]"
                          : "bg-white/50 border-white/20 hover:bg-white hover:shadow-sm"
                      }`}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <h3 className={`font-bold text-lg leading-tight ${isSelected ? "text-primary brightness-75" : "text-gray-900"}`}>
                          {disease.name}
                        </h3>
                      </div>
                      <p className={`text-sm font-medium italic mb-2 ${isSelected ? "text-gray-700" : "text-gray-500"}`}>{disease.scientificName}</p>
                      <span className={`inline-block px-2.5 py-1 rounded-md text-xs font-bold ${
                        isSelected ? "bg-primary/20 text-primary brightness-75" : "bg-gray-100 text-gray-700"
                      }`}>
                        {disease.category}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Pane (Detail View - Natural Flow) */}
        <div className="w-full lg:w-2/3 xl:w-3/4 bg-white rounded-[2.5rem] shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-gray-100 p-5 md:p-8 lg:p-12 min-h-[calc(100vh-120px)] mb-10">
          <AnimatePresence mode="wait">
            {selectedDisease ? (
              <motion.div
                key={selectedDisease.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
                className="max-w-4xl mx-auto"
              >
                {/* Disease Header */}
                <div className="mb-10">
                  <span className="inline-block px-4 py-1.5 bg-primary/10 text-primary rounded-full text-sm font-bold uppercase tracking-wider mb-4 border border-primary/20">
                    {t("dis_ui.lbl_cat")}: {selectedDisease.category}
                  </span>
                  <h2 className="text-2xl lg:text-5xl font-black text-gray-900 mb-2 leading-tight">
                    {selectedDisease.name}
                  </h2>
                  <p className="text-xl text-gray-500 italic font-medium">
                    {selectedDisease.scientificName}
                  </p>
                </div>

                {/* Empty Image Box */}
                <div className="w-full aspect-[21/9] bg-gradient-to-br from-gray-200 to-gray-100 rounded-3xl mb-12 flex flex-col items-center justify-center border border-gray-200/60 shadow-inner">
                   <p className="text-gray-400 font-medium text-lg uppercase tracking-widest">{t("dis_ui.img_placeholder")}</p>
                </div>

                {/* Detailed Information Sections */}
                <div className="space-y-12">
                  
                  {/* Pathogen */}
                  <div className="bg-gray-50/50 p-5 md:p-8 rounded-3xl shadow-sm border border-gray-100">
                    <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-3">
                      <span className="w-2 h-8 bg-primary rounded-full"></span>
                      {t("dis_ui.sec_pathogen")}
                    </h3>
                    <p className="text-gray-700 text-[1.1rem] leading-relaxed">
                      {selectedDisease.pathogen}
                    </p>
                  </div>

                  {/* Symptoms */}
                  <div className="bg-gray-50/50 p-5 md:p-8 rounded-3xl shadow-sm border border-gray-100">
                    <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-3">
                      <span className="w-2 h-8 bg-primary rounded-full"></span>
                      {t("dis_ui.sec_symptoms")}
                    </h3>
                    <p className="text-gray-700 text-[1.1rem] leading-relaxed whitespace-pre-line">
                      {selectedDisease.symptoms}
                    </p>
                  </div>

                  {/* Epidemiology */}
                  <div className="bg-gray-50/50 p-5 md:p-8 rounded-3xl shadow-sm border border-gray-100">
                    <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-3">
                      <span className="w-2 h-8 bg-primary rounded-full"></span>
                      {t("dis_ui.sec_epi")}
                    </h3>
                    <p className="text-gray-700 text-[1.1rem] leading-relaxed whitespace-pre-line">
                      {selectedDisease.epidemiology}
                    </p>
                  </div>

                  {/* Management */}
                  <div className="bg-white p-5 md:p-8 rounded-3xl shadow-sm border border-primary/20 bg-gradient-to-br from-white to-primary/5">
                    <h3 className="text-xl font-bold text-primary mb-4 flex items-center gap-3">
                      <span className="w-2 h-8 bg-primary rounded-full"></span>
                      {t("dis_ui.sec_mgm")}
                    </h3>
                    <p className="text-gray-800 text-[1.1rem] leading-relaxed whitespace-pre-line font-medium">
                      {selectedDisease.management}
                    </p>
                  </div>

                </div>

              </motion.div>
            ) : (
              <div className="h-full flex items-center justify-center py-32">
                <p className="text-gray-400 text-lg">{t("dis_ui.pls_select")}</p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </section>
    </AnimatedPage>
  );
}
