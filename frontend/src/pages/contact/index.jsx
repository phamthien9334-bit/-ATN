import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaMapMarkerAlt, FaPhoneAlt, FaEnvelope, FaFacebookF, FaLinkedinIn, FaYoutube, FaEnvelopeOpenText, FaCheckCircle, FaSpinner } from 'react-icons/fa';
import { useTranslation } from "react-i18next";

const ContactInfo = ({ icon, title, content }) => (
  <div className="flex items-start gap-5">
    <div className="w-14 h-14 bg-primary/10 text-primary rounded-2xl flex items-center justify-center shrink-0 text-2xl shadow-sm">
      {icon}
    </div>
    <div>
      <h4 className="text-lg font-bold text-gray-900 mb-1">{title}</h4>
      <p className="text-gray-600 leading-relaxed whitespace-pre-line">{content}</p>
    </div>
  </div>
);

const SocialButton = ({ icon, href }) => (
  <a
    href={href}
    target="_blank"
    rel="noreferrer"
    className="w-12 h-12 bg-white text-gray-600 rounded-full flex items-center justify-center text-xl shadow-md hover:bg-primary hover:text-white transition-all duration-300 hover:-translate-y-1"
  >
    {icon}
  </a>
);

export default function Contact() {
  const { t } = useTranslation();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    // Simulate network request
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
    }, 1500);
  };

  return (
    <div className="min-h-screen flex flex-col pt-24 font-sans bg-transparent">
      
      {/* Header Section */}
      <motion.section 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="bg-white border border-gray-100 py-12 px-5 md:px-8 lg:px-16 w-[calc(100%-3rem)] lg:w-[calc(100%-6rem)] max-w-[1920px] mx-auto rounded-[2.5rem] shadow-xl shadow-gray-200/50 relative overflow-hidden mt-32 mb-12"
      >
        <div className="absolute inset-0 pointer-events-none overflow-hidden -z-10 flex justify-center">
           <div className="w-[600px] h-[600px] bg-primary/5 rounded-full blur-3xl absolute -top-40 opacity-50" />
        </div>

        <div className="flex flex-col lg:flex-row items-center justify-between gap-12 relative z-10 w-full">
          
          {/* Left Text */}
          <div className="w-full lg:w-1/2 text-left lg:pr-8">
            <div className="inline-flex items-center gap-3 mb-6">
              <span className="text-primary font-bold uppercase tracking-widest text-sm bg-primary/10 px-4 py-2 rounded-full">{t("contact.badge")}</span>
            </div>
            <h1 className="text-3xl lg:text-[4rem] font-black text-gray-900 mb-6 leading-[1.1] tracking-tight uppercase">
              {t("contact.title_1")} <span className="text-primary">{t("contact.title_2")}</span>
            </h1>
            <p className="text-xl text-gray-500 max-w-xl leading-relaxed">
              {t("contact.desc")}
            </p>
          </div>

          {/* Right Illustration (CSS/Icons) */}
          <div className="w-full lg:w-1/2 flex justify-center lg:justify-end mt-8 lg:mt-0">
            <div className="relative w-[300px] h-[300px] md:w-[380px] md:h-[380px] flex items-center justify-center group cursor-default">
               {/* Decorative background blob */}
               <div className="absolute inset-0 bg-gradient-to-tr from-primary/30 to-teal-100 rounded-full blur-2xl group-hover:scale-110 transition-transform duration-700"></div>
               
               {/* Main Icon Card */}
               <div className="relative bg-white/90 backdrop-blur-sm p-14 rounded-[3rem] shadow-2xl shadow-primary/20 rotate-[-5deg] group-hover:rotate-0 transition-all duration-500 border border-white">
                 <FaEnvelopeOpenText className="text-8xl text-primary drop-shadow-md" />
                 
                 {/* Floating Badges */}
                 <div className="absolute -top-6 -right-6 bg-green-50 p-4 rounded-2xl shadow-lg rotate-12 group-hover:rotate-[24deg] group-hover:-translate-y-2 transition-all duration-500 border border-green-100">
                   <FaPhoneAlt className="text-3xl text-green-600" />
                 </div>
                 <div className="absolute -bottom-6 -left-6 bg-blue-50 p-4 rounded-2xl shadow-lg -rotate-12 group-hover:-rotate-[24deg] group-hover:translate-y-2 transition-all duration-500 border border-blue-100">
                   <FaMapMarkerAlt className="text-3xl text-blue-600" />
                 </div>
               </div>
            </div>
          </div>

        </div>
      </motion.section>

      {/* Main Content */}
      <section className="max-w-[1920px] mx-auto px-6 lg:px-12 py-20 w-full relative z-10">
        <div className="flex flex-col lg:flex-row gap-16">
          
          {/* Left Column: Contact Info */}
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="w-full lg:w-5/12 flex flex-col gap-10"
          >
            <div className="bg-white p-5 md:p-8 lg:p-10 rounded-3xl shadow-xl shadow-gray-200/50 border border-gray-100 flex-grow">
              <h3 className="text-3xl font-black text-gray-900 mb-8">{t("contact.info_title_1")} <span className="text-primary">{t("contact.info_title_2")}</span></h3>
              
              <div className="space-y-8 mb-10">
                <ContactInfo 
                  icon={<FaMapMarkerAlt />} 
                  title={t("contact.address_label")} 
                  content={t("contact.address_val").replace(/\\n/g, '\n')} 
                />
                <ContactInfo 
                  icon={<FaPhoneAlt />} 
                  title={t("contact.phone_label")} 
                  content="+84 076 316 618" 
                />
                <ContactInfo 
                  icon={<FaEnvelope />} 
                  title={t("contact.email_label")} 
                  content="support@cassavahub.vn\ncontact@cassavahub.vn" 
                />
              </div>

              <div>
                <h4 className="text-gray-900 font-bold mb-4 uppercase tracking-wider text-sm">{t("contact.social_label")}</h4>
                <div className="flex gap-4">
                  <SocialButton icon={<FaFacebookF />} href="#" />
                  <SocialButton icon={<FaLinkedinIn />} href="#" />
                  <SocialButton icon={<FaYoutube />} href="#" />
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Contact Form */}
          <motion.div 
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="w-full lg:w-7/12"
          >
            <div className="bg-white p-5 md:p-8 lg:p-12 rounded-3xl shadow-xl shadow-gray-200/50 border border-gray-100 h-full">
              <h3 className="text-3xl font-black text-gray-900 mb-2">{t("contact.form_title")}</h3>
              <p className="text-gray-500 mb-8">{t("contact.form_desc")}</p>

              <AnimatePresence mode="wait">
                {isSubmitted ? (
                  <motion.div 
                    key="success"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-center justify-center h-full py-16 text-center"
                  >
                    <motion.div 
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", stiffness: 200, damping: 15 }}
                      className="w-24 h-24 bg-green-50 text-green-500 rounded-full flex items-center justify-center mb-6 shadow-inner border-4 border-green-100"
                    >
                      <FaCheckCircle className="text-2xl lg:text-6xl" />
                    </motion.div>
                    <motion.h3 
                      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                      className="text-3xl font-black text-gray-900 mb-4"
                    >
                      {t("contact.success_title") || "Gửi Thành Công!"}
                    </motion.h3>
                    <motion.p 
                      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
                      className="text-gray-500 text-lg mb-8 max-w-md"
                    >
                      {t("contact.success_desc") || "Cảm ơn bạn đã liên hệ. Chúng tôi đã nhận được tin nhắn và sẽ phản hồi qua email của bạn trong thời gian sớm nhất."}
                    </motion.p>
                    <motion.button 
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}
                      onClick={() => setIsSubmitted(false)}
                      className="px-5 md:px-8 py-3.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl transition-colors"
                    >
                      {t("contact.success_back") || "Gửi thêm tin nhắn"}
                    </motion.button>
                  </motion.div>
                ) : (
                  <motion.form 
                    key="form"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="space-y-6" 
                    onSubmit={handleSubmit}
                  >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="flex flex-col gap-2">
                        <label className="text-sm font-bold text-gray-700">{t("contact.f_name")}</label>
                        <input 
                          type="text" 
                          required
                          disabled={isSubmitting}
                          placeholder={t("contact.f_name_ph")} 
                          className="w-full px-5 py-3.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none disabled:opacity-50"
                        />
                      </div>
                      <div className="flex flex-col gap-2">
                        <label className="text-sm font-bold text-gray-700">{t("contact.f_email")}</label>
                        <input 
                          type="email" 
                          required
                          disabled={isSubmitting}
                          placeholder={t("contact.f_email_ph")} 
                          className="w-full px-5 py-3.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none disabled:opacity-50"
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-2">
                      <label className="text-sm font-bold text-gray-700">{t("contact.f_subject")}</label>
                      <input 
                        type="text" 
                        required
                        disabled={isSubmitting}
                        placeholder={t("contact.f_subject_ph")} 
                        className="w-full px-5 py-3.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none disabled:opacity-50"
                      />
                    </div>

                    <div className="flex flex-col gap-2">
                      <label className="text-sm font-bold text-gray-700">{t("contact.f_msg")}</label>
                      <textarea 
                        rows="5"
                        required
                        disabled={isSubmitting}
                        placeholder={t("contact.f_msg_ph")} 
                        className="w-full px-5 py-3.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none resize-none custom-scrollbar disabled:opacity-50"
                      ></textarea>
                    </div>

                    <button 
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full md:w-auto px-5 md:px-10 py-4 bg-primary text-white font-bold rounded-xl shadow-lg shadow-primary/30 hover:bg-primary/90 hover:-translate-y-1 transition-all duration-300 flex items-center justify-center gap-3 disabled:opacity-70 disabled:hover:translate-y-0"
                    >
                      {isSubmitting ? (
                        <>
                          <FaSpinner className="animate-spin w-5 h-5" /> Đang xử lý...
                        </>
                      ) : (
                        t("contact.btn_submit")
                      )}
                    </button>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </motion.div>

        </div>
      </section>

      {/* Map Section */}
      <motion.section 
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="w-full h-[500px] lg:h-[700px] bg-gray-200 relative mt-auto"
      >
        <iframe 
          src="https://maps.google.com/maps?q=133%20Xu%C3%A2n%20Th%E1%BB%A7y,%20C%E1%BA%A7u%20Gi%E1%BA%A5y,%20H%C3%A0%20N%E1%BB%99i&t=&z=15&ie=UTF8&iwloc=&output=embed" 
          width="100%" 
          height="100%" 
          style={{ border: 0 }} 
          allowFullScreen="" 
          loading="lazy" 
          referrerPolicy="no-referrer-when-downgrade"
          title="Google Map"
        ></iframe>
      </motion.section>

    </div>
  );
}
