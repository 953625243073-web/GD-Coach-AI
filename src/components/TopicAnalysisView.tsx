import React from "react";
import { TopicAnalysis } from "../types";
import { CheckCircle2, AlertCircle, BookOpen, Volume2, Highlighter, HelpCircle, ArrowRight } from "lucide-react";

interface TopicAnalysisViewProps {
  topic: string;
  analysis: TopicAnalysis;
  onSelectPhrase: (phrase: string) => void;
}

export default function TopicAnalysisView({ topic, analysis, onSelectPhrase }: TopicAnalysisViewProps) {
  // Simple speak function using HTML Speech Synthesis client-side for extra fun learning
  const speakWord = (word: string) => {
    if ("speechSynthesis" in window) {
      const utterance = new SpeechSynthesisUtterance(word);
      utterance.lang = "en-US";
      utterance.rate = 0.9;
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div id="topic-analysis-section" className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8 space-y-10">
      {/* Topic Header & Introduction */}
      <div className="space-y-4">
        <div className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-indigo-50 text-indigo-800 text-sm font-bold rounded-full border border-indigo-100">
          <BookOpen className="w-4 h-4" />
          Active GD Topic
        </div>
        <h3 id="analysis-topic-title" className="text-3xl font-black text-slate-900 tracking-tight leading-tight">
          {topic}
        </h3>
        <p id="analysis-intro" className="text-slate-800 text-lg leading-relaxed bg-slate-50 p-6 rounded-2xl border border-dashed border-slate-300">
          {analysis.introduction}
        </p>
      </div>

      {/* Pro and Con Points */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Supporting Points */}
        <div className="bg-emerald-50/40 rounded-2xl p-6 border-2 border-emerald-100 space-y-5">
          <h4 className="text-base font-black text-emerald-950 uppercase tracking-wider flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-700" />
            Supporting Arguments (Pros)
          </h4>
          <ul className="space-y-4">
            {analysis.supportingPoints.map((point, idx) => (
              <li key={idx} className="bg-white p-4.5 rounded-xl text-base text-slate-900 leading-relaxed border border-emerald-200/60 shadow-sm flex items-start gap-3">
                <span className="flex-shrink-0 w-7 h-7 bg-emerald-100 text-emerald-800 rounded-full font-extrabold text-xs flex items-center justify-center border border-emerald-200">
                  {idx + 1}
                </span>
                <span className="pt-0.5">{point}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Opposing Points */}
        <div className="bg-rose-50/40 rounded-2xl p-6 border-2 border-rose-100 space-y-5">
          <h4 className="text-base font-black text-rose-950 uppercase tracking-wider flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-rose-700" />
            Opposing Arguments (Cons)
          </h4>
          <ul className="space-y-4">
            {analysis.opposingPoints.map((point, idx) => (
              <li key={idx} className="bg-white p-4.5 rounded-xl text-base text-slate-900 leading-relaxed border border-rose-200/60 shadow-sm flex items-start gap-3">
                <span className="flex-shrink-0 w-7 h-7 bg-rose-100 text-rose-800 rounded-full font-extrabold text-xs flex items-center justify-center border border-rose-200">
                  {idx + 1}
                </span>
                <span className="pt-0.5">{point}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Balanced Conclusion */}
      <div className="bg-blue-50/30 border-2 border-blue-100 rounded-2xl p-6 space-y-3">
        <h4 className="text-base font-black text-blue-950 uppercase tracking-wider flex items-center gap-1.5">
          <Highlighter className="w-5 h-5 text-blue-700" />
          Balanced Coach Conclusion
        </h4>
        <p id="analysis-conclusion" className="text-slate-800 text-base leading-relaxed font-medium">
          {analysis.conclusion}
        </p>
      </div>

      {/* Vocabulary Builder */}
      <div className="space-y-5 pt-3">
        <div>
          <h4 className="text-lg font-black text-slate-955 uppercase tracking-wider flex items-center gap-2">
            📚 Useful GD Vocabulary Word-Bank
          </h4>
          <p className="text-sm text-slate-600 mt-1">Inject these custom keywords into your practice opinion to elevate your vocabulary score!</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {analysis.vocabulary.map((vocab, _idx) => (
            <div
              key={vocab.word}
              className="bg-slate-50 hover:bg-indigo-50/40 border border-slate-200 hover:border-indigo-300 transition-all duration-200 rounded-xl p-4.5 flex flex-col justify-between space-y-3 text-left group"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-slate-900 text-base group-hover:text-indigo-800 transition-colors">
                    {vocab.word}
                  </span>
                  <button
                    onClick={() => speakWord(vocab.word)}
                    title="Listen to pronunciation"
                    className="p-1 hover:bg-slate-200 text-slate-500 hover:text-slate-800 rounded-md transition-colors"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-sm text-slate-800 mt-1.5 leading-snug font-medium">
                  {vocab.meaning}
                </p>
              </div>
              <div className="border-t border-slate-200 pt-3 mt-1.5">
                <span className="text-xs text-slate-500 block font-bold mb-1 uppercase tracking-wide">Usage in GD:</span>
                <p className="text-sm text-slate-700 font-medium italic leading-relaxed">
                  "{vocab.usage}"
                </p>
                <button
                  onClick={() => onSelectPhrase(vocab.word)}
                  className="mt-3 text-sm text-indigo-600 hover:text-indigo-800 font-extrabold flex items-center gap-0.5 opacity-100 transition-opacity"
                >
                  Use word <ArrowRight className="w-3.5 h-3.5 ml-0.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
