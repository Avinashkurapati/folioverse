import React, { useState } from 'react';
import { Sparkles, Loader2, Plus, Check, X, RefreshCw } from 'lucide-react';
import { api } from '../../services/api';
import { SkillItem } from '../../types';

interface SkillAISuggestionsProps {
  profession?: string;
  bio?: string;
  experiences?: any[];
  projects?: any[];
  currentSkills: SkillItem[];
  onAddSkill: (skill: SkillItem) => void;
  onAddMultipleSkills?: (skills: SkillItem[]) => void;
  isLight?: boolean;
}

export const SkillAISuggestions: React.FC<SkillAISuggestionsProps> = ({
  profession,
  bio,
  experiences,
  projects,
  currentSkills,
  onAddSkill,
  onAddMultipleSkills,
  isLight = true,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [suggestedSkills, setSuggestedSkills] = useState<Array<{ name: string; category: SkillItem['category']; level: number }>>([]);
  const [addedNames, setAddedNames] = useState<Set<string>>(new Set());
  const [providerUsed, setProviderUsed] = useState<string>('');

  const fetchSuggestions = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.aiSuggestSkills({
        profession,
        bio,
        experiences,
        projects,
        currentSkills,
      });
      setSuggestedSkills(res.suggestedSkills);
      setProviderUsed(res.providerUsed);
      setIsOpen(true);
    } catch (err: any) {
      setError(err.message || 'Failed to suggest skills');
      setIsOpen(true);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = (skill: { name: string; category: SkillItem['category']; level: number }) => {
    onAddSkill({
      name: skill.name,
      category: skill.category,
      level: skill.level,
    });
    setAddedNames((prev) => new Set(prev).add(skill.name.toLowerCase()));
  };

  const handleAddAll = () => {
    const unadded = suggestedSkills.filter((s) => !addedNames.has(s.name.toLowerCase()));
    if (onAddMultipleSkills && unadded.length > 0) {
      onAddMultipleSkills(
        unadded.map((s) => ({
          name: s.name,
          category: s.category,
          level: s.level,
        }))
      );
    } else {
      unadded.forEach((s) => handleAdd(s));
    }
    setAddedNames(new Set(suggestedSkills.map((s) => s.name.toLowerCase())));
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className={`text-[10px] font-semibold ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
          AI Skill Recommendations
        </span>
        <button
          type="button"
          onClick={fetchSuggestions}
          disabled={loading}
          className="px-3 py-1 rounded-xl text-xs font-bold bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 hover:from-amber-500 hover:to-amber-600 text-stone-950 shadow-[0_2px_10px_rgba(245,158,11,0.25)] border border-amber-300/40 inline-flex items-center gap-1.5 transition cursor-pointer active:scale-95 disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 className="w-3 h-3 animate-spin text-stone-950" />
              <span>Analyzing profile...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-3 h-3 text-stone-950" />
              <span>Suggest Skills with AI</span>
            </>
          )}
        </button>
      </div>

      {isOpen && (
        <div
          className={`p-3.5 rounded-2xl border space-y-2.5 transition ${
            isLight
              ? 'bg-gradient-to-br from-amber-50/60 via-amber-100/20 to-white border-amber-300/80 shadow-xs'
              : 'bg-slate-900 border-amber-900/60'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span className={`text-xs font-bold ${isLight ? 'text-slate-900' : 'text-slate-100'}`}>
                Recommended for {profession || 'your role'}
              </span>
              <span className="text-[10px] text-slate-400">
                (Click to add individually or add all)
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={fetchSuggestions}
                disabled={loading}
                className="p-1 text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40 rounded transition cursor-pointer"
                title="Regenerate suggestions"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition cursor-pointer"
                title="Close"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {error ? (
            <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>
          ) : suggestedSkills.length > 0 ? (
            <div className="space-y-2">
              <div className="flex flex-wrap gap-1.5">
                {suggestedSkills.map((skill) => {
                  const isAdded =
                    addedNames.has(skill.name.toLowerCase()) ||
                    currentSkills.some((s) => s.name.toLowerCase() === skill.name.toLowerCase());
                  return (
                    <button
                      key={skill.name}
                      type="button"
                      disabled={isAdded}
                      onClick={() => handleAdd(skill)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium border flex items-center gap-1.5 transition cursor-pointer ${
                        isAdded
                          ? 'bg-amber-100/70 dark:bg-amber-950/50 border-amber-300 dark:border-amber-800 text-amber-950 dark:text-amber-200 opacity-90 cursor-default font-semibold'
                          : isLight
                          ? 'bg-white hover:bg-amber-50 border-amber-200/90 text-stone-900 shadow-2xs hover:border-amber-400'
                          : 'bg-slate-800 hover:bg-amber-950/50 border-slate-700 text-amber-200 hover:border-amber-500'
                      }`}
                    >
                      {isAdded ? (
                        <>
                          <Check className="w-3 h-3 text-amber-600 dark:text-amber-400 stroke-[3]" />
                          <span>{skill.name}</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3 h-3 text-amber-500" />
                          <span>{skill.name}</span>
                          <span className="text-[9px] px-1.5 py-0.2 rounded bg-amber-500/15 text-amber-900 dark:text-amber-300 opacity-90 font-normal">
                            {skill.category}
                          </span>
                        </>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between pt-1 border-t border-amber-200/60 dark:border-amber-950">
                <span className="text-[10px] text-slate-400">
                  {providerUsed ? `Powered by ${providerUsed}` : 'FolioVerse AI Engine'}
                </span>
                <button
                  type="button"
                  onClick={handleAddAll}
                  className="px-2.5 py-1 rounded-xl text-xs font-bold bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 hover:from-amber-500 hover:to-amber-600 text-stone-950 transition cursor-pointer flex items-center gap-1 shadow-xs active:scale-95"
                >
                  <Plus className="w-3 h-3 text-stone-950 stroke-[3]" />
                  <span>Add All Recommended</span>
                </button>
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-400 italic">No new skills suggested based on your current profile.</p>
          )}
        </div>
      )}
    </div>
  );
};

