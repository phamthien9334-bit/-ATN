import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FaSearch, FaDna, FaSpinner, FaExclamationCircle, FaUpload, FaFileCsv, FaCheckCircle, FaStar, FaRegStar, FaDownload, FaTrash, FaTimes, FaDatabase, FaChartBar, FaBolt } from 'react-icons/fa';
import GeneDashboard from '../../components/dashboard/GeneDashboard';
import { useTranslation } from "react-i18next";
import AnimatedPage from '../../components/common/AnimatedPage';

// ========================
// My Workspace (localStorage)
// ========================
function useWorkspace() {
  const [workspace, setWorkspace] = useState(() => {
    try {
      const saved = localStorage.getItem('cassavaWorkspace');
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });

  useEffect(() => {
    localStorage.setItem('cassavaWorkspace', JSON.stringify(workspace));
  }, [workspace]);

  const addGene = useCallback((gene) => {
    setWorkspace(prev => {
      if (prev.some(g => g.uid === gene.uid)) return prev;
      return [...prev, { uid: gene.uid, name: gene.name, description: gene.description, organism: gene.organism }];
    });
  }, []);

  const removeGene = useCallback((uid) => {
    setWorkspace(prev => prev.filter(g => g.uid !== uid));
  }, []);

  const isInWorkspace = useCallback((uid) => {
    return workspace.some(g => g.uid === uid);
  }, [workspace]);

  const clearWorkspace = useCallback(() => setWorkspace([]), []);

  return { workspace, addGene, removeGene, isInWorkspace, clearWorkspace };
}

export default function GeneLookup() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const [mode, setMode] = useState(() => sessionStorage.getItem('geneLookupMode') || 'search');
  const [searchQuery, setSearchQuery] = useState(() => sessionStorage.getItem('geneLookupQuery') || searchParams.get("q") || '');
  const [searchField, setSearchField] = useState(() => sessionStorage.getItem('geneLookupField') || 'all');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // Search state
  const [results, setResults] = useState(() => {
    const saved = sessionStorage.getItem('geneLookupResults');
    return saved ? JSON.parse(saved) : [];
  });
  const [selectedGene, setSelectedGene] = useState(() => {
    const saved = sessionStorage.getItem('geneLookupSelectedGene');
    return saved ? JSON.parse(saved) : null;
  });

  useEffect(() => sessionStorage.setItem('geneLookupMode', mode), [mode]);
  useEffect(() => sessionStorage.setItem('geneLookupQuery', searchQuery), [searchQuery]);
  useEffect(() => sessionStorage.setItem('geneLookupField', searchField), [searchField]);
  useEffect(() => sessionStorage.setItem('geneLookupResults', JSON.stringify(results)), [results]);
  useEffect(() => {
    if (selectedGene) sessionStorage.setItem('geneLookupSelectedGene', JSON.stringify(selectedGene));
    else sessionStorage.removeItem('geneLookupSelectedGene');
  }, [selectedGene]);

  // Analyze state
  const [selectedFile, setSelectedFile] = useState(null);
  const [analysisResult, setAnalysisResult] = useState(() => {
    const saved = sessionStorage.getItem('geneLookupAnalysis');
    return saved ? JSON.parse(saved) : null;
  });
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (analysisResult) sessionStorage.setItem('geneLookupAnalysis', JSON.stringify(analysisResult));
    else sessionStorage.removeItem('geneLookupAnalysis');
  }, [analysisResult]);

  // Workspace
  const { workspace, addGene, removeGene, isInWorkspace, clearWorkspace } = useWorkspace();
  const [showWorkspace, setShowWorkspace] = useState(false);
  const [bulkDownloading, setBulkDownloading] = useState(false);

  // Stats
  const [stats, setStats] = useState(null);
  useEffect(() => {
    fetch("/api/genes/stats")
      .then(r => r.json())
      .then(d => setStats(d))
      .catch(() => {});
  }, []);

  // BLAST state
  const [blastQuery, setBlastQuery] = useState('');
  const [blastResults, setBlastResults] = useState(null);
  const [blastLoading, setBlastLoading] = useState(false);
  const [blastError, setBlastError] = useState(null);

  // Auto search on mount if q is provided (and we don't already have results or selected gene)
  useEffect(() => {
    const q = searchParams.get("q");
    if (q && results.length === 0 && !selectedGene) {
      const autoSearch = async () => {
        setLoading(true);
        try {
          const searchUrl = `/api/genes/search?q=${encodeURIComponent(q)}&field=${searchField}`;
          const res = await fetch(searchUrl);
          if (!res.ok) throw new Error(t("gene.err_network"));
          const data = await res.json();
          setResults(data);
        } catch (err) {
          setError(err.message || "Lỗi kết nối Backend");
        } finally {
          setLoading(false);
        }
      };
      autoSearch();
    }
  }, [searchParams, t]);

  const fetchGenes = async (query, field) => {
    try {
      const searchUrl = `/api/genes/search?q=${encodeURIComponent(query)}&field=${field}`;
      const res = await fetch(searchUrl);
      if (!res.ok) {
        throw new Error(t("gene.err_network"));
      }
      const data = await res.json();
      return data;
    } catch (err) {
      console.error(err);
      throw new Error(t("gene.err_network") || "Lỗi kết nối Backend");
    }
  };

  const onSearchSubmit = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setLoading(true);
    setError(null);
    setResults([]);
    setSelectedGene(null);
    setAnalysisResult(null);

    try {
      const data = await fetchGenes(searchQuery, searchField);
      setResults(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setError(null);
      setAnalysisResult(null);
    }
  };

  const onAnalyzeSubmit = async () => {
    if (!selectedFile) return;

    setLoading(true);
    setError(null);
    setAnalysisResult(null);

    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      const res = await fetch("/api/genes/analyze", {
        method: "POST",
        body: formData
      });
      
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || "Lỗi phân tích file");
      }
      
      setAnalysisResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const onExploreGenes = async () => {
    setLoading(true);
    setError(null);
    setResults([]);
    setSelectedGene(null);
    setAnalysisResult(null);
    setMode('search');
    setSearchQuery("");

    try {
      const res = await fetch("/api/genes/all?page=1&limit=50");
      if (!res.ok) throw new Error("Lỗi kết nối Backend");
      const data = await res.json();
      setResults(data.genes || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // BLAST submit
  const onBlastSubmit = async () => {
    if (!blastQuery.trim()) return;
    setBlastLoading(true);
    setBlastError(null);
    setBlastResults(null);
    try {
      const res = await fetch("/api/genes/blast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sequence: blastQuery, threshold: 30 })
      });
      if (!res.ok) throw new Error(t("gene.err_network"));
      const data = await res.json();
      setBlastResults(data);
    } catch (err) {
      setBlastError(err.message);
    } finally {
      setBlastLoading(false);
    }
  };

  // Bulk FASTA download
  const onBulkDownload = async () => {
    if (workspace.length === 0) return;
    setBulkDownloading(true);
    try {
      const res = await fetch("/api/workspace/bulk-fasta", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gene_ids: workspace.map(g => g.uid) })
      });
      const data = await res.json();
      const allFasta = data.results
        .filter(r => r.fasta)
        .map(r => `>${r.gene_name} (ID: ${r.gene_id})\n${r.fasta.includes('>') ? r.fasta.split('\n').slice(1).join('\n') : r.fasta}`)
        .join('\n\n');
      
      const blob = new Blob([allFasta], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `workspace_${workspace.length}_genes.fasta`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      alert("Lỗi tải FASTA: " + err.message);
    } finally {
      setBulkDownloading(false);
    }
  };

  return (
    <AnimatedPage className="min-h-screen flex flex-col w-full relative overflow-hidden bg-gradient-to-br from-green-50 to-white pb-20 border-b border-gray-100">
      <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none z-0"></div>
      <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-blue-50/50 rounded-full blur-3xl translate-y-1/2 -translate-x-1/4 pointer-events-none z-0"></div>

      {/* Workspace Sidebar Drawer */}
      <AnimatePresence>
        {showWorkspace && (
          <>
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50"
              onClick={() => setShowWorkspace(false)}
            />
            <motion.div
              initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-white shadow-2xl z-50 flex flex-col"
            >
              <div className="p-6 bg-gradient-to-r from-primary to-teal-500 text-white flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-black">{t("gene.workspace_title") || "My Workspace"}</h3>
                  <p className="text-white/80 text-sm">{workspace.length} {t("gene.workspace_genes") || "gen đã lưu"}</p>
                </div>
                <button onClick={() => setShowWorkspace(false)} className="p-2 hover:bg-white/20 rounded-xl transition-colors">
                  <FaTimes className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-3">
                {workspace.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-center py-20">
                    <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6">
                      <FaRegStar className="text-gray-300 text-3xl" />
                    </div>
                    <h4 className="text-lg font-bold text-gray-400 mb-2">{t("gene.workspace_empty") || "Chưa có gen nào"}</h4>
                    <p className="text-gray-400 text-sm max-w-xs">{t("gene.workspace_empty_desc") || "Nhấn ⭐ trên kết quả tìm kiếm hoặc trong bảng phân tích để lưu gen vào đây."}</p>
                  </div>
                ) : (
                  workspace.map(gene => (
                    <motion.div 
                      key={gene.uid}
                      layout
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      className="bg-gray-50 rounded-2xl p-4 border border-gray-100 flex items-start justify-between gap-3 hover:border-primary/30 transition-colors"
                    >
                      <div className="flex-1 min-w-0 cursor-pointer" onClick={() => { setSelectedGene(gene); setShowWorkspace(false); }}>
                        <h5 className="font-bold text-gray-800 truncate hover:text-primary transition-colors">{gene.name}</h5>
                        <p className="text-xs text-gray-500">ID: {gene.uid}</p>
                        <p className="text-xs text-gray-400 truncate mt-1">{gene.description}</p>
                      </div>
                      <button 
                        onClick={() => removeGene(gene.uid)}
                        className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all shrink-0"
                      >
                        <FaTrash className="w-3.5 h-3.5" />
                      </button>
                    </motion.div>
                  ))
                )}
              </div>

              {workspace.length > 0 && (
                <div className="p-6 border-t border-gray-100 space-y-3">
                  <button 
                    onClick={onBulkDownload}
                    disabled={bulkDownloading}
                    className="w-full bg-primary hover:bg-primary-dark text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 transition-colors shadow-lg shadow-primary/20 disabled:opacity-60"
                  >
                    {bulkDownloading ? <FaSpinner className="animate-spin" /> : <FaDownload />}
                    {bulkDownloading ? (t("gene.workspace_downloading") || "Đang tải...") : (t("gene.workspace_download_all") || `Tải FASTA (${workspace.length} gen)`)}
                  </button>
                  <button 
                    onClick={clearWorkspace}
                    className="w-full bg-gray-100 hover:bg-red-50 text-gray-500 hover:text-red-500 font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-colors"
                  >
                    <FaTrash className="w-3.5 h-3.5" /> {t("gene.workspace_clear") || "Xóa tất cả"}
                  </button>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {selectedGene ? (
          <motion.div 
            key="dashboard" 
            initial={{ opacity: 0, y: 30 }} 
            animate={{ opacity: 1, y: 0 }} 
            exit={{ opacity: 0, y: 30 }}
            className="w-full max-w-[1920px] mx-auto px-6 lg:px-8 pt-32 pb-20"
          >
            <GeneDashboard 
              gene={selectedGene} 
              onBack={() => setSelectedGene(null)} 
              onAddToWorkspace={addGene}
              isInWorkspace={isInWorkspace(selectedGene.uid)}
              onRemoveFromWorkspace={() => removeGene(selectedGene.uid)}
            />
          </motion.div>
        ) : (
          <motion.div 
            key="main"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="flex-1 flex flex-col pt-32 pb-20 px-6 lg:px-8 max-w-[1600px] mx-auto w-full"
          >
            {/* Workspace FAB */}
            <button
              onClick={() => setShowWorkspace(true)}
              className="fixed bottom-8 right-8 z-40 bg-primary hover:bg-primary-dark text-white w-16 h-16 rounded-full shadow-2xl shadow-primary/40 flex items-center justify-center transition-all hover:scale-110 active:scale-95"
              title={t("gene.workspace_title") || "My Workspace"}
            >
              <FaStar className="w-6 h-6" />
              {workspace.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-black w-6 h-6 rounded-full flex items-center justify-center border-2 border-white">
                  {workspace.length}
                </span>
              )}
            </button>

            {/* Header */}
            <div className={`transition-all duration-700 ease-in-out flex flex-col items-center w-full ${results.length > 0 || analysisResult || loading || error || blastResults ? 'mt-0' : 'mt-[5vh]'}`}>
              <h1 className="text-5xl lg:text-6xl font-black text-gray-900 mb-6 text-center tracking-tight relative z-10 uppercase">
                {t("gene.title_1") || "TRA CỨU"} <span className="text-primary">{t("gene.title_2") || "GEN"}</span>
              </h1>
              <p className="text-xl text-gray-500 mb-8 text-center max-w-2xl leading-relaxed">
                {t("gene.desc")}
              </p>

              {/* Dashboard Statistics Panel */}
              {stats && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                  className="w-full max-w-3xl grid grid-cols-3 gap-4 mb-10 z-10"
                >
                  <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-5 border border-gray-100 shadow-sm text-center hover:shadow-md hover:border-primary/20 transition-all">
                    <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center mx-auto mb-3">
                      <FaDatabase className="text-primary w-4 h-4" />
                    </div>
                    <p className="text-3xl font-black text-gray-900">{stats.total_genes_indexed || 0}</p>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mt-1">{t("gene.stats_genes") || "Gen đã lưu"}</p>
                  </div>
                  <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-5 border border-gray-100 shadow-sm text-center hover:shadow-md hover:border-primary/20 transition-all">
                    <div className="w-10 h-10 bg-teal-500/10 rounded-xl flex items-center justify-center mx-auto mb-3">
                      <FaSearch className="text-teal-500 w-4 h-4" />
                    </div>
                    <p className="text-3xl font-black text-gray-900">{stats.total_searches_cached || 0}</p>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mt-1">{t("gene.stats_searches") || "Truy vấn"}</p>
                  </div>
                  <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-5 border border-gray-100 shadow-sm text-center hover:shadow-md hover:border-primary/20 transition-all">
                    <div className="w-10 h-10 bg-blue-500/10 rounded-xl flex items-center justify-center mx-auto mb-3">
                      <FaDna className="text-blue-500 w-4 h-4" />
                    </div>
                    <p className="text-3xl font-black text-gray-900">{stats.total_fastas_downloaded || 0}</p>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mt-1">{t("gene.stats_fastas") || "Trình tự FASTA"}</p>
                  </div>
                </motion.div>
              )}

              {/* Mode Toggle Tabs - now 4 tabs */}
              <div className="flex flex-col md:flex-row gap-4 items-center justify-center w-full max-w-3xl mb-10 z-20">
                <div className="flex bg-white rounded-full p-1 shadow-md border border-gray-100 w-full max-w-lg">
                  <button
                    onClick={() => { setMode('search'); setError(null); }}
                    className={`flex-1 py-3 px-5 rounded-full font-bold text-sm transition-all flex items-center justify-center gap-2 ${mode === 'search' ? 'bg-primary text-white shadow-lg' : 'text-gray-500 hover:text-primary'}`}
                  >
                    <FaSearch className="w-3.5 h-3.5" /> {t("gene.tab_search")}
                  </button>
                  <button
                    onClick={() => { setMode('analyze'); setError(null); }}
                    className={`flex-1 py-3 px-5 rounded-full font-bold text-sm transition-all flex items-center justify-center gap-2 ${mode === 'analyze' ? 'bg-primary text-white shadow-lg' : 'text-gray-500 hover:text-primary'}`}
                  >
                    <FaChartBar className="w-3.5 h-3.5" /> {t("gene.tab_analyze")}
                  </button>
                  <button
                    onClick={() => { setMode('blast'); setError(null); }}
                    className={`flex-1 py-3 px-5 rounded-full font-bold text-sm transition-all flex items-center justify-center gap-2 ${mode === 'blast' ? 'bg-primary text-white shadow-lg' : 'text-gray-500 hover:text-primary'}`}
                  >
                    <FaBolt className="w-3.5 h-3.5" /> BLAST
                  </button>
                </div>
                
                <button
                  onClick={onExploreGenes}
                  className="bg-teal-600 hover:bg-teal-700 text-white shadow-lg hover:shadow-xl px-8 py-3 rounded-full font-bold text-sm transition-all whitespace-nowrap border border-teal-500 flex items-center gap-2"
                >
                  <FaDna className="w-4 h-4" /> {t("gene.btn_explore")}
                </button>
              </div>

              {/* Search Form */}
              {mode === 'search' && (
                <form onSubmit={onSearchSubmit} className="w-full max-w-3xl relative group">
                  <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                  <div className="relative flex items-center bg-white border-2 border-gray-100 rounded-full p-2 shadow-2xl shadow-gray-200/50 hover:border-primary/30 focus-within:border-primary transition-all duration-300">
                    <div className="pl-6 pr-2 text-gray-400 border-r border-gray-100 flex items-center">
                      <FaSearch className="w-5 h-5 mr-3" />
                      <select 
                        value={searchField}
                        onChange={(e) => setSearchField(e.target.value)}
                        className="bg-transparent border-none text-sm font-bold text-gray-600 focus:outline-none focus:ring-0 cursor-pointer"
                      >
                        <option value="all">Tất cả</option>
                        <option value="id">ID Gen</option>
                        <option value="name">Tên Gen</option>
                        <option value="description">Chức năng</option>
                        <option value="chromosome">Vị trí</option>
                      </select>
                    </div>
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={t("gene.search_ph") || "Tìm gen sắn: DREB, starch synthase, LOC110611095..."}
                      className="flex-1 bg-transparent border-none px-4 py-4 text-xl text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-0 min-w-0"
                    />
                    <button 
                      type="submit"
                      disabled={loading}
                      className="bg-primary hover:bg-primary-dark text-white px-10 py-4 rounded-full font-bold text-lg transition-all flex items-center gap-3 disabled:opacity-70 disabled:cursor-not-allowed shadow-lg"
                    >
                      {loading ? <FaSpinner className="animate-spin w-5 h-5" /> : (t("gene.btn_search") || "Tìm kiếm")}
                    </button>
                  </div>
                </form>
              )}

              {/* Analyze Upload Form */}
              {mode === 'analyze' && (
                <div className="w-full max-w-3xl flex flex-col items-center">
                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full bg-white border-2 border-dashed border-primary/40 rounded-3xl p-12 flex flex-col items-center justify-center cursor-pointer hover:bg-primary/5 hover:border-primary transition-all shadow-xl shadow-gray-200/50 group"
                  >
                    <input 
                      type="file" 
                      accept=".csv, .xlsx, .xls"
                      ref={fileInputRef}
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    {selectedFile ? (
                      <>
                        <FaFileCsv className="w-16 h-16 text-primary mb-4" />
                        <h3 className="text-xl font-bold text-gray-800">{selectedFile.name}</h3>
                        <p className="text-gray-500 mt-2">{t("gene.upload_selected")} ({Math.round(selectedFile.size / 1024)} KB)</p>
                      </>
                    ) : (
                      <>
                        <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                          <FaUpload className="w-8 h-8 text-primary" />
                        </div>
                        <h3 className="text-2xl font-bold text-gray-800 mb-2">{t("gene.upload_title")}</h3>
                        <p className="text-gray-500 text-center max-w-md">{t("gene.upload_desc")}</p>
                      </>
                    )}
                  </div>
                  
                  {selectedFile && (
                    <button 
                      onClick={onAnalyzeSubmit}
                      disabled={loading}
                      className="mt-8 bg-primary hover:bg-primary-dark text-white px-12 py-4 rounded-full font-bold text-lg transition-all flex items-center gap-3 disabled:opacity-70 shadow-lg"
                    >
                      {loading ? <FaSpinner className="animate-spin w-5 h-5" /> : t("gene.btn_analyze_now")}
                    </button>
                  )}
                </div>
              )}

              {/* BLAST Form */}
              {mode === 'blast' && (
                <div className="w-full max-w-3xl flex flex-col items-center">
                  <div className="w-full bg-white rounded-3xl p-8 border border-gray-200 shadow-xl shadow-gray-200/50">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-12 h-12 bg-amber-500/10 rounded-xl flex items-center justify-center">
                        <FaBolt className="text-amber-500 w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-xl font-black text-gray-900">{t("gene.blast_title") || "BLAST Search"}</h3>
                        <p className="text-sm text-gray-500">{t("gene.blast_desc") || "Dán chuỗi DNA vào đây để tìm gen sắn tương đồng trong cơ sở dữ liệu nội bộ"}</p>
                      </div>
                    </div>
                    <textarea 
                      value={blastQuery}
                      onChange={(e) => setBlastQuery(e.target.value)}
                      placeholder={t("gene.blast_ph") || "Nhập chuỗi DNA (VD: ATGCGTAACCTG...)"}
                      className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-4 font-mono text-sm text-gray-700 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all mb-6 resize-y min-h-[180px] uppercase"
                    />
                    <button 
                      onClick={onBlastSubmit}
                      disabled={blastLoading || !blastQuery.trim()}
                      className="w-full bg-amber-500 hover:bg-amber-600 text-white px-12 py-4 rounded-2xl font-bold text-lg transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-amber-500/20"
                    >
                      {blastLoading ? <FaSpinner className="animate-spin w-5 h-5" /> : <FaBolt />}
                      {blastLoading ? (t("gene.blast_searching") || "Đang tìm kiếm...") : (t("gene.blast_run") || "Chạy BLAST")}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Error Message */}
            {error && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-12 p-6 bg-red-50 text-red-600 rounded-2xl flex items-center gap-4 border border-red-100 max-w-3xl mx-auto w-full shadow-sm">
                <FaExclamationCircle className="w-6 h-6 shrink-0" />
                <p className="font-medium text-lg">{error}</p>
              </motion.div>
            )}

            {/* Skeleton Loading State */}
            {loading && (
              <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} 
                className={`w-full ${mode === 'search' ? 'mt-20' : 'mt-12'}`}
              >
                {mode === 'search' ? (
                  <>
                    <div className="flex items-center justify-between mb-8 border-b border-gray-200 pb-4">
                      <div className="h-8 bg-gray-200 rounded-full w-48 animate-pulse"></div>
                      <div className="h-8 bg-gray-200 rounded-full w-32 animate-pulse"></div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {[...Array(6)].map((_, i) => (
                        <div key={i} className="bg-white/60 p-8 rounded-[2rem] border border-gray-100 shadow-md h-full min-h-[250px] flex flex-col justify-between animate-pulse">
                          <div>
                            <div className="flex justify-between items-start mb-6">
                              <div className="h-8 bg-gray-300 rounded-lg w-1/2"></div>
                              <div className="h-6 bg-gray-200 rounded-md w-1/4"></div>
                            </div>
                            <div className="space-y-3 mb-6">
                              <div className="h-4 bg-gray-200 rounded-full w-full"></div>
                              <div className="h-4 bg-gray-200 rounded-full w-5/6"></div>
                              <div className="h-4 bg-gray-200 rounded-full w-4/6"></div>
                            </div>
                          </div>
                          <div className="mt-4 pt-6 border-t border-gray-100 flex gap-4">
                            <div className="h-12 bg-primary/20 rounded-xl w-full"></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="w-full max-w-4xl mx-auto bg-white rounded-[2rem] shadow-xl overflow-hidden border border-gray-100 p-8 flex flex-col items-center justify-center min-h-[400px]">
                     <div className="relative flex justify-center items-center mb-8">
                       <div className="w-24 h-24 border-4 border-gray-100 border-t-primary rounded-full animate-spin"></div>
                       <FaDna className="absolute text-primary w-8 h-8 animate-pulse" />
                     </div>
                     <p className="text-2xl font-bold text-gray-700 mb-2">{t("gene.analyzing_title")}</p>
                     <p className="text-gray-500">{t("gene.analyzing_desc")}</p>
                  </div>
                )}
              </motion.div>
            )}

            {/* Empty Search Results */}
            {!loading && !error && mode === 'search' && results.length === 0 && searchQuery && (
               <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-20 text-center py-10 text-gray-500 text-xl font-medium">
                 {t("gene.no_result") || "Không tìm thấy kết quả cho"} "{searchQuery}".
               </motion.div>
            )}

            {/* Search Results Grid */}
            {!loading && mode === 'search' && results.length > 0 && (
              <motion.div 
                initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: "easeOut" }}
                className="mt-20 w-full"
              >
                <div className="flex items-center justify-between mb-8 border-b border-gray-200 pb-4">
                  <h3 className="text-2xl font-black text-gray-900">{t("gene.result_title") || "Kết quả tra cứu"}</h3>
                  <span className="bg-primary/10 text-primary font-bold px-4 py-1.5 rounded-full text-sm">
                    {results.length} {t("gene.result_count") || "gen được tìm thấy"}
                  </span>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {results.map((gene, idx) => (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: idx * 0.05 }}
                      key={gene.uid} 
                      className="bg-white rounded-3xl p-8 border border-gray-200 shadow-md shadow-gray-200/50 hover:shadow-2xl hover:shadow-primary/30 hover:border-primary/40 hover:-translate-y-1 transition-all duration-300 group cursor-pointer flex flex-col justify-between h-full"
                      onClick={() => setSelectedGene(gene)}
                    >
                      <div>
                        <div className="flex justify-between items-start mb-4">
                          <h4 className="text-2xl font-black text-gray-900 group-hover:text-primary transition-colors leading-tight">
                            {gene.name}
                          </h4>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                isInWorkspace(gene.uid) ? removeGene(gene.uid) : addGene(gene);
                              }}
                              className={`p-2 rounded-lg transition-all ${isInWorkspace(gene.uid) ? 'text-amber-500 bg-amber-50 hover:bg-amber-100' : 'text-gray-300 hover:text-amber-500 hover:bg-amber-50'}`}
                              title={isInWorkspace(gene.uid) ? "Xóa khỏi Workspace" : "Thêm vào Workspace"}
                            >
                              {isInWorkspace(gene.uid) ? <FaStar /> : <FaRegStar />}
                            </button>
                            <span className="bg-gray-100 text-gray-500 text-xs font-bold px-3 py-1 rounded-md">
                              ID: {gene.uid}
                            </span>
                          </div>
                        </div>
                        <p className="text-gray-600 font-medium mb-4 text-justify leading-relaxed">{gene.description}</p>
                        {gene.summary && <p className="text-gray-500 text-sm line-clamp-3 text-justify leading-relaxed">{gene.summary}</p>}
                      </div>
                      
                      <div className="mt-8 pt-6 border-t border-gray-100 flex gap-4">
                        <button 
                          onClick={(e) => { e.stopPropagation(); setSelectedGene(gene); }}
                          className="flex-1 bg-primary text-white font-bold py-3.5 rounded-xl shadow-md hover:bg-primary-dark transition-colors text-center"
                        >
                          {t("gene.btn_open") || "Xem chi tiết"}
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* BLAST Results */}
            {!blastLoading && mode === 'blast' && blastError && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-8 p-6 bg-red-50 text-red-600 rounded-2xl flex items-center gap-4 border border-red-100 max-w-3xl mx-auto w-full">
                <FaExclamationCircle className="w-6 h-6 shrink-0" />
                <p className="font-medium">{blastError}</p>
              </motion.div>
            )}
            {!blastLoading && mode === 'blast' && blastResults && (
              <motion.div 
                initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
                className="mt-12 w-full max-w-3xl mx-auto"
              >
                <div className="bg-white rounded-3xl border border-gray-200 shadow-xl overflow-hidden">
                  <div className="bg-gradient-to-r from-amber-500 to-orange-500 p-6 text-white">
                    <h3 className="text-xl font-black">{t("gene.blast_results_title") || "Kết quả BLAST"}</h3>
                    <p className="text-white/80 text-sm">{blastResults.message}</p>
                  </div>
                  <div className="p-6">
                    {blastResults.matches && blastResults.matches.length > 0 ? (
                      <div className="space-y-4">
                        {blastResults.matches.map((match, idx) => (
                          <div 
                            key={match.uid || idx}
                            className="bg-gray-50 rounded-2xl p-5 border border-gray-100 flex items-center justify-between hover:border-amber-300 hover:shadow-sm transition-all cursor-pointer"
                            onClick={() => setSelectedGene({ uid: match.uid, name: match.name, description: match.description })}
                          >
                            <div className="flex-1 min-w-0">
                              <h5 className="font-bold text-gray-800 truncate">{match.name}</h5>
                              <p className="text-sm text-gray-500 truncate">{match.description}</p>
                              <p className="text-xs text-gray-400 mt-1">ID: {match.uid} • E-value: {match.e_value}</p>
                            </div>
                            <div className="shrink-0 ml-4 text-right">
                              <div className="text-2xl font-black text-amber-600">{match.score}%</div>
                              <p className="text-xs text-gray-400 font-bold uppercase">Score</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-12 text-gray-400">
                        <FaDna className="w-12 h-12 mx-auto mb-4 opacity-30" />
                        <p className="font-bold text-lg">{t("gene.blast_no_match") || "Không tìm thấy kết quả tương đồng"}</p>
                        <p className="text-sm mt-2">{t("gene.blast_no_match_desc") || "Thử tìm kiếm thêm gen để xây dựng cơ sở dữ liệu BLAST nội bộ."}</p>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {/* Analyze Results Panel */}
            {!loading && mode === 'analyze' && analysisResult && (
              <motion.div 
                initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }}
                className="mt-16 w-full max-w-4xl mx-auto bg-white rounded-[2rem] shadow-2xl shadow-gray-200/50 overflow-hidden border border-gray-100"
              >
                <div className="bg-gradient-to-r from-primary to-teal-500 p-8 text-white flex items-center justify-between">
                  <div>
                    <h3 className="text-3xl font-black mb-2">Báo Cáo Phân Tích</h3>
                    <p className="text-white/80 flex items-center gap-2">
                      <FaCheckCircle /> {analysisResult.message}
                    </p>
                  </div>
                  <FaFileCsv className="w-16 h-16 opacity-20" />
                </div>
                
                <div className="p-8">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
                    <div className="bg-gray-50 p-6 rounded-3xl border border-gray-100 text-center">
                      <p className="text-sm text-gray-500 font-bold uppercase mb-2">Số dòng</p>
                      <p className="text-3xl font-black text-gray-800">{analysisResult.total_rows}</p>
                    </div>
                    <div className="bg-gray-50 p-6 rounded-3xl border border-gray-100 text-center">
                      <p className="text-sm text-gray-500 font-bold uppercase mb-2">Số cột</p>
                      <p className="text-3xl font-black text-gray-800">{analysisResult.columns.length}</p>
                    </div>
                    <div className="bg-primary/5 p-6 rounded-3xl border border-primary/20 text-center">
                      <p className="text-sm text-primary font-bold uppercase mb-2">{t("gene.detected_ids") || "Gene ID nhận diện"}</p>
                      <p className="text-3xl font-black text-primary">{analysisResult.detected_count || 0}</p>
                    </div>
                    <div className="bg-gray-50 p-6 rounded-3xl border border-gray-100 text-center">
                      <p className="text-sm text-gray-500 font-bold uppercase mb-2">Dữ liệu rỗng</p>
                      <p className="text-3xl font-black text-red-500">{analysisResult.missing_values}</p>
                    </div>
                  </div>

                  {analysisResult.ncbi_genes && analysisResult.ncbi_genes.length > 0 && (
                    <div className="mb-8">
                      <div className="flex items-center justify-between mb-4 border-b border-gray-100 pb-4">
                        <h4 className="font-bold text-gray-800 text-xl flex items-center gap-2">
                          <FaDna className="text-primary" /> {t("gene.ncbi_results") || "Kết quả truy vấn NCBI"}
                        </h4>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {analysisResult.ncbi_genes.map(gene => (
                          <div key={gene.uid} className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm hover:shadow-md hover:border-primary/30 transition-all cursor-pointer group" onClick={() => setSelectedGene(gene)}>
                            <div className="flex justify-between items-start mb-2">
                              <h5 className="font-black text-lg text-gray-900 group-hover:text-primary transition-colors line-clamp-1" title={gene.name}>{gene.name}</h5>
                            </div>
                            <span className="inline-block bg-primary/10 text-primary text-xs font-bold px-2 py-1 rounded mb-2">{gene.uid}</span>
                            <p className="text-gray-500 text-sm line-clamp-2">{gene.description}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  <h4 className="font-bold text-gray-800 mb-4 text-xl">Dữ liệu tệp tải lên (5 dòng đầu)</h4>
                  <div className="overflow-x-auto rounded-xl border border-gray-200">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-gray-100 text-gray-600 text-sm uppercase">
                          {analysisResult.columns.slice(0, 8).map(col => (
                            <th key={col} className="px-4 py-3 border-b border-gray-200 whitespace-nowrap">{col}</th>
                          ))}
                          {analysisResult.columns.length > 8 && <th className="px-4 py-3 border-b border-gray-200">...</th>}
                        </tr>
                      </thead>
                      <tbody>
                        {analysisResult.preview.map((row, i) => (
                          <tr key={i} className="hover:bg-gray-50 border-b border-gray-100 last:border-0">
                            {analysisResult.columns.slice(0, 8).map(col => (
                              <td key={col} className="px-4 py-3 text-sm text-gray-700 truncate max-w-[150px]">{String(row[col])}</td>
                            ))}
                            {analysisResult.columns.length > 8 && <td className="px-4 py-3 text-sm text-gray-500">...</td>}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </motion.div>
            )}

          </motion.div>
        )}
      </AnimatePresence>
    </AnimatedPage>
  );
}
