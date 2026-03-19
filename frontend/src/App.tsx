import React, { useState } from 'react';
import axios from 'axios';
import { Upload, Star, CheckCircle2, Trophy, ArrowRight, Loader2, FileText, LayoutDashboard } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface CandidateAnalysis {
  candidate_name: string;
  score: number;
  strengths: string[];
  gaps: string[];
  recommendation: string;
}

const App: React.FC = () => {
  const [jdText, setJdText] = useState('Full Stack Developer (React, Node.js, Python, PostgreSQL)');
  const [files, setFiles] = useState<FileList | null>(null);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<CandidateAnalysis[]>([]);

  const handleAnalyze = async () => {
    if (!jdText || !files || files.length === 0) {
      alert('Please provide a JD and select at least one resume.');
      return;
    }

    setLoading(true);
    setResults([]);

    const formData = new FormData();
    formData.append('jd_text', jdText);
    for (let i = 0; i < files.length; i++) {
        formData.append('files', files[i]);
    }

    try {
      const response = await axios.post('http://localhost:8000/analyze', formData);
      setResults(response.data);
    } catch (error) {
      console.error('Analysis failed:', error);
      alert('Failed to analyze resumes. Make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0f172a] text-[#f1f5f9] p-4 md:p-8 font-sans">
      <header className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center mb-12 gap-6">
        <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-4"
        >
          <div className="p-3 bg-blue-600 rounded-2xl shadow-lg shadow-blue-600/20">
            <LayoutDashboard className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">AI Resume Screener</h1>
            <p className="text-gray-400 font-medium">Intelligent Candidate Shortlisting</p>
          </div>
        </motion.div>
        
        <div className="flex gap-4">
            <div className="px-4 py-2 bg-slate-800/50 backdrop-blur-md rounded-lg border border-slate-700 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Groq Llama 3.3 Engine</span>
            </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
        <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="lg:col-span-4 space-y-6"
        >
          <div className="bg-slate-800/50 backdrop-blur-md p-6 rounded-2xl border border-slate-700 space-y-4 shadow-xl">
            <div className="flex items-center gap-2 mb-2">
                <FileText className="w-5 h-5 text-blue-500" />
                <h3 className="text-lg font-semibold">Job Description</h3>
            </div>
            <textarea 
              value={jdText}
              onChange={(e) => setJdText(e.target.value)}
              className="w-full h-48 bg-slate-900/50 border border-slate-700 rounded-xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all resize-none text-slate-200"
              placeholder="Paste the Job Description here..."
            />
          </div>

          <div className="bg-slate-800/50 backdrop-blur-md p-6 rounded-2xl border border-slate-700 space-y-4 shadow-xl">
            <div className="flex items-center gap-2 mb-2">
                <Upload className="w-5 h-5 text-blue-500" />
                <h3 className="text-lg font-semibold">Multiple Resumes</h3>
            </div>
            <div className="relative group">
                <input 
                    type="file" 
                    multiple 
                    onChange={(e) => setFiles(e.target.files)}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                />
                <div className="border-2 border-dashed border-slate-700 group-hover:border-blue-500/50 rounded-xl p-8 text-center transition-all bg-slate-900/30">
                    <Upload className="w-8 h-8 mx-auto mb-3 text-slate-500 group-hover:text-blue-500 transition-colors" />
                    <p className="text-sm text-slate-400">
                        {files ? `${files.length} files selected` : "Drop PDFs or DOCXs here"}
                    </p>
                </div>
            </div>
          </div>

          <button 
            onClick={handleAnalyze}
            disabled={loading}
            className="w-full py-4 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl font-bold flex items-center justify-center gap-2 shadow-xl shadow-blue-600/20 transition-all active:scale-[0.98]"
          >
            {loading ? (
                <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Analyzing Resumes...
                </>
            ) : (
                <>
                    Begin Screening
                    <ArrowRight className="w-5 h-5" />
                </>
            )}
          </button>
        </motion.div>

        <div className="lg:col-span-8">
            <AnimatePresence mode="wait">
                {results.length > 0 ? (
                    <motion.div
                        key="results"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="space-y-4"
                    >
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-2xl font-bold flex items-center gap-2">
                                <Trophy className="w-6 h-6 text-amber-500" />
                                Ranked Candidates
                            </h2>
                            <span className="px-3 py-1 bg-slate-800/50 border border-slate-700 rounded-full text-xs font-medium text-slate-400">
                                {results.length} Profiles Analyzed
                            </span>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full border-separate border-spacing-y-3">
                                <thead>
                                    <tr className="bg-transparent">
                                        <th className="px-4 py-2 text-left text-slate-500 font-semibold uppercase text-xs tracking-wider">Rank</th>
                                        <th className="px-4 py-2 text-left text-slate-500 font-semibold uppercase text-xs tracking-wider">Candidate</th>
                                        <th className="px-4 py-2 text-left text-slate-500 font-semibold uppercase text-xs tracking-wider">Match Score</th>
                                        <th className="px-4 py-2 text-left text-slate-500 font-semibold uppercase text-xs tracking-wider">Recommendation</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {results.map((candidate, index) => (
                                        <motion.tr 
                                            key={index}
                                            initial={{ opacity: 0, x: 20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: index * 0.1 }}
                                            className="bg-slate-800/40 hover:bg-slate-800/60 transition-colors group"
                                        >
                                            <td className="px-4 py-4 rounded-l-xl border-y border-l border-slate-700/50">
                                                <span className={cn(
                                                    "w-8 h-8 flex items-center justify-center rounded-full font-bold text-sm",
                                                    index === 0 ? "bg-amber-500/20 text-amber-500" : "bg-slate-700 text-slate-400"
                                                )}>
                                                    #{index + 1}
                                                </span>
                                            </td>
                                            <td className="px-4 py-4 border-y border-slate-700/50">
                                                <div className="font-semibold text-white">{candidate.candidate_name}</div>
                                                <div className="flex flex-wrap gap-2 mt-1.5 overflow-hidden max-w-xs">
                                                    {candidate.strengths.slice(0, 3).map((s, i) => (
                                                        <span key={i} className="flex items-center gap-1 text-[10px] text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20 uppercase font-bold tracking-tight">
                                                            <CheckCircle2 className="w-2.5 h-2.5" /> {s}
                                                        </span>
                                                    ))}
                                                </div>
                                            </td>
                                            <td className="px-4 py-4 border-y border-slate-700/50 w-48">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex-1 h-1.5 bg-slate-900/80 rounded-full overflow-hidden">
                                                        <motion.div 
                                                            initial={{ width: 0 }}
                                                            animate={{ width: `${candidate.score}%` }}
                                                            transition={{ duration: 1.5, ease: "easeOut" }}
                                                            className={cn(
                                                                "h-full rounded-full shadow-[0_0_8px]",
                                                                candidate.score > 75 ? "bg-emerald-500 shadow-emerald-500/50" : candidate.score > 50 ? "bg-amber-500 shadow-amber-500/50" : "bg-rose-500 shadow-rose-500/50"
                                                            )}
                                                        />
                                                    </div>
                                                    <span className="font-bold text-sm text-slate-200">{candidate.score}%</span>
                                                </div>
                                            </td>
                                            <td className="px-4 py-4 rounded-r-xl border-y border-r border-slate-700/50">
                                                <span className={cn(
                                                    "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider whitespace-nowrap",
                                                    candidate.recommendation === "Strong Fit" ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30" :
                                                    candidate.recommendation === "Moderate Fit" ? "bg-amber-500/20 text-amber-500 border border-amber-500/30" :
                                                    "bg-rose-500/20 text-rose-400 border border-rose-500/30"
                                                )}>
                                                    {candidate.recommendation}
                                                </span>
                                            </td>
                                        </motion.tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </motion.div>
                ) : (
                    <motion.div 
                        key="empty"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="h-full bg-slate-800/20 backdrop-blur-sm rounded-3xl border border-dashed border-slate-700 flex flex-col items-center justify-center p-12 text-center my-10 min-h-[400px]"
                    >
                        <div className="w-20 h-20 bg-slate-800/80 rounded-full flex items-center justify-center mb-6 shadow-inner border border-slate-700">
                            <Star className="w-10 h-10 text-slate-600" />
                        </div>
                        <h2 className="text-2xl font-bold mb-2 text-slate-300 tracking-tight">Ready for AI Analysis</h2>
                        <p className="text-slate-500 max-w-sm leading-relaxed">
                            Paste a Job Description and upload candidate resumes to begin the automated screening and ranking process.
                        </p>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
      </main>
    </div>
  );
};

export default App;
