import React, { useState, useRef, useEffect } from 'react';
import { 
  X, 
  Mic, 
  Upload, 
  FileText, 
  Square, 
  Play, 
  Pause, 
  Sparkles, 
  AlertCircle, 
  CheckCircle,
  FileAudio,
  ArrowRight
} from 'lucide-react';
import { SupportedLanguage } from '../types';
import { SAMPLE_MEETINGS } from '../data/sampleMeetings';

interface NewMeetingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAnalyzeAudio: (base64: string, mimeType: string) => void;
  onAnalyzeText: (transcriptText: string) => void;
  onLoadSample: (sampleId: string) => void;
  currentLanguage: SupportedLanguage;
  isLoading: boolean;
  loadingStepText: string;
}

export const NewMeetingModal: React.FC<NewMeetingModalProps> = ({
  isOpen,
  onClose,
  onAnalyzeAudio,
  onAnalyzeText,
  onLoadSample,
  currentLanguage,
  isLoading,
  loadingStepText
}) => {
  const [activeTab, setActiveTab] = useState<'mic' | 'upload' | 'text'>('mic');

  // Mic recording states
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [micError, setMicError] = useState<string | null>(null);
  const [recordedAudioBlob, setRecordedAudioBlob] = useState<Blob | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<any>(null);

  // Upload audio states
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Text transcript states
  const [transcriptText, setTranscriptText] = useState('');

  useEffect(() => {
    if (isRecording && !isPaused) {
      timerRef.current = setInterval(() => {
        setRecordingSeconds(s => s + 1);
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [isRecording, isPaused]);

  if (!isOpen) return null;

  const startRecording = async () => {
    setMicError(null);
    audioChunksRef.current = [];
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        setRecordedAudioBlob(audioBlob);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setIsPaused(false);
      setRecordingSeconds(0);
    } catch (err: any) {
      console.error('Microphone error:', err);
      setMicError('Microphone access was denied or is not supported in this browser.');
    }
  };

  const pauseRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      if (isPaused) {
        mediaRecorderRef.current.resume();
        setIsPaused(false);
      } else {
        mediaRecorderRef.current.pause();
        setIsPaused(true);
      }
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      setIsPaused(false);
    }
  };

  const handleAnalyzeRecordedAudio = async () => {
    if (!recordedAudioBlob) return;
    const reader = new FileReader();
    reader.readAsDataURL(recordedAudioBlob);
    reader.onloadend = () => {
      const base64String = (reader.result as string).split(',')[1];
      onAnalyzeAudio(base64String, recordedAudioBlob.type || 'audio/webm');
    };
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 25 * 1024 * 1024) {
        setUploadError('File size exceeds 25MB limit.');
        return;
      }
      setUploadError(null);
      setUploadedFile(file);
    }
  };

  const handleAnalyzeUploadedAudio = () => {
    if (!uploadedFile) return;
    const reader = new FileReader();
    reader.readAsDataURL(uploadedFile);
    reader.onloadend = () => {
      const base64String = (reader.result as string).split(',')[1];
      onAnalyzeAudio(base64String, uploadedFile.type || 'audio/mp3');
    };
  };

  const formatTimer = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <h3 className="font-bold text-slate-900 text-lg">Create New Meeting Analysis</h3>
          </div>
          <button
            onClick={onClose}
            disabled={isLoading}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Loading Overlay State */}
        {isLoading ? (
          <div className="p-12 flex flex-col items-center justify-center text-center space-y-4">
            <div className="relative w-16 h-16">
              <div className="absolute inset-0 rounded-full border-4 border-indigo-100 animate-pulse"></div>
              <div className="absolute inset-0 rounded-full border-4 border-indigo-600 border-t-transparent animate-spin"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-indigo-600 animate-bounce" />
              </div>
            </div>
            <div className="space-y-1">
              <h4 className="font-bold text-slate-900 text-lg">Analyzing Meeting with Gemini AI...</h4>
              <p className="text-sm text-slate-500 font-mono">{loadingStepText}</p>
            </div>
            <div className="text-xs text-slate-400 bg-slate-50 px-3 py-1.5 rounded-full border border-slate-200">
              Output Language: <span className="font-semibold text-indigo-600">{currentLanguage}</span>
            </div>
          </div>
        ) : (
          <>
            {/* Tabs */}
            <div className="flex border-b border-slate-200 bg-slate-50/50 px-6 pt-3 gap-2">
              <button
                onClick={() => setActiveTab('mic')}
                className={`flex items-center gap-2 px-4 py-2.5 border-b-2 font-semibold text-sm transition-all ${activeTab === 'mic' ? 'border-indigo-600 text-indigo-600 bg-white rounded-t-xl shadow-2xs' : 'border-transparent text-slate-600 hover:text-slate-900'}`}
              >
                <Mic className="w-4 h-4" />
                <span>Live Record</span>
              </button>
              <button
                onClick={() => setActiveTab('upload')}
                className={`flex items-center gap-2 px-4 py-2.5 border-b-2 font-semibold text-sm transition-all ${activeTab === 'upload' ? 'border-indigo-600 text-indigo-600 bg-white rounded-t-xl shadow-2xs' : 'border-transparent text-slate-600 hover:text-slate-900'}`}
              >
                <Upload className="w-4 h-4" />
                <span>Upload Audio</span>
              </button>
              <button
                onClick={() => setActiveTab('text')}
                className={`flex items-center gap-2 px-4 py-2.5 border-b-2 font-semibold text-sm transition-all ${activeTab === 'text' ? 'border-indigo-600 text-indigo-600 bg-white rounded-t-xl shadow-2xs' : 'border-transparent text-slate-600 hover:text-slate-900'}`}
              >
                <FileText className="w-4 h-4" />
                <span>Paste Transcript</span>
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto flex-1 custom-scrollbar space-y-6">
              {/* Tab 1: Live Record */}
              {activeTab === 'mic' && (
                <div className="flex flex-col items-center justify-center py-6 text-center space-y-6">
                  {micError && (
                    <div className="w-full flex items-center gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm text-left">
                      <AlertCircle className="w-5 h-5 shrink-0" />
                      <span>{micError}</span>
                    </div>
                  )}

                  <div className="relative flex items-center justify-center">
                    {isRecording && !isPaused && (
                      <div className="absolute w-32 h-32 rounded-full bg-rose-500/20 animate-ping"></div>
                    )}
                    <div className={`w-24 h-24 rounded-full flex items-center justify-center shadow-xl transition-all ${isRecording ? 'bg-rose-600 text-white shadow-rose-200' : 'bg-indigo-600 text-white shadow-indigo-200'}`}>
                      <Mic className="w-10 h-10 animate-pulse" />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="text-3xl font-bold font-mono tracking-tight text-slate-900">
                      {formatTimer(recordingSeconds)}
                    </div>
                    <p className="text-sm text-slate-500">
                      {isRecording ? (isPaused ? 'Recording paused' : 'Recording live audio...') : 'Ready to record your meeting'}
                    </p>
                  </div>

                  {/* Waveform animation bars */}
                  {isRecording && !isPaused && (
                    <div className="flex items-center gap-1 h-8">
                      {[40, 70, 30, 90, 50, 80, 20, 60, 100, 45, 75].map((h, i) => (
                        <div
                          key={i}
                          className="w-1 bg-rose-500 rounded-full animate-pulse"
                          style={{ height: `${Math.max(15, Math.random() * h)}%`, animationDuration: `${0.3 + (i % 3) * 0.2}s` }}
                        />
                      ))}
                    </div>
                  )}

                  <div className="flex items-center gap-3 pt-2">
                    {!isRecording ? (
                      <button
                        onClick={startRecording}
                        className="flex items-center gap-2 px-6 py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold shadow-lg shadow-rose-200 transition-all active:scale-95"
                      >
                        <Mic className="w-5 h-5" />
                        <span>Start Recording</span>
                      </button>
                    ) : (
                      <>
                        <button
                          onClick={pauseRecording}
                          className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 font-semibold text-slate-700 transition-all"
                        >
                          {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                          <span>{isPaused ? 'Resume' : 'Pause'}</span>
                        </button>
                        <button
                          onClick={stopRecording}
                          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold shadow-md transition-all"
                        >
                          <Square className="w-4 h-4" />
                          <span>Stop Recording</span>
                        </button>
                      </>
                    )}
                  </div>

                  {recordedAudioBlob && !isRecording && (
                    <div className="w-full mt-4 p-4 rounded-xl border border-emerald-200 bg-emerald-50 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <CheckCircle className="w-5 h-5 text-emerald-600" />
                        <div className="text-left">
                          <div className="font-semibold text-slate-900 text-sm">Recording Ready</div>
                          <div className="text-xs text-slate-500">Duration: {formatTimer(recordingSeconds)}</div>
                        </div>
                      </div>
                      <button
                        onClick={handleAnalyzeRecordedAudio}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm shadow-sm transition-all"
                      >
                        <Sparkles className="w-4 h-4" />
                        <span>Analyze Notes</span>
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Tab 2: Upload Audio */}
              {activeTab === 'upload' && (
                <div className="space-y-6 py-4">
                  {uploadError && (
                    <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
                      <AlertCircle className="w-5 h-5 shrink-0" />
                      <span>{uploadError}</span>
                    </div>
                  )}

                  <label className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-slate-300 hover:border-indigo-500 rounded-2xl bg-slate-50 hover:bg-indigo-50/30 cursor-pointer transition-all">
                    <div className="w-12 h-12 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center mb-3">
                      <FileAudio className="w-6 h-6" />
                    </div>
                    <div className="text-sm font-semibold text-slate-800 mb-1">
                      Click to upload audio or drag and drop
                    </div>
                    <p className="text-xs text-slate-500 mb-3">
                      MP3, WAV, M4A, WEBM, OGG (Max 25MB)
                    </p>
                    <span className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 shadow-2xs">
                      Browse Files
                    </span>
                    <input
                      type="file"
                      accept="audio/*"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>

                  {uploadedFile && (
                    <div className="p-4 rounded-xl border border-indigo-200 bg-indigo-50/50 flex items-center justify-between">
                      <div className="flex items-center gap-3 truncate">
                        <div className="w-10 h-10 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0">
                          <FileAudio className="w-5 h-5" />
                        </div>
                        <div className="truncate">
                          <div className="font-semibold text-slate-900 text-sm truncate">{uploadedFile.name}</div>
                          <div className="text-xs text-slate-500 font-mono">{(uploadedFile.size / (1024 * 1024)).toFixed(2)} MB</div>
                        </div>
                      </div>
                      <button
                        onClick={handleAnalyzeUploadedAudio}
                        className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm shadow-md shadow-indigo-200 transition-all shrink-0"
                      >
                        <Sparkles className="w-4 h-4" />
                        <span>Generate Notes</span>
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Tab 3: Paste Transcript & Sample Meetings */}
              {activeTab === 'text' && (
                <div className="space-y-6">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-semibold text-slate-600 uppercase tracking-wider">
                        Paste Meeting Transcript or Raw Notes
                      </label>
                      <button
                        onClick={() => setTranscriptText('')}
                        className="text-xs text-indigo-600 hover:underline"
                      >
                        Clear
                      </button>
                    </div>
                    <textarea
                      rows={6}
                      placeholder="Paste conversation transcript here, e.g. Speaker 1: Let's review quarterly milestones..."
                      value={transcriptText}
                      onChange={(e) => setTranscriptText(e.target.value)}
                      className="w-full p-3.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all custom-scrollbar"
                    />
                  </div>

                  <div className="flex justify-end">
                    <button
                      onClick={() => onAnalyzeText(transcriptText)}
                      disabled={!transcriptText.trim()}
                      className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold text-sm shadow-md shadow-indigo-200 transition-all"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>Analyze Transcript</span>
                    </button>
                  </div>

                  <div className="border-t border-slate-200 pt-4 space-y-3">
                    <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                      Or Try One-Click Sample Meetings
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {SAMPLE_MEETINGS.map((sample) => (
                        <button
                          key={sample.id}
                          onClick={() => onLoadSample(sample.id)}
                          className="flex flex-col p-3.5 rounded-xl border border-slate-200 bg-white hover:border-indigo-400 hover:bg-indigo-50/20 text-left transition-all group shadow-2xs"
                        >
                          <div className="flex items-center justify-between w-full mb-1.5">
                            <span className="text-xs font-semibold text-indigo-600 px-2 py-0.5 rounded bg-indigo-50">Preset</span>
                            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-0.5 transition-all" />
                          </div>
                          <h5 className="font-bold text-slate-900 text-sm leading-snug line-clamp-2 mb-1">
                            {sample.title}
                          </h5>
                          <span className="text-xs text-slate-500 font-mono">{sample.duration}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
