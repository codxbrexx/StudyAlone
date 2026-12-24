import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  UploadCloud,
  FileText,
  Loader2,
  BookOpen,
  MessageSquareText,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { uploadDocument, fetchDocuments, deleteDocument } from '@/services/aiApi';
import { StudyAssistant } from '@/components/study/StudyAssistant';
import { StudySynthesizer } from '@/components/study/StudySynthesizer';
import { AiInsightsPanel } from '@/components/dashboard/AiInsightsPanel';
import { StudyPlanCard } from '@/components/dashboard/StudyPlanCard';
import { RecommendationsCard } from '@/components/dashboard/RecommendationsCard';
import { toast } from 'sonner';

type TabType = 'plan' | 'qa' | 'synthesizer';

export function StudyPage() {
  const [activeTab, setActiveTab] = useState<TabType>('plan');
  const [documents, setDocuments] = useState<any[]>([]);
  const [uploading, setUploading] = useState(false);
  const [loadingDocs, setLoadingDocs] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    loadDocuments();
  }, []);

  const loadDocuments = async () => {
    try {
      const result = await fetchDocuments();
      setDocuments(result.documents || []);
    } catch {
      toast.error('Failed to load documents');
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
      toast.success('Document processed successfully!');
      loadDocuments();
    } catch (err: any) {
      // The API explains what went wrong (scanned PDF, daily AI limit, outage).
      toast.error(err?.response?.data?.message || 'Failed to process document');
    } finally {
      setUploading(false);
      if (e.target) e.target.value = ''; // Reset input
    }
  };

  const handleDeleteDocument = async (doc: { _id: string; title: string }) => {
    if (!window.confirm(`Delete "${doc.title}"? It will no longer be used to answer questions.`)) return;
    setDeletingId(doc._id);
    try {
      await deleteDocument(doc._id);
      setDocuments((prev) => prev.filter((d) => d._id !== doc._id));
      toast.success('Document deleted');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to delete document');
    } finally {
      setDeletingId(null);
    }
  };

  const TABS = [
    { id: 'plan', label: 'Study Plan & Diagnostics', icon: BookOpen, count: null },
    { id: 'qa', label: 'Notes Q&A Assistant', icon: MessageSquareText, count: documents.length > 0 ? documents.length : null },
    { id: 'synthesizer', label: 'Study Synthesizer', icon: Sparkles, count: null },
  ] as const;

  return (
    <div className="animate-fade-in space-y-6 max-w-7xl w-full min-w-0 mx-auto p-3.5 sm:p-6 pb-24 font-sans text-white overflow-x-hidden">
      {/* Hero Header Banner */}
      <div className="bg-[#1e1e1f] border border-[#343435] rounded-2xl p-6 sm:p-8 shadow-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#282829] text-purple-300 border border-[#343435] text-xs font-semibold">
            <span>AI Study Hub</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            AI Study Assistant &amp; Adaptive Intelligence
          </h1>
          <p className="text-xs text-neutral-400 font-medium max-w-2xl">
            Switch between your stream study plan, context-aware PDF notes Q&A, and cognitive AI study syntheses with Pomodoro task integration.
          </p>
        </div>
      </div>

      {/* Sub-Navigation Tabs */}
      <div className="bg-[#282829] p-1.5 rounded-2xl border border-[#343435] flex items-center gap-1 overflow-x-auto max-w-full scrollbar-none">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as TabType)}
              className={`flex-1 min-w-0 sm:min-w-[140px] py-2.5 px-3 sm:px-4 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5 sm:gap-2 cursor-pointer shrink-0 sm:shrink ${
                isActive
                  ? 'bg-[#1e1e1f] text-white shadow-sm border border-[#343435] font-bold'
                  : 'text-neutral-400 hover:text-white hover:bg-[#343435]/50'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-neutral-400'}`} />
              <span className="truncate">{tab.label}</span>
              {tab.count !== null && (
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] ${
                    isActive ? 'bg-[#343435] text-white font-medium' : 'bg-white/10 text-neutral-400'
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Content Rendering */}
      <AnimatePresence mode="wait">
        {activeTab === 'plan' && (
          <motion.div
            key="plan"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="space-y-6"
          >
            <StudyPlanCard />
            <AiInsightsPanel />
            <RecommendationsCard />
          </motion.div>
        )}

        {activeTab === 'qa' && (
          <motion.div
            key="qa"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-6"
          >
            {/* Left Column: Documents Upload */}
            <div className="lg:col-span-1 space-y-6">
              <div className="bg-[#1e1e1f] border border-[#343435] rounded-2xl p-6 shadow-2xl space-y-4">
                <div className="flex items-center gap-2 border-b border-[#343435] pb-3">
                  <FileText className="h-4 w-4 text-purple-400" />
                  <h3 className="text-base font-bold text-white">Study Notes &amp; Index</h3>
                </div>

                <div className="relative">
                  <input
                    type="file"
                    id="pdf-upload"
                    accept=".pdf"
                    className="hidden"
                    onChange={handleFileUpload}
                    disabled={uploading}
                  />
                  <label
                    htmlFor="pdf-upload"
                    className={`flex flex-col items-center justify-center w-full h-36 border-2 border-dashed rounded-xl cursor-pointer bg-[#282829] border-[#343435] hover:bg-[#343435] hover:border-white/30 transition-all ${
                      uploading ? 'opacity-50 pointer-events-none' : ''
                    }`}
                  >
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                      {uploading ? (
                        <Loader2 className="w-8 h-8 mb-2 text-white animate-spin" />
                      ) : (
                        <UploadCloud className="w-8 h-8 mb-2 text-white" />
                      )}
                      <p className="mb-1 text-xs text-neutral-300 font-medium">
                        <span className="font-bold text-white">Click to upload</span> or drag PDF
                      </p>
                      <p className="text-[10px] text-neutral-500 font-semibold">PDF Document (Max 5MB)</p>
                    </div>
                  </label>
                </div>

                <div className="space-y-2 pt-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-400">
                    Uploaded Notes ({documents.length})
                  </h4>
                  {loadingDocs ? (
                    <div className="flex justify-center py-4">
                      <Loader2 className="h-4 w-4 animate-spin text-white" />
                    </div>
                  ) : documents.length === 0 ? (
                    <p className="text-xs text-neutral-400 text-center py-6 bg-[#282829] rounded-xl border border-[#343435] font-medium">
                      No documents uploaded yet. Upload a PDF to start asking questions!
                    </p>
                  ) : (
                    <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                      {documents.map((doc) => (
                        <div key={doc._id} className="flex items-center gap-3 p-3 bg-[#282829] rounded-xl border border-[#343435]">
                          <FileText className="h-4 w-4 text-purple-400 shrink-0" />
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold truncate text-white">{doc.title}</p>
                            <p className="text-[10px] text-neutral-400 font-mono">
                              {new Date(doc.uploadedAt).toLocaleDateString()} · {(doc.size / 1024 / 1024).toFixed(2)} MB
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteDocument(doc)}
                            disabled={deletingId === doc._id}
                            aria-label={`Delete ${doc.title}`}
                            title="Delete document"
                            className="p-1.5 rounded-lg text-neutral-400 hover:text-red-400 hover:bg-red-500/10 transition-colors disabled:opacity-50"
                          >
                            {deletingId === doc._id ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Trash2 className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column: Q&A Assistant Chat */}
            <div className="lg:col-span-2 min-h-[560px]">
              <StudyAssistant />
            </div>
          </motion.div>
        )}

        {activeTab === 'synthesizer' && (
          <motion.div
            key="synthesizer"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="max-w-4xl mx-auto min-h-[560px]"
          >
            <StudySynthesizer documentCount={documents.length} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
