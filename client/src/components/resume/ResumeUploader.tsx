import React, { useState } from 'react';
import {
  UploadCloud,
  FileText,
  Sparkles,
  CheckCircle,
  AlertCircle,
  Zap,
  Lock,
} from 'lucide-react';
import { usePortfolioStore } from '../../store/portfolioStore';
import { useAuthStore } from '../../store/authStore';
import { api } from '../../services/api';

const SAMPLE_RESUME_TEXT = `AVINASH KURAPATI
Bengaluru, India • avinash@gmail.com • +91 98xxxxxxx
• GitHub: github.com/your_account • LinkedIn: linkedin.com/in/your_id

SUMMARY
Accomplished Senior AI / ML Engineer with 4+ years designing high-throughput multimodal neural architectures, WebGL 3D interactive graphics, and generative AI microservices.

EDUCATION
Indian Institute of Technology (IIT)
Bachelor of Technology in Computer Science (2023 - 2027)
CGPA: 9.4/10

TECHNICAL SKILLS
Languages: Python, TypeScript, C++, CUDA, SQL, JavaScript
AI & ML: PyTorch, TensorFlow, LLMs, Computer Vision, NeRFs, LangChain
3D & Frontend: Three.js, WebGL, React, Tailwind CSS, WebAssembly
Cloud & Systems: Docker, Kubernetes, FastAPI, Redis, AWS (SageMaker, ECS, S3)

FEATURED PROJECTS
NeuroRender 3D: Real-Time Neural Radiance Field Browser Renderer
- Built a WebGL NeRF synthesis engine delivering photorealistic 3D asset generation at 60 FPS.
- Implemented streaming spatial radiance fields over WebSockets with <80ms latency.
- Tech: Python, PyTorch, WebGL, Three.js, WebAssembly
- GitHub: https://github.com/Your_Repo

VisionPulse Edge: Ultra-Low Latency Video Analytics Framework
- Engineered real-time perception pipeline with multi-object tracking at 120 FPS.
- Tech: PyTorch, TensorRT, CUDA, C++, FastAPI
- GitHub: https://github.com/Your_Repo

EXPERIENCE
Senior AI / ML Engineer | NeuralFlow Labs (2026 - Present)
- Architected real-time multimodal inference pipelines serving 2M+ daily requests with <80ms P99 latency.
- Engineered distributed GPU training clusters for custom LLM fine-tuning on PyTorch and Triton.
- Pioneered WebGL-accelerated 3D neural visualization engines.
`;

