import { useState } from "react";
import { Exam, Preferences, StudyPlan, StudySession } from "../types";
import { Sparkles, Calendar, Clock, BookOpen, CheckCircle, RotateCcw, AlertTriangle, ArrowRight, Lightbulb, CheckSquare, Target } from "lucide-react";

interface StudyArchitectProps {
  exams: Exam[];
  preferences: Preferences;
  onChangePreferences: (prefs: Preferences) => void;
  studyPlan: StudyPlan | null;
  onSetStudyPlan: (plan: StudyPlan | null) => void;
  completedSessions: string[];
  onToggleSession: (dayIndex: string, sessionIndex: number, duration: number) => void;
  onSendSessionToTimer: (session: StudySession) => void;
}

export default function StudyArchitect({
  exams,
  preferences,
  onChangePreferences,
  studyPlan,
  onSetStudyPlan,
  completedSessions,
  onToggleSession,
  onSendSessionToTimer,
}: StudyArchitectProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeDay, setActiveDay] = useState<string>("");

  const handleGeneratePlan = async () => {
    if (exams.length === 0) {
      setError("Please key in at least one exam/subject in the 'My Exams' tab before generating your plan.");
      return;
    }

    setLoading(true);
    setError(null);

    const checkTimeout = setTimeout(() => {
      // Just in case, reset loading if server hangs indefinitely
    }, 18000);

    try {
      const response = await fetch("/api/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          exams,
          strengthsWeaknesses: localStorage.getItem("study_strengths_weaknesses") || "",
          preferences,
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Failed to generate study plan from AI. Please try again.");
      }

      const plan: StudyPlan = await response.json();
      onSetStudyPlan(plan);
      if (plan.dailySchedules.length > 0) {
        setActiveDay(plan.dailySchedules[0].day);
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Something went wrong. Please confirm your API Key is stored.");
    } finally {
      clearTimeout(checkTimeout);
      setLoading(false);
    }
  };

  const handleResetPlan = () => {
    if (window.confirm("Are you sure you want to reset your generated weekly schedule? This will clear all calculated sessions.")) {
      onSetStudyPlan(null);
      setActiveDay("");
    }
  };

  const currentDaySchedule = studyPlan?.dailySchedules.find((d) => d.day === activeDay) || studyPlan?.dailySchedules[0];

  return (
    <div className="space-y-6" id="study-architect-component">
      {/* Parameters Panel */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs" id="preferences-card">
        <h3 className="font-semibold text-slate-800 text-sm mb-4 flex items-center gap-2">
          <Clock className="w-4 h-4 text-indigo-500" />
          Customize Your Velocity & Flow
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-slate-700" id="preferences-grid">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Daily Available Hours</label>
            <select
              className="w-full p-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
              value={preferences.dailyAvailableHours}
              onChange={(e) => onChangePreferences({ ...preferences, dailyAvailableHours: Number(e.target.value) })}
              id="select-pref-hours"
            >
              <option value={1}>1 Hour / day</option>
              <option value={2}>2 Hours / day</option>
              <option value={3}>3 Hours / day (Standard)</option>
              <option value={4}>4 Hours / day (High Gear)</option>
              <option value={5}>5 Hours / day (Exam Cram)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Session Duration</label>
            <select
              className="w-full p-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
              value={preferences.sessionDuration}
              onChange={(e) => onChangePreferences({ ...preferences, sessionDuration: Number(e.target.value) })}
              id="select-pref-duration"
            >
              <option value={20}>20m blocks</option>
              <option value={25}>25m blocks (Pomodoro style)</option>
              <option value={45}>45m blocks (Classical)</option>
              <option value={60}>60m blocks (Deep Work)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Primary Study Start Time</label>
            <input
              type="time"
              className="w-full p-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-indigo-500 cursor-text"
              value={preferences.studyStartTime}
              onChange={(e) => onChangePreferences({ ...preferences, studyStartTime: e.target.value })}
              id="input-pref-starttime"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Method Style</label>
            <select
              className="w-full p-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
              value={preferences.techniqueStyle}
              onChange={(e) => onChangePreferences({ ...preferences, techniqueStyle: e.target.value as any })}
              id="select-pref-style"
            >
              <option value="pomodoro">🍅 Pomodoro (Cycles of work/rest)</option>
              <option value="deepwork">🧠 Deep Work (Uninterrupted focus)</option>
              <option value="standard">⚡ Flexible (Standard Intervals)</option>
            </select>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
          <div className="text-xs text-slate-500">
            {exams.length === 0 ? (
              <span className="flex items-center gap-1.5 text-rose-600 font-medium">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                Add subjects in standard the "My Exams" tab first.
              </span>
            ) : (
              <span>Configured subjects: <strong>{exams.length} exams</strong> ready.</span>
            )}
          </div>
          <div className="flex gap-2">
            {studyPlan && (
              <button
                onClick={handleResetPlan}
                disabled={loading}
                className="px-3.5 py-2 text-xs font-semibold border border-slate-200 hover:border-slate-300 text-slate-600 hover:bg-slate-50 rounded-lg flex items-center gap-2 transition cursor-pointer"
                id="reset-plan-btn"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Plan
              </button>
            )}

            <button
              onClick={handleGeneratePlan}
              disabled={loading}
              className="px-5 py-2 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg flex items-center gap-2 shadow-xs transition cursor-pointer"
              id="generate-plan-btn"
            >
              <Sparkles className="w-4 h-4 text-white animate-pulse" />
              {loading ? "Generating Smart Timetable..." : studyPlan ? "Regenerate Plan with AI" : "Generate Study Timetable with AI"}
            </button>
          </div>
        </div>

        {error && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 font-medium flex items-center gap-2" id="planner-error">
            <AlertTriangle className="w-4 h-4" />
            {error}
          </div>
        )}
      </div>

      {/* AI Loader Experience */}
      {loading && (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-4 shadow-2xs" id="loading-experience">
          <div className="relative w-16 h-16 mx-auto">
            <div className="absolute inset-0 rounded-full border-4 border-indigo-100 animate-pulse"></div>
            <div className="absolute inset-0 rounded-full border-4 border-t-indigo-600 animate-spin"></div>
          </div>
          <div>
            <h4 className="font-semibold text-slate-800 text-md">AI Anti-Procrastination Engine Computing</h4>
            <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
              Analyzing your upcoming exam dates, subjects mastery, available slots, and personal psychological barriers to construct your procrastination-resistant blueprint...
            </p>
          </div>
          <div className="bg-indigo-50 rounded-xl p-3.5 max-w-lg mx-auto border border-indigo-100 text-left">
            <p className="text-xs text-indigo-800 leading-relaxed font-mono">
              <strong>🗃️ PRO TIP:</strong> Students study 44% more efficiently when dividing complex textbooks into 20-minute action-oriented search terms. Spacing prevents burn out!
            </p>
          </div>
        </div>
      )}

      {/* Main Schedule Visualized */}
      {studyPlan && !loading && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="timetable-display-grid">
          {/* Main Timetable View */}
          <div className="lg:col-span-2 space-y-4" id="timetable-left-column">
            {/* Week Tab Selectors */}
            <div className="flex border-b border-slate-100 -mx-1 scrollbar-none overflow-x-auto pb-1" id="days-tabs-bar">
              {studyPlan.dailySchedules.map((schedule) => {
                const totalSessionsComp = schedule.sessions.filter((_, idx) => completedSessions.includes(`${schedule.day}-${idx}`)).length;
                const isSelected = activeDay === schedule.day || (!activeDay && schedule === studyPlan.dailySchedules[0]);
                return (
                  <button
                    key={schedule.day}
                    onClick={() => setActiveDay(schedule.day)}
                    className={`px-4 py-2 text-xs font-semibold whitespace-nowrap transition cursor-pointer relative ${
                      isSelected ? "text-indigo-600 font-bold border-b-2 border-indigo-600" : "text-slate-500 hover:text-slate-800"
                    }`}
                    id={`tab-day-${schedule.day}`}
                  >
                    <span>{schedule.day}</span>
                    {totalSessionsComp > 0 && (
                      <span className="ml-1 px-1.5 py-0.2 text-[9px] bg-emerald-100 text-emerald-700 rounded-sm">
                        {totalSessionsComp}/{schedule.sessions.length}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Current Selected Day Timetable List */}
            {currentDaySchedule ? (
              <div className="space-y-3" id="timetable-sessions-list">
                <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    Focus slots for {currentDaySchedule.day}
                  </span>
                  <span>Total scheduled focus: <strong>{currentDaySchedule.focusTimeTotal} mins</strong></span>
                </div>

                {currentDaySchedule.sessions.map((session, index) => {
                  const uniqueId = `${currentDaySchedule.day}-${index}`;
                  const isCompleted = completedSessions.includes(uniqueId);

                  return (
                    <div
                      key={index}
                      className={`border rounded-xl p-4 transition-all flex items-start justify-between gap-4 ${
                        isCompleted
                          ? "bg-slate-50 border-slate-150 opacity-75"
                          : "bg-white border-slate-200 hover:border-slate-300"
                      }`}
                      id={`session-block-${uniqueId}`}
                    >
                      <div className="flex items-start gap-3">
                        {/* Checkbox */}
                        <button
                          onClick={() => onToggleSession(currentDaySchedule.day, index, session.duration)}
                          className="mt-1 transition shrink-0 cursor-pointer text-slate-400 hover:text-indigo-600"
                          title="Toggle completion"
                          id={`chk-session-${uniqueId}`}
                        >
                          <CheckSquare className={`w-5 h-5 ${isCompleted ? "text-indigo-600 fill-indigo-50" : "text-slate-300"}`} />
                        </button>

                        <div className="space-y-1">
                          <div className="flex items-center gap-2.5">
                            <span className="text-[11px] font-mono font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-sm">
                              {session.timeSlot}
                            </span>
                            <span className="text-xs font-medium text-slate-500">{session.duration} mins</span>
                          </div>

                          <h4 className={`text-sm font-semibold text-slate-800 ${isCompleted ? "line-through text-slate-400" : ""}`}>
                            {session.subject}
                          </h4>

                          <p className={`text-xs text-slate-600 ${isCompleted ? "text-slate-400" : ""}`}>
                            📋 Topic: <strong>{session.topic}</strong>
                          </p>

                          <div className="flex items-center gap-1 text-[10px] text-amber-700 bg-amber-50 border border-amber-100 px-2 py-0.5 rounded-sm mt-1.5 w-fit">
                            <Target className="w-3 h-3 text-amber-600" />
                            <span>Recommended style: <strong>{session.technique}</strong></span>
                          </div>
                        </div>
                      </div>

                      {/* Send to Timer Action */}
                      {!isCompleted && (
                        <button
                          onClick={() => onSendSessionToTimer({ ...session, id: uniqueId })}
                          className="px-3 py-1.5 text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-150 rounded-lg flex items-center gap-1 shrink-0 transition cursor-pointer"
                          title="Launch Pomodoro with this specific topic"
                          id={`timer-action-${uniqueId}`}
                        >
                          <span>Focus</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-6 text-slate-400">Select a day tab above to view the scheduled study slots.</div>
            )}
          </div>

          {/* Side panel: Coaching Insight & AI tips */}
          <div className="space-y-4" id="timetable-right-column">
            {/* Overview / Coach Speech */}
            <div className="bg-indigo-950 text-indigo-100 rounded-2xl p-5 border border-indigo-900 shadow-xs space-y-3" id="coach-overview-card">
              <div className="flex items-center gap-2 text-indigo-300">
                <Sparkles className="w-4 h-4 text-indigo-400 animate-bounce" />
                <span className="text-xs font-bold tracking-wider uppercase font-mono">Coach Intervention Blueprint</span>
              </div>
              <p className="text-xs leading-relaxed font-medium" id="coaching-overview-paragraph">
                {studyPlan.overview}
              </p>
            </div>

            {/* AI Custom Tips List */}
            <div className="bg-amber-50/50 border border-amber-200 rounded-2xl p-5" id="procrastination-hacks-card">
              <h4 className="font-semibold text-amber-900 text-xs uppercase tracking-wider mb-3 flex items-center gap-2.5">
                <Lightbulb className="w-4 h-4 text-amber-600 shrink-0" />
                Tailored Anti-Procrastination Hacks
              </h4>
              <ul className="space-y-3" id="procrastination-hacks-list">
                {studyPlan.tips.map((tip, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-xs text-amber-800 leading-normal" id={`hack-item-${idx}`}>
                    <span className="w-5 h-5 bg-amber-100 text-amber-700 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <p>{tip}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Static Welcome Card when no schedule exists yet */}
      {!studyPlan && !loading && (
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-8 text-center space-y-4 max-w-2xl mx-auto" id="welcome-architect-placeholder">
          <Calendar className="w-12 h-12 text-slate-400 mx-auto" />
          <div className="space-y-2">
            <h4 className="font-semibold text-slate-800 text-md">Your Weekly Planner is Empty</h4>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Ready to study smarter, not longer? Configure your target subjects and press the <strong>Generate Study Timetable</strong> button above. The AI will formulate an optimized, spaced-repetition program fitted to your goals.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
