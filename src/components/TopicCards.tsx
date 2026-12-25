
import React from "react";
import { Category, SuggestedTopic, DifficultyLevel } from "../types";
import {
  Sparkles,
  HelpCircle,
  BookOpen,
  ChevronRight,
  RefreshCw,
  Layers,
} from "lucide-react";

interface TopicCardsProps {
  categories: Category[];
  selectedTopic: string;
  setSelectedTopic: (topic: string) => void;
  customTopic: string;
  setCustomTopic: (topic: string) => void;
  difficulty: DifficultyLevel;
  setDifficulty: (level: DifficultyLevel) => void;
  onAnalyze: () => void;
  loading: boolean;
  onRefreshSuggestions: () => void;
  refreshing: boolean;
}

export default function TopicCards({
  categories,
  selectedTopic,
  setSelectedTopic,
  customTopic,
  setCustomTopic,
  difficulty,
  setDifficulty,
  onAnalyze,
  loading,
  onRefreshSuggestions,
  refreshing,
}: TopicCardsProps) {
  const [activeCategory, setActiveCategory] = React.useState("");

  React.useEffect(() => {
    if (categories.length > 0) {
      const exists = categories.some(
        (c) => c.categoryName === activeCategory
      );

      if (!exists) {
        setActiveCategory(categories[0].categoryName);
      }
    }
  }, [categories, activeCategory]);

  const currentCategory = categories.find(
    (c) => c.categoryName === activeCategory
  );

  const handleSelectTopic = (topic: SuggestedTopic) => {
    setSelectedTopic(topic.title);
    setCustomTopic("");
  };

  const selectRandomTopic = () => {
    const allTopics = categories.flatMap((c) => c.topics);

    if (!allTopics.length) return;

    const randomTopic =
      allTopics[Math.floor(Math.random() * allTopics.length)];

    setSelectedTopic(randomTopic.title);
    setCustomTopic("");
  };

  return (
    <section
      id="topic-selector-container"
      className="w-full bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-6 lg:p-8 space-y-7"
    >
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5 border-b border-slate-100 pb-5">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-indigo-600 shrink-0" />
            Step 1: Choose or Enter a Topic
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-2">
            Select a trending theme or enter your own discussion topic.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={selectRandomTopic}
            disabled={!categories.length}
            className="px-4 py-2.5 text-sm font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg flex items-center gap-2 border border-indigo-100 disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4" />
            Pick Random
          </button>

          <button
            type="button"
            onClick={onRefreshSuggestions}
            disabled={refreshing}
            className="px-4 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg flex items-center gap-2 border border-slate-200 disabled:opacity-50"
          >
            <RefreshCw
              className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`}
            />
            {refreshing ? "Refreshing..." : "Refresh Topics"}
          </button>
        </div>
      </div>

      <div className="space-y-3">
        <label className="text-base font-bold text-slate-800 flex items-center gap-2">
          <Layers className="w-5 h-5 text-indigo-600" />
          Select Your Speaking Difficulty
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {(["beginner", "intermediate", "advanced"] as const).map(
            (level) => {
              const active = difficulty === level;

              return (
                <button
                  type="button"
                  key={level}
                  onClick={() => setDifficulty(level)}
                  className={`p-4 rounded-xl border text-left transition-all ${
                    active
                      ? "bg-indigo-600 border-indigo-600 text-white shadow-md"
                      : "bg-slate-50 border-slate-200 text-slate-800 hover:border-indigo-300 hover:bg-indigo-50"
                  }`}
                >
                  <span className="block text-base font-bold capitalize">
                    {level}
                  </span>
                  <span className="block text-xs mt-1 leading-relaxed opacity-90">
                    {level === "beginner" &&
                      "Simple language and word guidance"}
                    {level === "intermediate" &&
                      "Professional speaking structures"}
                    {level === "advanced" &&
                      "Challenging prompts and structures"}
                  </span>
                </button>
              );
            }
          )}
        </div>
      </div>

      {categories.length > 0 && (
        <div className="space-y-4">
          <div className="flex gap-2 overflow-x-auto pb-2">
            {categories.map((cat) => (
              <button
                type="button"
                key={cat.categoryName}
                onClick={() => setActiveCategory(cat.categoryName)}
                className={`shrink-0 px-4 py-2.5 text-sm font-bold rounded-xl transition-all ${
                  activeCategory === cat.categoryName
                    ? "bg-slate-900 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {cat.categoryName}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {currentCategory?.topics.map((topic) => {
              const selected = selectedTopic === topic.title;

              return (
                <button
                  type="button"
                  key={topic.title}
                  onClick={() => handleSelectTopic(topic)}
                  className={`text-left p-5 rounded-xl border transition-all min-h-40 flex flex-col justify-between ${
                    selected
                      ? "border-indigo-600 bg-indigo-50 ring-2 ring-indigo-100"
                      : "border-slate-200 bg-white hover:border-indigo-300 hover:bg-slate-50"
                  }`}
                >
                  <div>
                    <h4 className="font-bold text-slate-900 text-base leading-snug">
                      {topic.title}
                    </h4>
                    <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                      {topic.description}
                    </p>
                  </div>

                  {selected && (
                    <span className="text-sm text-indigo-700 font-bold flex items-center mt-4">
                      Selected
                      <ChevronRight className="w-4 h-4 ml-1" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="border-t border-slate-200 pt-6 space-y-3">
        <label className="text-base font-bold text-slate-800 flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-indigo-600" />
          Or, Enter Your Own Topic
        </label>

        <input
          id="custom-topic-input"
          type="text"
          value={customTopic}
          onChange={(e) => {
            setCustomTopic(e.target.value);
            setSelectedTopic("");
          }}
          placeholder="e.g. Is AI changing the future of education?"
          className="w-full px-4 py-3.5 text-sm sm:text-base border border-slate-300 rounded-xl focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500 bg-white text-slate-900 placeholder-slate-400"
        />
      </div>

      <div className="pt-2">
        <button
          id="analyze-topic-btn"
          type="button"
          onClick={onAnalyze}
          disabled={loading || (!selectedTopic && !customTopic.trim())}
          className="w-full px-6 py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-base font-bold shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <RefreshCw className="w-5 h-5 animate-spin" />
              Structuring GD Analysis...
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              Analyze GD Topic
            </>
          )}
        </button>
      </div>
    </section>
  );
}