export const ResumeUploader: React.FC<{
  onComplete?: () => void;
  onRequireAuth?: (reason?: string) => void;
  noticeMessage?: string | null;
  onClearNotice?: () => void;
}> = ({ onComplete, onRequireAuth, noticeMessage, onClearNotice }) => {
  const { setPortfolio, setHasUploadedResume, setActiveEditorTab, setActiveSectionId, appTheme } = usePortfolioStore();
  const { isAuthenticated } = useAuthStore();
  const isLight = appTheme === 'light';

  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [progressStatus, setProgressStatus] = useState<string>('');
  const [providerUsed, setProviderUsed] = useState<string | null>(null);

  const processResumeFile = async (file: File) => {
    if (!isAuthenticated) {
      onRequireAuth?.('Please sign in to upload your resume and generate your 3D portfolio.');
      return;
    }

    setError(null);
    setIsProcessing(true);
    setProgressStatus('Reading document & extracting raw text...');

    try {
      setTimeout(() => setProgressStatus('Invoking Multi-AI Gateway failover engine...'), 700);
      setTimeout(() => setProgressStatus('Extracting accurate education, projects, and skills...'), 1400);

      const result = await api.uploadResume(file);
      setPortfolio(result.portfolio);
      setHasUploadedResume(true);
      setActiveEditorTab('sections');
      setActiveSectionId(null);
      setProviderUsed(result.providerUsed);
      setProgressStatus('3D Portfolio generated successfully!');

      setTimeout(() => {
        setIsProcessing(false);
        if (onComplete) onComplete();
      }, 1000);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to parse resume');
      setIsProcessing(false);
    }
  };

  const processSampleResume = async () => {
    if (!isAuthenticated) {
      onRequireAuth?.('Please sign in to use the sample resume and generate your 3D portfolio.');
      return;
    }

    setError(null);
    setIsProcessing(true);
    setProgressStatus('Analyzing curated high-accuracy resume...');

    try {
      const result = await api.parseText(SAMPLE_RESUME_TEXT);
      setPortfolio(result.portfolio);
      setHasUploadedResume(true);
      setActiveEditorTab('sections');
      setActiveSectionId(null);
      setProviderUsed(result.providerUsed);
      setProgressStatus('3D Portfolio generated successfully!');

      setTimeout(() => {
        setIsProcessing(false);
        if (onComplete) onComplete();
      }, 800);
    } catch (err: any) {
      setError(err.message || 'Failed to process sample resume');
      setIsProcessing(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (!isAuthenticated) {
      onRequireAuth?.('Please sign in to upload your resume and generate your 3D portfolio.');
      return;
    }
    const file = e.dataTransfer.files?.[0];
    if (file) processResumeFile(file);
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!isAuthenticated) {
      onRequireAuth?.('Please sign in to upload your resume and generate your 3D portfolio.');
      return;
    }
    const file = e.target.files?.[0];
    if (file) processResumeFile(file);
  };

  return (
    <div className="w-full max-w-3xl mx-auto py-2 sm:py-4 px-2 sm:px-4 space-y-6">
      {/* Notice Message if redirected from Live Editor */}
      {noticeMessage && (
        <div className="p-3.5 sm:p-4 rounded-2xl bg-amber-500/15 dark:bg-amber-500/20 border border-amber-500/40 backdrop-blur-xl text-amber-950 dark:text-amber-100 text-xs flex items-center justify-between gap-3 shadow-[0_4px_16px_rgba(245,158,11,0.15)] animate-in fade-in">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center font-bold flex-shrink-0 shadow-sm">
              <FileText className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="font-extrabold text-sm block tracking-tight text-slate-900 dark:text-white">
                Resume Upload Required for Live Editor
              </span>
              <span className="text-[11px] opacity-90 text-slate-700 dark:text-slate-300 block">
                {noticeMessage}
              </span>
            </div>
          </div>
          {onClearNotice && (
            <button
              onClick={onClearNotice}
              className="p-1.5 rounded-full hover:bg-amber-500/20 text-slate-700 dark:text-slate-300 transition cursor-pointer flex-shrink-0"
              title="Dismiss"
            >
              ✕
            </button>
          )}
        </div>
      )}

      {/* Header section matching Reference Image exactly */}
      <div className="text-center space-y-2.5 flex flex-col items-center">
        <h2 className="text-2xl sm:text-4xl md:text-5xl font-black tracking-tight text-slate-900 dark:text-white leading-tight max-w-2xl">
          Turn Your Resume Into a 3D Portfolio
        </h2>

        {/* Refractive Accent Underline Bar */}
        <div className="liquid-glass-accent-bar" />

        <p className="text-xs sm:text-sm max-w-xl mx-auto text-slate-700 dark:text-slate-300 font-medium leading-relaxed">
          Upload your resume and transform your experience, skills, and projects into a stunning interactive 3D website.
        </p>
      </div>

      {/* Drag & Drop Zone in Liquid Glass Card Slab */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`relative rounded-3xl p-6 sm:p-10 md:p-14 text-center transition-all duration-300 bg-white/65 dark:bg-slate-900/65 backdrop-blur-2xl border-[1.5px] border-white/80 dark:border-white/10 shadow-[0_16px_40px_-12px_rgba(120,90,50,0.08)] ${
          isDragging
            ? 'scale-[0.99] ring-2 ring-amber-400/50'
            : 'hover:scale-[1.005]'
        } ${isProcessing ? 'pointer-events-none opacity-90' : ''}`}
      >
        {isProcessing ? (
          <div className="flex flex-col items-center justify-center space-y-4 py-8">
            <div className="relative w-16 h-16">
              <div className="absolute inset-0 rounded-full liquid-glass-inset" />
              <div className="absolute inset-0 rounded-full border-4 border-amber-500 border-t-transparent animate-spin" />
              <div className="absolute inset-2 rounded-full bg-white dark:bg-slate-800 shadow-sm flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-amber-500 animate-pulse" />
              </div>
            </div>
            <p className="text-base font-bold text-slate-900 dark:text-slate-100">{progressStatus}</p>
            {providerUsed && (
              <p className="text-xs text-amber-600 dark:text-amber-400 font-mono">Gateway: {providerUsed}</p>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center space-y-5">
            {/* Circular Liquid Glass Upload Icon Button */}
            <div
              className="w-16 h-16 rounded-full bg-white dark:bg-slate-800 border border-white/90 dark:border-white/10 shadow-md flex items-center justify-center text-slate-800 dark:text-white"
            >
              <UploadCloud className="w-8 h-8 text-amber-500" />
            </div>

            <div className="space-y-1.5">
              <p className="text-lg font-black text-slate-900 dark:text-slate-100">
                Drag & drop your resume file here
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                Supports PDF, DOCX, and TXT files (up to 15MB)
              </p>
            </div>

            {!isAuthenticated && (
              <div className="flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-900 dark:text-amber-200 text-xs font-semibold shadow-xs">
                <Lock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 flex-shrink-0" />
                <span>Sign in required to upload or generate a 3D website</span>
                <button
                  type="button"
                  onClick={() => onRequireAuth?.('Please sign in to upload your resume or generate your 3D portfolio.')}
                  className="ml-2 px-3 py-1 rounded-full bg-[#1c1f24] hover:bg-black text-white text-[11px] font-bold transition cursor-pointer"
                >
                  Sign In
                </button>
              </div>
            )}

            <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 sm:gap-3 pt-2 w-full max-w-md">
              <label
                onClick={(e) => {
                  if (!isAuthenticated) {
                    e.preventDefault();
                    onRequireAuth?.('Please sign in to upload your resume and generate your 3D portfolio.');
                  }
                }}
                className="w-full sm:w-auto px-6 sm:px-7 py-3 min-h-[44px] rounded-full bg-[#1c1f24] hover:bg-black text-white font-bold text-xs shadow-md transition transform hover:-translate-y-0.5 cursor-pointer flex items-center justify-center text-center"
              >
                <span>Browse From Computer</span>
                <input
                  type="file"
                  accept=".pdf,.docx,.txt,.doc"
                  onChange={handleFileInput}
                  className="hidden"
                />
              </label>

              <span className="text-xs font-semibold text-slate-400 dark:text-slate-500">or</span>

              <button
                type="button"
                onClick={processSampleResume}
                className="w-full sm:w-auto px-6 py-3 min-h-[44px] rounded-full bg-gradient-to-r from-[#fef3c7] via-[#fde68a] to-[#fcd34d] text-amber-950 font-bold text-xs shadow-sm transition hover:scale-105 cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Zap className="w-3.5 h-3.5 text-amber-700" />
                <span>Try Sample Resume</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Error Message */}
      {error && (
        <div className="p-4 rounded-2xl liquid-glass-inset border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-rose-500 flex-shrink-0" />
          <span className="font-semibold">{error}</span>
        </div>
      )}

      {/* Feature Highlights Bar in Liquid Glass Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
        <div className="liquid-glass-card-sm p-4 rounded-2xl flex items-center gap-3">
          <div className="w-8 h-8 rounded-full liquid-glass-btn flex items-center justify-center flex-shrink-0 text-slate-800 dark:text-white">
            <FileText className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          </div>
          <div className="text-left">
            <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">Accurate Academics</h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Degrees, GPAs, institutions parsed</p>
          </div>
        </div>

        <div className="liquid-glass-card-sm p-4 rounded-2xl flex items-center gap-3">
          <div className="w-8 h-8 rounded-full liquid-glass-btn flex items-center justify-center flex-shrink-0 text-slate-800 dark:text-white">
            <Sparkles className="w-4 h-4 text-purple-600 dark:text-purple-400" />
          </div>
          <div className="text-left">
            <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">Full Project Metrics</h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Repo links, stacks & highlights</p>
          </div>
        </div>

        <div className="liquid-glass-card-sm p-4 rounded-2xl flex items-center gap-3">
          <div className="w-8 h-8 rounded-full liquid-glass-btn flex items-center justify-center flex-shrink-0 text-slate-800 dark:text-white">
            <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="text-left">
            <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">Local Machine Sync</h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Writes full code to your disk</p>
          </div>
        </div>
      </div>
    </div>
  );
};
