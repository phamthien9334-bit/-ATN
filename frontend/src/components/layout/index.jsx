import { useState, useRef, useEffect } from "react";
import { Outlet, Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import { RiLeafFill, RiMailFill, RiPhoneFill, RiFacebookCircleFill, RiTwitterXFill, RiLinkedinFill, RiYoutubeFill, RiArrowDownSLine } from "react-icons/ri";

export default function Layout() {
  const location = useLocation();
  const { t, i18n } = useTranslation();

  const [isLangOpen, setIsLangOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const langRef = useRef(null);

  const languages = [
    { code: "vi", label: "Tiếng Việt", flag: "https://flagcdn.com/w40/vn.png" },
    { code: "en", label: "English", flag: "https://flagcdn.com/w40/gb.png" }
  ];

  const currentLang = languages.find(l => l.code === i18n.language) || languages[0];

  const changeLanguage = (code) => {
    i18n.changeLanguage(code);
    localStorage.setItem('appLanguage', code);
    setIsLangOpen(false);
  };

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    
    const handleClickOutside = (event) => {
      if (langRef.current && !langRef.current.contains(event.target)) {
        setIsLangOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    
    return () => {
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const navItems = [
    { label: t("nav.home"), path: "/" },
    { label: t("nav.about"), path: "/gioi-thieu" },
    { label: t("nav.varieties"), path: "/giong-cay" },
    { label: t("nav.diseases"), path: "/benh-cay" },
    { label: t("nav.gene_lookup"), path: "/tra-cuu-gen" },
    { label: t("nav.ai_assistant"), path: "/tro-chuyen-ai" },
    { label: t("nav.contact"), path: "/lien-he" },
  ];

  return (
    <div className="min-h-screen relative font-sans flex flex-col global-bg">
      {/* Header */}
      <header className="absolute left-0 right-0 z-50 flex justify-center px-4 top-6">
        <div className="flex items-center justify-between w-full max-w-[1920px] bg-white/95 backdrop-blur-md rounded-full shadow-[0_8px_30px_rgb(0,0,0,0.08)] px-8 py-3 border border-white/20">
          <Link to="/" className="text-2xl font-black text-primary tracking-wider flex items-center gap-2">
            <RiLeafFill className="w-7 h-7" />
            CASSAVA HUB
          </Link>
          <nav className="hidden md:flex items-center space-x-1">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`px-5 py-2.5 rounded-full font-semibold transition-all duration-300 ${
                  location.pathname === item.path
                    ? "bg-primary text-white shadow-md shadow-primary/30"
                    : "text-gray-600 hover:bg-green-50 hover:text-primary"
                }`}
              >
                {item.label}
              </Link>
            ))}
            
            {/* Custom Language Switcher */}
            <div className="relative ml-4" ref={langRef}>
              <button
                onClick={() => setIsLangOpen(!isLangOpen)}
                className="flex items-center gap-2 px-3 py-2 rounded-full border border-gray-200 bg-white hover:bg-gray-50 hover:border-primary/50 transition-all duration-300 shadow-sm group"
              >
                <img src={currentLang.flag} alt={currentLang.label} className="w-5 h-5 rounded-full object-cover border border-gray-100 shadow-sm" />
                <span className="text-sm font-bold text-gray-700 uppercase">{currentLang.code}</span>
                <RiArrowDownSLine className={`text-gray-500 transition-transform duration-300 ${isLangOpen ? 'rotate-180' : ''}`} />
              </button>

              <AnimatePresence>
                {isLangOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                    className="absolute right-0 mt-2 w-40 bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-gray-100 overflow-hidden z-50"
                  >
                    <div className="py-2">
                      {languages.map((lang) => (
                        <button
                          key={lang.code}
                          onClick={() => changeLanguage(lang.code)}
                          className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium transition-colors hover:bg-green-50 ${
                            i18n.language === lang.code ? "text-primary bg-primary/5" : "text-gray-600"
                          }`}
                        >
                          <img src={lang.flag} alt={lang.label} className="w-5 h-5 rounded-full object-cover border border-gray-100 shadow-sm shrink-0" />
                          <span>{lang.label}</span>
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-300 py-16 mt-20">
        <div className="max-w-[1920px] mx-auto px-6 lg:px-8 grid grid-cols-1 md:grid-cols-12 gap-12 lg:gap-8">
          
          {/* Col 1: Brand & Desc */}
          <div className="col-span-1 md:col-span-12 lg:col-span-4">
            <Link to="/" className="text-3xl font-black text-white tracking-wider flex items-center gap-2 mb-6">
              <RiLeafFill className="w-8 h-8 text-primary" />
              CASSAVA HUB
            </Link>
            <p className="text-slate-400 mb-8 max-w-md leading-relaxed text-lg text-justify">
              {t("footer.desc")}
            </p>
            <div className="flex gap-4">
              <a href="#" className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center hover:bg-primary hover:text-white transition-all"><RiFacebookCircleFill className="w-5 h-5"/></a>
              <a href="#" className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center hover:bg-primary hover:text-white transition-all"><RiTwitterXFill className="w-5 h-5"/></a>
              <a href="#" className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center hover:bg-primary hover:text-white transition-all"><RiLinkedinFill className="w-5 h-5"/></a>
              <a href="#" className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center hover:bg-primary hover:text-white transition-all"><RiYoutubeFill className="w-5 h-5"/></a>
            </div>
          </div>

          {/* Col 2: Khám Phá */}
          <div className="col-span-1 md:col-span-4 lg:col-span-2 lg:ml-8">
            <h4 className="text-white font-bold mb-6 text-xl">{t("footer.explore")}</h4>
            <ul className="space-y-4">
              <li><Link to="/giong-cay" className="hover:text-primary transition-colors flex items-center gap-2 text-lg">{t("footer.varieties")}</Link></li>
              <li><Link to="/benh-cay" className="hover:text-primary transition-colors flex items-center gap-2 text-lg">{t("footer.diseases_manual")}</Link></li>
              <li><Link to="/tra-cuu-gen" className="hover:text-primary transition-colors flex items-center gap-2 text-lg">{t("footer.gene_db")}</Link></li>
              <li><Link to="/" className="hover:text-primary transition-colors flex items-center gap-2 text-lg">{t("footer.image_recognition")}</Link></li>
            </ul>
          </div>

          {/* Col 3: Về Chúng Tôi */}
          <div className="col-span-1 md:col-span-4 lg:col-span-2">
            <h4 className="text-white font-bold mb-6 text-xl">{t("footer.about_us")}</h4>
            <ul className="space-y-4">
              <li><Link to="/gioi-thieu" className="hover:text-primary transition-colors flex items-center gap-2 text-lg">{t("footer.project_intro")}</Link></li>
              <li><Link to="/lien-he" className="hover:text-primary transition-colors flex items-center gap-2 text-lg">{t("footer.contact_collab")}</Link></li>
              <li><Link to="/chinh-sach-bao-mat" className="hover:text-primary transition-colors flex items-center gap-2 text-lg">{t("footer.privacy_policy")}</Link></li>
              <li><Link to="/dieu-khoan-su-dung" className="hover:text-primary transition-colors flex items-center gap-2 text-lg">{t("footer.terms_of_use")}</Link></li>
            </ul>
          </div>

          {/* Col 4: Newsletter & Contact */}
          <div className="col-span-1 md:col-span-4 lg:col-span-4">
            <h4 className="text-white font-bold mb-6 text-xl">{t("footer.newsletter")}</h4>
            <p className="text-slate-400 mb-4 text-lg">{t("footer.newsletter_desc")}</p>
            <form className="flex mb-8" onSubmit={(e) => e.preventDefault()}>
              <input type="email" placeholder={t("footer.email_placeholder")} className="bg-slate-800 text-white px-5 py-3.5 rounded-l-lg focus:outline-none focus:ring-1 focus:ring-primary w-full text-lg" />
              <button type="submit" className="bg-primary hover:bg-primary-dark px-6 py-3.5 rounded-r-lg font-bold transition-colors text-white text-lg">{t("footer.send")}</button>
            </form>
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <RiMailFill className="w-6 h-6 text-primary shrink-0 mt-0.5" />
                <span className="text-lg">contact@cassavahub.vn</span>
              </li>
              <li className="flex items-center gap-3">
                <RiPhoneFill className="w-6 h-6 text-primary shrink-0" />
                <span className="text-lg">+84 076 316 618</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="max-w-[1920px] mx-auto px-6 lg:px-8 mt-16 pt-8 border-t border-slate-800 flex flex-col md:flex-row justify-between items-center gap-4 text-slate-500">
          <p className="text-lg">{t("footer.copyright")}</p>
          <div className="flex gap-8 text-lg">
            <Link to="/chinh-sach-bao-mat" className="hover:text-white transition-colors">{t("footer.privacy_policy")}</Link>
            <Link to="/dieu-khoan-su-dung" className="hover:text-white transition-colors">{t("footer.terms_of_use")}</Link>
            <Link to="/cai-dat-cookie" className="hover:text-white transition-colors">Cookie Settings</Link>
          </div>
        </div>
      </footer>

    </div>
  );
}
