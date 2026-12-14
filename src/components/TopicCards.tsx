import React from "react";
import { Category, SuggestedTopic, DifficultyLevel } from "../types";
import { Sparkles, HelpCircle, BookOpen, ChevronRight, RefreshCw, Layers } from "lucide-react";
import { motion } from "motion/react";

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
  const [activeCategory, setActiveCategory] = React.useState<string>("");

  React.useEffect(() => {
    if (categories.length > 0 && !activeCategory) {
      setActiveCategory(categories[0].categoryName);
    }
  }, [categories, activeCategory]);

  const handleSelectTopic = (topic: SuggestedTopic) => {
    setSelectedTopic(topic.title);
    setCustomTopic("");
  };

  const currentCategoryObj = categories.find((c) => c.categoryName === activeCategory);

  const selectRandomTopic = () => {
    if (categories.length === 0) return;
    const allTopics = categories.flatMap((c) => c.topics);
    if (allTopics.length === 0) return;
    const item = allTopics[Math.floor(Math.random() * allTopics.length)];
    setSelectedTopic(item.title);
    setCustomTopic("");
  };

  return (
    <div id="topic-selector-container" className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-slate-100 pb-5">
        <div>
          <h2 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-indigo-600" />
            Step 1: Choose or Enter a Topic
          </h2>
          <p className="text-slate-600 text-base mt-1">Select a trending theme from our categories or type your own.</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            id="random-topic-btn"
            onClick={selectRandomTopic}
            className="px-4 py-2.5 text-sm font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg flex items-center gap-1.5 transition-colors border border-indigo-100"
          >
            <Sparkles className="w-4 h-4" />
            Pick Random
          </button>
          <button
            id="refresh-suggestions-btn"
            onClick={onRefreshSuggestions}
            disabled={refreshing}
            className="px-4 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg flex items-center gap-1.5 transition-colors disabled:opacity-50 border border-slate-200"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
            Regen List
          </button>
        </div>
      </div>

      {/* Difficulty select */}
      <div className="space-y-3">
        <label className="text-base font-bold text-slate-800 flex items-center gap-1.5">
          <Layers className="w-5 h-5 text-indigo-600" />
          Select Your Speaking Difficulty:
        </label>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {(["beginner", "intermediate", "advanced"] as const).map((level) => {
            const isActive = difficulty === level;
            return (
              <button
                key={level}
                onClick={() => setDifficulty(level)}
                className={`py-3.5 px-4 rounded-xl border text-base font-bold capitalize transition-all duration-200 ${
                  isActive
                    ? "bg-indigo-600 border-indigo-600 text-white shadow-md shadow-indigo-100"
                    : "border-slate-300 text-slate-800 bg-slate-50 hover:bg-slate-100 hover:border-slate-400"
                }`}
              >
                {level}
                <span className="block text-xs font-normal opacity-90 mt-1">
                  {level === "beginner" && "Simple language & word guidance"}
                  {level === "intermediate" && "Standard professional structures"}
                  {level === "advanced" && "Challenging prompts & structures"}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Category Tabs */}
      {categories.length > 0 && (
        <div className="space-y-4">
          <div className="flex gap-2.5 pb-2 overflow-x-auto scrollbar-thin">
            {categories.map((cat) => (
              <button
                key={cat.categoryName}
                onClick={() => setActiveCategory(cat.categoryName)}
                className={`px-4.5 py-2.5 text-sm font-bold whitespace-nowrap rounded-xl transition-all ${
                  activeCategory === cat.categoryName
                    ? "bg-slate-900 text-white shadow-sm"
                    : "bg-slate-100 text-slate-800 hover:bg-slate-200"
                }`}
              >
                {cat.categoryName}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {currentCategoryObj?.topics.map((t) => {
              const isSelected = selectedTopic === t.title;
              return (
                <button
                  key={t.title}
                  onClick={() => handleSelectTopic(t)}
                  className={`text-left p-5 rounded-2xl border transition-all text-sm flex flex-col justify-between min-h-[10.5rem] ${
                    isSelected
                      ? "border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-500/10 shadow-sm"
                      : "border-slate-300 hover:border-slate-400 hover:bg-slate-50 bg-white"
                  }`}
                >
                  <div className="space-y-2">
                    <h4 className="font-extrabold text-slate-950 text-base leading-snug line-clamp-2">{t.title}</h4>
                    <p className="text-slate-700 font-medium text-xs leading-relaxed line-clamp-3">{t.description}</p>
                  </div>
                  {isSelected && (
                    <span className="text-sm text-indigo-700 font-extrabold flex items-center mt-3">
                      Selected <ChevronRight className="w-4 h-4 ml-0.5" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Custom Topic Input */}
      <div className="space-y-3 border-t border-slate-200 pt-6">
        <label className="text-base font-bold text-slate-800 flex items-center gap-1.5">
          <HelpCircle className="w-5 h-5 text-indigo-500" />
          Or, Enter Custom Topic:
        </label>
        <div className="flex gap-2">
          <input
            id="custom-topic-input"
            type="text"
            value={customTopic}
            onChange={(e) => {
              setCustomTopic(e.target.value);
              setSelectedTopic(""); // Clear select
            }}
            placeholder="e.g. Is artificial intelligence making human creativity obsolete?"
            className="flex-1 px-5 py-4 text-base font-medium border border-slate-300 rounded-xl focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 bg-white text-slate-900 placeholder-slate-400"
          />
        </div>
      </div>

      <div className="flex justify-end pt-3">
        <button
          id="analyze-topic-btn"
          onClick={onAnalyze}
          disabled={loading || (!selectedTopic && !customTopic.trim())}
          className="w-full md:w-auto px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-base font-bold shadow-lg shadow-indigo-100 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 flex items-center justify-center gap-2.5 cursor-pointer"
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
    </div>
  );
}
