import React, { useState, useEffect } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Refine } from "@refinedev/core";
import { dataProvider } from "./providers/dataProvider";

import Layout from "./components/layout";
import Home from "./pages/home";
import GeneLookup from "./pages/gene-lookup";
import About from "./pages/about";
import Varieties from "./pages/varieties";
import Diseases from "./pages/diseases";
import Contact from "./pages/contact";
import TermsOfUse from "./pages/terms-of-use";
import PrivacyPolicy from "./pages/privacy-policy";
import CookieSettings from "./pages/cookie-settings";
import PrimerDesign from "./pages/primer-design";
import ScrollToTop from "./components/common/ScrollToTop";
import ChatAI from "./pages/chat-ai";
import GlobalLoader from "./components/common/GlobalLoader";

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/gioi-thieu" element={<About />} />
          <Route path="/giong-cay" element={<Varieties />} />
          <Route path="/benh-cay" element={<Diseases />} />
          <Route path="/tra-cuu-gen" element={<GeneLookup />} />
          <Route path="/tro-chuyen-ai" element={<ChatAI />} />
          <Route path="/thiet-ke-moi" element={<PrimerDesign />} />
          <Route path="/lien-he" element={<Contact />} />
          <Route path="/dieu-khoan-su-dung" element={<TermsOfUse />} />
          <Route path="/chinh-sach-bao-mat" element={<PrivacyPolicy />} />
          <Route path="/cai-dat-cookie" element={<CookieSettings />} />
        </Route>
      </Routes>
    </AnimatePresence>
  );
}

function App() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence mode="wait">
      {isLoading ? (
        <GlobalLoader key="loader" />
      ) : (
        <motion.div
          key="main-app"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="w-full h-full min-h-screen"
        >
          <BrowserRouter>
            <Refine dataProvider={dataProvider("https://api.example.com")}>
              <ScrollToTop />
              <AnimatedRoutes />
            </Refine>
          </BrowserRouter>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default App;
