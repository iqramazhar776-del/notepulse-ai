import React, { useState } from 'react';
import { 
  Search, 
  Mic, 
  FileAudio, 
  FileText, 
  Sparkles, 
  Trash2, 
  Edit2, 
  CheckCircle2, 
  Clock, 
  CheckSquare,
  Calendar,
  Layers
} from 'lucide-react';
import { Meeting } from '../types';

interface SidebarProps {
  meetings: Meeting[];
  activeMeetingId: string | null;
  onSelectMeeting: (id: string) => void;
  onDeleteMeeting: (id: string, e: React.MouseEvent) => void;
  onRenameMeeting: (id: string, newTitle: string) => void;
  isOpen: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({
  meetings,
  activeMeetingId,
  onSelectMeeting,
  onDeleteMeeting,
  onRenameMeeting,
  isOpen
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitleText, setEditTitleText] = useState('');

  const filteredMeetings = meetings.filter(m => 
    m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    m.executiveSummary.toLowerCase().includes(searchQuery.toLowerCase()) ||
    m.keyTopics.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  // Compute KPI stats
  const totalMeetings = meetings.length;
  const allActionItems = meetings.flatMap(m => m.actionItems);
  const pendingTasks = allActionItems.filter(item => !item.completed).length;
  const completedTasks = allActionItems.filter(item => item.completed).length;

  const getSourceIcon = (sourceType: Meeting['sourceType']) => {
    switch (sourceType) {
      case 'mic':
        return <Mic className="w-3.5 h-3.5 text-rose-500" />;
      case 'audio':
        return <FileAudio className="w-3.5 h-3.5 text-indigo-500" />;
      case 'text':
        return <FileText className="w-3.5 h-3.5 text-emerald-500" />;
      case 'sample':
      default:
        return <Sparkles className="w-3.5 h-3.5 text-amber-500" />;
    }
  };

  const handleStartRename = (meeting: Meeting, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(meeting.id);
    setEditTitleText(meeting.title);
  };

  const handleSaveRename = (id: string, e: React.FormEvent) => {
    e.preventDefault();
    if (editTitleText.trim()) {
      onRenameMeeting(id, editTitleText.trim());
    }
    setEditingId(null);
  };

  return (
    <aside className={`fixed inset-y-0 left-0 z-30 w-80 bg-slate-50 border-r border-slate-200 flex flex-col pt-16 transition-transform duration-200 lg:static lg:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
      {/* KPI Overview Strip */}
      <div className="p-4 border-b border-slate-200 bg-white/60">
        <div className="grid grid-cols-3 gap-2">
          <div className="bg-white p-2.5 rounded-xl border border-slate-200 shadow-2xs text-center">
            <div className="text-xs text-slate-500 font-medium mb-0.5">Meetings</div>
            <div className="text-base font-bold text-slate-900 font-mono">{totalMeetings}</div>
          </div>
          <div className="bg-white p-2.5 rounded-xl border border-slate-200 shadow-2xs text-center">
            <div className="text-xs text-slate-500 font-medium mb-0.5">Pending</div>
            <div className="text-base font-bold text-amber-600 font-mono">{pendingTasks}</div>
          </div>
          <div className="bg-white p-2.5 rounded-xl border border-slate-200 shadow-2xs text-center">
            <div className="text-xs text-slate-500 font-medium mb-0.5">Done</div>
            <div className="text-base font-bold text-emerald-600 font-mono">{completedTasks}</div>
          </div>
        </div>
      </div>

      {/* Search Input */}
      <div className="p-4 pb-2">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search meetings, topics..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-2xs"
          />
        </div>
      </div>

      {/* Meetings List */}
      <div className="flex-1 overflow-y-auto px-3 py-2 space-y-1.5 custom-scrollbar">
        <div className="px-2 py-1 text-xs font-semibold text-slate-400 uppercase tracking-wider">
          Saved Meetings ({filteredMeetings.length})
        </div>

        {filteredMeetings.length === 0 ? (
          <div className="text-center py-8 px-4 text-slate-400 text-sm">
            No meetings found matching your search.
          </div>
        ) : (
          filteredMeetings.map((meeting) => {
            const isActive = activeMeetingId === meeting.id;
            const isEditing = editingId === meeting.id;

            return (
              <div
                key={meeting.id}
                onClick={() => onSelectMeeting(meeting.id)}
                className={`group relative p-3 rounded-xl border cursor-pointer transition-all ${isActive ? 'bg-white border-indigo-300 shadow-sm ring-2 ring-indigo-500/10' : 'bg-white/50 border-slate-200/80 hover:bg-white hover:border-slate-300'}`}
              >
                {isEditing ? (
                  <form onSubmit={(e) => handleSaveRename(meeting.id, e)} onClick={(e) => e.stopPropagation()}>
                    <input
                      type="text"
                      autoFocus
                      value={editTitleText}
                      onChange={(e) => setEditTitleText(e.target.value)}
                      onBlur={() => setEditingId(null)}
                      className="w-full px-2 py-1 text-sm font-semibold rounded border border-indigo-500 focus:outline-none bg-white"
                    />
                  </form>
                ) : (
                  <>
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <h4 className="font-semibold text-slate-900 text-sm leading-snug line-clamp-1">
                        {meeting.title}
                      </h4>
                      <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1 transition-opacity">
                        <button
                          onClick={(e) => handleStartRename(meeting, e)}
                          className="p-1 rounded text-slate-400 hover:text-slate-600 hover:bg-slate-100"
                          title="Rename meeting"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={(e) => onDeleteMeeting(meeting.id, e)}
                          className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                          title="Delete meeting"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs text-slate-500 font-mono">
                      <span className="flex items-center gap-1 truncate">
                        <Calendar className="w-3 h-3 text-slate-400" />
                        {meeting.date.split('•')[0]}
                      </span>
                      <span className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                        {getSourceIcon(meeting.sourceType)}
                        <span className="capitalize">{meeting.sourceType}</span>
                      </span>
                    </div>
                  </>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Footer Info */}
      <div className="p-3 border-t border-slate-200 bg-white/60 text-center text-xs text-slate-400">
        NotePulse AI v2.5 • Powered by Gemini
      </div>
    </aside>
  );
};
