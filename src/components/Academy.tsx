import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BookOpen, 
  Play, 
  CheckCircle2, 
  Trophy, 
  ChevronRight, 
  Clock, 
  GraduationCap,
  Brain,
  Video,
  Award,
  ArrowRight,
  ArrowUpRight,
  TrendingUp,
  ShieldAlert,
  Activity,
  BarChart2
} from 'lucide-react';
import { AcademyModule, Quiz } from '../types';
import { cn } from '../lib/utils';
import { LOADING_TEXTS, ACADEMY_DEFAULT_DURATION, ACADEMY_DEFAULT_QUIZ_COUNT, ACADEMY_LEVEL_TABS } from '../constants';
import { apiClient } from '../services/apiClient';

export function AcademyScreen({ onNavigate }: { onNavigate?: (screen: string) => void }) {
  const [modules, setModules] = useState<AcademyModule[]>([]);
  const [progress, setProgress] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedModule, setSelectedModule] = useState<AcademyModule | null>(null);
  const [showQuiz, setShowQuiz] = useState(false);
  const [quizScore, setQuizScore] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<'ALL' | 'Beginner' | 'Intermediate' | 'Advanced'>('ALL');

  useEffect(() => {
    const initAcademy = async () => {
      try {
        const [modulesRes, progressRes] = await Promise.all([
          apiClient.getAcademyModules(),
          apiClient.getAcademyProgress()
        ]);
        
        if (modulesRes.data) setModules(modulesRes.data);
        if (progressRes.data) setProgress(progressRes.data);
        
        if (modulesRes.error) {
          console.error('Failed to load modules:', modulesRes.error);
        }
      } catch (err) {
        console.error('Academy initialization error:', err);
      } finally {
        setLoading(false);
      }
    };
    initAcademy();
  }, []);

  const filteredModules = activeTab === 'ALL' ? modules : modules.filter(m => m.level === activeTab);

  const startQuiz = () => {
    setShowQuiz(true);
    setQuizScore(null);
  };

  const submitQuiz = async () => {
    if (!selectedModule) return;
    
    // Calculate mock score
    const score = Math.floor(Math.random() * 21) + 80; // 80-100%
    setQuizScore(score);
    
    // Save progress to backend
    await apiClient.completeModule(selectedModule.id, score);
    
    // Update local state
    if (!progress.includes(selectedModule.id)) {
      setProgress([...progress, selectedModule.id]);
    }
  };

  if (loading) {
    return (
      <div className="p-8 text-center flex flex-col items-center gap-4">
        <Activity className="w-8 h-8 animate-spin text-primary" />
        <span className="font-mono text-xs text-on-surface-variant uppercase tracking-widest">{LOADING_TEXTS.academy}</span>
      </div>
    );
  }

  if (selectedModule) {
    return (
      <motion.div 
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        className="min-h-screen bg-background pb-32"
      >
        <header className="fixed top-0 left-0 w-full z-50 p-4 border-b border-outline/20 bg-background/80 backdrop-blur-3xl flex items-center gap-4">
           <button onClick={() => { setSelectedModule(null); setShowQuiz(false); setQuizScore(null); }} className="p-2 bg-surface-container rounded-xl border border-outline/20">
              <ArrowRight className="w-5 h-5 rotate-180" />
           </button>
           <h2 className="font-bold tracking-tight truncate flex-1">{selectedModule.title}</h2>
        </header>

        <main className="pt-20 px-4 space-y-8">
           {/* YouTube Integration with Fallback */}
           <div className="space-y-4">
              <div className="aspect-video w-full rounded-3xl overflow-hidden border border-outline/30 bg-black relative group shadow-[0_0_50px_rgba(0,0,0,0.5)]">
                 <iframe 
                   className="w-full h-full"
                   src={selectedModule.videoUrl?.replace('youtube.com', 'youtube-nocookie.com') || ''}
                   title="Learning Session"
                   frameBorder="0"
                   allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
                   allowFullScreen
                 ></iframe>
              </div>
              
              <div className="flex items-center justify-between px-2">
                 <div className="flex flex-col">
                    <span className="text-[10px] font-mono text-on-surface-variant uppercase tracking-widest font-bold">Having trouble?</span>
                    <span className="text-[8px] font-mono text-on-surface-variant/60 uppercase">Some videos may have embed restrictions</span>
                 </div>
                 <a 
                   href={selectedModule.videoUrl?.replace('embed/', 'watch?v=') || ''}
                   target="_blank"
                   rel="noopener noreferrer"
                   className="px-4 py-2 bg-surface-container border border-outline/20 rounded-xl text-[10px] font-mono font-black text-primary uppercase tracking-widest flex items-center gap-2 hover:bg-surface-container-high transition-all active:scale-95"
                 >
                    Watch on YouTube <ArrowUpRight className="w-3.5 h-3.5" />
                 </a>
              </div>
           </div>

           <section className="space-y-4">
              <div className="flex justify-between items-center">
                 <span className={cn(
                   "text-[10px] font-mono font-black border px-2 py-0.5 rounded uppercase tracking-widest",
                   selectedModule.level === 'Beginner' ? "border-primary/40 text-primary" : 
                   selectedModule.level === 'Intermediate' ? "border-[#FF9500]/40 text-[#FF9500]" : "border-[#FF00FF]/40 text-[#FF00FF]"
                 )}>
                   {selectedModule.level} Level
                 </span>
                 <div className="flex items-center gap-1.5 font-mono text-[9px] text-on-surface-variant font-bold uppercase tracking-widest">
                    <Clock className="w-3 h-3" /> {ACADEMY_DEFAULT_DURATION}
                 </div>
              </div>
              <p className="text-xs leading-relaxed text-on-surface-variant font-medium">
                 {selectedModule.description}
              </p>
           </section>

           {!showQuiz ? (
             <button 
               onClick={startQuiz}
               className="w-full py-4 bg-primary text-black font-mono font-black uppercase tracking-[0.2em] rounded-2xl glow-green hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3"
             >
                <Brain className="w-5 h-5" /> TAKE TOPIC QUIZ
             </button>
           ) : (
             <motion.div 
               initial={{ opacity: 0, y: 10 }}
               animate={{ opacity: 1, y: 0 }}
               className="card-surface p-6 space-y-6 border-primary/20 bg-surface-container-low/50"
             >
                <div className="flex justify-between items-center">
                   <h4 className="font-bold flex items-center gap-2">
                      <Award className="w-5 h-5 text-[#FF9500]" /> Proficiency Test
                   </h4>
                   <span className="text-[10px] font-mono font-black text-on-surface-variant opacity-50 uppercase tracking-widest">{ACADEMY_DEFAULT_QUIZ_COUNT}</span>
                </div>

                <div className="space-y-6">
                   {selectedModule.quizzes.map((q, i) => (
                      <div key={q.id} className="space-y-3">
                         <p className="text-xs font-bold leading-relaxed">{i+1}. {q.question}</p>
                         <div className="grid grid-cols-1 gap-2">
                            {q.options.map((opt, optIdx) => (
                               <button 
                                 key={optIdx}
                                 onClick={submitQuiz}
                                 className="p-3 bg-surface-container rounded-xl border border-outline/20 text-left text-[11px] font-medium hover:border-primary/50 transition-colors"
                               >
                                  {opt}
                               </button>
                            ))}
                         </div>
                      </div>
                   ))}
                </div>

                {quizScore !== null ? (
                   <div className="p-4 bg-primary/10 border border-primary/20 rounded-xl text-center space-y-2">
                      <p className="text-[10px] font-mono font-black text-primary uppercase tracking-[0.3em]">Knowledge Quotient Unlocked</p>
                      <div className="text-3xl font-black font-mono text-primary">{quizScore}%</div>
                      <p className="text-[8px] font-mono text-on-surface-variant uppercase mt-1">XP Earned: +250</p>
                   </div>
                ) : (
                  <button 
                    onClick={submitQuiz}
                    className="w-full py-4 bg-surface-bright text-on-surface font-mono font-black uppercase tracking-widest rounded-2xl border border-outline/30"
                  >
                     SUBMIT ANSWERS
                  </button>
                )}
             </motion.div>
           )}
        </main>
      </motion.div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="pb-32 pt-4 px-4 min-h-screen"
    >
      <header className="flex justify-between items-center mb-8">
        <div className="flex flex-col">
          <h1 className="text-2xl font-bold tracking-tighter">Trading Academy</h1>
          <span className="text-[10px] font-mono text-primary uppercase tracking-widest font-bold">Neural Education System</span>
        </div>
        <div onClick={() => onNavigate?.('LEADERBOARD')} className="p-2.5 bg-surface-container rounded-xl border border-outline/20 relative cursor-pointer active:scale-95 transition-transform">
          <div className="absolute -top-1 -right-1 w-3 h-3 bg-primary rounded-full border-2 border-background animate-pulse" />
          <Trophy className="w-4 h-4 text-[#FF9500]" />
        </div>
      </header>

      {/* Tabs */}
      <section className="flex gap-2 overflow-x-auto no-scrollbar pb-6">
        {ACADEMY_LEVEL_TABS.map(t => (
          <button
            key={t}
            onClick={() => setActiveTab(t)}
            className={cn(
              "px-4 py-2 rounded-xl font-mono text-[9px] font-bold uppercase tracking-[0.2em] transition-all border shrink-0",
              activeTab === t ? "bg-primary text-black border-primary glow-green" : "bg-surface-container-low text-on-surface-variant border-outline/20"
            )}
          >
            {t}
          </button>
        ))}
      </section>

      {/* Grid of Content */}
      <section className="grid grid-cols-1 gap-4">
        {filteredModules.map((module) => (
          <motion.div 
            layout
            key={module.id}
            onClick={() => setSelectedModule(module)}
            className="card-surface p-5 flex gap-5 bg-surface-container-low/40 border-outline/10 hover:border-primary/30 transition-all cursor-pointer group"
          >
            <div className="w-16 h-16 rounded-2xl bg-surface-container border border-outline/20 flex flex-col items-center justify-center shrink-0 group-hover:scale-105 transition-transform overflow-hidden relative">
               <div className={cn(
                  "absolute inset-0 opacity-10",
                  module.level === 'Beginner' ? "bg-primary" : 
                  module.level === 'Intermediate' ? "bg-[#FF9500]" : "bg-[#FF00FF]"
               )} />
               {progress.includes(module.id) ? (
                 <CheckCircle2 className="w-8 h-8 text-primary glow-green" />
               ) : (
                 <>
                   {module.level === 'Beginner' ? <GraduationCap className="w-7 h-7 text-primary" /> : 
                    module.level === 'Intermediate' ? <BarChart2 className="w-7 h-7 text-[#FF9500]" /> : 
                    <ShieldAlert className="w-7 h-7 text-[#FF00FF]" />}
                 </>
               )}
            </div>
            <div className="flex-1 space-y-2">
               <div className="flex justify-between items-start">
                  <h3 className="font-bold text-sm tracking-tight leading-tight group-hover:text-primary transition-colors">{module.title}</h3>
               </div>
               <p className="text-[10px] leading-relaxed text-on-surface-variant/70 line-clamp-2">
                  {module.description}
               </p>
               <div className="flex items-center gap-3 pt-1">
                  <div className="flex items-center gap-1 text-[8px] font-mono font-bold text-primary uppercase tracking-widest">
                     <Play className="w-2.5 h-2.5" /> Start Lesson
                  </div>
                  <div className="flex items-center gap-1 text-[8px] font-mono font-bold text-on-surface-variant uppercase tracking-widest">
                     <Clock className="w-2.5 h-2.5" /> {module.quizzes.length} Quizzes
                  </div>
               </div>
            </div>
          </motion.div>
        ))}
      </section>

      {/* Daily Challenge */}
      <section className="mt-10 card-surface p-6 bg-[#FF9500]/5 border-[#FF9500]/20 relative overflow-hidden">
         <div className="absolute top-0 right-0 p-4 opacity-10">
            <Trophy className="w-16 h-16" />
         </div>
         <h4 className="text-[10px] font-mono font-black text-[#FF9500] uppercase tracking-[0.4em] mb-3">Daily Brain Hack</h4>
         <p className="text-xs font-bold leading-relaxed mb-4">Participate in today's rapid-fire trading quiz and climb the leaderboard.</p>
         <button 
           onClick={() => onNavigate?.('LEADERBOARD')}
           className="px-6 py-2 bg-[#FF9500] text-black font-mono font-black text-[9px] uppercase tracking-widest rounded-lg flex items-center gap-2 group active:scale-95 transition-transform"
         >
            GO TO ARENA <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
         </button>
      </section>
    </motion.div>
  );
}
