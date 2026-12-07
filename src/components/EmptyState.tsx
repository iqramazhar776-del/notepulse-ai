import React from 'react';
import { Sparkles, Plus, Mic, Upload, FileText, ArrowRight } from 'lucide-react';
import { SAMPLE_MEETINGS } from '../data/sampleMeetings';

interface EmptyStateProps {
  onNewMeetingClick: () => void;
  onLoadSample: (sampleId: string) => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  onNewMeetingClick,
  onLoadSample
}) => {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-white overflow-y-auto">
      <div className="max-w-lg space-y-6">
        <div className="w-20 h-20 rounded-3xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto shadow-xl shadow-indigo-100">
          <Sparkles className="w-10 h-10 animate-pulse" />
        </div>

        <div className="space-y-2">
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Welcome to NotePulse <span className="text-indigo-600">AI</span>
          </h2>
          <p className="text-slate-500 text-base leading-relaxed">
            Your international-grade AI meeting workspace. Record live audio, upload files, or paste transcripts to generate executive summaries, action items, and intelligent answers instantly.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            onClick={onNewMeetingClick}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-lg shadow-indigo-200 transition-all active:scale-95"
          >
            <Plus className="w-5 h-5" />
            <span>Create New Meeting</span>
          </button>
        </div>

        <div className="border-t border-slate-200 pt-6 mt-8 space-y-3">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Or Click a Sample Meeting to Explore Instantly
          </div>
          <div className="grid grid-cols-1 gap-3">
            {SAMPLE_MEETINGS.map((sample) => (
              <button
                key={sample.id}
                onClick={() => onLoadSample(sample.id)}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-white hover:border-indigo-300 hover:shadow-md text-left transition-all group flex items-center justify-between"
              >
                <div className="space-y-1 pr-4">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold px-2 py-0.5 rounded bg-indigo-100 text-indigo-700">Preset</span>
                    <span className="text-xs text-slate-500 font-mono">{sample.duration}</span>
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm group-hover:text-indigo-600 transition-colors">
                    {sample.title}
                  </h4>
                </div>
                <ArrowRight className="w-5 h-5 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all shrink-0" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
