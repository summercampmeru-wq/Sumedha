import { useState, useEffect, useRef } from "react";
import { StudySession } from "../types";
import { Play, Pause, RotateCcw, Flame, Sparkles, CheckSquare, Smile, HelpCircle, BookOpen, Clock, Zap } from "lucide-react";

interface FocusTimerProps {
  currentSession: StudySession | null;
  onSessionComplete: (id: string, duration: number) => void;
  onAddAdhocActivity: (subject: string, topic: string, duration: number) => void;
}

export default function FocusTimer({
  currentSession,
  onSessionComplete,
  onAddAdhocActivity,
}: FocusTimerProps) {
  // Timer state
  const [minutes, setMinutes] = useState(25);
  const [seconds, setSeconds] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [mode, setMode] = useState<"work" | "break">("work");
  const [initialDuration, setInitialDuration] = useState(25); // for progress calculation

  // Adhoc form state
  const [adhocSubject, setAdhocSubject] = useState("");
  const [adhocTopic, setAdhocTopic] = useState("");
  const [adhocDuration, setAdhocDuration] = useState(25);

  // Anti-procrastination Coach Buster Mode
  const [busterOpen, setBusterOpen] = useState(false);
  const [procrastinationReason, setProcrastinationReason] = useState("feeling overwhelmed");
  const [customReason, setCustomReason] = useState("");
  const [coachingData, setCoachingData] = useState<{ intervention: string; motivationText: string } | null>(null);
  const [coachingLoading, setCoachingLoading] = useState(false);

  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Sync with currentSession if passed from outside
  useEffect(() => {
    if (currentSession) {
      setMinutes(currentSession.duration);
      setSeconds(0);
      setInitialDuration(currentSession.duration);
      setIsActive(false);
      setMode("work");
    }
  }, [currentSession]);

  // Timer loop
  useEffect(() => {
    if (isActive) {
      intervalRef.current = setInterval(() => {
        if (seconds > 0) {
          setSeconds(seconds - 1);
        } else if (seconds === 0) {
          if (minutes === 0) {
            handleTimerFinish();
          } else {
            setMinutes(minutes - 1);
            setSeconds(59);
          }
        }
      }, 1000);
    } else if (!isActive && intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isActive, minutes, seconds]);

  const handleTimerFinish = () => {
    setIsActive(false);
    if (intervalRef.current) clearInterval(intervalRef.current);

    // Play visual flash/alert beep
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(520, audioCtx.currentTime); // C5 note
      gainNode.gain.setValueAtTime(0.5, audioCtx.currentTime);
      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 0.3);
    } catch (e) {
      console.log("Audio feedback not supported in this frame context.");
    }

    if (mode === "work") {
      // Mark current session complete
      if (currentSession) {
        onSessionComplete(currentSession.id, initialDuration);
      } else {
        // Complete an adhoc logged activity
        const sub = adhocSubject || "General study";
        const top = adhocTopic || "Spaced retrieval";
        onAddAdhocActivity(sub, top, initialDuration);
      }

      // Switch to a quick break!
      setMode("break");
      setMinutes(5);
      setSeconds(0);
      setInitialDuration(5);
    } else {
      // Switch back to work
      setMode("work");
      const duration = currentSession ? currentSession.duration : 25;
      setMinutes(duration);
      setSeconds(0);
      setInitialDuration(duration);
    }
  };

  const toggleTimer = () => {
    setIsActive(!isActive);
  };

  const resetTimer = () => {
    setIsActive(false);
    setMinutes(mode === "work" ? (currentSession ? currentSession.duration : 25) : 5);
    setSeconds(0);
  };

  // Call Gemini Procrastination Buster API
  const handleCoachingIntervention = async () => {
    setCoachingLoading(true);
    setCoachingData(null);
    try {
      const taskDescription = currentSession
        ? `${currentSession.subject} - ${currentSession.topic}`
        : `${adhocSubject || "unspecified subject"} - ${adhocTopic || "unspecified topic"}`;

      const res = await fetch("/api/coach-prompt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentTask: taskDescription,
          reason: customReason || procrastinationReason,
        }),
      });

      if (!res.ok) throw new Error("Coaching request failed.");
      const data = await res.json();
      setCoachingData(data);
    } catch (err) {
      console.error(err);
      setCoachingData({
        intervention: "Take just 2 minutes to open your workspace, select 1 sentence, and read it out loud. Just starting is the hardest part!",
        motivationText: "You don't need to finish it all right now. Be gentle with your mental bandwidth. Start small, build momentum.",
      });
    } finally {
      setCoachingLoading(false);
    }
  };

  const elapsedSeconds = (initialDuration * 60) - (minutes * 60 + seconds);
  const totalSeconds = initialDuration * 60;
  const progressPercent = Math.min(100, Math.max(0, (elapsedSeconds / totalSeconds) * 100));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="focus-timer-container">
      {/* Left 7 Columns: Active Counter & Control Dashboard */}
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs flex flex-col justify-between" id="timer-left-card">
        <div>
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-100">
            <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-indigo-600">
              <Zap className="w-3.5 h-3.5" />
              {mode === "work" ? "Deep Focus Segment" : "Recovery Break"}
            </span>

            {/* Quick Mode Toggle */}
            <div className="bg-slate-100 p-1.5 rounded-lg flex gap-1">
              <button
                onClick={() => {
                  setMode("work");
                  const dur = currentSession ? currentSession.duration : 25;
                  setMinutes(dur);
                  setSeconds(0);
                  setInitialDuration(dur);
                  setIsActive(false);
                }}
                className={`px-3 py-1 rounded-sm text-[10px] font-bold tracking-wide uppercase transition ${
                  mode === "work" ? "bg-white text-indigo-700 shadow-3xs" : "text-slate-600 hover:text-slate-900"
                }`}
                id="btn-switch-work"
              >
                Work
              </button>
              <button
                onClick={() => {
                  setMode("break");
                  setMinutes(5);
                  setSeconds(0);
                  setInitialDuration(5);
                  setIsActive(false);
                }}
                className={`px-3 py-1 rounded-sm text-[10px] font-bold tracking-wide uppercase transition ${
                  mode === "break" ? "bg-white text-emerald-700 shadow-3xs" : "text-slate-600 hover:text-slate-900"
                }`}
                id="btn-switch-break"
              >
                Break
              </button>
            </div>
          </div>

          {/* Current Focus Target display */}
          <div className="bg-slate-50 border border-slate-150 rounded-xl p-4 mb-6">
            <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Current Target Topic</p>
            {currentSession ? (
              <div className="mt-1">
                <h4 className="font-semibold text-sm text-slate-800">{currentSession.subject}</h4>
                <p className="text-xs text-slate-600 font-medium">Topic: <span className="underline decoration-indigo-300">{currentSession.topic}</span></p>
                <div className="text-[10px] text-indigo-600 py-0.5 px-2 bg-indigo-50 border border-indigo-100 rounded-sm w-fit mt-2 font-medium">
                  🧪 Spaced recall Technique: {currentSession.technique}
                </div>
              </div>
            ) : (
              <div className="space-y-3 mt-1">
                <p className="text-xs text-slate-600 italic">No scheduled timetable session clicked. Target any customizable adhoc activity below:</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-800">
                  <input
                    type="text"
                    placeholder="Subject (e.g. Physics)"
                    className="p-1.5 text-xs bg-white border border-slate-200 rounded-md cursor-text"
                    value={adhocSubject}
                    onChange={(e) => setAdhocSubject(e.target.value)}
                    id="input-adhoc-subject"
                  />
                  <input
                    type="text"
                    placeholder="Specific Activity (e.g. Solve limit calculus)"
                    className="p-1.5 text-xs bg-white border border-slate-200 rounded-md cursor-text"
                    value={adhocTopic}
                    onChange={(e) => setAdhocTopic(e.target.value)}
                    id="input-adhoc-topic"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Large Countdown Circular visualization */}
          <div className="flex flex-col items-center justify-center py-6 relative" id="countdown-circle-visual">
            <div className="relative w-48 h-48 flex items-center justify-center">
              {/* Circular SVG track progress */}
              <svg className="absolute inset-0 w-full h-full transform -rotate-90">
                <circle
                  cx="96"
                  cy="96"
                  r="88"
                  className="stroke-slate-100 fill-transparent"
                  strokeWidth="8"
                />
                <circle
                  cx="96"
                  cy="96"
                  r="88"
                  className={`fill-transparent transition-all duration-1000 ${
                    mode === "work" ? "stroke-indigo-600" : "stroke-emerald-500"
                  }`}
                  strokeWidth="8"
                  strokeDasharray={2 * Math.PI * 88}
                  strokeDashoffset={2 * Math.PI * 88 * (1 - progressPercent / 100)}
                />
              </svg>

              {/* Number Display */}
              <div className="text-center z-10">
                <span className="text-5xl font-mono font-bold tracking-tight text-slate-800" id="timer-numbers">
                  {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
                </span>
                <p className="text-[10px] uppercase font-bold text-slate-400 mt-1.5 tracking-widest">{mode}</p>
              </div>
            </div>

            {/* Micro Timer Controls */}
            <div className="flex items-center gap-4 mt-6">
              <button
                onClick={resetTimer}
                className="p-2.5 rounded-full border border-slate-200 hover:border-slate-300 text-slate-600 bg-white hover:bg-slate-50 shadow-3xs transition cursor-pointer"
                title="Reset timer"
                id="btn-timer-reset"
              >
                <RotateCcw className="w-5 h-5" />
              </button>

              <button
                onClick={toggleTimer}
                className={`p-4 rounded-full text-white shadow-md transform active:scale-95 transition cursor-pointer ${
                  isActive
                    ? "bg-slate-700 hover:bg-slate-800"
                    : mode === "work"
                    ? "bg-indigo-600 hover:bg-indigo-700"
                    : "bg-emerald-600 hover:bg-emerald-700"
                }`}
                title={isActive ? "Pause" : "Start Focus"}
                id="btn-timer-toggle"
              >
                {isActive ? <Pause className="w-6 h-6 fill-white" /> : <Play className="w-6 h-6 fill-white ml-0.5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Procrastination Emergency Trigger Button */}
        {mode === "work" && (
          <div className="border-t border-slate-100 pt-5 mt-6 flex justify-center">
            <button
              onClick={() => {
                setBusterOpen(!busterOpen);
                if (!busterOpen) {
                  setCoachingData(null);
                }
              }}
              className="px-5 py-2.5 bg-rose-50 border border-rose-200 hover:bg-rose-100/70 text-rose-700 rounded-xl font-semibold text-xs flex items-center gap-2 transition cursor-pointer"
              id="buster-trigger-btn"
            >
              <Flame className="w-4 h-4 text-rose-500 animate-pulse" />
              I'm Procrastinating! / Struggling to Start
            </button>
          </div>
        )}
      </div>

      {/* Right 5 Columns: Emergency Coach Intervention Drawer (Buster Mode) */}
      <div className="lg:col-span-5 flex flex-col justify-between" id="timer-right-card">
        {busterOpen ? (
          <div className="bg-slate-900 text-white rounded-2xl p-6 h-full flex flex-col justify-between border border-slate-850 animate-fadeIn" id="buster-coaching-pannel">
            <div className="space-y-4">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
                <Sparkles className="w-5 h-5 text-indigo-400" />
                <h3 className="font-bold text-sm text-indigo-100">AI Anti-Procrastination Coach</h3>
              </div>

              <div className="space-y-3">
                <p className="text-xs text-slate-300">
                  Select why you are procrastinating, and our behavioral coach will prescribe an ultra-low friction 2-minute step to bypass mental defense blocks.
                </p>

                {/* Built-in choice selectors */}
                <div className="space-y-2">
                  <label className="block text-[10px] uppercase font-bold text-slate-400">What best describes the block?</label>
                  <div className="grid grid-cols-2 gap-2 text-[11px]" id="block-causes-grid">
                    {[
                      "feeling overwhelmed",
                      "afraid of failing/making mistakes",
                      "bored & unmotivated",
                      "tired & low energy",
                      "easily distracted",
                      "forgot where to start",
                    ].map((cause) => (
                      <button
                        key={cause}
                        type="button"
                        onClick={() => {
                          setProcrastinationReason(cause);
                          setCustomReason("");
                        }}
                        className={`p-2 rounded-lg text-left transition border cursor-pointer ${
                          procrastinationReason === cause && !customReason
                            ? "border-indigo-500 bg-indigo-950/40 text-indigo-200 font-semibold"
                            : "border-slate-800 bg-slate-850/30 text-slate-400 hover:text-slate-200 hover:bg-slate-850"
                        }`}
                        id={`btn-cause-${cause.replace("/", "-").replace(" ", "-")}`}
                      >
                        {cause}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-2">
                  <input
                    type="text"
                    placeholder="Or type custom feeling. e.g. Anxious about essay..."
                    className="w-full p-2 text-xs bg-slate-850 border border-slate-800 rounded-lg text-slate-200 cursor-text focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
                    value={customReason}
                    onChange={(e) => setCustomReason(e.target.value)}
                    id="input-custom-cause"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleCoachingIntervention}
                  disabled={coachingLoading}
                  className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer"
                  id="btn-sub-block-coach"
                >
                  <Flame className="w-3.5 h-3.5 fill-white" />
                  {coachingLoading ? "Formulating behavioral counter..." : "Prescribe 2-Minute Intervention"}
                </button>
              </div>

              {/* Dynamic Coaching output box */}
              {coachingData && (
                <div className="mt-4 p-4 bg-indigo-950/50 border border-indigo-900 rounded-xl space-y-2.5 animate-fadeIn" id="intervention-output">
                  <div className="flex items-center gap-1.5 text-indigo-300">
                    <Zap className="w-4 h-4 text-amber-400" />
                    <span className="text-[10px] font-bold uppercase tracking-wider">Your Instant Prescribed Micro-Habit</span>
                  </div>
                  <p className="text-xs text-slate-350 leading-relaxed italic border-l-2 border-indigo-400 pl-2.5">
                    "{coachingData.motivationText}"
                  </p>
                  <div className="bg-slate-850 p-3 rounded-lg border border-slate-800">
                    <p className="text-xs font-semibold text-amber-300">⚡ Immediate Action Step (Do this is for 2 minutes):</p>
                    <p className="text-xs text-white mt-1 leading-normal font-medium">{coachingData.intervention}</p>
                  </div>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-slate-800 mt-4 flex justify-between items-center text-[10px] text-slate-500">
              <span>Back to standard focus</span>
              <button
                onClick={() => setBusterOpen(false)}
                className="text-indigo-400 hover:text-indigo-300 underline cursor-pointer"
                id="close-buster-btn"
              >
                Close Coach
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 h-full flex flex-col justify-between" id="buster-coaching-ad">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Smile className="w-5 h-5 text-indigo-600" />
                <h4 className="font-semibold text-slate-800 text-sm">Anti-Procrastination Buddy</h4>
              </div>

              <p className="text-xs text-slate-600 leading-normal">
                Procrastination isn't a time-management problem; it's an <strong>emotional regulation</strong> barrier. When you struggle to sit down and study, click the emergency buster button below the clock.
              </p>

              <div className="space-y-3 pt-2">
                <div className="flex gap-2 text-xs text-slate-755 items-start">
                  <div className="bg-indigo-100 p-1 rounded-md text-indigo-600 mt-0.5 shrink-0">
                    <Flame className="w-3.5 h-3.5 fill-indigo-150" />
                  </div>
                  <div>
                    <h5 className="font-semibold text-slate-800">CBT Micro-Interventions</h5>
                    <p className="text-[11px] text-slate-500">Gemini suggests zero-friction micro-habits to safely dissolve anxiety cycles.</p>
                  </div>
                </div>

                <div className="flex gap-2 text-xs text-slate-755 items-start">
                  <div className="bg-indigo-100 p-1 rounded-md text-indigo-600 mt-0.5 shrink-0">
                    <CheckSquare className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <h5 className="font-semibold text-slate-800 font-medium">Bite-sized Dopamine Loops</h5>
                    <p className="text-[11px] text-slate-500">Each completed segment awards you experience points to maintain your overall rating.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-3 bg-indigo-50 border border-indigo-100 rounded-xl mt-6 text-indigo-800 text-[11px] flex gap-2 items-start leading-normal">
              <Clock className="w-4 h-4 text-indigo-600 mt-0.5 shrink-0" />
              <p>
                <strong>Study Smarter, Not Longer.</strong> We balance cycles with 5-minute cognitive resets. Feel free to use the ad-hoc logger if you have a quick study query.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
