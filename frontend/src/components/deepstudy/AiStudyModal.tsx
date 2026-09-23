import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  BookOpen,
  MessageSquareText,
  UploadCloud,
  FileText,
  Loader2,
} from 'lucide-react';
import { ModalShell } from './ModalShell';
import { uploadDocument, fetchDocuments } from '@/services/aiApi';
import { StudyAssistant } from '@/components/study/StudyAssistant';
import { StudySynthesizer } from '@/components/study/StudySynthesizer';
import { AiInsightsPanel } from '@/components/dashboard/AiInsightsPanel';
import { StudyPlanCard } from '@/components/dashboard/StudyPlanCard';
import { RecommendationsCard } from '@/components/dashboard/RecommendationsCard';
import { toast } from 'sonner';

type TabType = 'synthesizer' | 'qa' | 'plan';

interface AiStudyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AiStudyModal: React.FC<AiStudyModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<TabType>('synthesizer');
  const [documents, setDocuments] = useState<any[]>([]);
  const [uploading, setUploading] = useState(false);
  const [loadingDocs, setLoadingDocs] = useState(true);

  useEffect(() => {
    if (isOpen) {
      loadDocuments();
    }
  }, [isOpen]);

  const loadDocuments = async () => {
    try {
      const result = await fetchDocuments();
      setDocuments(result.documents || []);
    } catch {
      // Mock / fallback if offline
      setDocuments([]);
    } finally {
      setLoadingDocs(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      toast.error('Only PDF files are supported currently.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size must be under 5MB.');
      return;
    }

    setUploading(true);
    try {
      await uploadDocument(file);
      toast.success('Document uploaded & processed successfully!');
      loadDocuments();
    } catch {
      toast.error('Failed to process document');
    } finally {
      setUploading(false);
      if (e.target) e.target.value = '';
    }
  };

  const TABS: {
    id: TabType;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number | null;
  }[] = [
    { id: 'synthesizer', label: 'Study Synthesizer', icon: Sparkles },
    {
      id: 'qa',
      label: 'Notes Q&A Assistant',
      icon: MessageSquareText,
      badge: documents.length > 0 ? documents.length : null,
    },
    { id: 'plan', label: 'Adaptive Study Plan', icon: BookOpen },
  ];

  if (!isOpen) return null;

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="max-w-4xl"
      title={
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0 shadow-sm text-white">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-bold text-white tracking-tight">
              AI Study Assistant
            </h3>
            <p className="text-[11px] text-white/50">
              Cognitive study syntheses, Feynman recall, and context-aware notes
            </p>
          </div>
        </div>
      }
    >
      <div className="p-4 sm:p-6 space-y-4 max-h-[78vh] overflow-y-auto font-sans scrollbar-hide">
        {/* Navigation Tabs Pill Bar */}
        <div className="bg-white/[0.03] p-1.5 rounded-2xl border border-white/10 flex items-center gap-1.5 overflow-x-auto">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as TabType)}
                className={`flex-1 min-w-[140px] sm:min-w-[170px] py-2 px-3.5 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  isActive
                    ? 'bg-white text-black shadow-md font-bold'
                    : 'text-white/60 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-black' : 'text-white/50'}`} />
                <span>{tab.label}</span>
                {tab.badge !== undefined && tab.badge !== null && (
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                      isActive ? 'bg-black/15 text-black' : 'bg-white/10 text-white/70'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          {activeTab === 'synthesizer' && (
            <motion.div
              key="synthesizer"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.15 }}
              className="space-y-4"
            >
              <StudySynthesizer documentCount={documents.length} />
            </motion.div>
          )}

          {activeTab === 'qa' && (
            <motion.div
              key="qa"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.15 }}
              className="grid grid-cols-1 lg:grid-cols-3 gap-4"
            >
              {/* Documents Upload Section */}
              <div className="lg:col-span-1 space-y-4">
                <div className="bg-[#1e1e1f] border border-[#343435] rounded-2xl p-4 space-y-3.5 shadow-sm">
                  <div className="flex items-center gap-2 border-b border-white/5 pb-2.5">
                    <FileText className="h-4 w-4 text-white/70" />
                    <h4 className="text-xs font-semibold text-white">Study Notes & PDFs</h4>
                  </div>

                  <div className="relative">
                    <input
                      type="file"
                      id="modal-pdf-upload"
                      accept=".pdf"
                      className="hidden"
                      onChange={handleFileUpload}
                      disabled={uploading}
                    />
                    <label
                      htmlFor="modal-pdf-upload"
                      className={`flex flex-col items-center justify-center w-full h-28 border border-dashed rounded-xl cursor-pointer bg-white/[0.02] border-white/15 hover:bg-white/[0.05] hover:border-white/30 transition-all ${
                        uploading ? 'opacity-50 pointer-events-none' : ''
                      }`}
                    >
                      <div className="flex flex-col items-center justify-center p-3 text-center">
                        {uploading ? (
                          <Loader2 className="w-5 h-5 mb-1.5 text-white/70 animate-spin" />
                        ) : (
                          <UploadCloud className="w-5 h-5 mb-1.5 text-white/70" />
                        )}
                        <p className="text-[11px] text-white font-medium">
                          <span className="font-semibold underline underline-offset-2">Click to upload</span> or drag PDF
                        </p>
                        <p className="text-[10px] text-white/40 font-mono mt-0.5">Max 5MB PDF</p>
                      </div>
                    </label>
                  </div>

                  <div className="space-y-2 pt-1">
                    <h5 className="text-[10px] font-semibold uppercase tracking-wider text-white/40">
                      Uploaded Files ({documents.length})
                    </h5>
                    {loadingDocs ? (
                      <div className="flex justify-center py-4">
                        <Loader2 className="h-4 w-4 animate-spin text-white/60" />
                      </div>
                    ) : documents.length === 0 ? (
                      <p className="text-[11px] text-white/40 text-center py-4 bg-white/[0.02] rounded-xl border border-white/5">
                        No documents yet. Upload a PDF to chat with your study notes.
                      </p>
                    ) : (
                      <div className="space-y-1.5 max-h-[220px] overflow-y-auto pr-1">
                        {documents.map((doc) => (
                          <div
                            key={doc._id}
                            className="flex items-center gap-2.5 p-2.5 bg-white/[0.02] hover:bg-white/[0.04] rounded-xl border border-white/5 transition-colors"
                          >
                            <FileText className="h-3.5 w-3.5 text-white/50 shrink-0" />
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-medium truncate text-white">{doc.title}</p>
                              <p className="text-[10px] text-white/40 font-mono">
                                {(doc.size / 1024 / 1024).toFixed(2)} MB
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Study Assistant Chatbot */}
              <div className="lg:col-span-2 min-h-[460px]">
                <StudyAssistant />
              </div>
            </motion.div>
          )}

          {activeTab === 'plan' && (
            <motion.div
              key="plan"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.15 }}
              className="space-y-4"
            >
              <StudyPlanCard />
              <AiInsightsPanel />
              <RecommendationsCard />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </ModalShell>
  );
};
