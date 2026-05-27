import { useState, useEffect } from "react";
import { Exam, Preferences, StudyPlan, StudySession } from "./types";
import ExamsSection from "./components/ExamsSection";
import StudyArchitect from "./components/StudyArchitect";
import FocusTimer from "./components/FocusTimer";
import {
  Sparkles,
  BookOpen,
  Calendar,
  Clock,
  Award,
  Flame,
  UserCheck,
  Zap,
  CheckCircle,
  Copy,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  Send,
  Coffee,
  Database
} from "lucide-react";

export default function App() {
  const [activeTab, setActiveTab] = useState<"exams" | "planner" | "timer" | "premium">("exams");

  // State initialization with localStorage fallback
  const [exams, setExams] = useState<Exam[]>(() => {
    const saved = localStorage.getItem("study_exams");
    return saved ? JSON.parse(saved) : [
      {
        id: "1",
        subject: "AP World History",
        examDate: "2026-06-15",
        targetGrade: "A",
        importance: "high",
        currentLevel: "weak",
      },
      {
        id: "2",
        subject: "Physics Mechanics",
        examDate: "2026-06-20",
        targetGrade: "A-",
        importance: "medium",
        currentLevel: "average",
      }
    ];
  });

  const [strengthsWeaknesses, setStrengthsWeaknesses] = useState<string>(() => {
    return localStorage.getItem("study_strengths_weaknesses") || "Get distracted every 20 mins. Struggles on calculus derivations. Great at visualizing maps.";
  });

  const [preferences, setPreferences] = useState<Preferences>(() => {
    const saved = localStorage.getItem("study_prefs");
    return saved ? JSON.parse(saved) : {
      dailyAvailableHours: 3,
      sessionDuration: 25,
      studyStartTime: "16:00",
      techniqueStyle: "pomodoro",
    };
  });

  const [studyPlan, setStudyPlan] = useState<StudyPlan | null>(() => {
    const saved = localStorage.getItem("study_plan");
    return saved ? JSON.parse(saved) : null;
  });

  const [completedSessions, setCompletedSessions] = useState<string[]>(() => {
    const saved = localStorage.getItem("study_completed_sessions");
    return saved ? JSON.parse(saved) : [];
  });

  const [selectedFocusSession, setSelectedFocusSession] = useState<StudySession | null>(null);

  // Revenue/Coaching form state
  const [coachContacted, setCoachContacted] = useState(false);
  const [coachName, setCoachName] = useState("");
  const [coachTheme, setCoachTheme] = useState("Procrastination habit breaking");
  const [upgradeSuccess, setUpgradeSuccess] = useState(false);

  // Save changes to localStorage on state tick
  useEffect(() => {
    localStorage.setItem("study_exams", JSON.stringify(exams));
  }, [exams]);

  useEffect(() => {
    localStorage.setItem("study_strengths_weaknesses", strengthsWeaknesses);
  }, [strengthsWeaknesses]);

  useEffect(() => {
    localStorage.setItem("study_prefs", JSON.stringify(preferences));
  }, [preferences]);

  useEffect(() => {
    localStorage.setItem("study_plan", JSON.stringify(studyPlan));
  }, [studyPlan]);

  useEffect(() => {
    localStorage.setItem("study_completed_sessions", JSON.stringify(completedSessions));
  }, [completedSessions]);

  // Dynamic user gamified metrics
  const completedCount = completedSessions.length;
  const loggedTotalFocusMinutes = completedCount * preferences.sessionDuration;
  const calculatedXP = completedCount * 12;
  const currentStreak = completedCount > 0 ? Math.ceil(completedCount / 2.5) : 0;

  // Level thresholds
  const determineLevel = (xp: number) => {
    if (xp < 50) return { title: "Focus Apprentice", rank: 1 };
    if (xp < 120) return { title: "Cognitive Alchemist", rank: 2 };
    return { title: "Spaced-Retrieval Guru", rank: 3 };
  };
  const currentLevelBadge = determineLevel(calculatedXP);

  // Completion interactions
  const handleToggleSessionCompletion = (dayIndex: string, sessionIndex: number, duration: number) => {
    const uniqueId = `${dayIndex}-${sessionIndex}`;
    setCompletedSessions((prev) => {
      if (prev.includes(uniqueId)) {
        return prev.filter((id) => id !== uniqueId);
      } else {
        return [...prev, uniqueId];
      }
    });
  };

  const handleSessionCompleteFromTimer = (id: string, duration: number) => {
    setCompletedSessions((prev) => {
      if (prev.includes(id)) {
        return prev;
      } else {
        return [...prev, id];
      }
    });
  };

  const handleSendSessionToFocusTimer = (session: StudySession) => {
    setSelectedFocusSession(session);
    setActiveTab("timer");
  };

  const handleAddAdhocActivity = (subject: string, topic: string, duration: number) => {
    // Treat adhoc logged session as an instant completed session to credit statistics
    const adhocId = `adhoc-${Date.now()}`;
    setCompletedSessions((prev) => [...prev, adhocId]);
  };

  // Export scheduler helpers
  const handleExportAsMarkdown = () => {
    if (!studyPlan) return;
    let md = `# AI Study Agenda - "${currentLevelBadge.title}" Planner\n\n`;
    studyPlan.dailySchedules.forEach((daySchedule) => {
      md += `## ${daySchedule.day} (Total: ${daySchedule.focusTimeTotal} mins)\n`;
      daySchedule.sessions.forEach((s) => {
        md += `- [ ] **${s.timeSlot}** | [${s.subject}] ${s.topic} (${s.duration} mins) - *Technique: ${s.technique}*\n`;
      });
      md += `\n`;
    });
    md += `## Tailored Study Tips\n`;
    studyPlan.tips.forEach((t, i) => {
      md += `${i + 1}. ${t}\n`;
    });

    navigator.clipboard.writeText(md);
    alert("Study plan exported as Markdown Agenda and copied to clipboard!");
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col justify-between" id="app-workspace">
      {/* Visual Navigation Header */}
      <header className="bg-white border-b border-slate-200 shrink-0 sticky top-0 z-50 px-4 py-3 shadow-3xs" id="app-nav-bar">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-650 p-2 rounded-xl text-white shadow-sm flex items-center justify-center">
              <Sparkles className="w-5 h-5 fill-indigo-200" id="header-logo" />
            </div>
            <div>
              <div className="flex items-baseline gap-2">
                <h1 className="text-xl font-bold text-slate-900 tracking-tight" id="header-title">AI Study Planner</h1>
                <span className="text-[10px] bg-indigo-50 border border-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-bold">PROTOTYPE</span>
              </div>
              <p className="text-xs text-slate-500 font-medium italic">"Study smarter, not longer."</p>
            </div>
          </div>

          {/* Real-time gamified metrics widget */}
          <div className="flex items-center gap-3 bg-slate-50 border border-slate-150 rounded-xl p-2.5 px-4" id="cognitive-metrics">
            <div className="flex items-center gap-1.5 border-r border-slate-200 pr-3.5">
              <Flame className="w-4 h-4 text-orange-600 animate-pulse fill-orange-200" />
              <div className="text-xs">
                <p className="text-[9px] uppercase font-bold text-slate-400 leading-none">Focus Streak</p>
                <p className="font-bold text-slate-800 leading-normal">{currentStreak} Days</p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 border-r border-slate-200 pr-3.5">
              <Clock className="w-4 h-4 text-indigo-600" />
              <div className="text-xs">
                <p className="text-[9px] uppercase font-bold text-slate-400 leading-none">Total Focused</p>
                <p className="font-bold text-slate-800 leading-normal">{loggedTotalFocusMinutes} Mins</p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <Award className="w-4 h-4 text-emerald-650" />
              <div className="text-xs">
                <p className="text-[9px] uppercase font-bold text-slate-400 leading-none">Mastery Level</p>
                <p className="font-bold text-slate-800 leading-none truncate max-w-[110px]">{currentLevelBadge.title}</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Primary Workspace Sections */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6" id="app-main-view">
        <div className="grid grid-cols-1 gap-6">
          
          {/* Workspace Tab Panel Switcher */}
          <div className="bg-slate-100 p-1.5 rounded-xl flex flex-wrap gap-1.5 max-w-fit" id="tabs-group">
            <button
              onClick={() => setActiveTab("exams")}
              className={`px-4 py-2 text-xs font-semibold rounded-lg flex items-center gap-2 transition-all cursor-pointer ${
                activeTab === "exams"
                  ? "bg-white text-indigo-700 shadow-sm"
                  : "text-slate-650 hover:text-slate-900"
              }`}
              id="tab-btn-exams"
            >
              <BookOpen className="w-4 h-4" />
              1. My Exams
            </button>
            <button
              onClick={() => setActiveTab("planner")}
              className={`px-4 py-2 text-xs font-semibold rounded-lg flex items-center gap-2 transition-all cursor-pointer ${
                activeTab === "planner"
                  ? "bg-white text-indigo-700 shadow-sm"
                  : "text-slate-650 hover:text-slate-900"
              }`}
              id="tab-btn-planner"
            >
              <Calendar className="w-4 h-4" />
              2. Weekly Planner AI
            </button>
            <button
              onClick={() => setActiveTab("timer")}
              className={`px-4 py-2 text-xs font-semibold rounded-lg flex items-center gap-2 transition-all cursor-pointer ${
                activeTab === "timer"
                  ? "bg-white text-indigo-700 shadow-sm"
                  : "text-slate-650 hover:text-slate-900"
              }`}
              id="tab-btn-timer"
            >
              <Clock className="w-4 h-4" />
              3. Focus Timer & Coach
            </button>
            <button
              onClick={() => setActiveTab("premium")}
              className={`px-4 py-2 text-xs font-semibold rounded-lg flex items-center gap-2 transition-all cursor-pointer ${
                activeTab === "premium"
                  ? "bg-amber-600 text-white shadow-sm"
                  : "text-slate-650 hover:text-slate-900"
              }`}
              id="tab-btn-premium"
            >
              <Zap className="w-4 h-4" />
              4. Premium Masterclass
            </button>
          </div>

          {/* Actionable Content Window */}
          <div className="min-h-[450px]" id="tab-viewport">
            {activeTab === "exams" && (
              <ExamsSection
                exams={exams}
                onUpdateExams={setExams}
                strengthsWeaknesses={strengthsWeaknesses}
                onUpdateStrengthsWeaknesses={setStrengthsWeaknesses}
              />
            )}

            {activeTab === "planner" && (
              <div className="space-y-4">
                {studyPlan && (
                  <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center justify-between gap-4 shadow-3xs" id="quick-export-bar">
                    <div className="flex items-center gap-2 text-slate-600 text-xs">
                      <Database className="w-4 h-4 text-indigo-500" />
                      <span>Plan is sync'd. Ready to export or import directly to external note engines.</span>
                    </div>
                    <button
                      onClick={handleExportAsMarkdown}
                      className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                      id="btn-export-md"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      Export to Notion / Markdown
                    </button>
                  </div>
                )}
                <StudyArchitect
                  exams={exams}
                  preferences={preferences}
                  onChangePreferences={setPreferences}
                  studyPlan={studyPlan}
                  onSetStudyPlan={setStudyPlan}
                  completedSessions={completedSessions}
                  onToggleSession={handleToggleSessionCompletion}
                  onSendSessionToTimer={handleSendSessionToFocusTimer}
                />
              </div>
            )}

            {activeTab === "timer" && (
              <div className="space-y-4">
                {selectedFocusSession && (
                  <div className="bg-indigo-50 border border-indigo-150 rounded-xl p-3 flex items-center justify-between" id="active-session-loader">
                    <span className="text-xs text-indigo-800 font-semibold flex items-center gap-2">
                      <Zap className="w-4 h-4 text-indigo-600" />
                      Loaded study prompt block: <strong>{selectedFocusSession.subject}</strong> ({selectedFocusSession.topic})
                    </span>
                    <button
                      onClick={() => setSelectedFocusSession(null)}
                      className="text-xs text-indigo-600 hover:underline font-bold"
                    >
                      Clear Target
                    </button>
                  </div>
                )}
                <FocusTimer
                  currentSession={selectedFocusSession}
                  onSessionComplete={handleSessionCompleteFromTimer}
                  onAddAdhocActivity={handleAddAdhocActivity}
                />
              </div>
            )}

            {activeTab === "premium" && (
              <div className="space-y-6" id="premium-hub-section">
                {/* Premium Banner */}
                <div className="bg-indigo-950 text-white rounded-3xl p-8 relative overflow-hidden border border-slate-900 shadow-md">
                  <div className="absolute right-0 top-0 w-32 h-32 bg-indigo-500 opacity-20 rounded-full blur-3xl transform translate-x-12 -translate-y-12"></div>
                  <div className="max-w-2xl space-y-3">
                    <span className="px-3 py-1 bg-indigo-750 text-indigo-200 border border-indigo-700 text-[10px] tracking-wider uppercase font-extrabold rounded-full">
                      PREMIUM UNLOCKED FOR PREVIEW
                    </span>
                    <h2 className="text-2xl font-bold tracking-tight">Never Procrastinate Again. Get Cognitive Assurance.</h2>
                    <p className="text-sm text-indigo-200 leading-relaxed font-medium">
                      Procrastinators suffer 4x more stress during exam weeks. By matching you with human productivity experts, giving you advanced analytical schedule prediction models, and customized ambient neuro-music, you can earn back 11 hours of waste weekly.
                    </p>
                  </div>

                  <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4 text-slate-950">
                    {/* Concept Plan 1 */}
                    <div className="bg-white/95 rounded-2xl p-5 space-y-3 shadow-xs">
                      <span className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full font-bold">SOLO DRILLS</span>
                      <h4 className="font-bold text-sm text-slate-905">NeuroFocus Lite</h4>
                      <p className="text-xs text-slate-500">Perfect for secondary and high school standard test prep.</p>
                      <div className="text-xl font-bold text-slate-900">$4.99 <span className="text-xs font-normal text-slate-500">/mo</span></div>
                      <button
                        onClick={() => {
                          setUpgradeSuccess(true);
                          setTimeout(() => setUpgradeSuccess(false), 4500);
                        }}
                        className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg transition"
                      >
                        Start 7-Day Trial
                      </button>
                    </div>

                    {/* Concept Plan 2 */}
                    <div className="bg-white rounded-2xl p-5 space-y-3 shadow-sm border-2 border-indigo-600 relative">
                      <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 px-3 py-0.5 bg-indigo-600 text-white text-[9px] font-bold rounded-full uppercase tracking-widest">
                        RECOMMENDED
                      </div>
                      <span className="text-[10px] bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full font-bold">AI CO-PILOT</span>
                      <h4 className="font-bold text-sm text-slate-905">StudySmarter Pro Plus</h4>
                      <p className="text-xs text-slate-500">Unlimited AI scheduling, customized CBT coaching prompts, Notion sync.</p>
                      <div className="text-xl font-bold text-slate-900">$12.99 <span className="text-xs font-normal text-slate-500">/mo</span></div>
                      <button
                        onClick={() => {
                          setUpgradeSuccess(true);
                          setTimeout(() => setUpgradeSuccess(false), 4500);
                        }}
                        className="w-full py-2 bg-indigo-650 hover:bg-indigo-750 text-white text-xs font-semibold rounded-lg transition"
                      >
                        Upgrade to Pro Plus
                      </button>
                    </div>

                    {/* Concept Plan 3 */}
                    <div className="bg-white/95 rounded-2xl p-5 space-y-3 shadow-xs">
                      <span className="text-[10px] bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full font-bold">1:1 MATCHED</span>
                      <h4 className="font-bold text-sm text-slate-905">Frictionless Premium</h4>
                      <p className="text-xs text-slate-500">Includes two 30-min live tutoring sessions with expert ADHD coaches monthly.</p>
                      <div className="text-xl font-bold text-slate-900">$29.99 <span className="text-xs font-normal text-slate-500">/mo</span></div>
                      <button
                        onClick={() => {
                          setUpgradeSuccess(true);
                          setTimeout(() => setUpgradeSuccess(false), 4500);
                        }}
                        className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition"
                      >
                        Claim 1:1 Matching
                      </button>
                    </div>
                  </div>

                  {upgradeSuccess && (
                    <div className="mt-4 p-3 bg-emerald-600 border border-emerald-500 text-xs text-emerald-100 rounded-xl text-center font-bold animate-fadeIn">
                      🎉 Upgrade Mock Triggered successfully! You are exploring premium Study Hub benefits with unlimited AI timetables.
                    </div>
                  )}
                </div>

                {/* Coaching Partnerships Section */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Human coach matcher */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-3xs space-y-4">
                    <h3 className="font-semibold text-slate-850 text-sm flex items-center gap-2">
                      <UserCheck className="w-5 h-5 text-emerald-600" />
                      Coaching Partner Matching System
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Struggling with exam panic or systemic task avoidance? Our qualified coaching network teaches strategies for scheduling visual tasks and focusing continuously without visual noise.
                    </p>

                    <div className="space-y-3 pt-2 text-slate-700" id="coaching-matching-form">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase">Your Name</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Liam Smith"
                          className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg cursor-text"
                          value={coachName}
                          onChange={(e) => setCoachName(e.target.value)}
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase">Focus Obstacle</label>
                        <select
                          className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg"
                          value={coachTheme}
                          onChange={(e) => setCoachTheme(e.target.value)}
                        >
                          <option value="Procrastination habit breaking">Procrastination habit breaking</option>
                          <option value="Math/Physics severe subject anxiety">Math/Physics severe subject anxiety</option>
                          <option value="College prep schedule calibration">College prep schedule calibration</option>
                          <option value="ADHD student time mapping">ADHD student time mapping</option>
                        </select>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          if (!coachName) {
                            alert("Please enter your name to find a match.");
                            return;
                          }
                          setCoachContacted(true);
                        }}
                        className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition"
                      >
                        <Send className="w-3.5 h-3.5" />
                        Match Me With Coach
                      </button>

                      {coachContacted && (
                        <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-lg text-emerald-800 text-[11px] animate-fadeIn">
                          ✨ Wonderful! We matched <strong>{coachName}</strong> with Coach Rebecca (Adept at <em>"{coachTheme}"</em>). She will contact you shortly to plan your complimentary 15-minute diagnostic session.
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Anti-procrastination productivity tools integration details */}
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 flex flex-col justify-between">
                    <div>
                      <h3 className="font-semibold text-slate-800 text-sm flex items-center gap-2">
                        <ShieldCheck className="w-5 h-5 text-indigo-600" />
                        Premium Productivity Suite Integrations
                      </h3>
                      <p className="text-xs text-slate-650 leading-relaxed mt-2">
                        Your study schedules shouldn't live in isolation. Integrate into your existing workflow with official API integrations:
                      </p>

                      <ul className="space-y-3.5 mt-4">
                        <li className="flex items-center gap-3 text-xs text-slate-650">
                          <CheckCircle className="w-4 h-4 text-indigo-500 shrink-0" />
                          <span><strong>Google Calendar Sync:</strong> Add generated intervals to your main agenda with 1-click reminders.</span>
                        </li>
                        <li className="flex items-center gap-3 text-xs text-slate-650">
                          <CheckCircle className="w-4 h-4 text-indigo-500 shrink-0" />
                          <span><strong>Notion Database Injection:</strong> Turn task intervals into nested pages with templates and recall prompts.</span>
                        </li>
                        <li className="flex items-center gap-3 text-xs text-slate-650">
                          <CheckCircle className="w-4 h-4 text-indigo-500 shrink-0" />
                          <span><strong>Obsidian Markdown Export:</strong> Import spaced scheduling intervals straight to your local personal knowledge base vaults.</span>
                        </li>
                      </ul>
                    </div>

                    <div className="p-3.5 bg-indigo-50/50 rounded-xl border border-indigo-100/50 flex items-center justify-between text-xs mt-6">
                      <span className="text-indigo-900 font-semibold">Want api token keys?</span>
                      <a
                        href="#upgrade"
                        onClick={(e) => {
                          e.preventDefault();
                          alert("Premium API token keys are generated in your settings panel after upgrade.");
                        }}
                        className="text-indigo-600 hover:underline font-bold flex items-center gap-1"
                      >
                        Claim Key
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Inspirational Bottom Marquee Carousel Tip Ticker */}
      <footer className="bg-slate-100 border-t border-slate-200 py-3.5 px-4 text-center shrink-0" id="app-footer-ticker">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3 text-[11px] text-slate-600">
          <div className="flex items-center gap-2">
            <Coffee className="w-4 h-4 text-slate-500 shrink-0 animate-bounce" />
            <span className="font-semibold text-slate-700">STUDY SMART TIPS:</span>
            <span className="italic">"To overcome task resistance, commit to studying for only 120 seconds. Starting is the victory!"</span>
          </div>

          <div className="flex gap-4">
            <a href="#about" onClick={(e) => { e.preventDefault(); alert("AI Study Planner 'Study smarter, not longer'. Built with Antigravity AI Engine & Gemini 3.5 Flash Model."); }} className="hover:underline hover:text-indigo-600">About App</a>
            <span>•</span>
            <a href="#privacy" onClick={(e) => { e.preventDefault(); alert("Your data sits locally. No browser keys are stored."); }} className="hover:underline hover:text-indigo-600">Privacy & Terms</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
