import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from "react-i18next";

export default function PrivacyPolicy() {
  const { t } = useTranslation();
  const [activeSection, setActiveSection] = useState('p1');

  const sections = useMemo(() => [
    { id: 'p1', title: t("privacy.p1_title") },
    { id: 'p2', title: t("privacy.p2_title") },
    { id: 'p3', title: t("privacy.p3_title") },
    { id: 'p4', title: t("privacy.p4_title") },
    { id: 'p5', title: t("privacy.p5_title") },
    { id: 'p6', title: t("privacy.p6_title") },
    { id: 'p7', title: t("privacy.p7_title") },
  ], [t]);

  useEffect(() => {
    const handleScroll = () => {
      const sectionElements = sections.map(s => document.getElementById(s.id));
      const scrollPosition = window.scrollY + 200;

      for (let i = sectionElements.length - 1; i >= 0; i--) {
        if (sectionElements[i] && sectionElements[i].offsetTop <= scrollPosition) {
          setActiveSection(sections[i].id);
          break;
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [sections]);

  const scrollToSection = (id) => {
    const element = document.getElementById(id);
    if (element) {
      window.scrollTo({
        top: element.offsetTop - 100,
        behavior: 'smooth'
      });
    }
  };

  return (
    <div className="min-h-screen pt-32 pb-24 font-sans bg-gray-50/50">
      <div className="max-w-[1920px] mx-auto px-6 lg:px-16 flex flex-col lg:flex-row gap-16">
        
        {/* Sidebar / Table of Contents */}
        <aside className="w-full lg:w-1/4 hidden lg:block shrink-0">
          <div className="sticky top-32 bg-white rounded-3xl p-5 md:p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100">
            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-6">{t("privacy.toc")}</h3>
            <ul className="space-y-4">
              {sections.map((section) => (
                <li key={section.id}>
                  <button
                    onClick={() => scrollToSection(section.id)}
                    className={`text-left w-full transition-colors text-lg font-medium ${
                      activeSection === section.id
                        ? "text-primary translate-x-2"
                        : "text-gray-500 hover:text-gray-900"
                    } transition-all duration-300`}
                  >
                    {section.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        {/* Main Content */}
        <div className="w-full lg:w-3/4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="mb-16">
              <span className="text-primary font-bold tracking-widest uppercase text-sm mb-4 block">{t("privacy.subtitle")}</span>
              <h1 className="text-3xl lg:text-5xl md:text-6xl font-black text-gray-900 mb-6 leading-tight uppercase">
                {t("privacy.title").split(" ")[0]} {t("privacy.title").split(" ")[1]} <br/> {t("privacy.title").split(" ").slice(2).join(" ")}
              </h1>
              <p className="text-xl text-gray-500">{t("privacy.last_updated")}</p>
            </div>

            <div className="prose prose-lg prose-gray max-w-none prose-headings:font-black prose-headings:text-gray-900 prose-p:text-gray-600 prose-p:leading-relaxed prose-a:text-primary hover:prose-a:text-primary-dark prose-li:text-gray-600 bg-white p-5 md:p-16 rounded-[2.5rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100">
              
              <section id="p1" className="mb-16 pt-8">
                <h2 className="text-3xl mb-6">{t("privacy.p1_title")}</h2>
                <p dangerouslySetInnerHTML={{ __html: t("privacy.p1_desc_p1") }}></p>
                <ul>
                  <li dangerouslySetInnerHTML={{ __html: t("privacy.p1_desc_l1") }}></li>
                  <li dangerouslySetInnerHTML={{ __html: t("privacy.p1_desc_l2") }}></li>
                  <li dangerouslySetInnerHTML={{ __html: t("privacy.p1_desc_l3") }}></li>
                </ul>
              </section>

              <section id="p2" className="mb-16 pt-8">
                <h2 className="text-3xl mb-6">{t("privacy.p2_title")}</h2>
                <p dangerouslySetInnerHTML={{ __html: t("privacy.p2_desc_p1") }}></p>
                <ul>
                  <li dangerouslySetInnerHTML={{ __html: t("privacy.p2_desc_l1") }}></li>
                  <li dangerouslySetInnerHTML={{ __html: t("privacy.p2_desc_l2") }}></li>
                  <li dangerouslySetInnerHTML={{ __html: t("privacy.p2_desc_l3") }}></li>
                  <li dangerouslySetInnerHTML={{ __html: t("privacy.p2_desc_l4") }}></li>
                </ul>
              </section>

              <section id="p3" className="mb-16 pt-8">
                <h2 className="text-3xl mb-6">{t("privacy.p3_title")}</h2>
                <p dangerouslySetInnerHTML={{ __html: t("privacy.p3_desc") }}></p>
              </section>

              <section id="p4" className="mb-16 pt-8">
                <h2 className="text-3xl mb-6">{t("privacy.p4_title")}</h2>
                <p dangerouslySetInnerHTML={{ __html: t("privacy.p4_desc") }}></p>
              </section>

              <section id="p5" className="mb-16 pt-8">
                <h2 className="text-3xl mb-6">{t("privacy.p5_title")}</h2>
                <p dangerouslySetInnerHTML={{ __html: t("privacy.p5_desc") }}></p>
              </section>

              <section id="p6" className="mb-16 pt-8">
                <h2 className="text-3xl mb-6">{t("privacy.p6_title")}</h2>
                <p dangerouslySetInnerHTML={{ __html: t("privacy.p6_desc") }}></p>
              </section>

              <section id="p7" className="mb-16 pt-8">
                <h2 className="text-3xl mb-6">{t("privacy.p7_title")}</h2>
                <p dangerouslySetInnerHTML={{ __html: t("privacy.p7_desc") }}></p>
              </section>

            </div>
          </motion.div>
        </div>

      </div>
    </div>
  );
}
