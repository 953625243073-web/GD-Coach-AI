import React from "react";
import { OpinionEvaluation } from "../types";
import {
  Award,
  CheckCircle,
  AlertTriangle,
  Lightbulb,
  CornerDownRight,
  Clipboard,
  Check,
  RotateCcw,
  BookOpen,
  Send,
  HelpCircle
} from "lucide-react";

interface EvaluationViewProps {
  evaluation: OpinionEvaluation;
  onRespondToChallenge: (question: string) => void;
  onReset: () => void;
  userOpinion: string;
}

export default function EvaluationView({
  evaluation,
  onRespondToChallenge,
  onReset,
  userOpinion,
}: EvaluationViewProps) {
  const [copied, setCopied] = React.useState(false);

  const getScoreColor = (score: number) => {
    if (score >= 8) return "text-emerald-600 bg-emerald-50 border-emerald-100";
    if (score >= 5) return "text-amber-600 bg-amber-50 border-amber-100";
    return "text-rose-600 bg-rose-50 border-rose-100";
  };

  const getScoreProgressBg = (score: number) => {
    if (score >= 8) return "bg-emerald-500";
    if (score >= 5) return "bg-amber-500";
    return "bg-rose-500";
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(evaluation.professionalFluentRewrite);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div id="evaluation-view-container" className="space-y-10">
      {/* Overview Heading */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white p-8 rounded-2xl border border-slate-100 shadow-sm">
        <div className="space-y-1.5 animate-fadeIn">
          <span className="text-sm font-bold uppercase tracking-wider text-indigo-700 flex items-center gap-1.5">
            <Award className="w-4 h-4" />
            Performance Assessment
          </span>
          <h3 className="text-3xl font-black text-slate-950 tracking-tight leading-tight">Your GD Speech Analytics</h3>
          <p className="text-slate-700 text-base font-medium">Detailed scorecard and coaching review on your speaking metrics.</p>
        </div>
        <button
          onClick={onReset}
          className="px-6 py-3.5 text-base font-bold border-2 border-slate-300 hover:border-slate-400 hover:bg-slate-50 text-slate-800 rounded-xl transition-all flex items-center justify-center gap-2 self-start md:self-center shadow-xs cursor-pointer"
        >
          <RotateCcw className="w-5 h-5 text-indigo-600" />
          Practice Another Word
        </button>
      </div>

      {/* Scorecards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {Object.entries(evaluation.scores).map(([key, score]) => (
          <div
            key={key}
            className={`bg-white p-6 rounded-2xl border-2 ${getScoreColor(score)} shadow-sm flex flex-col justify-between transition-transform duration-200 hover:scale-[1.02]`}
          >
            <div>
              <span className="text-xs font-black text-slate-500 uppercase tracking-widest block mb-2">
                {key} Score
              </span>
              <div className="flex items-baseline gap-1">
                <span className="text-5xl font-black text-slate-900">{score}</span>
                <span className="text-sm text-slate-500 font-bold">/ 10</span>
              </div>
            </div>
            {/* Progress bar */}
            <div className="w-full bg-slate-100 h-2.5 rounded-full mt-5 overflow-hidden">
              <div
                className={`h-2.5 rounded-full ${getScoreProgressBg(score)}`}
                style={{ width: `${score * 10}%` }}
              ></div>
            </div>
          </div>
        ))}
      </div>

      {/* Grammar & Vocab Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Grammar corrections */}
        <div className="bg-white rounded-2xl border border-slate-100 p-8 space-y-6 shadow-sm flex flex-col justify-between">
          <div>
            <h4 className="text-lg font-black text-slate-950 flex items-center gap-2.5 border-b border-slate-100 pb-3">
              🔧 Grammar Corrections
            </h4>
            <p className="text-base text-slate-700 leading-relaxed">Suggested remedies to refine speaking precision and correctness.</p>
            
            {evaluation.grammarCorrections && evaluation.grammarCorrections.length > 0 ? (
              <div className="space-y-4.5 mt-5">
                {evaluation.grammarCorrections.map((corr, idx) => (
                  <div key={idx} className="bg-slate-50 border-l-4 border-rose-500 rounded-r-xl p-4 text-base space-y-2">
                    <div className="text-slate-800 leading-normal">
                      <span className="font-extrabold text-rose-600 line-through">"{corr.original}"</span>
                    </div>
                    <div className="flex items-start gap-1.5 text-slate-950 font-semibold">
                      <CornerDownRight className="w-4.5 h-4.5 text-emerald-600 mt-0.5 flex-shrink-0" />
                      <span className="text-emerald-800 font-black">"{corr.corrected}"</span>
                    </div>
                    <p className="text-sm text-slate-750 italic mt-2 bg-white px-3.5 py-2 rounded-lg border border-slate-200 leading-relaxed font-medium">
                      {corr.explanation}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center space-y-3">
                <CheckCircle className="w-12 h-12 text-emerald-600" />
                <span className="text-base font-extrabold text-slate-900">Flawless Sentence Construction!</span>
                <p className="text-sm text-slate-600 max-w-sm">No prominent syntax or grammar mistakes detected. Impeccable delivery accuracy.</p>
              </div>
            )}
          </div>
        </div>

        {/* Vocabulary Upgrades */}
        <div className="bg-white rounded-2xl border border-slate-100 p-8 space-y-6 shadow-sm">
          <div>
            <h4 className="text-lg font-black text-slate-955 flex items-center gap-2.5 border-b border-slate-100 pb-3">
              📈 Vocabulary Upgrades
            </h4>
            <p className="text-base text-slate-705 leading-relaxed">Swap simple terms for corporate-level, persuasive alternatives.</p>

            {evaluation.vocabularyImprovements && evaluation.vocabularyImprovements.length > 0 ? (
              <div className="space-y-4.5 mt-5">
                {evaluation.vocabularyImprovements.map((vocab, idx) => (
                  <div key={idx} className="border border-slate-200 bg-white shadow-xs rounded-xl p-4.5 space-y-3">
                    <div className="flex items-center gap-3 text-base">
                      <span className="px-2.5 py-1 bg-slate-100 text-slate-700 rounded-lg font-black border border-slate-200">{vocab.originalWord}</span>
                      <span className="text-slate-400 font-black">→</span>
                      <span className="px-2.5 py-1 bg-indigo-50 text-indigo-800 rounded-lg font-black border border-indigo-100">{vocab.betterWord}</span>
                    </div>
                    <div className="text-base text-slate-800 bg-slate-50 p-3 h-auto rounded-lg border border-dotted border-slate-300 italic leading-relaxed font-medium">
                      "{vocab.sentenceWithImprovement}"
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center space-y-3">
                <BookOpen className="w-12 h-12 text-indigo-600" />
                <span className="text-base font-extrabold text-slate-900">Commendable Vocabulary Choice!</span>
                <p className="text-sm text-slate-600 max-w-sm">You leveraged high-yielding keywords effectively throughout your response.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mistakes Overview & Practical Recommendations */}
      <div className="grid grid-cols-1 gap-6">
        {/* Critique and Mistakes */}
        <div className="bg-white rounded-2xl border border-slate-100 p-8 shadow-sm space-y-5">
          <h4 className="text-lg font-black uppercase tracking-wider text-slate-900 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-500" />
            Weakness Analysis & Critique
          </h4>
          <p className="text-slate-850 text-base leading-relaxed bg-amber-50/20 border-2 border-amber-100 p-5 rounded-2xl">
            {evaluation.majorMistakesExplanation}
          </p>

          <div className="border-t border-slate-200 pt-5 space-y-4">
            <h5 className="font-extrabold text-slate-950 text-base flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-indigo-600" />
              Coach's Practical Action Items:
            </h5>
            <ol className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {evaluation.practicalSuggestions.map((item, index) => (
                <li key={index} className="p-5 bg-indigo-50/30 border-2 border-indigo-100 rounded-2xl text-base text-slate-900 flex items-start gap-2.5 leading-relaxed font-semibold">
                  <span className="flex-shrink-0 font-black text-indigo-700 bg-indigo-100/50 w-7 h-7 flex items-center justify-center rounded-full text-xs">{index + 1}</span>
                  <span className="pt-0.5">{item}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>

      {/* Fluent Rewrite Box */}
      <div className="bg-slate-900 text-slate-100 rounded-3xl p-8 space-y-5 shadow-lg relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-64 h-64 bg-indigo-600 rounded-full filter blur-[120px] opacity-25"></div>
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-b border-slate-800 pb-5 relative z-10">
          <div>
            <h4 className="font-black text-xl text-white flex items-center gap-2.5">
              👑 Re-Styled Fluent Model Output
            </h4>
            <p className="text-sm text-slate-300 font-medium">Rephrased professionally to showcase maximum persuasion and confidence.</p>
          </div>
          <button
            onClick={copyToClipboard}
            className="self-start sm:self-center px-4.5 py-2.5 text-sm bg-slate-800 hover:bg-slate-700 text-white rounded-xl flex items-center gap-2 transition-all font-bold border border-slate-700 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-400" />
                Copied!
              </>
            ) : (
              <>
                <Clipboard className="w-4 h-4" />
                Copy Text
              </>
            )}
          </button>
        </div>

        <p className="text-white text-base md:text-lg leading-relaxed italic bg-slate-950/60 p-6 rounded-2xl border border-slate-800 relative z-10 font-medium font-serif">
          "{evaluation.professionalFluentRewrite}"
        </p>

        <div className="text-xs text-indigo-300 font-extrabold uppercase tracking-widest">
          💡 Tip: Read this rewording out loud multiple times to build natural linguistic flow.
        </div>
      </div>

      {/* Challenge Question & Responding context */}
      <div className="bg-indigo-900 text-white rounded-3xl p-8 space-y-6 shadow-md border-2 border-indigo-950 shadow-indigo-900/15">
        <div className="flex items-center gap-2.5">
          <HelpCircle className="w-6 h-6 text-indigo-300" />
          <h4 className="font-extrabold text-xl">Next Challenge: Keep the Discussion Alive!</h4>
        </div>
        <p className="text-indigo-50 text-base md:text-lg leading-relaxed bg-indigo-950/50 p-6 rounded-2xl border border-indigo-950/40 font-medium">
          "{evaluation.challengeQuestion}"
        </p>
        <div className="flex justify-between items-center gap-5 flex-wrap">
          <span className="text-xs text-indigo-200 bg-indigo-955 px-3 py-1.5 rounded-lg font-black border border-indigo-900/40 uppercase tracking-widest">
            Challenge Question Mode
          </span>
          <button
            onClick={() => onRespondToChallenge(evaluation.challengeQuestion)}
            className="px-6 py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-base font-black shadow-md hover:shadow-lg transition-all flex items-center gap-2 hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
          >
            <Send className="w-4.5 h-4.5" />
            Respond to this Challenge
          </button>
        </div>
      </div>
    </div>
  );
}
