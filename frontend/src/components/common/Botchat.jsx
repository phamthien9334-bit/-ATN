import { Link } from 'react-router-dom';
import { FaCommentDots } from "react-icons/fa6";
import { useTranslation } from "react-i18next";

export default function Botchat() {
  const { t } = useTranslation();

  return (
    <Link
      to="/tro-chuyen-ai"
      className="fixed bottom-6 right-6 p-4 bg-primary text-white rounded-full shadow-[0_8px_30px_rgb(0,0,0,0.2)] hover:bg-primary-dark transition-all duration-300 transform hover:-translate-y-2 hover:scale-110 z-50 flex items-center justify-center group"
    >
      <FaCommentDots size={28} />
      <span className="absolute right-full mr-4 bg-gray-900 text-white text-sm font-bold px-4 py-2 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
        {t("botchat.bot_tooltip")}
      </span>
    </Link>
  );
}
