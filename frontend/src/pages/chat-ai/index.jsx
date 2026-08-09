import React, { useState, useRef, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { FaPaperPlane, FaRobot, FaUser, FaMagic, FaExclamationTriangle, FaImage, FaTimes, FaPlus, FaCommentAlt, FaTrash } from "react-icons/fa";
import { GoogleGenerativeAI } from '@google/generative-ai';
import ReactMarkdown from 'react-markdown';
import AnimatedPage from '../../components/common/AnimatedPage';

// Helper for generating unique IDs
const generateId = () => Math.random().toString(36).substring(2, 9);

export default function ChatAI() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  
  // Sessions state from LocalStorage
  const [sessions, setSessions] = useState(() => {
    try {
      const saved = localStorage.getItem('cassava_chat_sessions');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [currentSessionId, setCurrentSessionId] = useState(null);
  const [messages, setMessages] = useState([
    { role: 'model', content: t('chat_ai.welcome') }
  ]);
  const [input, setInput] = useState(searchParams.get("q") || '');
  const [selectedImage, setSelectedImage] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  // Load a session
  const loadSession = (sessionId) => {
    const session = sessions.find(s => s.id === sessionId);
    if (session) {
      setCurrentSessionId(session.id);
      setMessages(session.messages);
    }
  };

  // Start new chat
  const startNewChat = () => {
    setCurrentSessionId(null);
    setMessages([{ role: 'model', content: t('chat_ai.welcome') }]);
    setInput('');
    setSelectedImage(null);
  };

  // Delete a session
  const deleteSession = (e, sessionId) => {
    e.stopPropagation();
    const newSessions = sessions.filter(s => s.id !== sessionId);
    setSessions(newSessions);
    localStorage.setItem('cassava_chat_sessions', JSON.stringify(newSessions));
    if (currentSessionId === sessionId) {
      startNewChat();
    }
  };

  // Save current messages to session whenever it changes
  useEffect(() => {
    // Only save if there's an actual conversation (more than just the welcome message)
    if (messages.length > 1) {
      let activeSessionId = currentSessionId;
      let newSessions = [...sessions];
      
      if (!activeSessionId) {
        // Create new session
        activeSessionId = generateId();
        setCurrentSessionId(activeSessionId);
        
        // Use first user message as title
        const firstUserMsg = messages.find(m => m.role === 'user');
        const title = firstUserMsg ? firstUserMsg.content.substring(0, 30) + "..." : "Đoạn chat mới";
        
        newSessions.unshift({
          id: activeSessionId,
          title: title,
          timestamp: new Date().toISOString(),
          messages: messages
        });
      } else {
        // Update existing session
        const idx = newSessions.findIndex(s => s.id === activeSessionId);
        if (idx !== -1) {
          newSessions[idx].messages = messages;
          newSessions[idx].timestamp = new Date().toISOString();
        }
      }
      
      setSessions(newSessions);
      localStorage.setItem('cassava_chat_sessions', JSON.stringify(newSessions));
    }
  }, [messages]);


  const messagesEndRef = useRef(null);
  const chatContainerRef = useRef(null);
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);

  const scrollToBottom = () => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 200) + "px";
    }
  }, [input]);

  const handleSend = async () => {
    if (!input.trim() && !selectedImage || isLoading) return;

    const userMessage = input.trim();
    const userImage = selectedImage;
    
    setInput('');
    setSelectedImage(null);
    setMessages(prev => [...prev, { role: 'user', content: userMessage, image: userImage }]);
    setIsLoading(true);

    try {
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error(t('chat_ai.missing_api_key'));
      }

      let finalResponse = null;

      // 1. Try hitting the Global Cache Backend first (only if no image attached)
      if (!userImage) {
        try {
          const cacheRes = await fetch("/api/chat/search", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ query: userMessage })
          });
          const cacheData = await cacheRes.json();
          if (cacheData.found && cacheData.data.score > 85) {
             finalResponse = cacheData.data.answer;
             console.log("Cache hit! Score:", cacheData.data.score);
          }
        } catch (e) {
          console.warn("Could not reach backend cache:", e);
        }
      }

      // 2. If no cache hit, ask Gemini
      if (!finalResponse) {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

        const validHistory = [];
        const pastMessages = messages.slice(1);
        
        for (let i = 0; i < pastMessages.length; i++) {
          const m = pastMessages[i];
          if (m.role === 'user') {
            if (i + 1 < pastMessages.length && pastMessages[i+1].role === 'model') {
              const userParts = [];
              if (m.content) userParts.push({ text: m.content });
              if (m.image) {
                const mimeType = m.image.match(/data:(.*?);/)[1];
                const base64Data = m.image.replace(/^data:.*?;base64,/, "");
                userParts.push({ inlineData: { data: base64Data, mimeType: mimeType } });
              }
              if (userParts.length === 0) userParts.push({ text: " " });
              
              validHistory.push({ role: 'user', parts: userParts });
              validHistory.push({ role: 'model', parts: [{ text: pastMessages[i+1].content }] });
              i++;
            }
          }
        }
        const history = validHistory;

        const systemContext = t('chat_ai.system_prompt');
        const prompt = `[Ngữ cảnh: ${systemContext}]\n\nLưu ý quan trọng: Hãy trả lời thật chi tiết, cặn kẽ, sâu sắc và mang tính chuyên gia. Tuyệt đối không trả lời quá ngắn gọn. Hãy trình bày đẹp mắt bằng Markdown (dùng tiêu đề, in đậm, bullet points) để người đọc dễ theo dõi.\n\nCâu hỏi của người dùng: ${userMessage}`;

        const chat = model.startChat({
          history: history,
          generationConfig: {
            maxOutputTokens: 8192,
            temperature: 0.7,
          },
        });

        let messageParts = [prompt];
        if (userImage) {
          const mimeType = userImage.match(/data:(.*?);/)[1];
          const base64Data = userImage.replace(/^data:.*?;base64,/, "");
          messageParts.push({
            inlineData: {
              data: base64Data,
              mimeType: mimeType
            }
          });
        }

        const result = await chat.sendMessage(messageParts);
        const response = await result.response;
        finalResponse = response.text();

        // Save new knowledge to global cache
        if (!userImage) {
          try {
            await fetch("/api/chat/save", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ question: userMessage, answer: finalResponse })
            });
          } catch(e) {
             console.warn("Could not save to backend cache:", e);
          }
        }
      }

      setMessages(prev => [...prev, { role: 'model', content: finalResponse }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'error', content: `${t('chat_ai.connection_error')}${error.message}` }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePaste = (e) => {
    const items = e.clipboardData?.items;
    if (!items) return;

    for (let i = 0; i < items.length; i++) {
      if (items[i].type.indexOf('image') !== -1) {
        const file = items[i].getAsFile();
        if (file) {
          const reader = new FileReader();
          reader.onloadend = () => {
            setSelectedImage(reader.result);
          };
          reader.readAsDataURL(file);
        }
      }
    }
  };

  return (
    <AnimatedPage className="min-h-screen pt-32 pb-8 px-4 lg:px-8 max-w-[1600px] mx-auto w-full flex flex-col">
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8 text-center"
      >
        <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-3xl text-primary mb-4 shadow-inner border border-primary/20">
          <FaMagic className="w-8 h-8" />
        </div>
        <h1 className="text-4xl md:text-5xl font-black text-gray-900 tracking-tight uppercase">{t('chat_ai.title_1')} <span className="text-primary">{t('chat_ai.title_2')}</span></h1>
        <p className="text-gray-500 mt-3 text-lg">{t('chat_ai.subtitle')}</p>
      </motion.div>

      {/* Main Layout Container */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex-1 bg-white/80 backdrop-blur-xl border border-white/50 rounded-[2.5rem] shadow-xl shadow-gray-200/50 flex flex-col md:flex-row overflow-hidden relative max-h-[85vh]"
      >
        
        {/* Sidebar (Chat History) */}
        <div className="w-full md:w-72 bg-gray-50/80 border-r border-gray-100 flex flex-col hidden md:flex shrink-0">
          <div className="p-4 border-b border-gray-100">
            <button 
              onClick={startNewChat}
              className="w-full bg-white border border-gray-200 hover:border-primary hover:text-primary text-gray-700 font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-sm"
            >
              <FaPlus className="w-4 h-4" /> Đoạn chat mới
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto p-3 space-y-1">
            {sessions.length === 0 ? (
              <p className="text-center text-sm text-gray-400 mt-4">Chưa có lịch sử chat</p>
            ) : (
              sessions.map(session => (
                <div 
                  key={session.id}
                  onClick={() => loadSession(session.id)}
                  className={`w-full text-left p-3 rounded-xl flex items-center justify-between cursor-pointer group transition-all ${currentSessionId === session.id ? 'bg-primary/10 text-primary font-semibold' : 'hover:bg-white text-gray-600'}`}
                >
                  <div className="flex items-center gap-3 overflow-hidden">
                    <FaCommentAlt className="w-4 h-4 shrink-0 opacity-60" />
                    <span className="truncate text-sm">{session.title}</span>
                  </div>
                  <button 
                    onClick={(e) => deleteSession(e, session.id)}
                    className="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <FaTrash className="w-3 h-3" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col relative w-full overflow-hidden">
          {/* Messages Area */}
          <div ref={chatContainerRef} className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6 md:space-y-8 scroll-smooth bg-transparent">
            {messages.map((msg, idx) => (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                key={idx} 
                className={`flex gap-3 md:gap-6 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
              >
                {/* Avatar */}
                <div className="shrink-0">
                  {msg.role === 'user' ? (
                    <div className="w-10 h-10 md:w-12 md:h-12 bg-gray-900 rounded-full flex items-center justify-center text-white shadow-md">
                      <FaUser className="w-5 h-5" />
                    </div>
                  ) : msg.role === 'error' ? (
                    <div className="w-10 h-10 md:w-12 md:h-12 bg-red-100 rounded-full flex items-center justify-center text-red-600 shadow-md border border-red-200">
                      <FaExclamationTriangle className="w-5 h-5" />
                    </div>
                  ) : (
                    <div className="w-10 h-10 md:w-12 md:h-12 bg-primary rounded-full flex items-center justify-center text-white shadow-md shadow-primary/30 border border-primary-light">
                      <FaRobot className="w-6 h-6" />
                    </div>
                  )}
                </div>

                {/* Message Bubble */}
                <div className={`max-w-[95%] md:max-w-[90%] ${msg.role === 'user' ? 'flex flex-col items-end' : 'flex flex-col items-start'}`}>
                  <div className={`px-5 py-3 md:px-6 md:py-4 rounded-[1.5rem] ${
                    msg.role === 'user' 
                      ? 'bg-gray-900 text-white rounded-tr-sm shadow-md' 
                      : msg.role === 'error'
                        ? 'bg-red-50 text-red-700 rounded-tl-sm border border-red-100'
                        : 'bg-white text-gray-800 shadow-sm border border-gray-100 rounded-tl-sm'
                  }`}>
                    {msg.image && (
                      <div className="mb-3">
                        <img src={msg.image} alt="User Upload" className="max-w-full rounded-xl max-h-60 object-contain bg-black/10" />
                      </div>
                    )}
                    {msg.content && msg.role === 'user' && (
                      <p className="text-[15px] md:text-base leading-relaxed whitespace-pre-wrap font-medium">{msg.content}</p>
                    )}
                    {msg.content && msg.role !== 'user' && (
                      <div className="text-[15px] md:text-base leading-relaxed font-medium prose prose-sm md:prose-base max-w-none prose-headings:text-gray-800 prose-p:text-gray-800 prose-strong:text-gray-900 prose-ul:text-gray-800 prose-li:marker:text-primary">
                        <ReactMarkdown>{msg.content}</ReactMarkdown>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}

            {/* Typing Indicator */}
            {isLoading && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-4 md:gap-6 flex-row">
                <div className="shrink-0">
                  <div className="w-10 h-10 md:w-12 md:h-12 bg-primary rounded-full flex items-center justify-center text-white shadow-md shadow-primary/30 border border-primary-light">
                    <FaRobot className="w-6 h-6" />
                  </div>
                </div>
                <div className="bg-white border border-gray-100 shadow-sm rounded-[1.5rem] rounded-tl-sm px-6 py-5 flex items-center gap-2">
                  <div className="w-2.5 h-2.5 bg-primary/40 rounded-full animate-bounce"></div>
                  <div className="w-2.5 h-2.5 bg-primary/60 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  <div className="w-2.5 h-2.5 bg-primary/80 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                </div>
              </motion.div>
            )}
            <div ref={messagesEndRef} className="h-4" />
          </div>

          {/* Input Area */}
          <div className="p-3 md:p-6 bg-white/50 backdrop-blur-md border-t border-gray-100 flex flex-col items-center shrink-0">
            <div className="max-w-4xl w-full relative flex flex-col bg-white rounded-[2rem] border-2 border-gray-100 p-2 shadow-lg focus-within:border-primary/50 focus-within:shadow-primary/10 transition-all">
              
              {/* Image Preview */}
              <AnimatePresence>
                {selectedImage && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0, marginBottom: 0 }}
                    animate={{ opacity: 1, height: 'auto', marginBottom: 12 }}
                    exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                    className="px-4 pt-2 relative overflow-hidden"
                  >
                    <div className="relative inline-block">
                      <img src={selectedImage} alt="Preview" className="h-20 md:h-24 object-contain rounded-xl border border-gray-200 shadow-sm" />
                      <button 
                        onClick={() => setSelectedImage(null)}
                        className="absolute -top-2 -right-2 bg-gray-800 text-white p-1 rounded-full hover:bg-red-500 transition-colors shadow-md"
                      >
                        <FaTimes className="w-3 h-3" />
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="flex items-end gap-2 w-full">
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="p-3 md:p-4 text-gray-400 hover:text-primary hover:bg-gray-50 rounded-full transition-colors shrink-0 mb-1 ml-1"
                  title="Tải ảnh lên"
                >
                  <FaImage className="w-6 h-6" />
                </button>
                <input 
                  type="file" 
                  accept="image/*" 
                  ref={fileInputRef} 
                  onChange={handleImageUpload} 
                  className="hidden" 
                />

                <textarea
                  ref={textareaRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  onPaste={handlePaste}
                  placeholder={t('chat_ai.placeholder')}
                  className="flex-1 bg-transparent border-none px-2 py-4 max-h-[200px] text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-0 resize-none text-[15px] md:text-base leading-relaxed"
                  rows={1}
                />
                <button 
                  onClick={handleSend}
                  disabled={isLoading || (!input.trim() && !selectedImage)}
                  className="bg-primary hover:bg-primary-dark disabled:bg-gray-300 disabled:cursor-not-allowed text-white p-4 rounded-full transition-colors shrink-0 mb-1 mr-1"
                >
                  <FaPaperPlane className="w-5 h-5" />
                </button>
              </div>
            </div>
            <p className="text-center text-xs text-gray-400 mt-4 font-medium hidden md:block">
              {t('chat_ai.warning')}
            </p>
          </div>
        </div>

      </motion.div>
    </AnimatedPage>
  );
}
