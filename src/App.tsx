import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { NewMeetingModal } from './components/NewMeetingModal';
import { MeetingDetail } from './components/MeetingDetail';
import { EmptyState } from './components/EmptyState';
import { Meeting, ThemeMode, SupportedLanguage } from './types';
import { SAMPLE_MEETINGS } from './data/sampleMeetings';

export default function App() {
  // Load meetings from localStorage or default to sample meetings
  const [meetings, setMeetings] = useState<Meeting[]>(() => {
    const saved = localStorage.getItem('notepulse_meetings');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse saved meetings:', e);
      }
    }
    return SAMPLE_MEETINGS;
  });

  const [activeMeetingId, setActiveMeetingId] = useState<string | null>(() => {
    return meetings.length > 0 ? meetings[0].id : null;
  });

  // Theme & Language state stored in localStorage
  const [theme, setTheme] = useState<ThemeMode>(() => {
    return (localStorage.getItem('notepulse_theme') as ThemeMode) || 'indigo';
  });
  const [customColor, setCustomColor] = useState<string>(() => {
    return localStorage.getItem('notepulse_custom_color') || '#4f46e5';
  });
  const [language, setLanguage] = useState<SupportedLanguage>(() => {
    return (localStorage.getItem('notepulse_lang') as SupportedLanguage) || 'English';
  });

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isNewMeetingModalOpen, setIsNewMeetingModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStepText, setLoadingStepText] = useState('Initializing AI analysis...');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('notepulse_meetings', JSON.stringify(meetings));
  }, [meetings]);

  useEffect(() => {
    localStorage.setItem('notepulse_theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('notepulse_custom_color', customColor);
  }, [customColor]);

  useEffect(() => {
    localStorage.setItem('notepulse_lang', language);
  }, [language]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  const handleSelectMeeting = (id: string) => {
    setActiveMeetingId(id);
    setIsSidebarOpen(false);
  };

  const handleDeleteMeeting = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = meetings.filter(m => m.id !== id);
    setMeetings(updated);
    if (activeMeetingId === id) {
      setActiveMeetingId(updated.length > 0 ? updated[0].id : null);
    }
    showToast('Meeting deleted successfully');
  };

  const handleRenameMeeting = (id: string, newTitle: string) => {
    const updated = meetings.map(m => m.id === id ? { ...m, title: newTitle } : m);
    setMeetings(updated);
    showToast('Meeting renamed');
  };

  const handleUpdateMeeting = (updatedMeeting: Meeting) => {
    const updated = meetings.map(m => m.id === updatedMeeting.id ? updatedMeeting : m);
    setMeetings(updated);
  };

  const handleLoadSample = (sampleId: string) => {
    const sample = SAMPLE_MEETINGS.find(s => s.id === sampleId);
    if (sample) {
      // Create a unique copy with current timestamp
      const newSample: Meeting = {
        ...sample,
        id: `meeting-${Date.now()}`,
        language: language,
        createdAt: Date.now()
      };
      setMeetings([newSample, ...meetings]);
      setActiveMeetingId(newSample.id);
      setIsNewMeetingModalOpen(false);
      showToast('Sample meeting loaded successfully');
    }
  };

  // Call backend API for audio analysis
  const handleAnalyzeAudio = async (base64: string, mimeType: string) => {
    setIsLoading(true);
    setLoadingStepText('Uploading audio and listening with Gemini 2.5 flash...');

    try {
      const res = await fetch('/api/analyze-meeting', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          audioBase64: base64,
          mimeType,
          language
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to analyze audio.');
      }

      setLoadingStepText('Extracting action items, decisions, and transcript...');

      const newMeeting: Meeting = {
        id: `meeting-${Date.now()}`,
        title: data.title || 'Recorded Meeting',
        date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) + ' • ' + new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        duration: 'Live Recording',
        sourceType: 'mic',
        language: language,
        executiveSummary: data.executiveSummary || '',
        participants: data.participants || [],
        keyTopics: data.keyTopics || [],
        keyDecisions: data.keyDecisions || [],
        actionItems: (data.actionItems || []).map((a: any, i: number) => ({ ...a, id: `act-${Date.now()}-${i}` })),
        transcript: data.transcript || [],
        createdAt: Date.now()
      };

      setMeetings([newMeeting, ...meetings]);
      setActiveMeetingId(newMeeting.id);
      setIsNewMeetingModalOpen(false);
      showToast('Meeting analyzed successfully');
    } catch (err: any) {
      console.error('Audio analysis error:', err);
      alert(`Error analyzing audio: ${err.message || 'Unknown error'}`);
    } finally {
      setIsLoading(false);
    }
  };

  // Call backend API for text transcript analysis
  const handleAnalyzeText = async (transcriptText: string) => {
    setIsLoading(true);
    setLoadingStepText('Parsing transcript and extracting structured meeting notes...');

    try {
      const res = await fetch('/api/analyze-meeting', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          textTranscript: transcriptText,
          language
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to analyze transcript.');
      }

      const newMeeting: Meeting = {
        id: `meeting-${Date.now()}`,
        title: data.title || 'Parsed Transcript Meeting',
        date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) + ' • ' + new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        duration: 'Text Transcript',
        sourceType: 'text',
        language: language,
        executiveSummary: data.executiveSummary || '',
        participants: data.participants || [],
        keyTopics: data.keyTopics || [],
        keyDecisions: data.keyDecisions || [],
        actionItems: (data.actionItems || []).map((a: any, i: number) => ({ ...a, id: `act-${Date.now()}-${i}` })),
        transcript: data.transcript || [],
        createdAt: Date.now()
      };

      setMeetings([newMeeting, ...meetings]);
      setActiveMeetingId(newMeeting.id);
      setIsNewMeetingModalOpen(false);
      showToast('Meeting analyzed successfully');
    } catch (err: any) {
      console.error('Text analysis error:', err);
      alert(`Error analyzing text: ${err.message || 'Unknown error'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAskAi = async (message: string, history: Array<{ role: string; content: string }>) => {
    const activeMeeting = meetings.find(m => m.id === activeMeetingId);
    if (!activeMeeting) throw new Error('No active meeting');

    const notesContext = `Title: ${activeMeeting.title}\nSummary: ${activeMeeting.executiveSummary}\nDecisions: ${activeMeeting.keyDecisions.join(', ')}\nAction Items: ${activeMeeting.actionItems.map(a => a.task).join(', ')}`;
    const transcript = activeMeeting.transcript.map(t => `[${t.timestamp}] ${t.speaker}: ${t.text}`).join('\n');

    const res = await fetch('/api/chat-meeting', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        transcript,
        notesContext,
        message,
        history,
        language
      })
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Failed to chat with AI');
    }
    return data.reply;
  };

  const activeMeeting = meetings.find(m => m.id === activeMeetingId);

  // Dynamic theme wrapper style
  const getThemeStyles = () => {
    if (theme === 'custom') {
      return { '--color-primary': customColor } as React.CSSProperties;
    }
    return {};
  };

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-slate-50" style={getThemeStyles()}>
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl bg-slate-900 text-white shadow-2xl text-sm font-semibold flex items-center gap-2 animate-in fade-in slide-in-from-bottom-4 duration-200">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <Header
        currentTheme={theme}
        onThemeChange={setTheme}
        customColor={customColor}
        onCustomColorChange={setCustomColor}
        currentLanguage={language}
        onLanguageChange={setLanguage}
        onNewMeetingClick={() => setIsNewMeetingModalOpen(true)}
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
      />

      {/* Main Workspace */}
      <div className="flex-1 flex overflow-hidden relative">
        <Sidebar
          meetings={meetings}
          activeMeetingId={activeMeetingId}
          onSelectMeeting={handleSelectMeeting}
          onDeleteMeeting={handleDeleteMeeting}
          onRenameMeeting={handleRenameMeeting}
          isOpen={isSidebarOpen}
        />

        {activeMeeting ? (
          <MeetingDetail
            meeting={activeMeeting}
            onUpdateMeeting={handleUpdateMeeting}
            currentLanguage={language}
            onShowToast={showToast}
            onAskAi={handleAskAi}
          />
        ) : (
          <EmptyState
            onNewMeetingClick={() => setIsNewMeetingModalOpen(true)}
            onLoadSample={handleLoadSample}
          />
        )}
      </div>

      {/* New Meeting Modal */}
      <NewMeetingModal
        isOpen={isNewMeetingModalOpen}
        onClose={() => setIsNewMeetingModalOpen(false)}
        onAnalyzeAudio={handleAnalyzeAudio}
        onAnalyzeText={handleAnalyzeText}
        onLoadSample={handleLoadSample}
        currentLanguage={language}
        isLoading={isLoading}
        loadingStepText={loadingStepText}
      />
    </div>
  );
}
