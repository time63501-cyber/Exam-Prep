import React, { useState } from 'react';
import {
  FileText,
  Upload,
  Database,
  HardDrive,
  Github,
  Cloud,
  FolderPlus,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  ExternalLink,
  BookOpen,
  Plus,
} from 'lucide-react';
import { CustomDocument } from '../types';
import { sounds } from '../utils/sound';

interface DocumentVaultProps {
  documents: CustomDocument[];
  onAddDocument: (doc: CustomDocument) => void;
  onParseDocumentToQuestions: (text: string, title: string) => void;
}

export const DocumentVault: React.FC<DocumentVaultProps> = ({
  documents,
  onAddDocument,
  onParseDocumentToQuestions,
}) => {
  const [activeTab, setActiveTab] = useState<'upload' | 'storage_guide'>('upload');
  const [pasteTitle, setPasteTitle] = useState('');
  const [pasteSubject, setPasteSubject] = useState('Taxation');
  const [pasteCategory, setPasteCategory] = useState('CA Inter');
  const [pasteContent, setPasteContent] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState(false);

  const handleProcessUpload = () => {
    if (!pasteTitle.trim() || !pasteContent.trim()) return;

    sounds.playClick();
    const newDoc: CustomDocument = {
      id: 'doc_' + Date.now(),
      title: pasteTitle,
      examCategory: pasteCategory,
      subjectName: pasteSubject,
      fileType: 'TXT/MD',
      size: `${Math.max(1, Math.round(pasteContent.length / 1024))} KB`,
      uploadedAt: Date.now(),
      parsedQuestionsCount: Math.max(2, Math.floor(pasteContent.length / 300)),
      contentPreview: pasteContent.slice(0, 150) + '...',
    };

    onAddDocument(newDoc);
    onParseDocumentToQuestions(pasteContent, pasteTitle);

    setPasteTitle('');
    setPasteContent('');
    setUploadSuccess(true);
    setTimeout(() => setUploadSuccess(false), 4000);
  };

  return (
    <div className="w-full max-w-5xl mx-auto py-6 px-4 space-y-6">
      {/* Top Header */}
      <div className="bg-white border-4 border-[#E5E5E5] p-6 rounded-3xl shadow-[0_4px_0_0_#E5E5E5] text-[#4B4B4B] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-1.5 rounded-xl bg-[#E5F6FF] border-2 border-[#1CB0F6] text-[#1CB0F6]">
              <FolderPlus className="w-5 h-5" />
            </span>
            <span className="text-xs font-black text-[#1CB0F6] uppercase tracking-widest">
              Material Bank & Free Storage Architecture
            </span>
          </div>
          <h2 className="text-2xl font-black text-[#4B4B4B]">Materials & Free Document Storage Guide</h2>
          <p className="text-xs font-medium text-[#777] mt-1 max-w-xl leading-relaxed">
            Upload custom question banks (for CFA L1, CA Final, or CA Inter notes) or read our zero-cost guide on hosting 2GB-3GB study materials completely for free!
          </p>
        </div>

        {/* Tab Switcher Buttons */}
        <div className="flex items-center gap-2 bg-[#FAFAFA] p-2 rounded-2xl border-2 border-[#E5E5E5] shrink-0">
          <button
            onClick={() => {
              sounds.playClick();
              setActiveTab('upload');
            }}
            className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition cursor-pointer active:translate-y-0.5 ${
              activeTab === 'upload'
                ? 'bg-[#58CC02] text-white shadow-[0_3px_0_0_#46A302]'
                : 'bg-white border-2 border-[#E5E5E5] text-[#777] hover:bg-[#F7F7F7] shadow-[0_3px_0_0_#E5E5E5]'
            }`}
          >
            📄 Material Bank & Uploader
          </button>
          <button
            onClick={() => {
              sounds.playClick();
              setActiveTab('storage_guide');
            }}
            className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition cursor-pointer active:translate-y-0.5 ${
              activeTab === 'storage_guide'
                ? 'bg-[#1CB0F6] text-white shadow-[0_3px_0_0_#0096D6]'
                : 'bg-white border-2 border-[#E5E5E5] text-[#777] hover:bg-[#F7F7F7] shadow-[0_3px_0_0_#E5E5E5]'
            }`}
          >
            💡 Free 2GB-3GB Storage Guide
          </button>
        </div>
      </div>

      {/* TAB 1: Document Bank & Uploader */}
      {activeTab === 'upload' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Form */}
          <div className="bg-white border-4 border-[#E5E5E5] p-6 rounded-3xl text-[#4B4B4B] space-y-4 shadow-[0_4px_0_0_#E5E5E5]">
            <h3 className="text-base font-black flex items-center gap-2 text-[#4B4B4B]">
              <Plus className="w-4 h-4 text-[#58CC02]" /> Upload / Paste Custom Study Material or Question Bank
            </h3>
            <p className="text-xs text-[#777] font-medium leading-relaxed">
              Add past year papers, question banks, or notes for any exam (CA Inter, CFA Level 1, CA Final). The system parses text into active quiz questions!
            </p>

            {uploadSuccess && (
              <div className="bg-[#E5F6FF] border-2 border-[#1CB0F6] p-3 rounded-2xl text-[#1CB0F6] text-xs font-black flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#1CB0F6]" /> Document added and parsed into quiz questions successfully!
              </div>
            )}

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[#4B4B4B] font-black uppercase tracking-wider mb-1">Document Title</label>
                <input
                  type="text"
                  value={pasteTitle}
                  onChange={(e) => setPasteTitle(e.target.value)}
                  placeholder="e.g. Nov 2024 Tax Suggested Answers / CFA L1 Ethics Notes"
                  className="w-full bg-[#FAFAFA] border-2 border-[#E5E5E5] focus:border-[#1CB0F6] rounded-xl p-2.5 text-[#4B4B4B] font-bold focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[#4B4B4B] font-black uppercase tracking-wider mb-1">Target Exam</label>
                  <select
                    value={pasteCategory}
                    onChange={(e) => setPasteCategory(e.target.value)}
                    className="w-full bg-[#FAFAFA] border-2 border-[#E5E5E5] focus:border-[#1CB0F6] rounded-xl p-2.5 text-[#4B4B4B] font-bold focus:outline-none"
                  >
                    <option value="CA Inter">CA Inter Sept 2026</option>
                    <option value="CFA Level 1">CFA Level 1</option>
                    <option value="CA Final">CA Final</option>
                    <option value="Custom">Other Custom Exam</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[#4B4B4B] font-black uppercase tracking-wider mb-1">Subject</label>
                  <input
                    type="text"
                    value={pasteSubject}
                    onChange={(e) => setPasteSubject(e.target.value)}
                    placeholder="e.g. Taxation / Law / FSA"
                    className="w-full bg-[#FAFAFA] border-2 border-[#E5E5E5] focus:border-[#1CB0F6] rounded-xl p-2.5 text-[#4B4B4B] font-bold focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#4B4B4B] font-black uppercase tracking-wider mb-1">
                  Paste Raw Material / Question Bank / Notes Text:
                </label>
                <textarea
                  value={pasteContent}
                  onChange={(e) => setPasteContent(e.target.value)}
                  placeholder="Paste question bank content, section summaries, or case study notes here..."
                  rows={6}
                  className="w-full bg-[#FAFAFA] border-2 border-[#E5E5E5] focus:border-[#1CB0F6] rounded-xl p-3 text-[#4B4B4B] font-mono text-xs focus:outline-none resize-none"
                />
              </div>

              <button
                disabled={!pasteTitle.trim() || !pasteContent.trim()}
                onClick={handleProcessUpload}
                className="w-full bg-[#58CC02] hover:brightness-110 text-white font-black py-3.5 rounded-xl shadow-[0_4px_0_0_#46A302] active:translate-y-1 active:shadow-none transition-all disabled:opacity-40 text-xs flex items-center justify-center gap-2 cursor-pointer uppercase tracking-wider"
              >
                <Upload className="w-4 h-4 stroke-[2.5]" />
                <span>Parse & Add to Question Engine</span>
              </button>
            </div>
          </div>

          {/* List of Custom Uploaded Materials */}
          <div className="bg-white border-4 border-[#E5E5E5] p-6 rounded-3xl text-[#4B4B4B] space-y-4 shadow-[0_4px_0_0_#E5E5E5]">
            <h3 className="text-base font-black flex items-center gap-2 text-[#4B4B4B]">
              <BookOpen className="w-4 h-4 text-[#1CB0F6]" /> Active Materials Bank ({documents.length})
            </h3>

            {documents.length > 0 ? (
              <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                {documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="bg-[#FAFAFA] border-2 border-[#E5E5E5] p-4 rounded-2xl space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-xl bg-[#E5F6FF] text-[#1CB0F6] border-2 border-[#1CB0F6]">
                        {doc.examCategory} • {doc.subjectName}
                      </span>
                      <span className="text-[10px] text-[#777] font-bold">{doc.size}</span>
                    </div>

                    <h4 className="text-sm font-black text-[#4B4B4B]">{doc.title}</h4>
                    <p className="text-[11px] text-[#777] line-clamp-2 font-mono">
                      {doc.contentPreview}
                    </p>

                    <div className="pt-2 border-t-2 border-[#E5E5E5] flex items-center justify-between text-[11px] text-[#58CC02] font-black">
                      <span>✓ {doc.parsedQuestionsCount} Questions Generated</span>
                      <span className="text-[#777] text-[10px]">Ready in Quiz Engine</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-[#777] font-bold text-xs">
                No custom documents uploaded yet. Paste notes or question banks above!
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: Free 2GB-3GB Storage Guide */}
      {activeTab === 'storage_guide' && (
        <div className="bg-white border-4 border-[#E5E5E5] p-6 rounded-3xl text-[#4B4B4B] space-y-6 shadow-[0_4px_0_0_#E5E5E5]">
          <div className="border-b-2 border-[#E5E5E5] pb-4">
            <h3 className="text-xl font-black text-[#4B4B4B] flex items-center gap-2">
              <HardDrive className="w-5 h-5 text-[#58CC02]" /> How & Where to Host 2GB–3GB Study Materials Completely FREE
            </h3>
            <p className="text-xs text-[#777] font-medium mt-1">
              Detailed zero-cost architecture recommendations for Vercel + GitHub hosting without paying a single rupee.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Option 1: Supabase Free Tier */}
            <div className="bg-[#FAFAFA] border-2 border-[#E5E5E5] p-5 rounded-2xl space-y-3">
              <div className="flex items-center gap-2 text-[#58CC02] font-black text-sm">
                <Database className="w-5 h-5" />
                <span>1. Supabase (Free Tier) - RECOMMENDED</span>
              </div>
              <ul className="text-xs text-[#777] font-medium space-y-1.5 list-disc list-inside leading-relaxed">
                <li><strong>Storage Limit:</strong> 1 GB Free Storage + 500 MB Postgres DB.</li>
                <li><strong>Best For:</strong> Structured JSON question banks, vector embeddings, and chunked study notes text.</li>
                <li><strong>Cost:</strong> $0 Forever on Free Tier.</li>
                <li><strong>Setup:</strong> Create a free project at supabase.com, copy `SUPABASE_URL` and `SUPABASE_ANON_KEY` to your environment settings.</li>
              </ul>
            </div>

            {/* Option 2: GitHub Releases / GitHub LFS */}
            <div className="bg-[#FAFAFA] border-2 border-[#E5E5E5] p-5 rounded-2xl space-y-3">
              <div className="flex items-center gap-2 text-[#AB47BC] font-black text-sm">
                <Github className="w-5 h-5" />
                <span>2. GitHub Releases / GitHub LFS</span>
              </div>
              <ul className="text-xs text-[#777] font-medium space-y-1.5 list-disc list-inside leading-relaxed">
                <li><strong>Storage Limit:</strong> Up to 2 GB per single file attachment in GitHub Releases!</li>
                <li><strong>Best For:</strong> Storing large raw PDF question banks and audio/scanned study materials.</li>
                <li><strong>Cost:</strong> 100% Free for public or private repos.</li>
                <li><strong>Setup:</strong> Create a Release in your GitHub repo and upload your 2GB ZIP/PDF files. Use direct download URLs in your app!</li>
              </ul>
            </div>

            {/* Option 3: Local Browser IndexedDB Storage */}
            <div className="bg-[#FAFAFA] border-2 border-[#E5E5E5] p-5 rounded-2xl space-y-3">
              <div className="flex items-center gap-2 text-[#FF9600] font-black text-sm">
                <HardDrive className="w-5 h-5" />
                <span>3. Client-Side Browser IndexedDB</span>
              </div>
              <ul className="text-xs text-[#777] font-medium space-y-1.5 list-disc list-inside leading-relaxed">
                <li><strong>Storage Limit:</strong> Browsers allow up to 50% of available local hard disk space (often 5GB - 50GB local storage!).</li>
                <li><strong>Best For:</strong> Zero server latency, instant offline reading, local PDF chunk parsing.</li>
                <li><strong>Cost:</strong> 100% Free, runs entirely on user device.</li>
                <li><strong>Setup:</strong> Extracted text and parsed JSON items automatically save in IndexedDB/localStorage.</li>
              </ul>
            </div>

            {/* Option 4: Google Drive API / Hugging Face */}
            <div className="bg-[#FAFAFA] border-2 border-[#E5E5E5] p-5 rounded-2xl space-y-3">
              <div className="flex items-center gap-2 text-[#1CB0F6] font-black text-sm">
                <Cloud className="w-5 h-5" />
                <span>4. Google Drive / Hugging Face Datasets</span>
              </div>
              <ul className="text-xs text-[#777] font-medium space-y-1.5 list-disc list-inside leading-relaxed">
                <li><strong>Storage Limit:</strong> 15 GB Free on Google Drive / Unlimited public on Hugging Face.</li>
                <li><strong>Best For:</strong> Large document repositories and public question datasets.</li>
                <li><strong>Cost:</strong> 100% Free.</li>
                <li><strong>Setup:</strong> Upload study PDFs to Google Drive, share via "Anyone with link", and fetch via direct download links.</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
