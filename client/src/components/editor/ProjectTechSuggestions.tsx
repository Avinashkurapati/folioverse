import React, { useState } from 'react';
import { Sparkles, Loader2, Plus, Check, X } from 'lucide-react';
import { api } from '../../services/api';

interface ProjectTechSuggestionsProps {
  projectTitle: string;
  projectSubtitle?: string;
  projectDescription?: string;
  currentTech: string[];
  onAddTech: (tech: string) => void;
  isLight?: boolean;
}

export const ProjectTechSuggestions: React.FC<ProjectTechSuggestionsProps> = ({
  projectTitle,
  projectSubtitle,
  projectDescription,
  currentTech,
  onAddTech,
  isLight = true,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [suggested, setSuggested] = useState<string[]>([]);
  const [added, setAdded] = useState<Set<string>>(new Set());

  const handleFetch = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.aiSuggestProjectTech({
        projectTitle,
        projectSubtitle,
        projectDescription,
        currentTech,
      });
      setSuggested(res.suggestedTechnologies);
      setIsOpen(true);
    } catch (err: any) {
      setError(err.message || 'Failed to suggest technologies');
      setIsOpen(true);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = (tech: string) => {
    onAddTech(tech);
    setAdded((prev) => new Set(prev).add(tech.toLowerCase()));
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={handleFetch}
          disabled={loading}
          className="text-[10px] font-bold text-amber-600 dark:text-amber-400 hover:text-amber-700 hover:underline inline-flex items-center gap-1 cursor-pointer"
        >
          {loading ? (
            <>
              <Loader2 className="w-3 h-3 animate-spin text-amber-500" />
              <span>Suggesting tech...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-3 h-3 text-amber-500" />
              <span>Suggest Tech with AI</span>
            </>
          )}
        </button>
      </div>

      {isOpen && (
        <div
          className={`p-2.5 rounded-xl border space-y-2 transition ${
            isLight
              ? 'bg-amber-50/60 border-amber-200/80'
              : 'bg-amber-950/20 border-amber-900/60'
          }`}
        >
          <div className="flex items-center justify-between text-[11px] font-bold text-amber-950 dark:text-amber-200">
            <span>Recommended Technologies:</span>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="text-slate-400 hover:text-slate-600 p-0.5"
            >
              <X className="w-3 h-3" />
            </button>
          </div>

          {error ? (
            <p className="text-[10px] text-rose-600">{error}</p>
          ) : suggested.length > 0 ? (
            <div className="flex flex-wrap gap-1">
              {suggested.map((tech) => {
                const isAlreadyAdded =
                  added.has(tech.toLowerCase()) ||
                  currentTech.some((t) => t.toLowerCase() === tech.toLowerCase());
                return (
                  <button
                    key={tech}
                    type="button"
                    disabled={isAlreadyAdded}
                    onClick={() => handleAdd(tech)}
                    className={`px-2 py-0.5 rounded text-[10px] font-medium border flex items-center gap-1 transition ${
                      isAlreadyAdded
                        ? 'bg-amber-100/70 border-amber-300 text-amber-950 opacity-80 cursor-default font-semibold'
                        : isLight
                        ? 'bg-white hover:bg-amber-50 border-amber-200 text-stone-800 cursor-pointer hover:border-amber-400'
                        : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-amber-200 cursor-pointer hover:border-amber-500'
                    }`}
                  >
                    {isAlreadyAdded ? <Check className="w-2.5 h-2.5 text-amber-600 stroke-[3]" /> : <Plus className="w-2.5 h-2.5 text-amber-500" />}
                    <span>{tech}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="text-[10px] text-slate-400 italic">No additional tech recommendations.</p>
          )}
        </div>
      )}
    </div>
  );
};

