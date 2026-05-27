import { useState, FormEvent } from "react";
import { Exam, ImportanceLevel, StudentLevel } from "../types";
import { Plus, Trash2, Calendar, Target, Award, AlertCircle, Sparkles, BookOpen } from "lucide-react";

interface ExamsSectionProps {
  exams: Exam[];
  onUpdateExams: (exams: Exam[]) => void;
  strengthsWeaknesses: string;
  onUpdateStrengthsWeaknesses: (text: string) => void;
}

export default function ExamsSection({
  exams,
  onUpdateExams,
  strengthsWeaknesses,
  onUpdateStrengthsWeaknesses,
}: ExamsSectionProps) {
  const [subject, setSubject] = useState("");
  const [examDate, setExamDate] = useState("");
  const [targetGrade, setTargetGrade] = useState("A");
  const [importance, setImportance] = useState<ImportanceLevel>("medium");
  const [currentLevel, setCurrentLevel] = useState<StudentLevel>("average");

  const [isAdding, setIsAdding] = useState(false);

  const handleAddExam = (e: FormEvent) => {
    e.preventDefault();
    if (!subject || !examDate) return;

    const newExam: Exam = {
      id: crypto.randomUUID(),
      subject,
      examDate,
      targetGrade,
      importance,
      currentLevel,
    };

    onUpdateExams([...exams, newExam]);
    setSubject("");
    setExamDate("");
    setTargetGrade("A");
    setImportance("medium");
    setCurrentLevel("average");
    setIsAdding(false);
  };

  const handleRemoveExam = (id: string) => {
    onUpdateExams(exams.filter((exam) => exam.id !== id));
  };

  return (
    <div className="space-y-6" id="exams-section-container">
      {/* Dynamic Header */}
      <div className="bg-slate-50 border border-slate-100 rounded-2xl p-6" id="exams-intro-card">
        <div className="flex items-start gap-4">
          <div className="bg-indigo-100 p-2.5 rounded-xl text-indigo-600 mt-1">
            <BookOpen className="w-6 h-6" id="icon-book-open" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-slate-800" id="exams-intro-title">Your Academic Blueprint</h3>
            <p className="text-sm text-slate-600 mt-1" id="exams-intro-desc">
              Define your upcoming exams, target outcomes, and psychological barriers. Our AI uses this information to prioritize subjects and construct a schedule to defeat procrastination.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="exams-layout-grid">
        {/* Left Column: Strengths / Weaknesses */}
        <div className="lg:col-span-1 bg-white border border-slate-200 rounded-2xl p-6 shadow-xs flex flex-col justify-between" id="strengths-weaknesses-card">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-5 h-5 text-indigo-500" />
              <h3 className="font-semibold text-slate-850 text-md">Strengths & Barriers</h3>
            </div>
            <p className="text-xs text-slate-600 mb-3 leading-relaxed">
              Describe how you study best and what makes you procrastinate (e.g., "weak at Calculus formulas", "easily distracted by social media", "prefer active learning like quizzes over textbooks").
            </p>
            <textarea
              className="w-full h-48 p-3.5 text-sm text-slate-800 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-indigo-500 cursor-text resize-none transition"
              placeholder="e.g. Easily distracted by phone after 15 mins. Struggles to start biology essays. Great at visual diagrams and recalling ideas when explaining them to friends..."
              value={strengthsWeaknesses}
              onChange={(e) => onUpdateStrengthsWeaknesses(e.target.value)}
              id="strengths-weaknesses-textarea"
            />
          </div>
          <div className="mt-4 p-3 bg-amber-50 rounded-xl border border-amber-100 flex items-start gap-3">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <p className="text-xs text-amber-800 leading-normal">
              <strong>Tip:</strong> The more honest you are about your procrastination triggers, the better study techniques the AI will prescribe.
            </p>
          </div>
        </div>

        {/* Right Columns: Exam list & Add exam button */}
        <div className="lg:col-span-2 space-y-4" id="exams-list-column">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <h3 className="font-semibold text-slate-850 text-md">Target Subjects & Exams</h3>
            <button
              onClick={() => setIsAdding(!isAdding)}
              className="px-3.5 py-1.5 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
              id="add-exam-toggle-btn"
            >
              <Plus className="w-4 h-4" />
              {isAdding ? "Cancel" : "Add Subject"}
            </button>
          </div>

          {/* Add Exam Form Drawer */}
          {isAdding && (
            <form onSubmit={handleAddExam} className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4 animate-fadeIn" id="add-exam-form">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Subject/Exam Name</label>
                  <input
                    type="text"
                    required
                    className="w-full p-2.5 text-sm bg-white border border-slate-200 rounded-lg cursor-text focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                    placeholder="e.g. AP Calculus AB"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    id="input-exam-subject"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Exam Date</label>
                  <input
                    type="date"
                    required
                    className="w-full p-2.5 text-sm bg-white border border-slate-200 rounded-lg cursor-text focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                    value={examDate}
                    onChange={(e) => setExamDate(e.target.value)}
                    id="input-exam-date"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Target Grade / Goal</label>
                  <input
                    type="text"
                    className="w-full p-2.5 text-sm bg-white border border-slate-200 rounded-lg cursor-text focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                    placeholder="e.g. Grade 5, A, 90%"
                    value={targetGrade}
                    onChange={(e) => setTargetGrade(e.target.value)}
                    id="input-exam-grade"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Exam Weight / Importance</label>
                  <select
                    className="w-full p-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                    value={importance}
                    onChange={(e) => setImportance(e.target.value as ImportanceLevel)}
                    id="select-exam-importance"
                  >
                    <option value="high">🔥 High Importance</option>
                    <option value="medium">⚡ Medium Importance</option>
                    <option value="low">🌱 Low Importance</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Current Mastery Level</label>
                  <select
                    className="w-full p-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                    value={currentLevel}
                    onChange={(e) => setCurrentLevel(e.target.value as StudentLevel)}
                    id="select-exam-level"
                  >
                    <option value="weak">🔴 Weak (Struggling with fundamentals)</option>
                    <option value="average">🟡 Average (Comfortable but lacks depth)</option>
                    <option value="strong">🟢 Strong (Looking for high scores)</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg cursor-pointer"
                  id="submit-add-exam-btn"
                >
                  Save Subject
                </button>
              </div>
            </form>
          )}

          {/* Exam Cards Grid */}
          {exams.length === 0 ? (
            <div className="bg-slate-100/50 border border-slate-200 border-dashed rounded-xl p-8 text-center" id="empty-exams-placeholder">
              <Calendar className="w-10 h-10 text-slate-400 mx-auto mb-3" />
              <p className="text-sm font-medium text-slate-600">No subjects configured yet.</p>
              <p className="text-xs text-slate-500 mt-1">Configure subjects to generate a structured weekly planner.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4" id="exams-cards">
              {exams.map((exam) => (
                <div key={exam.id} className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs hover:border-slate-300 transition-all flex flex-col justify-between" id={`exam-card-${exam.id}`}>
                  <div>
                    <div className="flex items-start justify-between">
                      <h4 className="font-semibold text-slate-800 text-sm truncate max-w-[80%]" id={`exam-title-${exam.id}`}>{exam.subject}</h4>
                      <button
                        onClick={() => handleRemoveExam(exam.id)}
                        className="text-slate-400 hover:text-red-500 p-1 rounded-sm hover:bg-slate-50 transition"
                        title="Remove Subject"
                        id={`exam-remove-btn-${exam.id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="space-y-2 mt-3 text-xs text-slate-600">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span>Date: <strong>{new Date(exam.examDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</strong></span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Target className="w-3.5 h-3.5 text-indigo-400" />
                        <span>Target score: <strong className="text-indigo-600">{exam.targetGrade}</strong></span>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2 mt-4 pt-3 border-t border-slate-100 flex-wrap">
                    {/* Importance Pill */}
                    {exam.importance === "high" && (
                      <span className="px-2 py-0.5 text-[10px] uppercase font-bold tracking-wider bg-rose-50 text-rose-700 rounded-sm">High weight</span>
                    )}
                    {exam.importance === "medium" && (
                      <span className="px-2 py-0.5 text-[10px] uppercase font-bold tracking-wider bg-indigo-50 text-indigo-700 rounded-sm">Mid weight</span>
                    )}
                    {exam.importance === "low" && (
                      <span className="px-2 py-0.5 text-[10px] uppercase font-bold tracking-wider bg-slate-100 text-slate-600 rounded-sm">Low weight</span>
                    )}

                    {/* Level Pill */}
                    {exam.currentLevel === "weak" && (
                      <span className="px-2 py-0.5 text-[10px] font-medium bg-red-50 text-red-700 rounded-sm">Weak Area</span>
                    )}
                    {exam.currentLevel === "average" && (
                      <span className="px-2 py-0.5 text-[10px] font-medium bg-amber-50 text-amber-700 rounded-sm">Average Mastery</span>
                    )}
                    {exam.currentLevel === "strong" && (
                      <span className="px-2 py-0.5 text-[10px] font-medium bg-emerald-50 text-emerald-700 rounded-sm">Expert Mastery</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
