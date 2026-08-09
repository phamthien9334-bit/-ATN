import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useLocation, useNavigate } from 'react-router-dom';
import { FaArrowLeft, FaDna, FaSearch, FaCogs, FaCheckCircle, FaExclamationTriangle, FaCopy } from 'react-icons/fa';
import { useTranslation } from "react-i18next";
import AnimatedPage from '../../components/common/AnimatedPage';

export default function PrimerDesign() {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  
  // States
  const [sequence, setSequence] = useState(location.state?.sequence || '');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');
  
  // Params
  const [params, setParams] = useState({
    primerOptSize: 20,
    primerMinSize: 18,
    primerMaxSize: 24,
    primerMinTm: 55.0,
    primerMaxTm: 65.0,
    primerOptTm: 60.0,
    primerMinGC: 40.0,
    primerMaxGC: 60.0,
    productMinSize: 100,
    productMaxSize: 300,
    maxTmDiff: 5.0
  });

  const handleParamChange = (e) => {
    const { name, value } = e.target;
    setParams(prev => ({ ...prev, [name]: parseFloat(value) }));
  };



  const runDesign = async () => {
    if (!sequence || sequence.length < params.productMinSize) {
      setError(`Vui lòng nhập trình tự có độ dài ít nhất bằng Product Min Size (${params.productMinSize} bp).`);
      return;
    }
    setError('');
    setLoading(true);
    setResults(null);

    try {
      const response = await fetch('http://localhost:8000/api/genes/primer-design', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sequence: sequence.toUpperCase().replace(/[^ATCG]/g, ''),
          ...params
        }),
      });

      if (!response.ok) {
        throw new Error(`Lỗi máy chủ: ${response.status}`);
      }

      const data = await response.json();
      
      if (!data.matches || data.matches.length === 0) {
        setError('Không tìm thấy cặp mồi nào tối ưu với các thông số này. Hãy thử nới lỏng thông số Tm hoặc GC.');
      } else {
        setResults(data.matches);
      }
    } catch (err) {
      console.error(err);
      setError('Có lỗi xảy ra khi kết nối tới máy chủ (Backend). Vui lòng thử lại sau.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatedPage>
      <div className="relative bg-gray-50 min-h-screen pt-32 pb-24 overflow-hidden">
        {/* Background decorative elements */}
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-blue-100/40 rounded-full blur-3xl -translate-y-1/3 translate-x-1/3 pointer-events-none z-0"></div>
        <div className="absolute bottom-0 left-0 w-[800px] h-[800px] bg-primary/5 rounded-full blur-3xl translate-y-1/3 -translate-x-1/4 pointer-events-none z-0"></div>

        <div className="container mx-auto px-4 max-w-6xl relative z-10">
          
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="mb-8">
            <button 
              onClick={() => {
                sessionStorage.setItem('geneActiveTab', 'experimental');
                navigate('/tra-cuu-gen');
              }}
              className="w-12 h-12 bg-white text-gray-600 rounded-full flex items-center justify-center text-lg shadow-[0_4px_20px_rgba(0,0,0,0.05)] hover:bg-primary hover:text-white transition-all duration-300 hover:-translate-y-1 border border-gray-100"
              title="Quay lại trang Thực Nghiệm"
            >
              <FaArrowLeft />
            </button>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white/80 backdrop-blur-xl rounded-[2.5rem] p-8 lg:p-12 shadow-2xl shadow-gray-200/50 mb-10 border border-white">
            
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-12">
              <div className="flex items-center gap-6">
                <div className="w-20 h-20 bg-gradient-to-br from-blue-50 to-primary/10 text-primary rounded-[2rem] flex items-center justify-center text-4xl shadow-inner border border-primary/20 rotate-3">
                  <FaDna className="-rotate-3 drop-shadow-sm" />
                </div>
                <div>
                  <div className="inline-flex items-center gap-2 text-primary font-bold tracking-widest uppercase text-xs mb-2">
                    <span className="w-6 h-[2px] bg-primary"></span>
                    Thuật Toán Sinh Học
                  </div>
                  <h1 className="text-4xl md:text-5xl font-black text-gray-900 tracking-tight uppercase">Thiết Kế <span className="text-primary">Mồi</span></h1>
                  <p className="text-gray-500 mt-2 font-medium text-lg">Tìm kiếm và đề xuất các cặp mồi PCR tối ưu</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-10">
              {/* Left Column: Sequence and Form */}
              <div className="xl:col-span-8 space-y-8">
                <div className="bg-gray-50/50 p-8 rounded-3xl border border-gray-100">
                  <div className="flex justify-between items-center mb-5">
                    <label className="text-gray-800 font-bold text-lg flex items-center gap-2">Trình Tự DNA Đầu Vào <span className="text-xs font-black bg-primary/10 text-primary px-2 py-1 rounded-md">FASTA</span></label>
                    <span className="text-xs font-bold bg-white px-3 py-1.5 rounded-full text-gray-500 shadow-sm border border-gray-100">Độ dài: {sequence.length} bp</span>
                  </div>
                  <textarea 
                    className="w-full h-56 p-6 bg-white border border-gray-200 rounded-2xl focus:ring-4 focus:ring-primary/20 focus:border-primary transition-all font-mono text-[14px] text-gray-700 leading-relaxed tracking-wider shadow-inner custom-scrollbar resize-y"
                    placeholder="Dán trình tự nucleotide của bạn vào đây (VD: ATGCGTAACCTG...)"
                    value={sequence}
                    onChange={(e) => setSequence(e.target.value)}
                  />
                  <div className="flex justify-end mt-4">
                    <button className="text-sm text-gray-400 hover:text-red-500 font-bold transition-colors uppercase tracking-wider" onClick={() => setSequence('')}>Xóa toàn bộ</button>
                  </div>
                </div>

                {error && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="bg-red-50 border border-red-100 text-red-700 p-5 rounded-2xl flex items-start gap-3 shadow-sm">
                    <FaExclamationTriangle className="mt-1 text-red-500 shrink-0" />
                    <span className="font-medium">{error}</span>
                  </motion.div>
                )}

                <button 
                  onClick={runDesign}
                  disabled={loading || !sequence}
                  className="w-full group bg-gray-900 hover:bg-primary disabled:bg-gray-200 disabled:text-gray-400 text-white font-bold py-5 rounded-2xl transition-all duration-500 shadow-xl shadow-gray-900/20 hover:shadow-primary/30 flex items-center justify-center gap-3 text-lg relative overflow-hidden"
                >
                  <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-in-out"></div>
                  <div className="relative flex items-center gap-3 z-10">
                    {loading ? (
                      <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}>
                        <FaCogs className="text-2xl" />
                      </motion.div>
                    ) : (
                      <FaSearch className="text-xl group-hover:scale-110 transition-transform" />
                    )}
                    <span>{loading ? 'Đang Xử Lý Thuật Toán...' : 'Phân Tích & Tìm Mồi Ngay'}</span>
                  </div>
                </button>
              </div>

              {/* Right Column: Parameters */}
              <div className="xl:col-span-4">
                <div className="bg-white p-8 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 h-full relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-full -mr-10 -mt-10 pointer-events-none"></div>
                  
                  <h3 className="font-black text-gray-800 text-xl mb-8 flex items-center gap-3 relative z-10">
                    <div className="p-2 bg-primary/10 text-primary rounded-lg"><FaCogs /></div>
                    Thông Số Kỹ Thuật
                  </h3>
                  
                  <div className="space-y-6 relative z-10">
                    <div className="group">
                      <label className="block text-gray-500 font-bold mb-2 text-xs uppercase tracking-wider group-hover:text-primary transition-colors">Product Size (bp)</label>
                      <div className="flex gap-2 items-center">
                        <input type="number" name="productMinSize" value={params.productMinSize} onChange={handleParamChange} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-center font-mono focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all" placeholder="Min" />
                        <span className="text-gray-300">-</span>
                        <input type="number" name="productMaxSize" value={params.productMaxSize} onChange={handleParamChange} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-center font-mono focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all" placeholder="Max" />
                      </div>
                    </div>

                    <div className="group">
                      <label className="block text-gray-500 font-bold mb-2 text-xs uppercase tracking-wider group-hover:text-primary transition-colors">Primer Size (Độ dài)</label>
                      <div className="grid grid-cols-3 gap-2">
                        <input type="number" name="primerMinSize" value={params.primerMinSize} onChange={handleParamChange} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-center font-mono text-sm focus:border-primary outline-none transition-all" placeholder="Min" title="Min" />
                        <input type="number" name="primerOptSize" value={params.primerOptSize} onChange={handleParamChange} className="w-full p-3 bg-primary/5 border border-primary/20 text-primary font-bold rounded-xl text-center font-mono text-sm focus:border-primary outline-none transition-all" placeholder="Opt" title="Tối ưu" />
                        <input type="number" name="primerMaxSize" value={params.primerMaxSize} onChange={handleParamChange} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-center font-mono text-sm focus:border-primary outline-none transition-all" placeholder="Max" title="Max" />
                      </div>
                    </div>

                    <div className="group">
                      <label className="block text-gray-500 font-bold mb-2 text-xs uppercase tracking-wider group-hover:text-primary transition-colors">Nhiệt độ Tm (°C)</label>
                      <div className="grid grid-cols-3 gap-2">
                        <input type="number" step="0.1" name="primerMinTm" value={params.primerMinTm} onChange={handleParamChange} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-center font-mono text-sm focus:border-primary outline-none transition-all" placeholder="Min" />
                        <input type="number" step="0.1" name="primerOptTm" value={params.primerOptTm} onChange={handleParamChange} className="w-full p-3 bg-primary/5 border border-primary/20 text-primary font-bold rounded-xl text-center font-mono text-sm focus:border-primary outline-none transition-all" placeholder="Opt" />
                        <input type="number" step="0.1" name="primerMaxTm" value={params.primerMaxTm} onChange={handleParamChange} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-center font-mono text-sm focus:border-primary outline-none transition-all" placeholder="Max" />
                      </div>
                    </div>

                    <div className="group">
                      <label className="block text-gray-500 font-bold mb-2 text-xs uppercase tracking-wider group-hover:text-primary transition-colors">Tỷ lệ GC (%)</label>
                      <div className="flex gap-2 items-center">
                        <input type="number" step="0.1" name="primerMinGC" value={params.primerMinGC} onChange={handleParamChange} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-center font-mono focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all" placeholder="Min" />
                        <span className="text-gray-300">-</span>
                        <input type="number" step="0.1" name="primerMaxGC" value={params.primerMaxGC} onChange={handleParamChange} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-center font-mono focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all" placeholder="Max" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Results Section */}
          {results && (
            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="space-y-8">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-green-100 text-green-500 rounded-full flex items-center justify-center text-2xl shadow-inner border border-green-200">
                  <FaCheckCircle />
                </div>
                <h2 className="text-3xl font-black text-gray-900 tracking-tight uppercase">
                  Danh Sách Mồi Đề Xuất <span className="text-green-500">({results.length})</span>
                </h2>
              </div>
              
              <div className="grid grid-cols-1 gap-8">
                {results.map((p, idx) => (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: idx * 0.1 }}
                    key={idx} 
                    className="bg-white rounded-[2rem] p-8 lg:p-10 border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-xl hover:border-primary/30 relative overflow-hidden group transition-all duration-300"
                  >
                    <div className="absolute top-0 left-0 w-2 h-full bg-gradient-to-b from-primary to-blue-500"></div>
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 pl-4 border-b border-gray-50 pb-6">
                      <h3 className="font-black text-2xl text-gray-800 flex items-center gap-3">
                        <span className="text-gray-400">#</span>{idx + 1}
                        {idx === 0 && <span className="text-xs font-bold bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full uppercase tracking-widest border border-yellow-200">Best Match</span>}
                      </h3>
                      <div className="flex flex-wrap items-center gap-2 mt-3 sm:mt-0">
                        {p.cross_dimer && <span className="text-xs font-bold bg-red-100 text-red-700 px-3 py-1 rounded-full uppercase tracking-widest border border-red-200">Cross-Dimer Warning</span>}
                        <div className="bg-gray-50 text-gray-600 px-5 py-2 rounded-full font-bold text-sm border border-gray-200 flex items-center gap-2 shadow-sm">
                          Product Size: <span className="text-primary text-lg">{p.product_size} bp</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pl-4">
                      {/* Forward */}
                      <div className="bg-gradient-to-br from-blue-50/50 to-white border border-blue-100/50 hover:border-blue-200 rounded-3xl p-6 transition-colors shadow-sm">
                        <div className="flex justify-between items-center mb-4">
                          <span className="font-bold text-blue-800 uppercase tracking-widest text-sm flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                            Forward Primer
                          </span>
                          <button onClick={() => navigator.clipboard.writeText(p.forward)} className="text-blue-500 hover:text-white hover:bg-blue-500 p-2.5 bg-white rounded-xl shadow-sm border border-blue-50 transition-all" title="Copy FWD">
                            <FaCopy />
                          </button>
                        </div>
                        <div className="font-mono text-xl font-bold text-gray-900 tracking-widest mb-6 bg-white p-5 rounded-2xl border border-blue-50 shadow-inner break-all">
                          {p.forward}
                        </div>
                        <div className="grid grid-cols-3 gap-3 text-sm mb-4">
                          <div className="bg-white px-4 py-3 rounded-xl border border-gray-100 shadow-sm flex flex-col items-center">
                            <span className="text-gray-400 font-bold text-[10px] uppercase tracking-widest mb-1">Độ dài</span>
                            <span className="font-black text-gray-800 text-lg">{p.forward.length}</span>
                          </div>
                          <div className="bg-white px-4 py-3 rounded-xl border border-gray-100 shadow-sm flex flex-col items-center">
                            <span className="text-gray-400 font-bold text-[10px] uppercase tracking-widest mb-1">Tm</span>
                            <span className="font-black text-gray-800 text-lg">{p.fw_tm.toFixed(1)}°</span>
                          </div>
                          <div className="bg-white px-4 py-3 rounded-xl border border-gray-100 shadow-sm flex flex-col items-center">
                            <span className="text-gray-400 font-bold text-[10px] uppercase tracking-widest mb-1">GC%</span>
                            <span className="font-black text-gray-800 text-lg">{p.fw_gc.toFixed(1)}%</span>
                          </div>
                        </div>
                        <div className="flex gap-2 text-xs font-bold">
                          {p.fw_hairpin ? (
                            <span className="bg-red-50 text-red-600 px-3 py-1.5 rounded-lg border border-red-100">Hairpin: Có</span>
                          ) : (
                            <span className="bg-green-50 text-green-600 px-3 py-1.5 rounded-lg border border-green-100">Hairpin: Không</span>
                          )}
                          {p.fw_dimer ? (
                            <span className="bg-red-50 text-red-600 px-3 py-1.5 rounded-lg border border-red-100">Self-Dimer: Có</span>
                          ) : (
                            <span className="bg-green-50 text-green-600 px-3 py-1.5 rounded-lg border border-green-100">Self-Dimer: Không</span>
                          )}
                        </div>
                      </div>

                      {/* Reverse */}
                      <div className="bg-gradient-to-br from-purple-50/50 to-white border border-purple-100/50 hover:border-purple-200 rounded-3xl p-6 transition-colors shadow-sm">
                        <div className="flex justify-between items-center mb-4">
                          <span className="font-bold text-purple-800 uppercase tracking-widest text-sm flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-purple-500"></span>
                            Reverse Primer
                          </span>
                          <button onClick={() => navigator.clipboard.writeText(p.reverse)} className="text-purple-500 hover:text-white hover:bg-purple-500 p-2.5 bg-white rounded-xl shadow-sm border border-purple-50 transition-all" title="Copy REV">
                            <FaCopy />
                          </button>
                        </div>
                        <div className="font-mono text-xl font-bold text-gray-900 tracking-widest mb-6 bg-white p-5 rounded-2xl border border-purple-50 shadow-inner break-all">
                          {p.reverse}
                        </div>
                        <div className="grid grid-cols-3 gap-3 text-sm mb-4">
                          <div className="bg-white px-4 py-3 rounded-xl border border-gray-100 shadow-sm flex flex-col items-center">
                            <span className="text-gray-400 font-bold text-[10px] uppercase tracking-widest mb-1">Độ dài</span>
                            <span className="font-black text-gray-800 text-lg">{p.reverse.length}</span>
                          </div>
                          <div className="bg-white px-4 py-3 rounded-xl border border-gray-100 shadow-sm flex flex-col items-center">
                            <span className="text-gray-400 font-bold text-[10px] uppercase tracking-widest mb-1">Tm</span>
                            <span className="font-black text-gray-800 text-lg">{p.rv_tm.toFixed(1)}°</span>
                          </div>
                          <div className="bg-white px-4 py-3 rounded-xl border border-gray-100 shadow-sm flex flex-col items-center">
                            <span className="text-gray-400 font-bold text-[10px] uppercase tracking-widest mb-1">GC%</span>
                            <span className="font-black text-gray-800 text-lg">{p.rv_gc.toFixed(1)}%</span>
                          </div>
                        </div>
                        <div className="flex gap-2 text-xs font-bold">
                          {p.rv_hairpin ? (
                            <span className="bg-red-50 text-red-600 px-3 py-1.5 rounded-lg border border-red-100">Hairpin: Có</span>
                          ) : (
                            <span className="bg-green-50 text-green-600 px-3 py-1.5 rounded-lg border border-green-100">Hairpin: Không</span>
                          )}
                          {p.rv_dimer ? (
                            <span className="bg-red-50 text-red-600 px-3 py-1.5 rounded-lg border border-red-100">Self-Dimer: Có</span>
                          ) : (
                            <span className="bg-green-50 text-green-600 px-3 py-1.5 rounded-lg border border-green-100">Self-Dimer: Không</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

        </div>
      </div>
    </AnimatedPage>
  );
}
