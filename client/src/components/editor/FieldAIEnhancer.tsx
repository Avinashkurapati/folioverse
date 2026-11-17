import React from 'react';
import {
  Sparkles,
  Loader2,
  Check,
  RotateCcw,
  X,
  SlidersHorizontal,
  SplitSquareVertical,
  AlertCircle,
} from 'lucide-react';
import { useFieldAIStore, AITone } from '../../store/fieldAIStore';

export interface FieldAIContext {
  fullName?: string;
  profession?: string;
  tagline?: string;
  skills?: string[];
  role?: string;
  company?: string;
  projectTitle?: string;
  projectSubtitle?: string;
  projectDescription?: string;
  metrics?: string;
  awardTitle?: string;
  certName?: string;
  certIssuer?: string;
  institution?: string;
  degree?: string;
  field?: string;
  experiences?: Array<{ role: string; company: string; description?: string }>;
  projects?: Array<{ title: string; description?: string; technologies?: string[] }>;
}

interface FieldAIButtonProps {
  fieldKey: string;
  fieldType: string;
  currentValue: string;
  context?: FieldAIContext;
  label?: string;
  isLight?: boolean;
  className?: string;
}

export const FieldAIButton: React.FC<FieldAIButtonProps> = ({
  fieldKey,
  fieldType,
  currentValue,
  context,
  label = 'Generate with AI',
  isLight = true,
  className = '',
}) => {
  const { fields, generateField } = useFieldAIStore();
  const state = fields[fieldKey];
  const isLoading = state?.status === 'loading';

  const handleGenerate = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    generateField({
      fieldKey,
      fieldType,
      currentValue,
      tone: state?.tone || 'professional',
      context,
    });
  };

  return (
    <button
      type="button"
      onClick={handleGenerate}
      disabled={isLoading}
      title="Enhance this field with FolioVerse AI"
      className={`px-3 py-1 rounded-xl text-xs font-bold shadow-xs inline-flex items-center gap-1.5 transition cursor-pointer active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed ${
        isLoading
          ? 'bg-amber-500 text-stone-950 font-bold'
          : 'bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 hover:from-amber-500 hover:to-amber-600 text-stone-950 font-bold shadow-[0_2px_10px_rgba(245,158,11,0.25)] border border-amber-300/40'
      } ${className}`}
    >
      {isLoading ? (
        <>
          <Loader2 className="w-3 h-3 animate-spin shrink-0 text-stone-950" />
          <span>Generating...</span>
        </>
      ) : (
        <>
          <Sparkles className="w-3 h-3 text-stone-950 shrink-0" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
};

interface FieldAILabelProps {
  label: string;
  sublabel?: string;
  fieldKey: string;
  fieldType: string;
  currentValue: string;
  context?: FieldAIContext;
  buttonLabel?: string;
  isLight?: boolean;
}

export const FieldAILabel: React.FC<FieldAILabelProps> = ({
  label,
  sublabel,
  fieldKey,
  fieldType,
  currentValue,
  context,
  buttonLabel = 'Generate with AI',
  isLight = true,
}) => {
  return (
    <div className="flex items-center justify-between gap-2 mb-1">
      <div className="flex items-center gap-2 min-w-0">
        <label className={`text-[11px] font-semibold truncate ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
          {label}
        </label>
        {sublabel && (
          <span className="text-[9px] font-normal opacity-70 truncate hidden sm:inline">
            ({sublabel})
          </span>
        )}
      </div>
      <FieldAIButton
        fieldKey={fieldKey}
        fieldType={fieldType}
        currentValue={currentValue}
        context={context}
        label={buttonLabel}
        isLight={isLight}
      />
    </div>
  );
};

interface FieldAIInlinePreviewProps {
  fieldKey: string;
  fieldType: string;
  fieldTitle?: string;
  currentValue: string;
  context?: FieldAIContext;
  onApply: (newVal: string) => void;
  isLight?: boolean;
}

export const FieldAIInlinePreview: React.FC<FieldAIInlinePreviewProps> = ({
  fieldKey,
  fieldType,
  fieldTitle = 'content',
  currentValue,
  context,
  onApply,
  isLight = true,
}) => {
  const { fields, generateField, setTone, toggleDiff, clearField } = useFieldAIStore();
  const state = fields[fieldKey];

  if (!state || state.status === 'idle') return null;

  const { status, generatedText, originalText, error, tone, providerUsed, isFallback, showDiff } = state;

  const toneOptions: { id: AITone; label: string }[] = [
    { id: 'professional', label: 'Professional' },
    { id: 'concise', label: 'Concise' },
    { id: 'recruiter', label: 'Recruiter-focused' },
    { id: 'ats', label: 'ATS-friendly' },
  ];

  const handleToneChange = (newTone: AITone) => {
    setTone(fieldKey, newTone);
    generateField({
      fieldKey,
      fieldType,
      currentValue,
      tone: newTone,
      context,
    });
  };

  const handleRegenerate = (e: React.MouseEvent) => {
    e.preventDefault();
    generateField({
      fieldKey,
      fieldType,
      currentValue,
      tone,
      context,
    });
  };

  const handleApply = (e: React.MouseEvent) => {
    e.preventDefault();
    if (generatedText) {
      onApply(generatedText);
      clearField(fieldKey);
    }
  };

  const handleCancel = (e: React.MouseEvent) => {
    e.preventDefault();
    clearField(fieldKey);
  };

  // State: Loading
  if (status === 'loading') {
    return (
      <div
        className={`mt-2 p-3.5 rounded-2xl border transition-all animate-pulse ${
          isLight
            ? 'bg-amber-50/70 border-amber-300/80 text-slate-700'
            : 'bg-amber-950/20 border-amber-900/60 text-slate-300'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <Loader2 className="w-4 h-4 text-amber-500 animate-spin shrink-0" />
          <div className="flex-1 min-w-0">
            <span className="text-xs font-bold text-amber-950 dark:text-amber-200">
              Generating improved {fieldTitle} with AI...
            </span>
            <p className="text-[10px] text-amber-700/80 dark:text-amber-400/80 mt-0.5">
              Preserving your facts while applying {tone} polish.
            </p>
          </div>
          <button
            type="button"
            onClick={handleCancel}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1"
            title="Cancel generation"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    );
  }

  // State: Error
  if (status === 'error') {
    return (
      <div
        className={`mt-2 p-3.5 rounded-2xl border ${
          isLight ? 'bg-rose-50/70 border-rose-200' : 'bg-rose-950/30 border-rose-900/50'
        }`}
      >
        <div className="flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <h5 className="text-xs font-bold text-rose-800 dark:text-rose-200">AI Generation Error</h5>
            <p className="text-[11px] text-rose-700 dark:text-rose-300 mt-0.5">{error}</p>
            <div className="flex items-center gap-2 mt-2">
              <button
                type="button"
                onClick={handleRegenerate}
                className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white transition cursor-pointer"
              >
                Retry
              </button>
              <button
                type="button"
                onClick={handleCancel}
                className="px-2.5 py-1 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // State: Success - Matches the reference image layout and styling exactly
  return (
    <div
      className={`mt-2 p-3.5 sm:p-4 rounded-2xl border shadow-xs space-y-3 transition-all ${
        isLight
          ? 'bg-gradient-to-br from-amber-50/60 via-amber-100/20 to-white border-amber-300/80 shadow-amber-100/30'
          : 'bg-gradient-to-br from-slate-900 via-amber-950/25 to-slate-900 border-amber-900/60'
      }`}
    >
      {/* Header Row */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2 min-w-0">
          <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
          <span className={`text-xs font-bold truncate ${isLight ? 'text-slate-900' : 'text-slate-100'}`}>
            AI rewritten {fieldTitle}
          </span>
        </div>

        {/* Action Controls: Apply, Regenerate, Cancel */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleApply}
            className="px-3 py-1 rounded-xl text-xs font-bold bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 hover:from-amber-500 hover:to-amber-600 text-stone-950 shadow-xs inline-flex items-center gap-1.5 transition cursor-pointer active:scale-95"
            title="Apply this improved content to your field"
          >
            <Check className="w-3.5 h-3.5 text-stone-950 stroke-[3]" />
            <span>Apply</span>
          </button>

          <button
            type="button"
            onClick={handleRegenerate}
            className={`px-3 py-1 rounded-xl text-xs font-semibold border inline-flex items-center gap-1.5 transition cursor-pointer active:scale-95 ${
              isLight
                ? 'border-amber-300 bg-white text-amber-900 hover:bg-amber-50 shadow-2xs'
                : 'border-amber-800 bg-slate-900 text-amber-300 hover:bg-amber-950/60'
            }`}
            title="Generate another version with the same context"
          >
            <RotateCcw className="w-3 h-3 text-amber-600 dark:text-amber-400" />
            <span>Regenerate</span>
          </button>

          <button
            type="button"
            onClick={handleCancel}
            className={`p-1.5 rounded-lg transition cursor-pointer ${
              isLight
                ? 'text-slate-400 hover:text-slate-700 hover:bg-slate-200/60'
                : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800'
            }`}
            title="Discard without applying"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Tone Controls & Diff Toggle */}
      <div className="flex items-center justify-between gap-2 flex-wrap pt-0.5 border-t border-amber-200/60 dark:border-amber-900/40">
        <div className="flex items-center gap-1 flex-wrap">
          <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 mr-1 flex items-center gap-1">
            <SlidersHorizontal className="w-2.5 h-2.5 text-amber-500" />
            Tone:
          </span>
          {toneOptions.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => handleToneChange(opt.id)}
              className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition cursor-pointer ${
                tone === opt.id
                  ? 'bg-amber-400 text-stone-950 shadow-xs'
                  : isLight
                  ? 'bg-white/80 border border-slate-200 text-slate-600 hover:bg-amber-50 hover:text-amber-800 hover:border-amber-300'
                  : 'bg-slate-900 border border-slate-800 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {originalText && (
          <button
            type="button"
            onClick={() => toggleDiff(fieldKey)}
            className={`text-[10px] font-semibold inline-flex items-center gap-1 transition cursor-pointer ${
              showDiff
                ? 'text-amber-600 dark:text-amber-400 underline'
                : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
            }`}
          >
            <SplitSquareVertical className="w-3 h-3 text-amber-500" />
            <span>{showDiff ? 'Hide Comparison' : 'Compare Original'}</span>
          </button>
        )}
      </div>

      {/* Content Display */}
      {showDiff && originalText ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs pt-1">
          <div
            className={`p-2.5 rounded-xl border ${
              isLight ? 'bg-slate-100/70 border-slate-200 text-slate-600' : 'bg-slate-950/60 border-slate-800 text-slate-400'
            }`}
          >
            <div className="text-[9px] font-bold uppercase tracking-wider text-slate-400 mb-1">Original</div>
            <p className="whitespace-pre-wrap leading-relaxed text-xs">{originalText}</p>
          </div>
          <div
            className={`p-2.5 rounded-xl border ${
              isLight ? 'bg-amber-50/70 border-amber-300 text-amber-950' : 'bg-amber-950/40 border-amber-900/60 text-amber-200'
            }`}
          >
            <div className="text-[9px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 mb-1 flex items-center gap-1">
              <Sparkles className="w-2.5 h-2.5 text-amber-500" />
              AI Enhanced ({tone})
            </div>
            <p className="whitespace-pre-wrap leading-relaxed text-xs">{generatedText}</p>
          </div>
        </div>
      ) : (
        <div
          className={`p-3 rounded-xl border text-xs leading-relaxed whitespace-pre-wrap ${
            isLight
              ? 'bg-white/90 border-amber-200/70 text-slate-800'
              : 'bg-slate-900/80 border-amber-950 text-slate-200'
          }`}
        >
          {generatedText}
        </div>
      )}

      {/* Footer Meta */}
      <div className="flex items-center justify-between text-[10px] text-slate-400 dark:text-slate-500 pt-1">
        <span className="flex items-center gap-1">
          <Sparkles className="w-2.5 h-2.5 text-amber-500" />
          <span>Powered by {providerUsed || 'FolioVerse AI Engine'}{isFallback ? ' (Offline Heuristic)' : ''}</span>
        </span>
        <span className="text-[9px] opacity-75">Click Apply to update this field</span>
      </div>
    </div>
  );
};

