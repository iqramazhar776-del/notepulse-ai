import React, { useState } from 'react';
import { 
  Copy, 
  Download, 
  Printer, 
  Check, 
  Calendar, 
  Users, 
  Globe, 
  Clock, 
  CheckSquare, 
  MessageSquare, 
  FileText, 
  Sparkles, 
  Plus, 
  Trash2, 
  Send,
  AlertCircle,
  Tag,
  CheckCircle2,
  ListTodo
} from 'lucide-react';
import { Meeting, ActionItem, SupportedLanguage } from '../types';

interface MeetingDetailProps {
  meeting: Meeting;
  onUpdateMeeting: (updated: Meeting) => void;
  currentLanguage: SupportedLanguage;
  onShowToast: (message: string) => void;
  onAskAi: (message: string, history: Array<{ role: string; content: string }>) => Promise<string>;
}

export const MeetingDetail: React.FC<MeetingDetailProps> = ({
  meeting,
  onUpdateMeeting,
  currentLanguage,
  onShowToast,
  onAskAi
}) => {
  const [activeTab, setActiveTab] = useState<'summary' | 'actions' | 'transcript' | 'askai'>('summary');
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleText, setTitleText] = useState(meeting.title);

  // Action item new form
  const [newTaskText, setNewTaskText] = useState('');
  const [newAssignee, setNewAssignee] = useState('');
  const [newPriority, setNewPriority] = useState<'High' | 'Medium' | 'Low'>('Medium');
  const [newDueDate, setNewDueDate] = useState('');

  // Transcript search
  const [transcriptSearch, setTranscriptSearch] = useState('');

  // Ask AI state
  const [chatInput, setChatInput] = useState('');
  const [chatHistory, setChatHistory] = useState<Array<{ role: string; content: string }>>([
    { role: 'model', content: `Hello! I'm your NotePulse AI assistant for "${meeting.title}". How can I help you analyze, follow-up, or summarize this meeting?` }
  ]);
  const [isAiThinking, setIsAiThinking] = useState(false);

  const handleSaveTitle = () => {
    if (titleText.trim()) {
      onUpdateMeeting({ ...meeting, title: titleText.trim() });
    }
    setIsEditingTitle(false);
  };

  const handleToggleActionItem = (itemId: string) => {
    const updatedActionItems = meeting.actionItems.map(item => 
      item.id === itemId ? { ...item, completed: !item.completed } : item
    );
    onUpdateMeeting({ ...meeting, actionItems: updatedActionItems });
    onShowToast('Action item updated');
  };

  const handleDeleteActionItem = (itemId: string) => {
    const updatedActionItems = meeting.actionItems.filter(item => item.id !== itemId);
    onUpdateMeeting({ ...meeting, actionItems: updatedActionItems });
    onShowToast('Action item deleted');
  };

  const handleAddActionItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskText.trim()) return;

    const newItem: ActionItem = {
      id: `act-${Date.now()}`,
      task: newTaskText.trim(),
      assignee: newAssignee.trim() || 'Unassigned',
      priority: newPriority,
      dueDate: newDueDate.trim() || 'TBD',
      completed: false
    };

    onUpdateMeeting({ ...meeting, actionItems: [...meeting.actionItems, newItem] });
    setNewTaskText('');
    setNewAssignee('');
    setNewDueDate('');
    onShowToast('Action item added');
  };

  const handleCopyMarkdown = () => {
    const md = `# ${meeting.title}
Date: ${meeting.date}
Language: ${meeting.language}

## Executive Summary
${meeting.executiveSummary}

## Key Decisions
${meeting.keyDecisions.map(d => `- ${d}`).join('\n')}

## Action Items
${meeting.actionItems.map(a => `- [${a.completed ? 'x' : ' '}] ${a.task} (${a.assignee} - ${a.priority}, Due: ${a.dueDate})`).join('\n')}
`;
    navigator.clipboard.writeText(md);
    onShowToast('Copied markdown to clipboard');
  };

  const handleDownloadMarkdown = () => {
    const md = `# ${meeting.title}
Date: ${meeting.date}
Language: ${meeting.language}

## Executive Summary
${meeting.executiveSummary}

## Key Topics
${meeting.keyTopics.map(t => `- ${t}`).join('\n')}

## Key Decisions
${meeting.keyDecisions.map(d => `- ${d}`).join('\n')}

## Action Items
${meeting.actionItems.map(a => `- [${a.completed ? 'x' : ' '}] ${a.task} (${a.assignee} - ${a.priority}, Due: ${a.dueDate})`).join('\n')}

## Full Transcript
${meeting.transcript.map(t => `[${t.timestamp}] ${t.speaker}: ${t.text}`).join('\n\n')}
`;
    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${meeting.title.toLowerCase().replace(/[^a-z0-9]/g, '-')}.md`;
    a.click();
    URL.revokeObjectURL(url);
    onShowToast('Markdown file downloaded');
  };

  const handlePrint = () => {
    window.print();
  };

  const handleSendChat = async (messageText: string) => {
    if (!messageText.trim() || isAiThinking) return;

    const userMsg = messageText.trim();
    setChatInput('');
    const newHistory = [...chatHistory, { role: 'user', content: userMsg }];
    setChatHistory(newHistory);
    setIsAiThinking(true);

    try {
      const reply = await onAskAi(userMsg, newHistory);
      setChatHistory([...newHistory, { role: 'model', content: reply }]);
    } catch (err: any) {
      setChatHistory([...newHistory, { role: 'model', content: 'Sorry, I encountered an error answering your question. Please try again.' }]);
    } finally {
      setIsAiThinking(false);
    }
  };

  const filteredTranscript = meeting.transcript.filter(t => 
    t.text.toLowerCase().includes(transcriptSearch.toLowerCase()) ||
    t.speaker.toLowerCase().includes(transcriptSearch.toLowerCase())
  );

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-white">
      {/* Meeting Header */}
      <div className="border-b border-slate-200 px-6 py-5 bg-white">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5 flex-1">
            {isEditingTitle ? (
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={titleText}
                  onChange={(e) => setTitleText(e.target.value)}
                  className="text-xl font-bold text-slate-900 border-b-2 border-indigo-600 focus:outline-none w-full max-w-2xl py-0.5"
                  autoFocus
                />
                <button
                  onClick={handleSaveTitle}
                  className="px-3 py-1 bg-indigo-600 text-white rounded-lg text-xs font-semibold"
                >
                  Save
                </button>
              </div>
            ) : (
              <h1
                onClick={() => setIsEditingTitle(true)}
                className="text-2xl font-extrabold text-slate-900 tracking-tight cursor-pointer hover:text-indigo-600 transition-colors"
                title="Click to edit title"
              >
                {meeting.title}
              </h1>
            )}

            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
              <span className="flex items-center gap-1 font-mono">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                {meeting.date}
              </span>
              <span className="flex items-center gap-1 font-mono">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                {meeting.duration}
              </span>
              <span className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 font-medium">
                <Globe className="w-3 h-3" />
                {meeting.language}
              </span>
              <span className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium">
                <Users className="w-3 h-3" />
                {meeting.participants.length} Participants
              </span>
            </div>
          </div>

          {/* Export Actions */}
          <div className="flex items-center gap-2 no-print shrink-0">
            <button
              onClick={handleCopyMarkdown}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs transition-all"
              title="Copy as Markdown"
            >
              <Copy className="w-4 h-4 text-slate-500" />
              <span className="hidden sm:inline">Copy Markdown</span>
            </button>
            <button
              onClick={handleDownloadMarkdown}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs transition-all"
              title="Download .md file"
            >
              <Download className="w-4 h-4 text-slate-500" />
              <span className="hidden sm:inline">Download</span>
            </button>
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs transition-all"
              title="Print or Save PDF"
            >
              <Printer className="w-4 h-4 text-slate-500" />
              <span className="hidden sm:inline">PDF / Print</span>
            </button>
          </div>
        </div>

        {/* 4 Clean Tabs */}
        <div className="flex border-b border-slate-200 gap-6 mt-6 no-print">
          <button
            onClick={() => setActiveTab('summary')}
            className={`pb-3 border-b-2 font-semibold text-sm flex items-center gap-2 transition-all ${activeTab === 'summary' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
          >
            <Sparkles className="w-4 h-4" />
            <span>Summary & Decisions</span>
          </button>
          <button
            onClick={() => setActiveTab('actions')}
            className={`pb-3 border-b-2 font-semibold text-sm flex items-center gap-2 transition-all ${activeTab === 'actions' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
          >
            <ListTodo className="w-4 h-4" />
            <span>Action Items ({meeting.actionItems.filter(i => !i.completed).length})</span>
          </button>
          <button
            onClick={() => setActiveTab('transcript')}
            className={`pb-3 border-b-2 font-semibold text-sm flex items-center gap-2 transition-all ${activeTab === 'transcript' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
          >
            <FileText className="w-4 h-4" />
            <span>Full Transcript</span>
          </button>
          <button
            onClick={() => setActiveTab('askai')}
            className={`pb-3 border-b-2 font-semibold text-sm flex items-center gap-2 transition-all ${activeTab === 'askai' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>Ask AI Assistant</span>
          </button>
        </div>
      </div>

      {/* Tab Contents */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar print-container">
        {/* Tab 1: Summary & Decisions */}
        {activeTab === 'summary' && (
          <div className="max-w-4xl space-y-8 animate-in fade-in duration-200">
            {/* Executive Summary */}
            <div className="p-6 rounded-2xl bg-indigo-50/50 border border-indigo-100/80 shadow-2xs space-y-2">
              <h3 className="text-xs font-bold text-indigo-700 uppercase tracking-wider flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-600" />
                Executive Summary
              </h3>
              <p className="text-slate-800 text-base leading-relaxed font-normal">
                {meeting.executiveSummary}
              </p>
            </div>

            {/* Participants */}
            {meeting.participants.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Participants Detected
                </h3>
                <div className="flex flex-wrap gap-2">
                  {meeting.participants.map((p, idx) => (
                    <span key={idx} className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-semibold shadow-2xs">
                      {p}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Key Topics */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Key Topics Discussed
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {meeting.keyTopics.map((topic, idx) => (
                  <div key={idx} className="p-4 rounded-xl border border-slate-200 bg-white shadow-2xs flex items-start gap-3">
                    <div className="w-6 h-6 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center shrink-0 font-mono text-xs font-bold">
                      {idx + 1}
                    </div>
                    <span className="text-sm font-medium text-slate-800 leading-snug">{topic}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Key Decisions */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Key Decisions Made
              </h3>
              <div className="space-y-2.5">
                {meeting.keyDecisions.map((decision, idx) => (
                  <div key={idx} className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/40 shadow-2xs flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    <span className="text-sm font-semibold text-slate-900 leading-snug">{decision}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Action Items */}
        {activeTab === 'actions' && (
          <div className="max-w-4xl space-y-6 animate-in fade-in duration-200">
            {/* Add action item form */}
            <form onSubmit={handleAddActionItem} className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-3">
              <div className="text-xs font-bold text-slate-600 uppercase tracking-wider">
                Add New Action Item
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <input
                  type="text"
                  placeholder="Task description..."
                  value={newTaskText}
                  onChange={(e) => setNewTaskText(e.target.value)}
                  className="sm:col-span-5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
                <input
                  type="text"
                  placeholder="Assignee (e.g. Alex)"
                  value={newAssignee}
                  onChange={(e) => setNewAssignee(e.target.value)}
                  className="sm:col-span-3 px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
                <select
                  value={newPriority}
                  onChange={(e) => setNewPriority(e.target.value as any)}
                  className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm text-slate-800 focus:outline-none"
                >
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
                <input
                  type="text"
                  placeholder="Due Date"
                  value={newDueDate}
                  onChange={(e) => setNewDueDate(e.target.value)}
                  className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm text-slate-800 focus:outline-none"
                />
              </div>
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-sm transition-all"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Task</span>
                </button>
              </div>
            </form>

            {/* Action Items List */}
            <div className="space-y-3">
              {meeting.actionItems.length === 0 ? (
                <div className="text-center py-12 text-slate-400 text-sm">
                  No action items assigned for this meeting yet.
                </div>
              ) : (
                meeting.actionItems.map((item) => {
                  const priorityColor = 
                    item.priority === 'High' ? 'bg-rose-50 text-rose-700 border-rose-200' :
                    item.priority === 'Medium' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                    'bg-slate-100 text-slate-600 border-slate-200';

                  return (
                    <div
                      key={item.id}
                      className={`p-4 rounded-xl border transition-all flex items-start justify-between gap-4 ${item.completed ? 'bg-slate-50/80 border-slate-200 opacity-75' : 'bg-white border-slate-200 shadow-2xs hover:border-slate-300'}`}
                    >
                      <div className="flex items-start gap-3.5 flex-1">
                        <input
                          type="checkbox"
                          checked={item.completed}
                          onChange={() => handleToggleActionItem(item.id)}
                          className="w-5 h-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer mt-0.5"
                        />
                        <div className="space-y-1 flex-1">
                          <p className={`text-sm font-semibold text-slate-900 ${item.completed ? 'line-through text-slate-400' : ''}`}>
                            {item.task}
                          </p>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 font-mono">
                            <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">
                              👤 {item.assignee}
                            </span>
                            <span className={`px-2 py-0.5 rounded border font-semibold ${priorityColor}`}>
                              {item.priority}
                            </span>
                            <span>📅 Due: {item.dueDate}</span>
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => handleDeleteActionItem(item.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                        title="Delete action item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* Tab 3: Full Transcript */}
        {activeTab === 'transcript' && (
          <div className="max-w-4xl space-y-6 animate-in fade-in duration-200">
            <div className="relative">
              <input
                type="text"
                placeholder="Search transcript by speaker or keyword..."
                value={transcriptSearch}
                onChange={(e) => setTranscriptSearch(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 shadow-2xs"
              />
            </div>

            <div className="space-y-4">
              {filteredTranscript.length === 0 ? (
                <div className="text-center py-12 text-slate-400 text-sm">
                  No transcript entries match your search.
                </div>
              ) : (
                filteredTranscript.map((entry, idx) => (
                  <div key={idx} className="p-4 rounded-xl border border-slate-200 bg-white shadow-2xs space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900 text-sm">{entry.speaker}</span>
                      <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 text-indigo-600">
                        [{entry.timestamp}]
                      </span>
                    </div>
                    <p className="text-slate-700 text-sm leading-relaxed">
                      {entry.text}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Tab 4: Ask AI Assistant */}
        {activeTab === 'askai' && (
          <div className="max-w-4xl flex flex-col h-[600px] bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden animate-in fade-in duration-200">
            {/* Quick action chips */}
            <div className="p-3 bg-slate-50 border-b border-slate-200 flex flex-wrap gap-2 items-center">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider mr-1">Quick Prompts:</span>
              <button
                onClick={() => handleSendChat("Draft a professional follow-up email to send to all meeting participants summarizing key decisions and action items.")}
                className="px-3 py-1.5 rounded-xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold transition-all"
              >
                ✉️ Draft Follow-Up Email
              </button>
              <button
                onClick={() => handleSendChat("Summarize this meeting into a concise message suitable for Slack or WhatsApp.")}
                className="px-3 py-1.5 rounded-xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold transition-all"
              >
                💬 Summarize for Slack/WhatsApp
              </button>
              <button
                onClick={() => handleSendChat("List potential risks, bottlenecks, or blockers discussed during this meeting.")}
                className="px-3 py-1.5 rounded-xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold transition-all"
              >
                ⚠️ List Risks & Blockers
              </button>
            </div>

            {/* Chat messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
              {chatHistory.map((msg, idx) => {
                const isUser = msg.role === 'user';
                return (
                  <div key={idx} className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${isUser ? 'bg-indigo-600 text-white rounded-br-xs' : 'bg-slate-100 text-slate-800 rounded-bl-xs border border-slate-200'}`}>
                      <div className="font-semibold text-xs mb-1 opacity-75">
                        {isUser ? 'You' : 'NotePulse AI Assistant'}
                      </div>
                      <div className="whitespace-pre-wrap">{msg.content}</div>
                    </div>
                  </div>
                );
              })}
              {isAiThinking && (
                <div className="flex justify-start">
                  <div className="bg-slate-100 border border-slate-200 text-slate-600 rounded-2xl rounded-bl-xs px-4 py-3 text-sm flex items-center gap-2">
                    <Sparkles className="w-4 h-4 animate-spin text-indigo-600" />
                    <span>Analyzing meeting context...</span>
                  </div>
                </div>
              )}
            </div>

            {/* Chat input */}
            <div className="p-3 border-t border-slate-200 bg-white">
              <form onSubmit={(e) => { e.preventDefault(); handleSendChat(chatInput); }} className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Ask anything about this meeting..."
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
                <button
                  type="submit"
                  disabled={!chatInput.trim() || isAiThinking}
                  className="p-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white transition-all shadow-md shadow-indigo-200"
                >
                  <Send className="w-5 h-5" />
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
