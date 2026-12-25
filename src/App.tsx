
import React from "react";
import {
  DifficultyLevel,
  Category,
  TopicAnalysis,
  OpinionEvaluation,
  PracticeHistoryItem,
} from "./types";

import TopicCards from "./components/TopicCards";
import TopicAnalysisView from "./components/TopicAnalysisView";
import EvaluationView from "./components/EvaluationView";

import {
  Sparkles,
  History,
  MessageSquare,
  Calendar,
  BookOpen,
  Target,
  RefreshCw,
} from "lucide-react";

export default function App() {
  const [categories, setCategories] = React.useState<Category[]>([]);
  const [loadingSuggestions, setLoadingSuggestions] = React.useState(false);

  // Topic selection
  const [selectedTopic, setSelectedTopic] = React.useState("");
  const [customTopic, setCustomTopic] = React.useState("");
  const [difficulty, setDifficulty] =
    React.useState<DifficultyLevel>("intermediate");

  // Analysis
  const [analysisLoading, setAnalysisLoading] = React.useState(false);
  const [activeAnalysis, setActiveAnalysis] =
    React.useState<TopicAnalysis | null>(null);
  const [activeTopicTitle, setActiveTopicTitle] = React.useState("");

  // Opinion evaluation
  const [opinion, setOpinion] = React.useState("");
  const [evaluationLoading, setEvaluationLoading] = React.useState(false);
  const [activeEvaluation, setActiveEvaluation] =
    React.useState<OpinionEvaluation | null>(null);

  // Challenge question
  const [challengeContext, setChallengeContext] = React.useState("");

  // Practice history
  const [history, setHistory] = React.useState<PracticeHistoryItem[]>([]);
  const [currentTab, setCurrentTab] =
    React.useState<"playground" | "history">("playground");

  // Fetch suggested topics
  const fetchSuggestedTopics = async () => {
    setLoadingSuggestions(true);

    try {
      const response = await fetch("/api/suggest-topics");

      if (!response.ok) {
        throw new Error("Unable to load suggested topics");
      }

      const data = await response.json();
      setCategories(data.categories || []);
    } catch (error) {
      console.error("Could not fetch topic categories:", error);
    } finally {
      setLoadingSuggestions(false);
    }
  };

  // Load topics and saved history
  React.useEffect(() => {
    fetchSuggestedTopics();

    try {
      const saved = localStorage.getItem("gd_coach_history");

      if (saved) {
        setHistory(JSON.parse(saved));
      }
    } catch (error) {
      console.error("Could not load history:", error);
    }
  }, []);

  // Save history
  const saveHistoryItem = (item: PracticeHistoryItem) => {
    setHistory((previous) => {
      const updated = [item, ...previous];

      try {
        localStorage.setItem(
          "gd_coach_history",
          JSON.stringify(updated)
        );
      } catch (error) {
        console.error("Could not save history:", error);
      }

      return updated;
    });
  };

  // Clear history
  const clearHistoryLog = () => {
    if (
      window.confirm(
        "Are you sure you want to clear your speech history? This cannot be undone."
      )
    ) {
      setHistory([]);

      try {
        localStorage.removeItem("gd_coach_history");
      } catch (error) {
        console.error("Could not clear history:", error);
      }
    }
  };

  // Analyze selected topic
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
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          topic: finalTopic,
          difficulty,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to compile analysis");
      }

      const data = await response.json();

      setActiveAnalysis(data);
      setActiveTopicTitle(finalTopic);

    } catch (error) {
      console.error(error);
      alert(
        "Error initializing Group Discussion analysis. Please try again."
      );
    } finally {
      setAnalysisLoading(false);
    }
  };

  // Evaluate user opinion
  const handleEvaluateOpinion = async () => {
    if (!opinion.trim() || !activeTopicTitle) return;

    setEvaluationLoading(true);
    setActiveEvaluation(null);

    try {
      const response = await fetch("/api/evaluate-opinion", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          topic: activeTopicTitle,
          opinion,
          difficulty,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed evaluating your response");
      }

      const data: OpinionEvaluation = await response.json();

      setActiveEvaluation(data);

      const logItem: PracticeHistoryItem = {
        id: Math.random().toString(36).substring(7),
        topic: activeTopicTitle,
        opinion,
        difficulty,
        date: new Date().toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }),
        evaluation: data,
      };

      saveHistoryItem(logItem);

    } catch (error) {
      console.error(error);
      alert(
        "Error calculating evaluation metrics. Please try again."
      );
    } finally {
      setEvaluationLoading(false);
    }
  };

  // Respond to challenge question
  const handleRespondToChallenge = (question: string) => {
    setChallengeContext(question);

    setOpinion(
      `Responding to the follow-up point: "${question}"\n\nI believe that... `
    );

    document
      .getElementById("user-speech-input-box")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  // Insert suggested vocabulary
  const handleSelectPhrase = (phrase: string) => {
    if (opinion.trim()) {
      setOpinion((previous) => previous + " " + phrase);
    } else {
      setOpinion(phrase);
    }

    document.getElementById("opinion-textarea")?.focus();
  };

  // Calculate average scores
  const averageScores = () => {
    if (history.length === 0) {
      return {
        content: 0,
        grammar: 0,
        vocabulary: 0,
        confidence: 0,
      };
    }

    let content = 0;
    let grammar = 0;
    let vocabulary = 0;
    let confidence = 0;

    history.forEach((item) => {
      content += item.evaluation.scores.content;
      grammar += item.evaluation.scores.grammar;
      vocabulary += item.evaluation.scores.vocabulary;
      confidence += item.evaluation.scores.confidence;
    });

    return {
      content: Number((content / history.length).toFixed(1)),
      grammar: Number((grammar / history.length).toFixed(1)),
      vocabulary: Number((vocabulary / history.length).toFixed(1)),
      confidence: Number((confidence / history.length).toFixed(1)),
    };
  };

  const stats = averageScores();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 antialiased font-sans flex flex-col">

      {/* HEADER */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">

          <div className="flex items-center gap-3">
            <div className="w-12 h-12 shrink-0 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-extrabold text-xl shadow-md">
              GD
            </div>

            <div>
              <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-950 flex flex-wrap items-center gap-2">
                GD Coach AI

                <span className="px-2 py-1 text-xs bg-indigo-100 text-indigo-800 font-extrabold rounded-lg">
                  Pro Placement
                </span>
              </h1>

              <p className="text-xs sm:text-sm text-slate-600 font-medium mt-1">
                Improve your group discussion and communication skills.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">

            <button
              type="button"
              onClick={() => setCurrentTab("playground")}
              className={`px-4 py-3 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 ${
                currentTab === "playground"
                  ? "bg-slate-900 text-white shadow-md"
                  : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              <MessageSquare className="w-4 h-4" />
              Practice Playground
            </button>

            <button
              type="button"
              onClick={() => setCurrentTab("history")}
              className={`px-4 py-3 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 ${
                currentTab === "history"
                  ? "bg-slate-900 text-white shadow-md"
                  : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              <History className="w-4 h-4" />
              My History ({history.length})
            </button>

          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">

        {currentTab === "playground" ? (
          <>

            {/* HERO SECTION */}
            <section className="relative overflow-hidden bg-indigo-950 text-white rounded-3xl p-6 sm:p-8 shadow-lg">

              <div className="absolute -right-16 -top-16 w-64 h-64 bg-indigo-700/30 rounded-full blur-3xl"></div>

              <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">

                <div className="max-w-2xl space-y-4">

                  <span className="inline-flex items-center gap-2 px-3 py-1.5 bg-indigo-800 text-indigo-100 text-xs font-black uppercase tracking-widest rounded-lg">
                    <Sparkles className="w-4 h-4" />
                    Dynamic Guidance
                  </span>

                  <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black leading-tight">
                    Prepare for Your Placement Group Discussions
                  </h2>

                  <p className="text-sm sm:text-base text-indigo-100 leading-relaxed">
                    Practice with curated topics, explore supporting and
                    opposing arguments, improve grammar, and develop
                    confident communication skills.
                  </p>

                </div>

                <div className="relative z-10 grid grid-cols-2 gap-3 sm:gap-5 bg-indigo-900/70 border border-indigo-700/50 rounded-2xl p-5 sm:p-6 min-w-0 lg:min-w-64">

                  <div className="text-center">
                    <span className="block text-3xl font-black text-white">
                      {history.length}
                    </span>

                    <span className="text-xs uppercase text-indigo-200 font-bold tracking-wider">
                      Turns Done
                    </span>
                  </div>

                  <div className="text-center">
                    <span className="block text-3xl font-black text-white">
                      {stats.confidence > 0
                        ? stats.confidence
                        : "—"}
                    </span>

                    <span className="text-xs uppercase text-indigo-200 font-bold tracking-wider">
                      Avg Fluidity
                    </span>
                  </div>

                </div>
              </div>
            </section>

            {/* TOPIC SELECTOR */}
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

            {/* TOPIC ANALYSIS LOADING */}
            {analysisLoading && (
              <div className="bg-white rounded-3xl border border-slate-200 p-10 sm:p-16 text-center space-y-5 shadow-sm">

                <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto"></div>

                <div className="space-y-2">
                  <span className="text-sm font-black uppercase tracking-widest text-indigo-700 animate-pulse block">
                    Analyzing Discussion Angles...
                  </span>

                  <p className="text-slate-600 text-sm sm:text-base max-w-xl mx-auto">
                    Your AI placement coach is preparing supporting
                    arguments, opposing points, and useful vocabulary.
                  </p>
                </div>

              </div>
            )}

            {/* TOPIC ANALYSIS AND OPINION */}
            {activeAnalysis && !analysisLoading && (
              <div className="space-y-10">

                <TopicAnalysisView
                  topic={activeTopicTitle}
                  analysis={activeAnalysis}
                  onSelectPhrase={handleSelectPhrase}
                />

                {/* OPINION INPUT */}
                <section
                  id="user-speech-input-box"
                  className="bg-white rounded-3xl border border-indigo-100 p-5 sm:p-8 space-y-7 shadow-sm"
                >

                  <div className="border-b border-indigo-100 pb-5">

                    <span className="inline-flex px-4 py-1.5 bg-indigo-100 text-indigo-800 text-xs font-black rounded-full uppercase tracking-wider">
                      Step 2: Express Your Stance
                    </span>

                    <h3 className="text-xl sm:text-2xl font-black text-slate-950 mt-4 flex items-center gap-2">
                      <Target className="text-indigo-600 w-6 h-6 shrink-0" />
                      Write or Speak Your Opinion
                    </h3>

                    <p className="text-slate-600 text-sm sm:text-base mt-2 leading-relaxed">
                      Draft your ideas below. Use recommended vocabulary
                      to improve your response.
                    </p>

                  </div>

                  {/* CHALLENGE CONTEXT */}
                  {challengeContext && (
                    <div className="p-5 bg-amber-50 text-slate-900 text-sm sm:text-base rounded-2xl border border-amber-200 leading-relaxed">

                      <span className="font-black text-amber-800 block mb-2 text-xs uppercase tracking-wider">
                        Challenge Question
                      </span>

                      {challengeContext}

                    </div>
                  )}

                  {/* TEXT INPUT */}
                  <div className="space-y-3">

                    <label className="text-sm font-black text-slate-600 uppercase tracking-wider block">
                      Your Opinion
                    </label>

                    <textarea
                      id="opinion-textarea"
                      value={opinion}
                      onChange={(e) => setOpinion(e.target.value)}
                      placeholder="In my opinion, modern technology has simplified our daily lives. However, we should also consider..."
                      rows={7}
                      className="w-full p-4 sm:p-5 border border-slate-300 focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500 rounded-2xl text-base bg-slate-50 text-slate-900 placeholder-slate-400 resize-y"
                    />

                    <div className="flex flex-col sm:flex-row sm:justify-between gap-2 text-xs sm:text-sm text-slate-500 font-semibold">

                      <span>
                        Character count: {opinion.length}
                        {" "} (Recommended minimum: 100)
                      </span>

                      <span>
                        Difficulty:{" "}
                        <strong className="capitalize text-indigo-700">
                          {difficulty}
                        </strong>
                      </span>

                    </div>
                  </div>

                  {/* SUBMIT OPINION */}
                  <div className="flex justify-end">

                    <button
                      id="submit-opinion-btn"
                      type="button"
                      onClick={handleEvaluateOpinion}
                      disabled={
                        evaluationLoading || opinion.trim().length === 0
                      }
                      className="w-full sm:w-auto px-8 py-4 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl text-base font-extrabold shadow-md transition-all flex items-center justify-center gap-2"
                    >

                      {evaluationLoading ? (
                        <>
                          <RefreshCw className="w-5 h-5 animate-spin" />
                          Processing Scores...
                        </>
                      ) : (
                        <>
                          <MessageSquare className="w-5 h-5" />
                          Evaluate My Opinion
                        </>
                      )}

                    </button>

                  </div>

                </section>

                {/* EVALUATION LOADING */}
                {evaluationLoading && (
                  <div className="bg-slate-900 text-white rounded-3xl p-10 sm:p-16 text-center space-y-5 shadow-xl">

                    <div className="w-16 h-16 border-4 border-indigo-400 border-t-transparent rounded-full animate-spin mx-auto"></div>

                    <div className="space-y-2">
                      <span className="text-sm font-black uppercase tracking-widest text-indigo-300 animate-pulse block">
                        Compiling Coaching Metrics...
                      </span>

                      <p className="text-slate-300 text-sm sm:text-base max-w-xl mx-auto">
                        Analyzing grammar, logical depth, vocabulary,
                        and communication confidence.
                      </p>
                    </div>

                  </div>
                )}

                {/* EVALUATION RESULTS */}
                {activeEvaluation && !evaluationLoading && (
                  <div className="mt-10">

                    <EvaluationView
                      evaluation={activeEvaluation}
                      onRespondToChallenge={handleRespondToChallenge}
                      onReset={() => {
                        setOpinion("");
                        setChallengeContext("");
                        setActiveEvaluation(null);

                        document
                          .getElementById("user-speech-input-box")
                          ?.scrollIntoView({ behavior: "smooth" });
                      }}
                      userOpinion={opinion}
                    />

                  </div>
                )}

              </div>
            )}

          </>
        ) : (

          /* HISTORY TAB */
          <div className="space-y-8">

            {/* HISTORY HEADER */}
            <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-5">

              <div>
                <h3 className="text-2xl sm:text-3xl font-black text-slate-950">
                  Your Placement Progress
                </h3>

                <p className="text-slate-600 text-sm sm:text-base mt-2">
                  Track your speaking evaluations and grammar levels.
                </p>
              </div>

              {history.length > 0 && (
                <button
                  type="button"
                  onClick={clearHistoryLog}
                  className="px-5 py-3 text-sm font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl transition-all"
                >
                  Clear History
                </button>
              )}

            </section>

            {/* AVERAGE SCORES */}
            {history.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

                {[
                  {
                    label: "Average Content",
                    score: stats.content,
                  },
                  {
                    label: "Average Grammar",
                    score: stats.grammar,
                  },
                  {
                    label: "Average Vocabulary",
                    score: stats.vocabulary,
                  },
                  {
                    label: "Average Delivery",
                    score: stats.confidence,
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm"
                  >

                    <span className="text-xs font-black text-slate-500 uppercase tracking-widest">
                      {item.label}
                    </span>

                    <div className="flex items-baseline gap-1 mt-3 mb-4">

                      <span className="text-4xl font-extrabold text-slate-950">
                        {item.score}
                      </span>

                      <span className="text-sm font-bold text-slate-500">
                        / 10
                      </span>

                    </div>

                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div
                        className="h-2 rounded-full bg-indigo-600 transition-all"
                        style={{
                          width: `${Math.max(0, Math.min(100, item.score * 10))}%`,
                        }}
                      />
                    </div>

                  </div>
                ))}

              </div>
            )}

            {/* HISTORY ENTRIES */}
            {history.length > 0 ? (

              <div className="space-y-5">

                {history.map((log) => (

                  <article
                    key={log.id}
                    className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 sm:p-8 space-y-6 hover:border-indigo-200 transition-all"
                  >

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">

                      <div>

                        <h4 className="font-extrabold text-slate-950 text-lg leading-snug">
                          {log.topic}
                        </h4>

                        <div className="flex flex-wrap items-center gap-3 mt-3 text-xs text-slate-500 font-bold">

                          <span className="flex items-center gap-1">
                            <Calendar className="w-4 h-4 text-indigo-500" />
                            {log.date}
                          </span>

                          <span className="capitalize px-3 py-1 bg-slate-100 rounded-lg text-slate-700 border border-slate-200">
                            {log.difficulty} Level
                          </span>

                        </div>

                      </div>

                      <div className="sm:text-right">

                        <span className="text-xs text-slate-500 font-black uppercase tracking-wider block">
                          Coaching Score
                        </span>

                        <span className="text-2xl font-black text-indigo-700">
                          {Math.round(
                            (
                              log.evaluation.scores.content +
                              log.evaluation.scores.grammar +
                              log.evaluation.scores.vocabulary +
                              log.evaluation.scores.confidence
                            ) / 4
                          )}

                          <span className="text-sm text-slate-500 font-bold">
                            {" "}/ 10
                          </span>
                        </span>

                      </div>

                    </div>

                    {/* USER OPINION */}
                    <div className="space-y-3">

                      <span className="text-xs font-black text-slate-500 uppercase tracking-wider">
                        Your Expressed Opinion
                      </span>

                      <p className="text-slate-800 text-sm sm:text-base italic bg-slate-50 border border-slate-200 p-4 rounded-xl leading-relaxed whitespace-pre-wrap">
                        {log.opinion}
                      </p>

                    </div>

                    {/* FLUENT REWRITE */}
                    <div className="space-y-3">

                      <span className="text-xs font-black text-indigo-600 uppercase tracking-wider">
                        Polished Fluent Alternative
                      </span>

                      <p className="text-slate-900 text-sm sm:text-base font-semibold leading-relaxed bg-indigo-50 p-4 rounded-xl border border-indigo-100">
                        {log.evaluation.professionalFluentRewrite}
                      </p>

                    </div>

                  </article>

                ))}

              </div>

            ) : (

              /* EMPTY HISTORY */
              <div className="bg-white rounded-3xl border border-slate-200 p-10 sm:p-16 text-center space-y-5 shadow-sm">

                <BookOpen className="w-16 h-16 text-slate-300 mx-auto" />

                <div className="space-y-2">

                  <h3 className="text-xl font-black text-slate-950">
                    No Practice History Yet!
                  </h3>

                  <p className="text-slate-600 text-sm max-w-sm mx-auto leading-relaxed">
                    Start a practice session, submit your opinion,
                    and your performance history will appear here.
                  </p>

                </div>

                <button
                  type="button"
                  onClick={() => setCurrentTab("playground")}
                  className="px-6 py-3.5 bg-indigo-600 text-white rounded-xl text-sm font-bold hover:bg-indigo-700 transition-colors inline-flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  Start Practice Session
                </button>

              </div>

            )}

          </div>
        )}

      </main>

      {/* FOOTER */}
      <footer className="mt-auto bg-white border-t border-slate-200">

        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">

          <div className="flex flex-col md:flex-row items-center justify-between gap-6">

            {/* BRAND */}
            <div className="text-center md:text-left">

              <h3 className="text-lg font-black text-slate-900">
                GD Coach AI
              </h3>

              <p className="text-sm text-slate-500 mt-1">
                Practice. Improve. Communicate with confidence.
              </p>

            </div>

            {/* LIVE STATUS */}
            <div className="flex items-center gap-3 px-4 py-3 rounded-full bg-emerald-50 border border-emerald-100">

              <span className="relative flex h-3 w-3">
                <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping"></span>

                <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-500"></span>
              </span>

              <span className="text-sm font-semibold text-emerald-700">
                AI Practice System
              </span>

              <span className="text-xs font-bold text-emerald-600">
                LIVE
              </span>

            </div>

            {/* COPYRIGHT */}
            <div className="text-center md:text-right">

              <p className="text-sm text-slate-500">
                © 2026 GD Coach AI
              </p>

              <p className="text-xs text-slate-400 mt-1">
                Built for confident communication.
              </p>

            </div>

          </div>

        </div>

      </footer>

    </div>
  );
}

