import React from "react";
import {
  DifficultyLevel,
  Category,
  TopicAnalysis,
  OpinionEvaluation,
  PracticeHistoryItem
} from "./types";
import TopicCards from "./components/TopicCards";
import TopicAnalysisView from "./components/TopicAnalysisView";
import EvaluationView from "./components/EvaluationView";
import {
  Sparkles,
  Award,
  Layers,
  History,
  TrendingUp,
  MessageSquare,
  Volume2,
  Calendar,
  ChevronRight,
  BookOpen,
  Info,
  ExternalLink,
  Target
} from "lucide-react";

export default function App() {
  const [categories, setCategories] = React.useState<Category[]>([]);
  const [loadingSuggestions, setLoadingSuggestions] = React.useState(false);

  // States
  const [selectedTopic, setSelectedTopic] = React.useState<string>("");
  const [customTopic, setCustomTopic] = React.useState<string>("");
  const [difficulty, setDifficulty] = React.useState<DifficultyLevel>("intermediate");

  // Flow State
  const [analysisLoading, setAnalysisLoading] = React.useState(false);
  const [activeAnalysis, setActiveAnalysis] = React.useState<TopicAnalysis | null>(null);
  const [activeTopicTitle, setActiveTopicTitle] = React.useState<string>("");

  // Opinion Submission
  const [opinion, setOpinion] = React.useState<string>("");
  const [evaluationLoading, setEvaluationLoading] = React.useState(false);
  const [activeEvaluation, setActiveEvaluation] = React.useState<OpinionEvaluation | null>(null);

  // Challenge Question Focus Mode
  const [challengeContext, setChallengeContext] = React.useState<string>("");

  // History Log Tracker
  const [history, setHistory] = React.useState<PracticeHistoryItem[]>([]);
  const [currentTab, setCurrentTab] = React.useState<"playground" | "history">("playground");

  // Load trending topics on mount
  const fetchSuggestedTopics = async () => {
    setLoadingSuggestions(true);
    try {
      const res = await fetch("/api/suggest-topics");
      if (res.ok) {
        const data = await res.json();
        setCategories(data.categories || []);
      }
    } catch (err) {
      console.error("Could not fetch topic categories:", err);
    } finally {
      setLoadingSuggestions(false);
    }
  };

  React.useEffect(() => {
    fetchSuggestedTopics();

    // Load practice logs from local storage
    try {
      const saved = localStorage.getItem("gd_coach_history");
      if (saved) {
        setHistory(JSON.parse(saved));
      }
    } catch (e) {
      console.error("Could not load history from localStorage:", e);
    }
  }, []);

  // Save history helper
  const saveHistoryItem = (item: PracticeHistoryItem) => {
    const updated = [item, ...history];
    setHistory(updated);
    try {
      localStorage.setItem("gd_coach_history", JSON.stringify(updated));
    } catch (e) {
      console.error("Could not save history to localStorage:", e);
    }
  };

  const clearHistoryLog = () => {
    if (window.confirm("Are you sure you want to clear your speech history? This cannot be undone.")) {
      setHistory([]);
      try {
        localStorage.removeItem("gd_coach_history");
      } catch (e) {
        console.error("Could not clear localStorage history:", e);
      }
    }
  };

  // Step Action: Analyze Topic
  const handleAnalyzeTopic = async () => {
    const finalTopic = selectedTopic || customTopic.trim();
    if (!finalTopic) return;

    setAnalysisLoading(true);
    setActiveAnalysis(null);
    setActiveEvaluation(null);
    setOpinion("");
    setChallengeContext("");

    try {
      const response = await fetch("/api/topic-analysis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: finalTopic, difficulty }),
      });

      if (!response.ok) {
        throw new Error("Failed to compile analysis");
      }

      const data = await response.json();
      setActiveAnalysis(data);
      setActiveTopicTitle(finalTopic);
    } catch (error) {
      alert("Error initializing Group Discussion analysis resources. Please try again.");
      console.error(error);
    } finally {
      setAnalysisLoading(false);
    }
  };

  // Step Action: Evaluate User Opinion
  const handleEvaluateOpinion = async () => {
    if (!opinion.trim() || !activeTopicTitle) return;

    setEvaluationLoading(true);
    setActiveEvaluation(null);

    try {
      const response = await fetch("/api/evaluate-opinion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: activeTopicTitle,
          opinion: opinion,
          difficulty: difficulty
        }),
      });

      if (!response.ok) {
        throw new Error("Failed evaluating your response");
      }

      const data: OpinionEvaluation = await response.json();
      setActiveEvaluation(data);

      // Save to practice history
      const logItem: PracticeHistoryItem = {
        id: Math.random().toString(36).substring(7),
        topic: activeTopicTitle,
        opinion: opinion,
        difficulty: difficulty,
        date: new Date().toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit"
        }),
        evaluation: data
      };
      saveHistoryItem(logItem);
    } catch (e) {
      alert("Error calculating evaluation metrics. Please check your spelling and try again.");
      console.error(e);
    } finally {
      setEvaluationLoading(false);
    }
  };

  // Challenge Question Interaction
  const handleRespondToChallenge = (question: string) => {
    setChallengeContext(question);
    setOpinion(`Responding to the follow-up point: "${question}"\n\nI believe that... `);
    // Smooth scroll down to inputs
    document.getElementById("user-speech-input-box")?.scrollIntoView({ behavior: "smooth" });
  };

  // Inject vocabulary selection directly into spelling input box helper
  const handleSelectPhrase = (phrase: string) => {
    if (opinion.trim()) {
      setOpinion(prev => prev + ` ${phrase}`);
    } else {
      setOpinion(phrase);
    }
    document.getElementById("opinion-textarea")?.focus();
  };

  // Score stats calculator
  const averageScores = () => {
    if (history.length === 0) return { content: 0, grammar: 0, vocabulary: 0, confidence: 0 };
    let cTotal = 0, gTotal = 0, vTotal = 0, confTotal = 0;
    history.forEach(h => {
      cTotal += h.evaluation.scores.content;
      gTotal += h.evaluation.scores.grammar;
      vTotal += h.evaluation.scores.vocabulary;
      confTotal += h.evaluation.scores.confidence;
    });
    return {
      content: Number((cTotal / history.length).toFixed(1)),
      grammar: Number((gTotal / history.length).toFixed(1)),
      vocabulary: Number((vTotal / history.length).toFixed(1)),
      confidence: Number((confTotal / history.length).toFixed(1)),
    };
  };

  const stats = averageScores();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 antialiased font-sans flex flex-col">
      {/* Header Bar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <span className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-extrabold text-xl tracking-wider shadow-md shadow-indigo-100">
              GD
            </span>
            <div>
              <h1 className="text-2xl font-black tracking-tight text-slate-950 flex items-center gap-2">
                GD Coach AI
                <span className="px-2.5 py-1 text-xs bg-indigo-100 text-indigo-800 font-extrabold rounded-lg">Pro Placement</span>
              </h1>
              <p className="text-sm text-slate-600 font-medium">Master Group Discussions, grammar fluidity, & modern rhetorical confidence</p>
            </div>
          </div>

          <div className="flex items-center gap-3 border-l border-slate-200 sm:pl-4">
            <button
              onClick={() => setCurrentTab("playground")}
              className={`px-5 py-3 rounded-xl text-sm font-bold transition-all flex items-center gap-2 cursor-pointer ${
                currentTab === "playground"
                  ? "bg-slate-900 text-white shadow-md"
                  : "text-slate-700 hover:text-slate-950 hover:bg-slate-100"
              }`}
            >
              <MessageSquare className="w-4.5 h-4.5" />
              Practice Playground
            </button>
            <button
              onClick={() => setCurrentTab("history")}
              className={`px-5 py-3 rounded-xl text-sm font-bold transition-all flex items-center gap-2 cursor-pointer ${
                currentTab === "history"
                  ? "bg-slate-900 text-white shadow-md"
                  : "text-slate-700 hover:text-slate-950 hover:bg-slate-100"
              }`}
            >
              <History className="w-4.5 h-4.5" />
              My History ({history.length})
            </button>
          </div>
        </div>
      </header>

      {/* Main Body */}
      <main className="flex-1 max-w-7xl mx-auto px-4 py-8 w-full space-y-10">
        {currentTab === "playground" ? (
          <>
            {/* Hero Quick Tip */}
            <div className="bg-indigo-900 text-slate-100 rounded-3xl p-8 shadow-md relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-8">
              <div className="space-y-3 relative z-10 max-w-2xl">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-850 text-indigo-200 text-xs font-black uppercase tracking-widest rounded-lg">
                  💡 Dynamic Guidance
                </span>
                <h2 className="text-3xl font-black text-white tracking-tight leading-none">Prepare under Placement Sandbox Conditions</h2>
                <p className="text-base text-indigo-50 leading-relaxed font-medium">
                  Join candidates or practicing students across College, Corporate or Placement prep categories. Pick a curated topic, explore arguments, check grammatical accuracy, and draft persuasive talking points.
                </p>
              </div>
              <div className="flex items-center gap-8 text-base text-indigo-200 font-bold relative z-10 bg-indigo-950/50 px-6 py-4.5 rounded-2xl border-2 border-indigo-950/20">
                <div className="text-center">
                  <span className="block text-3xl font-black text-white">{history.length}</span>
                  <span className="text-xs uppercase text-indigo-300 font-extrabold tracking-wider">Turns Done</span>
                </div>
                <div className="w-px h-10 bg-indigo-300/30"></div>
                <div className="text-center">
                  <span className="block text-3xl font-black text-white">
                    {stats.confidence > 0 ? stats.confidence : "—"}
                  </span>
                  <span className="text-xs uppercase text-indigo-300 font-extrabold tracking-wider">Avg Fluidity</span>
                </div>
              </div>
            </div>

            {/* Step 1 Selector Component */}
            <TopicCards
              categories={categories}
              selectedTopic={selectedTopic}
              setSelectedTopic={setSelectedTopic}
              customTopic={customTopic}
              setCustomTopic={setCustomTopic}
              difficulty={difficulty}
              setDifficulty={setDifficulty}
              onAnalyze={handleAnalyzeTopic}
              loading={analysisLoading}
              onRefreshSuggestions={fetchSuggestedTopics}
              refreshing={loadingSuggestions}
            />

            {/* Loading Analysis state */}
            {analysisLoading && (
              <div className="bg-white rounded-3xl border-2 border-slate-200 p-16 text-center space-y-6">
                <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
                <div className="space-y-2">
                  <span className="text-sm font-black uppercase tracking-widest text-indigo-700 animate-pulse block">Analyzing Discussion Angles...</span>
                  <p className="text-slate-700 text-base font-medium max-w-xl mx-auto">Our placement coach AI is modeling supporting/opposing points and target vocabulary parameters.</p>
                </div>
              </div>
            )}

            {/* Step 2 & 3: Topic Analysis View and Input Field */}
            {activeAnalysis && !analysisLoading && (
              <div className="space-y-10 animate-fade-in">
                {/* Visualizer card */}
                <TopicAnalysisView
                  topic={activeTopicTitle}
                  analysis={activeAnalysis}
                  onSelectPhrase={handleSelectPhrase}
                />

                {/* Speech Entry Area */}
                <div
                  id="user-speech-input-box"
                  className="bg-white rounded-3xl border-2 border-indigo-100 p-8 space-y-8 shadow-md shadow-indigo-50/40"
                >
                  <div className="border-b-2 border-indigo-50 pb-5">
                    <span className="px-4 py-1.5 bg-indigo-100 text-indigo-800 text-xs font-black rounded-full uppercase tracking-wider border border-indigo-200">
                      Step 2: Express Your Stance
                    </span>
                    <h3 className="text-2xl font-black text-slate-950 mt-3 flex items-center gap-2">
                      <Target className="text-indigo-600 w-6 h-6" />
                      Write or Speak Your Opinion
                    </h3>
                    <p className="text-slate-700 text-base font-medium mt-1">
                      Draft your ideas below. Try using some of the recommended vocabulary cards to improve your word-bank score.
                    </p>
                  </div>

                  {challengeContext && (
                    <div className="p-5 bg-yellow-50 text-indigo-950 text-base rounded-2xl border-2 border-yellow-200 leading-relaxed font-semibold">
                      <span className="font-black text-indigo-900 block mb-1 uppercase tracking-wider text-xs">🎯 Addressing GD Challenge point:</span>
                      "{challengeContext}"
                    </div>
                  )}

                  <div className="space-y-3">
                    <label className="text-sm font-black text-slate-600 uppercase tracking-wider block">Your Opinion Prompt Input:</label>
                    <textarea
                      id="opinion-textarea"
                      value={opinion}
                      onChange={(e) => setOpinion(e.target.value)}
                      placeholder="e.g. In my opinion, modern technology has simplified our daily processes. Setting parameters for digital wellness ensures we stay aligned. On the other hand..."
                      rows={6}
                      className="w-full p-5 border border-slate-300 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 rounded-2xl text-lg bg-slate-50 text-slate-900 placeholder-slate-400 font-medium"
                    />
                    <div className="flex justify-between items-center text-sm text-slate-500 font-bold">
                      <span>Character count: {opinion.length} chars (Recommended min: 100)</span>
                      <span>Adjusted difficulty level: <strong className="capitalize text-slate-700 bg-slate-100 px-2 py-1 rounded-md">{difficulty}</strong></span>
                    </div>
                  </div>

                  <div className="flex justify-end pt-3">
                    <button
                      id="submit-opinion-btn"
                      onClick={handleEvaluateOpinion}
                      disabled={evaluationLoading || opinion.trim().length === 0}
                      className="px-8 py-4 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl text-base font-extrabold shadow-lg shadow-indigo-150 transition-all flex items-center gap-2.5 w-full sm:w-auto justify-center cursor-pointer"
                    >
                      {evaluationLoading ? (
                        <>
                          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                          Processing coaching scores...
                        </>
                      ) : (
                        <>
                          <MessageSquare className="w-5 h-5" />
                          Evaluate My Opinion
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Scorecards View */}
                {evaluationLoading && (
                  <div className="bg-slate-900 text-white rounded-3xl p-16 text-center space-y-6 shadow-xl relative overflow-hidden">
                    <div className="absolute inset-0 bg-indigo-950 opacity-50"></div>
                    <div className="relative z-10 w-16 h-16 border-4 border-indigo-400 border-t-transparent rounded-full animate-spin mx-auto"></div>
                    <div className="space-y-2 relative z-10">
                      <span className="text-sm font-black uppercase tracking-widest text-indigo-300 animate-pulse block">
                        Compiling Coaching Metrics...
                      </span>
                      <p className="text-slate-300 text-base font-medium max-w-xl mx-auto">Analyzing spelling accuracy, grammatical structure, logical depth, and persuasive confidence.</p>
                    </div>
                  </div>
                )}

                {activeEvaluation && !evaluationLoading && (
                  <div className="mt-10 animate-fade-in">
                    <EvaluationView
                      evaluation={activeEvaluation}
                      onRespondToChallenge={handleRespondToChallenge}
                      onReset={() => {
                        setOpinion("");
                        setChallengeContext("");
                        setActiveEvaluation(null);
                        // smoothly scroll up to input
                        document.getElementById("user-speech-input-box")?.scrollIntoView({ behavior: "smooth" });
                      }}
                      userOpinion={opinion}
                    />
                  </div>
                )}
              </div>
            )}
          </>
        ) : (
          /* Speech History Log Tracker */
          <div className="space-y-10">
            <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <h3 className="text-3xl font-black text-slate-950 tracking-tight">Your Placement Progress Tracker</h3>
                <p className="text-slate-700 text-base font-medium mt-1">Track your speaking evaluations and grammar levels over time.</p>
              </div>
              {history.length > 0 && (
                <button
                  onClick={clearHistoryLog}
                  className="px-6 py-3.5 text-sm font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border-2 border-rose-100 rounded-xl transition-all cursor-pointer"
                >
                  Clear History Log
                </button>
              )}
            </div>

            {/* Performance Averages panel */}
            {history.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white rounded-2xl border-2 border-indigo-150 p-6 shadow-sm flex flex-col justify-between">
                  <span className="text-xs font-black text-slate-500 uppercase tracking-widest block mb-2">Average Content</span>
                  <div className="flex items-baseline gap-1 mb-4">
                    <span className="text-4xl font-extrabold text-slate-950">{stats.content}</span>
                    <span className="text-sm font-bold text-slate-500">/ 10</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div className="h-2 rounded-full bg-indigo-600" style={{ width: `${stats.content * 10}%` }}></div>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border-2 border-indigo-150 p-6 shadow-sm flex flex-col justify-between">
                  <span className="text-xs font-black text-slate-500 uppercase tracking-widest block mb-2">Average Grammar</span>
                  <div className="flex items-baseline gap-1 mb-4">
                    <span className="text-4xl font-extrabold text-slate-950">{stats.grammar}</span>
                    <span className="text-sm font-bold text-slate-500">/ 10</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div className="h-2 rounded-full bg-indigo-600" style={{ width: `${stats.grammar * 10}%` }}></div>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border-2 border-indigo-150 p-6 shadow-sm flex flex-col justify-between">
                  <span className="text-xs font-black text-slate-500 uppercase tracking-widest block mb-2">Average Vocabulary</span>
                  <div className="flex items-baseline gap-1 mb-4">
                    <span className="text-4xl font-extrabold text-slate-950">{stats.vocabulary}</span>
                    <span className="text-sm font-bold text-slate-500">/ 10</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div className="h-2 rounded-full bg-indigo-600" style={{ width: `${stats.vocabulary * 10}%` }}></div>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border-2 border-indigo-150 p-6 shadow-sm flex flex-col justify-between">
                  <span className="text-xs font-black text-slate-500 uppercase tracking-widest block mb-2">Average Delivery</span>
                  <div className="flex items-baseline gap-1 mb-4">
                    <span className="text-4xl font-extrabold text-slate-950">{stats.confidence}</span>
                    <span className="text-sm font-bold text-slate-500">/ 10</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div className="h-2 rounded-full bg-indigo-600" style={{ width: `${stats.confidence * 10}%` }}></div>
                  </div>
                </div>
              </div>
            )}

            {/* List entries */}
            {history.length > 0 ? (
              <div className="space-y-6">
                {history.map((log) => (
                  <div
                    key={log.id}
                    className="bg-white rounded-3xl border-2 border-slate-150 shadow-sm p-8 space-y-6 hover:border-indigo-200 transition-all duration-200"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
                      <div>
                        <h4 className="font-extrabold text-slate-950 text-lg leading-snug">{log.topic}</h4>
                        <div className="flex items-center gap-3 mt-2 text-xs text-slate-500 font-bold">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-4 h-4 text-indigo-500" />
                            {log.date}
                          </span>
                          <span>•</span>
                          <span className="capitalize px-3 py-1 bg-slate-100 rounded-lg text-slate-700 font-black border border-slate-200">
                            {log.difficulty} Level
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <span className="text-xs text-slate-500 font-black uppercase tracking-wider block">Coaching Score</span>
                          <span className="text-2xl font-black text-indigo-700">
                            {Math.round((log.evaluation.scores.content + log.evaluation.scores.grammar + log.evaluation.scores.vocabulary + log.evaluation.scores.confidence) / 4)}
                            <span className="text-sm text-slate-500 font-bold"> / 10</span>
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      <span className="text-xs font-black text-slate-500 uppercase tracking-wider block">Your Expressed Opinion Stance:</span>
                      <p className="text-slate-800 text-base italic bg-slate-50 border border-slate-200 p-4.1 rounded-xl leading-relaxed font-semibold">
                        "{log.opinion}"
                      </p>
                    </div>

                    <div className="space-y-2.5 pt-1">
                      <span className="text-xs font-black text-indigo-600 uppercase tracking-wider block">Polished Fluent Alternative:</span>
                      <p className="text-slate-900 text-base font-black leading-relaxed bg-indigo-50/20 p-4 rounded-xl border border-indigo-150">
                        "{log.evaluation.professionalFluentRewrite}"
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-3xl border-2 border-slate-200 p-16 text-center space-y-6">
                <BookOpen className="w-16 h-16 text-slate-300 mx-auto" />
                <div className="space-y-2">
                  <span className="text-xl font-black text-slate-950 block">No practicing history yet!</span>
                  <p className="text-slate-600 text-sm font-medium leading-relaxed max-w-sm mx-auto">Analyze a trending topic on the Playground tab first and submit your speech input to log data here.</p>
                </div>
                <button
                  onClick={() => setCurrentTab("playground")}
                  className="px-6 py-3.5 bg-indigo-600 text-white rounded-xl text-base font-black hover:bg-indigo-700 transition-colors cursor-pointer inline-flex items-center gap-2"
                >
                  Start Practice Session
                </button>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Footer info */}
      <footer className="bg-white border-t border-slate-200 py-8 mt-16">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-slate-500 font-medium">
          <div className="flex items-center gap-2">
            <span>© 2026 GD Coach AI. Designed with modern speech framework.</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-2 font-bold text-slate-600">
              <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping"></span>
              Live Placement Module
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
