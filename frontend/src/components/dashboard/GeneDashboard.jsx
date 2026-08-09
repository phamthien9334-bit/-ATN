import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaArrowLeft, FaDna, FaChartBar, FaNetworkWired, FaBookOpen, FaInfoCircle, FaLock, FaSpinner, FaDownload, FaCopy, FaCheck, FaExternalLinkAlt, FaDatabase, FaFolderOpen, FaExclamationTriangle, FaReact, FaMicroscope, FaStar, FaRegStar, FaMapMarkerAlt, FaFlask, FaCut, FaLink, FaTools } from 'react-icons/fa';
import { useTranslation } from "react-i18next";
import { useNavigate } from 'react-router-dom';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Pie } from 'react-chartjs-2';
import IgvBrowser from './IgvBrowser';

ChartJS.register(ArcElement, Tooltip, Legend);

const TabButton = ({ active, icon, label, onClick }) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-3 px-6 py-4 rounded-2xl font-bold transition-all w-full text-left ${
      active ? 'bg-primary text-white shadow-lg shadow-primary/30' : 'bg-white/50 text-gray-500 hover:bg-white hover:text-primary hover:shadow-md'
    }`}
  >
    {icon}
    {label}
  </button>
);

const ComingSoon = ({ title, description, badgeText }) => (
  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white/80 backdrop-blur-xl border border-white/50 rounded-3xl p-12 shadow-xl shadow-gray-200/50 flex flex-col items-center justify-center text-center min-h-[400px]">
    <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center text-gray-300 text-4xl mb-6 shadow-inner">
      <FaLock />
    </div>
    <h3 className="text-2xl font-bold text-gray-800 mb-4">{title}</h3>
    <p className="text-gray-500 max-w-lg mx-auto text-lg leading-relaxed">{description}</p>
    <div className="mt-8 px-6 py-2 bg-yellow-100 text-yellow-700 rounded-full text-sm font-bold border border-yellow-200">
      {badgeText}
    </div>
  </motion.div>
);

const EmptyState = ({ icon, title, description }) => (
  <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-gray-50 border border-gray-200 border-dashed rounded-3xl p-12 flex flex-col items-center justify-center text-center min-h-[300px]">
    <div className="w-20 h-20 bg-white border border-gray-100 rounded-full flex items-center justify-center text-gray-300 text-3xl mb-6 shadow-sm">
      {icon}
    </div>
    <h3 className="text-xl font-bold text-gray-800 mb-2">{title}</h3>
    <p className="text-gray-500 max-w-md">{description}</p>
  </motion.div>
);

export default function GeneDashboard({ gene, onBack, onAddToWorkspace, isInWorkspace, onRemoveFromWorkspace }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(() => sessionStorage.getItem('geneActiveTab') || 'overview');
  
  useEffect(() => {
    sessionStorage.setItem('geneActiveTab', activeTab);
  }, [activeTab]);
  
  // Analysis State
  const [analysisData, setAnalysisData] = useState(null);
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [analysisError, setAnalysisError] = useState(null);
  const [copied, setCopied] = useState(false);
  const [wrapFasta, setWrapFasta] = useState(false);

  // DNA Tool State
  const [customSequence, setCustomSequence] = useState('');
  const [customResult, setCustomResult] = useState(null);
  const [copiedRC, setCopiedRC] = useState(false);
  const [copiedRNA, setCopiedRNA] = useState(false);

  // Experimental Tools State
  const [blastResults, setBlastResults] = useState(null);
  const [blastLoading, setBlastLoading] = useState(false);



  // Domains State
  const [domainsData, setDomainsData] = useState(null);
  const [domainsLoading, setDomainsLoading] = useState(false);
  const [domainsError, setDomainsError] = useState(null);

  // Bioinfo & Exp tools don't need external state, they rely on analysisData

  useEffect(() => {
    // Reset states when gene changes
    setActiveTab('overview');
    setAnalysisData(null);
    setCustomSequence('');
    setCustomResult(null);
    setBlastResults(null);
    setDomainsData(null);
  }, [gene.uid]);

  // 1. Fetch Advanced Sequence Analysis
  useEffect(() => {
    if ((activeTab === 'sequence' || activeTab === 'dna_tool' || activeTab === 'genome_browser') && !analysisData && !analysisLoading && !analysisError && gene.uid) {
      const fetchAnalysis = async () => {
        try {
          setAnalysisLoading(true);
          setAnalysisError(null);
          // NOTE: Sử dụng endpoint mới để gọi advanced service
          const response = await fetch(`/api/genes/${gene.uid}/analyze`);
          if (!response.ok) {
            throw new Error(t("gene.err_fetch") || 'Lỗi khi lấy dữ liệu trình tự từ NCBI');
          }
          const result = await response.json();
          if (result.status === 'success' && result.data) {
            setAnalysisData(result.data);
          } else {
            // Also accept direct return structure without success wrapper
            if (result.type) {
                setAnalysisData(result);
            } else {
                throw new Error(result.message || (t("gene.err_fetch") || 'Không thể phân tích dữ liệu'));
            }
          }
        } catch (err) {
          console.error('Lỗi khi phân tích trình tự:', err);
          setAnalysisError(err.message || (t("gene.err_fetch") || 'Lỗi kết nối đến máy chủ'));
        } finally {
          setAnalysisLoading(false);
        }
      };
      fetchAnalysis();
    }
  }, [activeTab, gene.uid, analysisData, analysisLoading, t]);

  // 1.5 Fetch Protein Domains
  useEffect(() => {
    if (activeTab === 'sequence' && !domainsData && !domainsLoading && !domainsError && gene.uid) {
      const fetchDomains = async () => {
        try {
          setDomainsLoading(true);
          setDomainsError(null);
          const response = await fetch(`/api/genes/${gene.uid}/domains`);
          if (!response.ok) {
            throw new Error('Lỗi khi tải vùng chức năng');
          }
          const result = await response.json();
          setDomainsData(result);
        } catch (err) {
          console.error('Lỗi khi tải domains:', err);
          setDomainsError(err.message);
        } finally {
          setDomainsLoading(false);
        }
      };
      fetchDomains();
    }
  }, [activeTab, gene.uid, domainsData, domainsLoading, domainsError]);




  // DNA Tool Backend Call Logic
  const [customLoading, setCustomLoading] = useState(false);

  const handleAnalyzeCustom = async () => {
    if (!customSequence) return;
    setCustomLoading(true);
    try {
      const response = await fetch("/api/sequence/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sequence: customSequence })
      });
      if (!response.ok) throw new Error(t("gene.err_network") || "Lỗi khi kết nối Backend");
      const data = await response.json();
      
      setCustomResult({
        length: data.length || 0,
        gcContent: data.gc_content || 0,
        a: data.counts?.A || 0,
        t: (data.counts?.T || 0) + (data.counts?.U || 0),
        g: data.counts?.G || 0,
        c: data.counts?.C || 0,
        reverseComplement: data.reverse_complement || "Không hỗ trợ cho chuỗi này",
        rnaTranscript: data.rna_transcript || "Không hỗ trợ cho chuỗi này"
      });
    } catch (err) {
      console.error(err);
      alert(err.message);
    } finally {
      setCustomLoading(false);
    }
  };

  // Auto-populate sequence for DNA Tool (but don't analyze automatically)
  useEffect(() => {
    if (activeTab === 'dna_tool' && analysisData?.sequence && !customSequence) {
      setCustomSequence(analysisData.sequence);
    }
  }, [activeTab, analysisData, customSequence]);

  // Utility functions for Bioinformatics
  const calculateCodonUsage = (sequence) => {
    if (!sequence) return {};
    const codons = {};
    for (let i = 0; i < sequence.length - 2; i += 3) {
      const codon = sequence.substring(i, i + 3).toUpperCase();
      if (codon.length === 3 && !codon.includes('N')) {
        codons[codon] = (codons[codon] || 0) + 1;
      }
    }
    return Object.entries(codons).sort((a,b) => b[1] - a[1]);
  };

  const restrictionEnzymes = [
    { name: 'EcoRI', site: 'GAATTC' },
    { name: 'BamHI', site: 'GGATCC' },
    { name: 'HindIII', site: 'AAGCTT' },
    { name: 'TaqI', site: 'TCGA' },
    { name: 'NotI', site: 'GCGGCCGC' },
    { name: 'XhoI', site: 'CTCGAG' }
  ];

  const findRestrictionSites = (sequence) => {
    if (!sequence) return [];
    const results = [];
    restrictionEnzymes.forEach(enzyme => {
      let regex = new RegExp(enzyme.site, 'gi');
      let match;
      const positions = [];
      while ((match = regex.exec(sequence)) !== null) {
        positions.push(match.index);
      }
      if (positions.length > 0) {
        results.push({ ...enzyme, count: positions.length, positions });
      }
    });
    return results;
  };

  // Experimental Functions
  const runLocalBlast = async () => {
    if (!analysisData || !analysisData.sequence) return;
    setBlastLoading(true);
    setBlastResults(null);
    try {
      const response = await fetch('/api/genes/blast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sequence: analysisData.sequence, threshold: 40 })
      });
      if (!response.ok) throw new Error("BLAST failed");
      const data = await response.json();
      setBlastResults(data.matches || []);
    } catch (err) {
      console.error("Local BLAST error:", err);
      setBlastResults([]); 
    } finally {
      setBlastLoading(false);
    }
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeTab]);

  return (
    <div className={`flex gap-8 w-full max-w-[1920px] mx-auto pt-8 ${activeTab === 'sequence' ? 'flex-col' : 'flex-col lg:flex-row'}`}>
      {/* Sidebar Navigation */}
      {activeTab !== 'sequence' && (
        <div className="w-full lg:w-80 shrink-0">
        <button 
          onClick={onBack}
          className="mb-8 flex items-center gap-2 text-gray-500 hover:text-primary font-bold transition-colors bg-white/80 px-6 py-3 rounded-full shadow-sm hover:shadow-md border border-white"
        >
          <FaArrowLeft /> {t("gene.db_back")}
        </button>
          <div className="bg-white/60 backdrop-blur-xl rounded-[2rem] p-4 border border-white/50 shadow-xl shadow-gray-200/30 space-y-2">
            <TabButton active={activeTab === 'overview'} icon={<FaInfoCircle />} label={t("gene.tab_overview")} onClick={() => setActiveTab('overview')} />
            <TabButton active={activeTab === 'sequence'} icon={<FaDna />} label={t("gene.tab_seq")} onClick={() => setActiveTab('sequence')} />
            <TabButton active={activeTab === 'genome_browser'} icon={<FaMapMarkerAlt />} label={t("gene.tab_genome") || "Genome Browser"} onClick={() => setActiveTab('genome_browser')} />
            <TabButton active={activeTab === 'dna_tool'} icon={<FaMicroscope />} label={t("gene.tab_dna_tool") || "Phân Tích Tùy Chỉnh"} onClick={() => { setActiveTab('dna_tool'); }} />
            <TabButton active={activeTab === 'bioinformatics'} icon={<FaTools />} label={t("gene.tab_bioinfo") || "Tin sinh học"} onClick={() => setActiveTab('bioinformatics')} />
            <TabButton active={activeTab === 'experimental'} icon={<FaFlask />} label={t("gene.tab_experimental") || "Thực nghiệm"} onClick={() => setActiveTab('experimental')} />
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 w-full min-w-0">
        <AnimatePresence mode="wait">
          {activeTab === 'overview' && (
            <motion.div key="overview" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.4, ease: "easeOut" }}>
               <div className="bg-white/80 backdrop-blur-xl border border-white/50 rounded-[2.5rem] p-10 shadow-xl shadow-gray-200/50 mb-8">
                 {/* New Header based on Reference 1 */}
                 <div className="flex flex-col lg:flex-row lg:items-start justify-between mb-8 gap-6">
                   <div>
                     <div className="flex items-center gap-4 mb-3">
                       <h2 className="text-5xl font-black text-gray-900 tracking-tight">{gene.name || gene.symbol || gene.uid}</h2>
                       <span className="px-3 py-1 bg-primary/20 text-primary font-black rounded-full text-xs font-bold uppercase tracking-wider">{t("gene.auth_record")}</span>
                     </div>
                     
                     <div className="flex flex-wrap items-center gap-6 text-sm font-medium text-gray-500 mb-4">
                       <span className="flex items-center gap-2"><FaInfoCircle className="text-gray-400"/> ID: {gene.uid}</span>
                       <span className="flex items-center gap-2"><FaDna className="text-gray-400"/> Organism: {gene.organism ? gene.organism.scientificname : "Manihot esculenta"}</span>
                       <span className="flex items-center gap-2"><FaDatabase className="text-gray-400"/> {t("gene.source")}: {gene.ncbi_url && gene.ncbi_url.includes('uniprot') ? 'UniProt' : 'NCBI'}</span>
                     </div>
                     
                     <p className="text-lg text-gray-600 font-medium">{gene.description}</p>
                   </div>
                   
                   <div className="flex items-center gap-3 shrink-0">
                      {onAddToWorkspace && (
                        <button 
                          onClick={() => isInWorkspace ? onRemoveFromWorkspace() : onAddToWorkspace(gene)}
                          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all shadow-sm border ${
                            isInWorkspace 
                              ? 'bg-amber-50 text-amber-600 border-amber-200 hover:bg-amber-100' 
                              : 'bg-white text-gray-600 border-gray-200 hover:border-amber-300 hover:text-amber-600'
                          }`}
                        >
                          {isInWorkspace ? <><FaStar className="text-amber-500" /> {t("gene.in_workspace") || "Đã lưu"}</> : <><FaRegStar /> {t("gene.add_workspace") || "Lưu vào Workspace"}</>}
                        </button>
                      )}
                     {gene.ncbi_url && (
                       <a href={gene.ncbi_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-white px-5 py-2.5 rounded-xl text-sm font-bold transition-colors shadow-sm shadow-primary/30">
                         {t("gene.view_on")} {gene.ncbi_url.includes('uniprot') ? 'UNIPROT' : 'NCBI'} <FaExternalLinkAlt className="w-3 h-3" />
                       </a>
                     )}
                   </div>
                 </div>

                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-10">
                   <div className="bg-gray-50/80 rounded-2xl p-6 border border-gray-100 hover:shadow-md transition-shadow">
                     <p className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">Accession ID</p>
                     <p className="text-2xl font-bold text-gray-800 break-words">{gene.uid}</p>
                   </div>
                   <div className="bg-gray-50/80 rounded-2xl p-6 border border-gray-100 hover:shadow-md transition-shadow">
                     <p className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">{t("gene.lbl_org")}</p>
                     <p className="text-2xl font-bold text-gray-800 italic">{gene.organism ? gene.organism.scientificname : "Manihot esculenta"}</p>
                   </div>
                   <div className="bg-gray-50/80 rounded-2xl p-6 border border-gray-100 hover:shadow-md transition-shadow">
                     <p className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">{t("gene.lbl_chr")}</p>
                     <p className="text-2xl font-bold text-gray-800">{gene.chromosome ? `Chr ${gene.chromosome}` : t("gene.val_updating")}</p>
                   </div>
                   <div className="bg-gray-50/80 rounded-2xl p-6 border border-gray-100 hover:shadow-md transition-shadow">
                     <p className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">{t("gene.lbl_type") || "Loại Gen"}</p>
                     <p className="text-2xl font-bold text-gray-800">{gene.gene_type || t("gene.val_updating")}</p>
                   </div>
                   {gene.locus_tag && (
                     <div className="bg-gray-50/80 rounded-2xl p-6 border border-gray-100 hover:shadow-md transition-shadow">
                       <p className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">{t("gene.lbl_locus") || "Locus Tag"}</p>
                       <p className="text-2xl font-bold text-gray-800">{gene.locus_tag}</p>
                     </div>
                   )}
                 </div>

                 {gene.summary && (
                   <div className="mt-6 bg-primary/5 rounded-2xl p-6 border border-primary/20">
                     <p className="text-sm font-bold text-primary uppercase tracking-wider mb-2">{t("gene.lbl_summary") || "Tóm tắt chức năng"}</p>
                     <p className="text-gray-700 text-lg leading-relaxed text-justify">{gene.summary}</p>
                   </div>
                 )}

                 {/* External Links Section */}
                 <div className="mt-8 pt-8 border-t border-gray-100">
                   <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                     <FaDatabase className="text-primary" /> {t("gene.db_links")}
                   </h3>
                   <div className="flex flex-wrap gap-4">
                     {gene.ncbi_url && (
                       <a 
                         href={gene.ncbi_url} 
                         target="_blank" 
                         rel="noopener noreferrer"
                         className="flex items-center gap-2 bg-white border border-gray-200 text-gray-700 px-5 py-2.5 rounded-xl text-sm font-bold hover:border-primary hover:text-primary hover:shadow-sm transition-all"
                       >
                         {gene.ncbi_url.includes('uniprot') ? t("gene.db_protein") : t("gene.db_genome")} <FaExternalLinkAlt className="w-3 h-3" />
                       </a>
                     )}
                     <a 
                       href={`https://plants.ensembl.org/Manihot_esculenta/Gene/Summary?g=${gene.name}`} 
                       target="_blank" 
                       rel="noopener noreferrer"
                       className="flex items-center gap-2 bg-white border border-gray-200 text-gray-700 px-5 py-2.5 rounded-xl text-sm font-bold hover:border-primary hover:text-primary hover:shadow-sm transition-all"
                     >
                       {t("gene.db_plant")} <FaExternalLinkAlt className="w-3 h-3" />
                     </a>
                     <a 
                       href={`https://phytozome-next.jgi.doe.gov/report/gene/Mesculenta_v6_1/${gene.name}`} 
                       target="_blank" 
                       rel="noopener noreferrer"
                       className="flex items-center gap-2 bg-white border border-gray-200 text-gray-700 px-5 py-2.5 rounded-xl text-sm font-bold hover:border-primary hover:text-primary hover:shadow-sm transition-all"
                     >
                       Phytozome <FaExternalLinkAlt className="w-3 h-3" />
                     </a>
                   </div>
                 </div>
               </div>
            </motion.div>
          )}

          {activeTab === 'sequence' && (
             <motion.div key="sequence" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.4, ease: "easeOut" }}>
               <div className="bg-white/80 backdrop-blur-xl border border-white/50 rounded-[2.5rem] p-10 shadow-xl shadow-gray-200/50 mb-8">
                 <div className="flex items-start justify-between mb-8">
                    <div className="flex items-center gap-4">
                      <button 
                        onClick={() => setActiveTab('overview')} 
                        className="p-3 bg-gray-100 hover:bg-primary hover:text-white rounded-xl text-gray-500 transition-colors shadow-sm"
                        title="Quay lại Tổng quan"
                      >
                        <FaArrowLeft />
                      </button>
                      <h2 className="text-3xl font-black text-gray-900 flex items-center gap-4">
                        <FaDna className="text-primary" /> {t("gene.seq_advanced.title")}
                      </h2>
                    </div>
                   {analysisData && (
                     <div className="flex items-center gap-3">
                       <button 
                          onClick={() => {
                            const content = analysisData.header + '\n' + analysisData.sequence;
                            const blob = new Blob([content], { type: 'text/plain' });
                            const url = URL.createObjectURL(blob);
                            const a = document.createElement('a');
                            a.href = url;
                            a.download = `${gene.name || gene.uid}_sequence.fasta`;
                            a.click();
                            URL.revokeObjectURL(url);
                          }}
                          className="flex items-center gap-2 bg-white border border-gray-200 text-gray-700 px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-gray-50 transition-colors shadow-sm"
                        >
                          <FaDownload /> {t("gene.download_fasta") || "Tải FASTA"}
                        </button>
                       <span className={`px-4 py-2 rounded-xl text-sm font-bold border ${analysisData.type === 'DNA' ? 'bg-primary/10 text-primary border-primary/20' : 'bg-primary/10 text-primary border-primary/20'}`}>
                          {analysisData.type === 'DNA' ? <span className="flex items-center gap-1"><FaDna /> DNA/RNA</span> : <span className="flex items-center gap-1"><FaMicroscope /> Protein</span>}
                       </span>
                     </div>
                   )}
                 </div>

                 {analysisLoading && (
                   <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                     <div className="relative flex justify-center items-center mb-8">
                       <div className="w-20 h-20 border-4 border-gray-100 border-t-primary rounded-full animate-spin"></div>
                       <FaDna className="absolute text-primary w-6 h-6 animate-pulse" />
                     </div>
                     <p className="text-xl font-medium text-gray-800 mb-2">{t("gene.loading_ncbi")}</p>
                     <p className="text-gray-500">{t("gene.loading_bio")}</p>
                   </div>
                 )}

                 {analysisError && (
                   <EmptyState 
                     icon={<FaInfoCircle className={analysisError.includes("kết nối") || analysisError.includes("fetch") || analysisError.includes("Network") ? "text-red-400" : "text-blue-400"} />}
                     title={analysisError.includes("kết nối") || analysisError.includes("fetch") || analysisError.includes("Network") ? "Mất kết nối máy chủ" : (t("gene.no_sequence_title") || "Dữ liệu trình tự chưa có sẵn")}
                     description={analysisError.includes("kết nối") || analysisError.includes("fetch") || analysisError.includes("Network") ? "Không thể kết nối đến máy chủ (Backend cổng 8000). Vui lòng kiểm tra lại terminal chạy Backend của bạn." : (t("gene.no_sequence_desc") || "Các nhà khoa học hiện chưa lập bản đồ trình tự DNA đầy đủ cho gen này trên hệ thống NCBI. Bạn có thể tham khảo các thông tin khác hoặc thử tra cứu một gen phổ biến hơn.")}
                   />
                 )}

                 {analysisData && (
                   <div className="space-y-10">

                     {/* NEW DASHBOARD LAYOUT: Top Row */}
                     <div className="flex flex-col xl:flex-row gap-6">
                       
                       {/* Left Column: Length and GC Content */}
                       <div className="w-full xl:w-1/3 flex flex-col gap-6">
                         
                         {/* Length Card */}
                         <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm flex flex-col justify-between h-48 relative overflow-hidden">
                           <div className="flex justify-between items-start">
                             <h3 className="font-bold text-gray-900 text-lg">{t("gene.seq_length")}</h3>
                             <FaDna className="text-primary/70 opacity-50 text-xl" />
                           </div>
                           <div>
                             <p className="text-6xl font-black text-gray-900">{analysisData.length?.toLocaleString() || 0} <span className="text-xl text-gray-400 font-bold ml-1">{analysisData.type === 'DNA' ? 'bp' : 'aa'}</span></p>
                           </div>
                           <div className="flex items-center gap-2 text-primary font-bold text-sm bg-primary/10 px-3 py-1.5 rounded-full w-max">
                             <FaCheck className="text-primary" /> {t("gene.seq_high_conf")}
                           </div>
                           <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-primary/10 rounded-full blur-2xl opacity-50"></div>
                         </div>

                         {/* Circular Progress Card (GC Content / pI) */}
                         {analysisData.type === 'DNA' ? (
                           <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm flex flex-col justify-center items-center h-56 relative">
                             <h3 className="font-bold text-gray-900 text-lg absolute top-8 left-8">GC Content</h3>
                             <div className="relative w-32 h-32 mt-4">
                               <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                                 <circle cx="50" cy="50" r="40" fill="transparent" stroke="#f3f4f6" strokeWidth="8" />
                                 <circle cx="50" cy="50" r="40" fill="transparent" stroke="currentColor" strokeWidth="8" strokeDasharray="251.2" strokeDashoffset={251.2 - (251.2 * (analysisData.gc_content || 0)) / 100} strokeLinecap="round" className="text-primary transition-all duration-1000 ease-out" />
                               </svg>
                               <div className="absolute inset-0 flex flex-col items-center justify-center">
                                 <span className="text-2xl font-black text-gray-900">{analysisData.gc_content}%</span>
                                 <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">GC RATIO</span>
                               </div>
                             </div>
                           </div>
                         ) : (() => {
                           const pStats = analysisData.translated_protein_stats || analysisData;
                           return (
                             <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm flex flex-col justify-center items-center h-56 relative">
                               <h3 className="font-bold text-gray-900 text-lg absolute top-8 left-8">{t("gene.seq_pi")}</h3>
                               <div className="relative w-32 h-32 mt-4">
                                 <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                                   <circle cx="50" cy="50" r="40" fill="transparent" stroke="#f3f4f6" strokeWidth="8" />
                                   <circle cx="50" cy="50" r="40" fill="transparent" stroke="currentColor" strokeWidth="8" strokeDasharray="251.2" strokeDashoffset={251.2 - (251.2 * ((pStats.isoelectric_point || 0) / 14))} strokeLinecap="round" className="text-primary transition-all duration-1000 ease-out" />
                                 </svg>
                                 <div className="absolute inset-0 flex flex-col items-center justify-center">
                                   <span className="text-2xl font-black text-gray-900">{pStats.isoelectric_point || 0}</span>
                                   <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">pH</span>
                                 </div>
                               </div>
                             </div>
                           )
                         })()}

                       </div>

                       {/* Right Column: Composition */}
                       <div className="w-full xl:w-2/3 bg-white rounded-3xl p-8 border border-gray-100 shadow-sm flex flex-col h-full">
                         <div className="flex justify-between items-center mb-6">
                           <h3 className="font-bold text-gray-900 text-lg">{analysisData.type === 'DNA' ? 'Nucleotide Composition' : 'Amino Acid Composition'}</h3>
                           <FaChartBar className="text-gray-300 text-xl" />
                         </div>
                         
                         <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 space-y-4 mb-6">
                           {analysisData.counts && Object.entries(analysisData.counts).sort((a,b) => b[1]-a[1]).map(([base, count]) => {
                             const total = analysisData.length || 1;
                             const pct = ((count / total) * 100).toFixed(1);
                             const names = {
                               A: 'ADENINE (A)', T: 'THYMINE (T)', G: 'GUANINE (G)', C: 'CYTOSINE (C)',
                               U: 'URACIL (U)', N: 'UNKNOWN (N)'
                             };
                             const colors = { 
                               A: '#10b981', // Green for Adenine
                               T: '#ef4444', // Red for Thymine
                               U: '#ef4444', // Red for Uracil
                               C: '#3b82f6', // Blue for Cytosine
                               G: '#f59e0b'  // Orange/Amber for Guanine
                             };
                             const barColor = analysisData.type === 'DNA' ? (colors[base] || '#8b5cf6') : '#10b981';
                             const label = analysisData.type === 'DNA' ? (names[base] || base) : base;

                             return (
                               <div key={base} className="group">
                                 <div className="flex justify-between text-xs font-bold mb-2">
                                   <span className="text-gray-700 uppercase tracking-wide">{label}</span>
                                   <span className="text-gray-500">{pct}% / {count} {analysisData.type === 'DNA' ? 'bp' : 'aa'}</span>
                                 </div>
                                 <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                                   <div className="h-full rounded-full transition-all duration-1000 ease-out" style={{ width: `${pct}%`, backgroundColor: barColor }}></div>
                                 </div>
                               </div>
                             );
                           })}
                         </div>

                         {/* Bottom Stats Grid */}
                         <div className="grid grid-cols-3 gap-4 pt-4 border-t border-gray-100">
                           <div className="bg-gray-50 rounded-2xl p-4">
                             <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Length</p>
                             <p className="text-xl font-black text-gray-900">{analysisData.length}</p>
                           </div>
                           {analysisData.type === 'DNA' ? (
                             <>
                               <div className="bg-gray-50 rounded-2xl p-4">
                                 <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">GC Content</p>
                                 <p className="text-xl font-black text-gray-900">{analysisData.gc_content}%</p>
                               </div>
                               <div className="bg-gray-50 rounded-2xl p-4">
                                 <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Tm</p>
                                 <p className="text-xl font-black text-gray-900">{analysisData.melting_temp}°C</p>
                               </div>
                             </>
                           ) : (
                             <>
                               <div className="bg-gray-50 rounded-2xl p-4">
                                 <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Instability</p>
                                 <p className="text-xl font-black text-gray-900">{(analysisData.translated_protein_stats || analysisData)?.instability_index || 0}</p>
                               </div>
                               <div className="bg-gray-50 rounded-2xl p-4">
                                 <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Mol. Weight</p>
                                 <p className="text-xl font-black text-gray-900">{(analysisData.molecular_weight/1000).toFixed(1)}k</p>
                               </div>
                             </>
                           )}
                         </div>
                       </div>
                     </div>

                     {/* NEW DASHBOARD LAYOUT: FASTA Viewer */}
                     <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                       <div className="flex flex-col md:flex-row md:items-center justify-between p-6 border-b border-gray-100 bg-gray-50/50 gap-4">
                         <h3 className="font-black text-gray-800 text-lg flex items-center gap-2">
                           <FaBookOpen className="text-primary" /> Sequence FASTA
                         </h3>
                         <div className="flex items-center gap-4">
                           <label className="flex items-center gap-2 cursor-pointer group">
                             <div className="relative">
                               <input type="checkbox" className="sr-only" checked={wrapFasta} onChange={() => setWrapFasta(!wrapFasta)} />
                               <div className={`block w-10 h-6 rounded-full transition-colors ${wrapFasta ? 'bg-primary/100' : 'bg-gray-200'}`}></div>
                               <div className={`absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${wrapFasta ? 'transform translate-x-4' : ''}`}></div>
                             </div>
                             <span className="text-sm font-bold text-gray-600 group-hover:text-gray-900 transition-colors">{t("gene.seq_wrap")}</span>
                           </label>
                           <button 
                             onClick={() => {
                               navigator.clipboard.writeText(analysisData.header + '\n' + analysisData.sequence);
                               setCopied(true);
                               setTimeout(() => setCopied(false), 2000);
                             }}
                             className={`flex items-center gap-2 px-6 py-2 rounded-xl text-sm font-bold transition-all ${copied ? 'bg-green-500 text-white shadow-lg shadow-green-500/30' : 'bg-gray-900 hover:bg-black text-white shadow-lg shadow-gray-900/30'}`}
                           >
                             {copied ? <><FaCheck /> Đã chép</> : <><FaCopy /> COPY</>}
                           </button>
                         </div>
                       </div>
                       
                       <div className="p-8">
                         <div className="bg-gray-50 rounded-2xl p-6 border border-gray-100">
                           <div className={`custom-scrollbar font-mono text-[13px] text-gray-600 leading-relaxed tracking-wider select-all ${wrapFasta ? 'break-all whitespace-pre-wrap' : 'whitespace-pre overflow-x-auto pb-4'}`}>
                             <span className="text-gray-400 block mb-2 select-all">{analysisData.header}</span>
                             {analysisData.sequence}
                           </div>
                         </div>
                       </div>

                       <div className="px-8 py-4 bg-gray-50/50 border-t border-gray-100 flex justify-between items-center text-sm font-bold text-gray-500">
                         <span>Length: {analysisData.length}</span>
                         <span className="flex items-center gap-1 text-primary"><FaCheck className="w-3 h-3"/> Có sequence</span>
                       </div>
                     </div>

                     {/* ===== SECTION 4: Translation (only for DNA) ===== */}
                     {analysisData.type === 'DNA' && analysisData.protein && (
                       <div>
                         <h3 className="font-black text-gray-800 text-xl mb-4">{t("gene.seq_advanced.translation") || "Dịch mã (Protein)"}</h3>
                         <div className="bg-primary/5 rounded-3xl p-6 border border-primary/20 overflow-hidden shadow-inner">
                           <div className="max-h-40 overflow-y-auto custom-scrollbar pr-4">
                             <p className="text-primary font-mono text-sm break-all tracking-widest leading-relaxed select-all">
                               {analysisData.protein}
                             </p>
                           </div>
                         </div>
                       </div>
                     )}

                     {/* ===== SECTION 5: Amino Acid Percentage Table (Protein) ===== */}
                     {(() => {
                       const pStats = analysisData.type === 'PROTEIN' ? analysisData : analysisData.translated_protein_stats;
                       if (!pStats?.aa_percent || Object.keys(pStats.aa_percent).length === 0) return null;
                       const sorted = Object.entries(pStats.aa_percent).sort((a, b) => b[1] - a[1]);
                       const aaNames = {
                         A: 'Alanine', R: 'Arginine', N: 'Asparagine', D: 'Aspartic Acid', C: 'Cysteine',
                         E: 'Glutamic Acid', Q: 'Glutamine', G: 'Glycine', H: 'Histidine', I: 'Isoleucine',
                         L: 'Leucine', K: 'Lysine', M: 'Methionine', F: 'Phenylalanine', P: 'Proline',
                         S: 'Serine', T: 'Threonine', W: 'Tryptophan', Y: 'Tyrosine', V: 'Valine'
                       };
                       return (
                         <div>
                           <h3 className="font-black text-gray-800 text-xl mb-4">{t("gene.seq_advanced.aa_comp")}</h3>
                           <div className="bg-gray-50/80 rounded-3xl p-6 border border-gray-100 overflow-x-auto">
                             <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3">
                               {sorted.map(([aa, pct]) => (
                                 <div key={aa} className="bg-white rounded-xl p-3 border border-gray-100 hover:border-primary/30 transition-colors">
                                   <div className="flex items-center justify-between mb-2">
                                     <span className="text-lg font-black text-gray-800">{aa}</span>
                                     <span className="text-sm font-bold text-primary">{pct}%</span>
                                   </div>
                                   <p className="text-xs text-gray-400 truncate">{aaNames[aa] || aa}</p>
                                   <div className="w-full h-1.5 bg-gray-100 rounded-full mt-2 overflow-hidden">
                                     <div className="h-full bg-primary/60 rounded-full transition-all" style={{ width: `${Math.min(pct * 5, 100)}%` }}></div>
                                   </div>
                                 </div>
                               ))}
                             </div>
                           </div>
                         </div>
                       );
                     })()}

                     {/* NEW DASHBOARD LAYOUT: Bottom Row (Domains & Metadata) */}
                     <div className="flex flex-col lg:flex-row gap-6">
                       
                       {/* Functional Domains */}
                       <div className="w-full lg:w-1/2 bg-white rounded-3xl p-8 border border-gray-100 shadow-sm overflow-hidden flex flex-col">
                         <h3 className="font-black text-gray-800 text-lg mb-6 shrink-0">{t("gene.seq_domains")}</h3>
                         
                         {domainsLoading ? (
                           <div className="bg-gray-50 rounded-2xl p-8 border border-gray-100 border-dashed text-center flex flex-col items-center justify-center flex-1">
                             <FaSpinner className="animate-spin text-3xl text-primary/50 mb-4" />
                             <p className="text-gray-500 font-medium">Đang phân tích vùng chức năng...</p>
                           </div>
                         ) : domainsError ? (
                           <div className="bg-red-50 rounded-2xl p-6 border border-red-100 flex flex-col items-center justify-center flex-1 text-center">
                             <FaExclamationTriangle className="text-red-400 text-3xl mb-3" />
                             <p className="text-red-600 font-bold mb-1">Lỗi tải dữ liệu</p>
                             <p className="text-red-500/80 text-sm">{domainsError}</p>
                           </div>
                         ) : domainsData && domainsData.length > 0 ? (
                           <div className="flex-1 overflow-y-auto max-h-[300px] pr-2 space-y-3 custom-scrollbar">
                             {domainsData.map((dom, idx) => (
                               <div key={idx} className="bg-gradient-to-r from-gray-50 to-white rounded-2xl p-4 border border-gray-100 hover:border-primary/30 transition-colors shadow-sm group">
                                 <div className="flex justify-between items-start mb-2">
                                   <div className="font-black text-gray-800 text-base group-hover:text-primary transition-colors">{dom.name}</div>
                                   <div className="text-[10px] font-bold bg-primary/10 text-primary px-2 py-1 rounded-md shrink-0 ml-3">
                                     {dom.start} - {dom.end}
                                   </div>
                                 </div>
                                 <p className="text-sm text-gray-500 leading-relaxed">{dom.description}</p>
                               </div>
                             ))}
                           </div>
                         ) : (
                           <div className="bg-gray-50 rounded-2xl p-8 border border-gray-100 border-dashed text-center flex-1 flex items-center justify-center">
                             <p className="text-gray-500 font-medium">{t("gene.seq_no_domains")}</p>
                           </div>
                         )}
                       </div>

                       {/* Metadata & Source Context */}
                       <div className="w-full lg:w-1/2 bg-white rounded-3xl p-8 border border-gray-100 shadow-sm">
                         <h3 className="font-black text-gray-800 text-lg mb-6">{t("gene.seq_meta")}</h3>
                         <div className="bg-primary/10 border border-primary/20 rounded-2xl p-4 flex gap-4 mb-6">
                           <FaInfoCircle className="text-primary text-xl shrink-0 mt-0.5" />
                           <div>
                             <p className="text-xs font-bold text-primary/80 uppercase tracking-wider mb-1">{t("gene.seq_provider")}</p>
                             <p className="text-gray-900 font-medium">{gene.description}</p>
                           </div>
                         </div>

                         <div className="grid grid-cols-2 gap-4">
                           <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100">
                             <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">{t("gene.seq_accession")}</p>
                             <p className="text-sm font-black text-gray-900 break-words">{gene.uid}</p>
                           </div>
                           <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100">
                             <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">{t("gene.seq_database")}</p>
                             <p className="text-sm font-black text-gray-900">{gene.ncbi_url && gene.ncbi_url.includes('uniprot') ? 'UniProtKB' : 'NCBI'}</p>
                           </div>
                           <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100">
                             <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">{t("gene.seq_organism")}</p>
                             <p className="text-sm font-black text-gray-900">{gene.organism ? gene.organism.scientificname : "Manihot esculenta"}</p>
                           </div>
                           <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100">
                             <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">{t("gene.seq_assembly")}</p>
                             <p className="text-sm font-black text-gray-900">{t("gene.seq_unknown_assembly")}</p>
                           </div>
                         </div>
                       </div>
                     </div>

                   </div>
                 )}
               </div>
             </motion.div>
          )}

          {/* ========== GENOME BROWSER TAB ========== */}
          {activeTab === 'genome_browser' && (
            <motion.div key="genome_browser" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.4, ease: "easeOut" }}>
              <div className="bg-white/80 backdrop-blur-xl border border-white/50 rounded-[2.5rem] p-10 shadow-xl shadow-gray-200/50 mb-8">
                <h2 className="text-3xl font-black text-gray-900 flex items-center gap-4 mb-8">
                  <FaMapMarkerAlt className="text-primary" /> {t("gene.genome_title") || "Genome Browser"}
                </h2>
                
                {/* Chromosome Visualization */}
                {analysisLoading ? (
                   <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                     <FaSpinner className="animate-spin text-4xl text-primary mb-4" />
                     <p>Đang tải dữ liệu vị trí...</p>
                   </div>
                ) : ((gene.genomicinfo && gene.genomicinfo.length > 0) || (analysisData && analysisData.accession)) && analysisData && analysisData.sequence ? (() => {
                  const info = (gene.genomicinfo && gene.genomicinfo.length > 0) ? gene.genomicinfo[0] : null;
                  const chrAcc = info ? (info.chraccver || 'Unknown') : analysisData.accession;
                  const chrLoc = info && info.chrloc ? info.chrloc : (gene.chromosome || '?');
                  const chrStart = info ? (info.chrstart || 0) : (analysisData.chr_start || 0);
                  const chrStop = info ? (info.chrstop || 0) : (analysisData.chr_stop || 0);
                  const start = Math.min(chrStart, chrStop);
                  const stop = Math.max(chrStart, chrStop);
                  const geneLength = stop - start;
                  const chrLength = Math.max(stop * 1.5, 1000000);
                  const posPercent = ((start / chrLength) * 100).toFixed(2);
                  const widthPercent = Math.max(((geneLength / chrLength) * 100), 0.5).toFixed(2);
                  const strand = chrStart > chrStop ? 'Minus (-)' : 'Plus (+)';

                  return (
                    <div className="space-y-8">
                      {/* Gene Location Card */}
                      <div className="bg-gradient-to-r from-primary/5 to-teal-500/5 rounded-3xl p-8 border border-primary/10">
                        <div className="flex items-center gap-3 mb-6">
                          <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
                            <FaDna className="text-primary" />
                          </div>
                          <div>
                            <h3 className="font-black text-gray-900 text-lg">{gene.name}</h3>
                            <p className="text-sm text-gray-500">{t("gene.genome_location") || "Vị trí trên nhiễm sắc thể"}</p>
                          </div>
                        </div>

                        {/* Chromosome Bar (UI cũ) */}
                        <div className="mb-8">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-bold text-gray-600">Chr {chrLoc}</span>
                            <span className="text-xs font-bold text-gray-400">{chrAcc}</span>
                          </div>
                          <div className="relative w-full h-10 bg-gray-100 rounded-full overflow-hidden border border-gray-200 shadow-inner">
                            <div className="absolute inset-0 flex">
                              {[...Array(20)].map((_, i) => (
                                <div key={i} className={`flex-1 ${i % 3 === 0 ? 'bg-gray-200/50' : i % 3 === 1 ? 'bg-gray-150/30' : ''}`} />
                              ))}
                            </div>
                            <motion.div 
                              initial={{ scaleX: 0, opacity: 0 }}
                              animate={{ scaleX: 1, opacity: 1 }}
                              transition={{ delay: 0.3, duration: 0.8, ease: 'easeOut' }}
                              className="absolute top-0 bottom-0 bg-gradient-to-r from-primary to-teal-400 rounded-full shadow-lg shadow-primary/30 min-w-[8px]"
                              style={{ left: `${posPercent}%`, width: `${widthPercent}%` }}
                            >
                              <div className="absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap">
                                <div className="bg-gray-900 text-white text-xs font-bold px-3 py-1 rounded-lg shadow-lg">
                                  {gene.name}
                                  <div className="absolute top-full left-1/2 -translate-x-1/2 w-2 h-2 bg-gray-900 rotate-45 -mt-1"></div>
                                </div>
                              </div>
                            </motion.div>
                          </div>
                          <div className="flex justify-between mt-2">
                            <span className="text-xs text-gray-400 font-mono">0</span>
                            <span className="text-xs text-gray-400 font-mono">{chrLength.toLocaleString()} bp</span>
                          </div>
                        </div>

                        {/* Gene Details Grid */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                          <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">{t("gene.genome_chr") || "Nhiễm sắc thể"}</p>
                            <p className="text-lg font-black text-gray-900">Chr {chrLoc}</p>
                          </div>
                          <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">{t("gene.genome_start") || "Vị trí bắt đầu"}</p>
                            <p className="text-lg font-black text-gray-900 font-mono">{start.toLocaleString()}</p>
                          </div>
                          <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">{t("gene.genome_end") || "Vị trí kết thúc"}</p>
                            <p className="text-lg font-black text-gray-900 font-mono">{stop.toLocaleString()}</p>
                          </div>
                          <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">{t("gene.genome_length") || "Kích thước"}</p>
                            <p className="text-lg font-black text-gray-900">{geneLength.toLocaleString()} bp</p>
                          </div>
                          <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">{t("gene.genome_strand") || "Mạch"}</p>
                            <p className="text-lg font-black text-gray-900">{strand}</p>
                          </div>
                          <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">{t("gene.genome_accession") || "Accession"}</p>
                            <p className="text-lg font-black text-primary break-all">{chrAcc}</p>
                          </div>
                          <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm col-span-2">
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">{t("gene.genome_region") || "Vùng gen"}</p>
                            <p className="text-sm font-bold text-gray-700 font-mono">{chrAcc}:{start.toLocaleString()}..{stop.toLocaleString()}</p>
                          </div>
                        </div>

                        <hr className="border-gray-200 my-8" />
                        
                        <div className="flex items-center gap-3 mb-4">
                          <div className="w-8 h-8 bg-teal-500/10 rounded-lg flex items-center justify-center">
                            <FaMapMarkerAlt className="text-teal-600" />
                          </div>
                          <h4 className="font-bold text-gray-800">Interactive Genome Browser (IGV.js)</h4>
                        </div>
                        
                        {/* IGV Browser */}
                        <IgvBrowser 
                          sequence={analysisData.sequence} 
                          header={analysisData.header} 
                        />
                      </div>
                    </div>
                  );
                })() : (
                  <EmptyState 
                    icon={<FaMapMarkerAlt />}
                    title={t("gene.genome_no_data_title") || "Chưa có dữ liệu vị trí"}
                    description={t("gene.genome_no_data_desc") || "Gen này chưa có thông tin vị trí trên nhiễm sắc thể (genomicinfo) từ NCBI."}
                  />
                )}
              </div>
            </motion.div>
          )}

          {activeTab === 'dna_tool' && (
            <motion.div key="dna_tool" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.4, ease: "easeOut" }}>
               <div className="bg-white/80 backdrop-blur-xl border border-white/50 rounded-[2.5rem] p-10 shadow-xl shadow-gray-200/50 mb-8">
                 <h2 className="text-3xl font-black text-gray-900 flex items-center gap-4 mb-8">
                   <FaMicroscope className="text-primary" /> {t("gene.tab_dna_tool") || "Phân Tích Tùy Chỉnh"}
                 </h2>
                 
                 <div className="flex flex-col lg:flex-row items-start gap-8">
                   {/* Left Panel */}
                   <div className="w-full lg:w-1/2 flex flex-col gap-6 h-fit">
                     <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm flex flex-col">
                       <h3 className="font-black text-gray-800 text-2xl mb-2">Nhập Trình Tự</h3>
                       <p className="text-gray-500 mb-6 text-sm">Gửi sequence để trực quan hóa length, GC content, nucleotide composition, reverse complement và RNA transcript.</p>
                       <textarea
                         value={customSequence}
                         onChange={(e) => {
                             setCustomSequence(e.target.value);
                             if (!e.target.value) setCustomResult(null);
                         }}
                         placeholder="Nhập trình tự DNA (VD: ATGCGT...)"
                         className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-4 font-mono text-sm text-gray-700 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all mb-6 resize-y custom-scrollbar uppercase min-h-[300px]"
                       ></textarea>
                       <button
                         onClick={handleAnalyzeCustom}
                         disabled={!customSequence || customLoading}
                         className="w-full bg-primary hover:brightness-110 active:scale-[0.98] disabled:bg-gray-300 disabled:brightness-100 disabled:scale-100 disabled:shadow-none disabled:cursor-not-allowed text-white font-bold py-4 rounded-2xl transition-all duration-200 shadow-lg shadow-primary/30 flex items-center justify-center gap-2"
                       >
                         {customLoading ? <FaSpinner className="animate-spin" /> : <FaChartBar />}
                         {customLoading ? "Đang xử lý..." : "Phân tích Sequence"}
                       </button>
                     </div>
                   </div>

                   {/* Right Panel */}
                   <div className="w-full lg:w-1/2 flex flex-col gap-6">
                     {!customResult ? (
                       <div className="bg-white rounded-3xl border-2 border-dashed border-gray-200 p-16 flex flex-col items-center justify-center text-center h-full min-h-[400px]">
                         <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6">
                           <FaChartBar className="text-gray-300 text-3xl" />
                         </div>
                         <h3 className="text-xl font-bold text-gray-400 mb-2">Chưa có kết quả</h3>
                         <p className="text-gray-400 text-sm max-w-sm">Hãy bấm "Phân tích Sequence" để xem kết quả chi tiết.</p>
                       </div>
                     ) : (
                       <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="flex flex-col gap-6">
                         {/* Stats */}
                         <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm">
                           <h3 className="font-black text-gray-800 text-lg mb-6 uppercase tracking-wider">Chỉ số Genome</h3>
                           <div className="flex flex-col md:flex-row items-center gap-8">
                             <div className="relative w-32 h-32 shrink-0">
                               <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                                 <circle cx="50" cy="50" r="40" fill="transparent" stroke="#f3f4f6" strokeWidth="8" />
                                 <circle cx="50" cy="50" r="40" fill="transparent" stroke="currentColor" strokeWidth="8" strokeDasharray="251.2" strokeDashoffset={251.2 - (251.2 * customResult.gcContent) / 100} strokeLinecap="round" className="text-primary transition-all duration-1000 ease-out" />
                               </svg>
                               <div className="absolute inset-0 flex flex-col items-center justify-center">
                                 <span className="text-xl font-black text-gray-900">{customResult.gcContent.toFixed(1)}%</span>
                                 <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">GC Content</span>
                               </div>
                             </div>
                             <div className="flex-1 w-full space-y-4">
                               {['A', 'T', 'G', 'C'].map(base => {
                                 const count = customResult[base.toLowerCase()];
                                 const pct = customResult.length > 0 ? (count / customResult.length) * 100 : 0;
                                 const baseColors = { 'A': '#ef4444', 'T': '#3b82f6', 'G': '#eab308', 'C': '#22c55e' };
                                 return (
                                   <div key={base} className="flex items-center gap-4">
                                     <span className="w-4 font-black text-gray-800" style={{ color: baseColors[base] }}>{base}</span>
                                     <div className="flex-1 h-3 bg-gray-100 rounded-full overflow-hidden">
                                       <div className="h-full transition-all duration-1000 ease-out" style={{ width: `${pct}%`, backgroundColor: baseColors[base] }}></div>
                                     </div>
                                     <span className="text-xs font-bold text-gray-500 w-8 text-right">{count}</span>
                                   </div>
                                 );
                               })}
                             </div>
                           </div>
                           <div className="flex gap-4 mt-8">
                             <div className="flex-1 bg-gray-50 rounded-2xl p-4">
                               <p className="text-xs font-bold text-gray-400 uppercase mb-1">Độ dài</p>
                               <p className="text-2xl font-black text-gray-900">{customResult.length}</p>
                             </div>
                             <div className="flex-1 bg-gray-50 rounded-2xl p-4">
                               <p className="text-xs font-bold text-gray-400 uppercase mb-1">Base hợp lệ</p>
                               <p className="text-2xl font-black text-gray-900">{customResult.length}</p>
                             </div>
                           </div>
                         </div>

                         {/* Outputs */}
                         <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm">
                           <h3 className="font-black text-gray-800 text-lg mb-6 uppercase tracking-wider">Kết quả tạo ra</h3>
                           
                           <div className="mb-6">
                             <div className="flex justify-between items-center mb-2">
                               <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Reverse Complement</p>
                               <button 
                                 onClick={() => { 
                                     navigator.clipboard.writeText(customResult.reverseComplement); 
                                     setCopiedRC(true); 
                                     setTimeout(() => setCopiedRC(false), 2000); 
                                 }} 
                                 className="bg-primary/10 hover:bg-primary/20 text-primary px-3 py-1.5 rounded-lg text-sm flex items-center gap-2 font-bold transition-colors"
                               >
                                 {copiedRC ? <><FaCheck className="text-green-500" /> Đã chép</> : <><FaCopy /> Sao chép</>}
                               </button>
                             </div>
                             <div className="bg-gray-50 rounded-2xl p-4 min-h-16 max-h-60 overflow-y-auto custom-scrollbar font-mono text-sm text-gray-600 break-all border border-gray-100">
                               {customResult.reverseComplement}
                             </div>
                           </div>
                           
                           <div>
                             <div className="flex justify-between items-center mb-2">
                               <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">RNA Transcript</p>
                               <button 
                                 onClick={() => { 
                                     navigator.clipboard.writeText(customResult.rnaTranscript); 
                                     setCopiedRNA(true); 
                                     setTimeout(() => setCopiedRNA(false), 2000); 
                                 }} 
                                 className="bg-primary/10 hover:bg-primary/20 text-primary px-3 py-1.5 rounded-lg text-sm flex items-center gap-2 font-bold transition-colors"
                               >
                                 {copiedRNA ? <><FaCheck className="text-green-500" /> Đã chép</> : <><FaCopy /> Sao chép</>}
                               </button>
                             </div>
                             <div className="bg-gray-50 rounded-2xl p-4 min-h-16 max-h-60 overflow-y-auto custom-scrollbar font-mono text-sm text-gray-600 break-all border border-gray-100">
                               {customResult.rnaTranscript}
                             </div>
                           </div>
                         </div>
                       </motion.div>
                     )}
                   </div>
                 </div>
               </div>
            </motion.div>
          )}

          {activeTab === 'bioinformatics' && (
            <motion.div key="bioinformatics" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.4, ease: "easeOut" }}>
               <div className="bg-white/80 backdrop-blur-xl border border-white/50 rounded-[2.5rem] p-10 shadow-xl shadow-gray-200/50 mb-8">
                 <h2 className="text-3xl font-black text-gray-900 flex items-center gap-4 mb-8">
                   <FaTools className="text-primary" /> {t("gene.tab_bioinfo") || "Công cụ Tin sinh học"}
                 </h2>
                 {!analysisData ? (
                   <EmptyState 
                     icon={<FaExclamationTriangle className="text-amber-300" />}
                     title="Thiếu dữ liệu trình tự"
                     description="Cần có dữ liệu trình tự DNA để thực hiện phân tích này. Vui lòng kiểm tra lại tab Sequence."
                   />
                 ) : analysisData.type !== 'DNA' ? (
                   <EmptyState 
                     icon={<FaExclamationTriangle className="text-amber-300" />}
                     title="Chỉ áp dụng cho DNA"
                     description="Phân tích Codon và Vị trí cắt Enzyme chỉ áp dụng cho trình tự DNA/RNA, không áp dụng cho Protein."
                   />
                 ) : (
                   <div className="space-y-8">
                     {/* Codon Usage Bias */}
                     <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm">
                       <div className="flex items-center gap-3 mb-6">
                         <FaChartBar className="text-primary text-2xl" />
                         <h3 className="font-black text-gray-800 text-xl">Phân tích Codon (Codon Usage)</h3>
                       </div>
                       <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 max-h-[400px] overflow-y-auto custom-scrollbar pr-4">
                         {calculateCodonUsage(analysisData.sequence).map(([codon, count]) => (
                           <div key={codon} className="bg-gray-50 rounded-2xl p-4 border border-gray-100 hover:border-primary/30 transition-colors flex flex-col items-center justify-center">
                             <span className="text-xl font-mono font-black text-gray-800">{codon}</span>
                             <span className="text-sm font-bold text-primary mt-1">{count}</span>
                             <span className="text-[10px] text-gray-400 uppercase tracking-widest mt-1">Lần</span>
                           </div>
                         ))}
                       </div>
                     </div>

                     {/* Restriction Sites */}
                     <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm">
                       <div className="flex items-center gap-3 mb-6">
                         <FaCut className="text-primary text-2xl" />
                         <h3 className="font-black text-gray-800 text-xl">Enzyme Cắt Giới Hạn (Restriction Sites)</h3>
                       </div>
                       {(() => {
                         const sites = findRestrictionSites(analysisData.sequence);
                         if (sites.length === 0) return <p className="text-gray-500">Không tìm thấy vị trí cắt của các enzyme phổ biến.</p>;
                         return (
                           <div className="space-y-4">
                             {sites.map(site => (
                               <div key={site.name} className="flex flex-col md:flex-row md:items-center justify-between bg-gray-50 p-4 rounded-xl border border-gray-100">
                                 <div className="flex items-center gap-4 mb-2 md:mb-0">
                                   <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-primary font-black">
                                     {site.count}
                                   </div>
                                   <div>
                                     <span className="font-bold text-gray-800 text-lg block">{site.name}</span>
                                     <span className="text-sm text-gray-500 font-mono">{site.site}</span>
                                   </div>
                                 </div>
                                 <div className="flex flex-wrap gap-2 md:max-w-md justify-end">
                                   {site.positions.slice(0, 10).map((pos, idx) => (
                                     <span key={idx} className="bg-white border border-gray-200 text-gray-600 px-2 py-1 rounded text-xs font-mono">
                                       {pos}
                                     </span>
                                   ))}
                                   {site.positions.length > 10 && <span className="text-gray-400 text-xs self-center">+{site.positions.length - 10} nữa</span>}
                                 </div>
                               </div>
                             ))}
                           </div>
                         );
                       })()}
                     </div>
                   </div>
                 )}
               </div>
            </motion.div>
          )}

          {activeTab === 'experimental' && (
            <motion.div key="experimental" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.4, ease: "easeOut" }}>
               <div className="bg-white/80 backdrop-blur-xl border border-white/50 rounded-[2.5rem] p-10 shadow-xl shadow-gray-200/50 mb-8">
                 <h2 className="text-3xl font-black text-gray-900 flex items-center gap-4 mb-8">
                   <FaFlask className="text-primary" /> {t("gene.tab_experimental") || "Công cụ Thực nghiệm"}
                 </h2>
                 
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   {/* Primer Design Standalone */}
                   <div className="bg-gradient-to-br from-blue-50 to-white rounded-3xl p-8 border border-blue-100 shadow-sm flex flex-col items-start h-full md:col-span-2">
                     <div className="w-14 h-14 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center text-2xl mb-6">
                       <FaLink />
                     </div>
                     <h3 className="font-black text-gray-900 text-2xl mb-3">Thiết kế mồi chuyên nghiệp</h3>
                     <p className="text-gray-600 mb-6">
                       Mở công cụ Thiết kế mồi (Primer Design) chuyên sâu, cho phép tùy chỉnh linh hoạt các thông số như Tm, GC, và kích thước sản phẩm PCR.
                     </p>
                     
                     <button 
                       onClick={() => navigate('/thiet-ke-moi', { state: { sequence: analysisData?.sequence || '' } })} 
                       disabled={!analysisData || !analysisData.sequence} 
                       className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white font-bold py-3 px-8 rounded-xl transition-colors flex items-center justify-center gap-2 mt-auto"
                     >
                       <FaExternalLinkAlt /> Mở Công Cụ Thiết Kế Mồi
                     </button>
                   </div>

                   {/* Local BLAST */}
                   <div className="bg-gradient-to-br from-purple-50 to-white rounded-3xl p-8 border border-purple-100 shadow-sm flex flex-col items-start h-full md:col-span-2">
                     <div className="w-14 h-14 bg-purple-100 text-purple-600 rounded-2xl flex items-center justify-center text-2xl mb-6">
                       <FaDna />
                     </div>
                     <h3 className="font-black text-gray-900 text-2xl mb-3">Tìm kiếm tương đồng (Local BLAST)</h3>
                     <p className="text-gray-600 mb-6">
                       Quét trình tự này với cơ sở dữ liệu gen sắn nội bộ (Offline Database) để tìm các đoạn gen tương đồng mà không cần kết nối mạng.
                     </p>
                     
                     {blastResults ? (
                       <div className="w-full space-y-4">
                         {blastResults.length === 0 ? (
                           <div className="p-4 bg-gray-50 text-gray-600 rounded-xl">Không tìm thấy gen tương đồng trong CSDL nội bộ.</div>
                         ) : (
                           blastResults.map((match, idx) => (
                             <div key={idx} className="bg-white border border-gray-200 rounded-xl p-4 flex flex-col md:flex-row justify-between items-center shadow-sm">
                               <div>
                                 <h4 className="font-bold text-gray-900">{match.name || match.uid}</h4>
                                 <p className="text-xs text-gray-500 max-w-md truncate">{match.description || 'Không có mô tả'}</p>
                               </div>
                               <div className="flex gap-4 mt-2 md:mt-0 text-sm">
                                 <span className="bg-purple-50 text-purple-700 px-3 py-1 rounded-lg font-bold">Score: {match.score}</span>
                                 <span className="bg-gray-100 text-gray-700 px-3 py-1 rounded-lg font-mono">E-value: {match.e_value}</span>
                               </div>
                             </div>
                           ))
                         )}
                         <button onClick={() => setBlastResults(null)} className="text-sm font-bold text-purple-600 hover:text-purple-800 underline">
                           Chạy lại BLAST
                         </button>
                       </div>
                     ) : (
                       <button 
                         onClick={runLocalBlast} 
                         disabled={!analysisData || !analysisData.sequence || blastLoading} 
                         className="bg-purple-600 hover:bg-purple-700 disabled:bg-gray-300 text-white font-bold py-3 px-8 rounded-xl transition-colors flex items-center justify-center gap-2"
                       >
                         {blastLoading ? <FaSpinner className="animate-spin" /> : <FaDatabase />} 
                         {blastLoading ? 'Đang quét CSDL...' : 'Chạy Local BLAST'}
                       </button>
                     )}
                   </div>
                   
                   {/* Protein 3D Structure */}
                   <div className="bg-gradient-to-br from-green-50 to-white rounded-3xl p-8 border border-green-100 shadow-sm flex flex-col items-start h-full md:col-span-2">
                     <div className="w-14 h-14 bg-green-100 text-green-600 rounded-2xl flex items-center justify-center text-2xl mb-6">
                       <FaReact />
                     </div>
                     <h3 className="font-black text-gray-900 text-2xl mb-3">Cấu trúc 3D Protein (AlphaFold)</h3>
                     <p className="text-gray-600 mb-8 flex-1">
                       Dự đoán và mô phỏng cấu trúc 3D của protein sử dụng mô hình trí tuệ nhân tạo AlphaFold của Google DeepMind.
                     </p>
                     <a href={`https://alphafold.ebi.ac.uk/search/text/${gene.name || gene.symbol || gene.uid}`} target="_blank" rel="noopener noreferrer" className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-8 rounded-xl transition-colors flex items-center justify-center gap-2">
                       Tra cứu trên AlphaFold DB <FaExternalLinkAlt className="w-3 h-3" />
                     </a>
                   </div>
                 </div>
               </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
}
