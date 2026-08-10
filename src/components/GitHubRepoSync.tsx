import React, { useState, useEffect, useRef } from 'react';
import { Github, Folder, FileText, Download, Upload, CheckCircle2, AlertCircle, Key, RefreshCw, Layers, Sparkles, BookOpen, ExternalLink, HardDrive } from 'lucide-react';
import { CustomDocument, Question, UserStats } from '../types';
import { sounds } from '../utils/sound';
import { exportLocalStorageBackup, restoreLocalStorageBackup, AppBackupData } from '../utils/backupRestore';

interface GitHubRepoSyncProps {
  stats: UserStats;
  completedQuestionIds: string[];
  mistakeQuestionIds: string[];
  documents: CustomDocument[];
  onAddDocument: (doc: CustomDocument) => void;
  onParseDocumentToQuestions: (text: string, title: string) => void;
  onRestoreBackup: (backup: AppBackupData) => void;
}

interface RepoFile {
  name: string;
  path: string;
  type: 'file' | 'dir';
  size?: number;
  download_url?: string;
  url?: string;
}

interface SelectedFileState {
  name: string;
  path: string;
  content: string;
  isPdf: boolean;
  blobUrl?: string;
  size?: number;
}

/**
 * Robust client-side PDF text extraction helper
 */
function extractTextFromPdfArrayBuffer(arrayBuffer: ArrayBuffer): string {
  try {
    const bytes = new Uint8Array(arrayBuffer);
    const decoder = new TextDecoder('latin1');
    const rawStr = decoder.decode(bytes);

    const textMatches: string[] = [];
    const textBlockRegex = /BT[\s\S]*?ET/g;
    let match;

    while ((match = textBlockRegex.exec(rawStr)) !== null) {
      const block = match[0];
      const strRegex = /\(([^)]+)\)/g;
      let strMatch;
      while ((strMatch = strRegex.exec(block)) !== null) {
        const cleaned = strMatch[1]
          .replace(/\\([0-7]{1,3})/g, (_, oct) => String.fromCharCode(parseInt(oct, 8)))
          .replace(/\\(.)/g, '$1');
        if (cleaned.trim().length > 0) {
          textMatches.push(cleaned);
        }
      }
    }

    if (textMatches.length > 0) {
      return textMatches.join(' ');
    }

    // Fallback: extract printable strings
    const printableMatches = rawStr.match(/[A-Za-z0-9\s.,()\-[\]:;]{8,}/g) || [];
    const filtered = printableMatches
      .map((s) => s.trim())
      .filter((s) => !s.startsWith('/') && !s.startsWith('<<') && !s.includes('Obj') && s.length > 12);

    return filtered.length > 0
      ? filtered.join('\n')
      : 'PDF Document loaded successfully. Switch to PDF Viewer tab above to view rendered pages.';
  } catch (err) {
    console.error('PDF text extraction error:', err);
    return 'PDF binary file loaded. View file in PDF preview window.';
  }
}

export const GitHubRepoSync: React.FC<GitHubRepoSyncProps> = ({
  stats,
  completedQuestionIds,
  mistakeQuestionIds,
  documents,
  onAddDocument,
  onParseDocumentToQuestions,
  onRestoreBackup,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExportBackup = () => {
    sounds.playClick();
    exportLocalStorageBackup(stats, completedQuestionIds, mistakeQuestionIds, documents);
    setSuccessMsg('Exported JSON state backup file successfully!');
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const text = evt.target?.result as string;
      if (text) {
        const res = restoreLocalStorageBackup(text, onRestoreBackup);
        if (res.success) {
          sounds.playSuccess();
          setSuccessMsg(res.message);
          setErrorMsg(null);
        } else {
          sounds.playWrong();
          setErrorMsg(res.message);
        }
      }
    };
    reader.readAsText(file);
    // Reset file input
    if (e.target) e.target.value = '';
  };
  // Config state
  const [repoUrl, setRepoUrl] = useState(() => {
    return localStorage.getItem('gh_repo_owner_repo') || 'time63501-cyber/CA-Inter-Sept26';
  });
  const [patToken, setPatToken] = useState(() => {
    return localStorage.getItem('gh_pat_token') || '';
  });
  const [branch, setBranch] = useState('main');

  // UI state
  const [isLoading, setIsLoading] = useState(false);
  const [files, setFiles] = useState<RepoFile[]>([]);
  const [currentPath, setCurrentPath] = useState('');
  const [selectedFile, setSelectedFile] = useState<SelectedFileState | null>(null);
  const [pdfViewTab, setPdfViewTab] = useState<'viewer' | 'text'>('viewer');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Save config to localStorage
  useEffect(() => {
    localStorage.setItem('gh_repo_owner_repo', repoUrl);
  }, [repoUrl]);

  useEffect(() => {
    localStorage.setItem('gh_pat_token', patToken);
  }, [patToken]);

  // Clean owner/repo string (extract owner/repo from full URL or raw string)
  const getOwnerRepo = () => {
    let clean = repoUrl.trim();
    if (clean.startsWith('https://github.com/')) {
      clean = clean.replace('https://github.com/', '');
    }
    if (clean.endsWith('.git')) {
      clean = clean.slice(0, -4);
    }
    return clean.replace(/\/$/, '');
  };

  // Fetch repository contents via GitHub REST API
  const handleFetchRepoContents = async (path = '') => {
    setIsLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    setSelectedFile(null);

    const targetRepo = getOwnerRepo();
    const apiUrl = `https://api.github.com/repos/${targetRepo}/contents/${path}?ref=${branch}`;

    try {
      const headers: Record<string, string> = {
        Accept: 'application/vnd.github.v3+json',
      };
      if (patToken.trim()) {
        headers['Authorization'] = `token ${patToken.trim()}`;
      }

      const res = await fetch(apiUrl, { headers });

      if (res.status === 404) {
        throw new Error(
          `Repository or path not found (404). If '${targetRepo}' is a PRIVATE repository, you MUST enter a GitHub Personal Access Token (PAT) below with 'repo' scope.`
        );
      }
      if (res.status === 401) {
        throw new Error('Unauthorized (401). Invalid GitHub Personal Access Token provided.');
      }
      if (!res.ok) {
        throw new Error(`GitHub API Error (${res.status}): ${res.statusText}`);
      }

      const data = await res.json();
      if (Array.isArray(data)) {
        setFiles(data);
        setCurrentPath(path);
        setSuccessMsg(`Successfully connected to '${targetRepo}' (${data.length} items found)`);
      } else if (data.type === 'file') {
        // Handle single file fetch
        await handleFetchSingleFile(data);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to fetch repository files.');
      setFiles([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch content of a specific file (Supports PDF rendering + text extraction)
  const handleFetchSingleFile = async (file: RepoFile) => {
    setIsLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    const targetRepo = getOwnerRepo();
    const isPdf = file.name.toLowerCase().endsWith('.pdf');

    try {
      const headers: Record<string, string> = {};
      if (patToken.trim()) {
        headers['Authorization'] = `token ${patToken.trim()}`;
      }

      const fileApiUrl = `https://api.github.com/repos/${targetRepo}/contents/${file.path}?ref=${branch}`;

      if (isPdf) {
        let rawRes = await fetch(fileApiUrl, {
          headers: {
            ...headers,
            Accept: 'application/vnd.github.v3.raw',
          },
        });

        if (!rawRes.ok && file.download_url) {
          rawRes = await fetch(file.download_url, { headers });
        }

        if (!rawRes.ok) {
          throw new Error(`HTTP ${rawRes.status}: ${rawRes.statusText}`);
        }

        const blob = await rawRes.blob();
        const blobUrl = URL.createObjectURL(blob);
        const arrayBuffer = await blob.arrayBuffer();
        const extractedText = extractTextFromPdfArrayBuffer(arrayBuffer);

        setSelectedFile({
          name: file.name,
          path: file.path,
          content: extractedText,
          isPdf: true,
          blobUrl,
          size: file.size,
        });
        setPdfViewTab('viewer');
      } else {
        let rawRes = await fetch(fileApiUrl, {
          headers: {
            ...headers,
            Accept: 'application/vnd.github.v3.raw',
          },
        });

        let contentText = '';
        if (rawRes.ok) {
          contentText = await rawRes.text();
        } else {
          const res = await fetch(fileApiUrl, {
            headers: { ...headers, Accept: 'application/vnd.github.v3+json' },
          });
          const data = await res.json();
          if (data.content && data.encoding === 'base64') {
            contentText = decodeURIComponent(
              escape(window.atob(data.content.replace(/\s/g, '')))
            );
          } else {
            contentText = data.content || '';
          }
        }

        setSelectedFile({
          name: file.name,
          path: file.path,
          content: contentText,
          isPdf: false,
          size: file.size,
        });
      }

      sounds.playSuccess();
    } catch (err: any) {
      setErrorMsg(`Failed to load file content: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  // Parse fetched file content into study material & questions
  const handleImportSelectedFile = () => {
    if (!selectedFile) return;

    sounds.playClick();
    const fileName = selectedFile.name || selectedFile.path.split('/').pop() || 'GitHub Document';
    const isPdf = selectedFile.isPdf;

    // Add as custom document
    onAddDocument({
      id: 'gh_doc_' + Date.now(),
      title: `[GitHub] ${fileName}`,
      examCategory: 'CA Inter',
      subjectName: 'Repository Material',
      fileType: isPdf ? 'PDF' : fileName.endsWith('.json') ? 'JSON' : fileName.endsWith('.md') ? 'MD' : 'TXT',
      size: selectedFile.size ? `${Math.round(selectedFile.size / 1024)} KB` : `${Math.round(selectedFile.content.length / 1024)} KB`,
      uploadedAt: Date.now(),
      parsedQuestionsCount: 5,
      contentPreview: selectedFile.content.slice(0, 150) + '...',
    });

    // Parse into quiz questions
    onParseDocumentToQuestions(selectedFile.content, fileName);
    setSuccessMsg(`Imported '${fileName}' into Question Engine & Material Bank!`);
  };

  return (
    <div className="w-full max-w-5xl mx-auto py-6 px-4 space-y-6">
      {/* Header Banner */}
      <div className="bg-white border-4 border-[#E5E5E5] p-6 rounded-3xl shadow-[0_4px_0_0_#E5E5E5] text-[#4B4B4B] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-1.5 rounded-xl bg-[#FAFAFA] border-2 border-[#E5E5E5] text-[#4B4B4B]">
              <Github className="w-5 h-5 text-[#4B4B4B]" />
            </span>
            <span className="text-xs font-black text-[#1CB0F6] uppercase tracking-widest">
              Private Repository Integration
            </span>
          </div>
          <h2 className="text-2xl font-black text-[#4B4B4B]">GitHub Question Bank & Notes Connector</h2>
          <p className="text-xs font-medium text-[#777] mt-1 max-w-xl leading-relaxed">
            Connected to repository <code className="bg-[#E5F6FF] text-[#1CB0F6] px-2 py-0.5 rounded font-bold">time63501-cyber/CA-Inter-Sept26</code>. Fetch question banks, RTPs, and PDF notes directly into your quiz engine!
          </p>
        </div>

        <a
          href={`https://github.com/${getOwnerRepo()}`}
          target="_blank"
          rel="noopener noreferrer"
          className="bg-white hover:bg-[#FAFAFA] border-2 border-[#E5E5E5] text-[#4B4B4B] font-black text-xs px-4 py-2.5 rounded-2xl shadow-[0_3px_0_0_#E5E5E5] flex items-center gap-2 shrink-0 active:translate-y-0.5 transition"
        >
          <span>View on GitHub</span>
          <ExternalLink className="w-3.5 h-3.5 text-[#AFAFAF]" />
        </a>
      </div>

      {/* Manual Local Storage State Backup Card */}
      <div className="bg-white border-4 border-[#E5E5E5] p-5 rounded-3xl text-[#4B4B4B] space-y-3 shadow-[0_4px_0_0_#E5E5E5]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b-2 border-[#E5E5E5] pb-3">
          <div>
            <h3 className="text-base font-black flex items-center gap-2 text-[#4B4B4B]">
              <HardDrive className="w-4 h-4 text-[#58CC02]" /> Manual Local Storage State Backup & Restore (.JSON)
            </h3>
            <p className="text-xs text-[#777] font-medium mt-0.5">
              Export your stats ({stats.xp} XP), completed questions ({completedQuestionIds.length}), mistakes ({mistakeQuestionIds.length}), and documents ({documents.length}) to JSON.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleExportBackup}
              className="bg-[#1CB0F6] hover:brightness-110 text-white font-black px-4 py-2.5 rounded-xl shadow-[0_3px_0_0_#0096D6] active:translate-y-0.5 active:shadow-none transition text-xs flex items-center gap-1.5 cursor-pointer uppercase tracking-wider"
            >
              <Download className="w-4 h-4" />
              <span>Export Backup</span>
            </button>

            <button
              onClick={() => fileInputRef.current?.click()}
              className="bg-[#58CC02] hover:brightness-110 text-white font-black px-4 py-2.5 rounded-xl shadow-[0_3px_0_0_#46A302] active:translate-y-0.5 active:shadow-none transition text-xs flex items-center gap-1.5 cursor-pointer uppercase tracking-wider"
            >
              <Upload className="w-4 h-4" />
              <span>Import Backup</span>
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleFileImport}
              className="hidden"
            />
          </div>
        </div>
      </div>

      {/* GitHub Configuration Panel */}
      <div className="bg-white border-4 border-[#E5E5E5] p-6 rounded-3xl text-[#4B4B4B] space-y-4 shadow-[0_4px_0_0_#E5E5E5]">
        <h3 className="text-base font-black flex items-center gap-2 text-[#4B4B4B]">
          <Key className="w-4 h-4 text-[#FF9600]" /> GitHub Repository Credentials & Private Access
        </h3>

        {/* Private Repo Instructions Callout */}
        <div className="bg-[#FFF8D6] border-2 border-[#FFD900] p-4 rounded-2xl text-xs space-y-2">
          <div className="font-black text-[#FF9600] flex items-center gap-2">
            <AlertCircle className="w-4 h-4" /> Private Repository Access Guide
          </div>
          <p className="text-[#4B4B4B] font-medium leading-relaxed">
            Because <code className="bg-white px-1.5 py-0.5 rounded font-bold border border-[#FFD900] text-[#FF9600]">time63501-cyber/CA-Inter-Sept26</code> is a <strong>Private Repository</strong>, GitHub requires a <strong>Personal Access Token (PAT)</strong> to read files via API.
          </p>
          <ol className="list-decimal list-inside space-y-1 font-bold text-[#4B4B4B]">
            <li>Go to <strong>GitHub.com → Settings → Developer Settings → Personal Access Tokens → Tokens (classic)</strong>.</li>
            <li>Click <strong>"Generate new token"</strong> and select the <strong><code className="text-[#1CB0F6]">repo</code></strong> checkbox (Full control of private repositories).</li>
            <li>Copy your token (e.g. <code className="font-mono bg-white px-1 border border-[#E5E5E5]">ghp_xxxx...</code>) and paste it below!</li>
          </ol>
        </div>

        {/* Form Inputs */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-1">
            <label className="block text-[#4B4B4B] font-black uppercase tracking-wider text-xs mb-1">
              GitHub Repository (Owner/Repo)
            </label>
            <input
              type="text"
              value={repoUrl}
              onChange={(e) => setRepoUrl(e.target.value)}
              placeholder="time63501-cyber/CA-Inter-Sept26"
              className="w-full bg-[#FAFAFA] border-2 border-[#E5E5E5] focus:border-[#1CB0F6] rounded-xl p-2.5 text-xs text-[#4B4B4B] font-bold focus:outline-none"
            />
          </div>

          <div className="md:col-span-1">
            <label className="block text-[#4B4B4B] font-black uppercase tracking-wider text-xs mb-1">
              Branch Name
            </label>
            <input
              type="text"
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
              placeholder="main"
              className="w-full bg-[#FAFAFA] border-2 border-[#E5E5E5] focus:border-[#1CB0F6] rounded-xl p-2.5 text-xs text-[#4B4B4B] font-bold focus:outline-none"
            />
          </div>

          <div className="md:col-span-1">
            <label className="block text-[#4B4B4B] font-black uppercase tracking-wider text-xs mb-1 flex items-center justify-between">
              <span>Personal Access Token (PAT)</span>
              <span className="text-[10px] text-[#FF9600]">Required for Private Repos</span>
            </label>
            <input
              type="password"
              value={patToken}
              onChange={(e) => setPatToken(e.target.value)}
              placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
              className="w-full bg-[#FAFAFA] border-2 border-[#E5E5E5] focus:border-[#1CB0F6] rounded-xl p-2.5 text-xs text-[#4B4B4B] font-mono focus:outline-none"
            />
          </div>
        </div>

        {/* Action Button */}
        <div className="flex items-center gap-3 pt-2">
          <button
            onClick={() => handleFetchRepoContents('')}
            disabled={isLoading || !repoUrl.trim()}
            className="bg-[#58CC02] hover:brightness-110 text-white font-black py-3 px-6 rounded-xl shadow-[0_4px_0_0_#46A302] active:translate-y-1 active:shadow-none transition-all disabled:opacity-40 text-xs flex items-center justify-center gap-2 cursor-pointer uppercase tracking-wider"
          >
            {isLoading ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Github className="w-4 h-4" />
            )}
            <span>Connect & Fetch Repository Files</span>
          </button>
        </div>

        {/* Notifications */}
        {errorMsg && (
          <div className="bg-[#FFDADC] border-2 border-[#FF4B4B] p-3.5 rounded-2xl text-[#EA2B2B] text-xs font-bold flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="flex-1">{errorMsg}</div>
          </div>
        )}

        {successMsg && (
          <div className="bg-[#E5F6FF] border-2 border-[#1CB0F6] p-3.5 rounded-2xl text-[#1CB0F6] text-xs font-black flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>{successMsg}</span>
          </div>
        )}
      </div>

      {/* Repository File Tree & Content Inspector */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* File Browser Tree */}
        <div className="bg-white border-4 border-[#E5E5E5] p-6 rounded-3xl text-[#4B4B4B] space-y-4 shadow-[0_4px_0_0_#E5E5E5]">
          <div className="flex items-center justify-between border-b-2 border-[#E5E5E5] pb-3">
            <h3 className="text-base font-black flex items-center gap-2 text-[#4B4B4B]">
              <Folder className="w-4 h-4 text-[#1CB0F6]" /> Repository Files
            </h3>
            {currentPath && (
              <button
                onClick={() => {
                  const parentPath = currentPath.split('/').slice(0, -1).join('/');
                  handleFetchRepoContents(parentPath);
                }}
                className="text-xs font-bold text-[#1CB0F6] hover:underline"
              >
                ← Back to parent folder
              </button>
            )}
          </div>

          {files.length > 0 ? (
            <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
              {files.map((file) => (
                <div
                  key={file.path}
                  onClick={() => {
                    sounds.playClick();
                    if (file.type === 'dir') {
                      handleFetchRepoContents(file.path);
                    } else {
                      handleFetchSingleFile(file);
                    }
                  }}
                  className="bg-[#FAFAFA] border-2 border-[#E5E5E5] hover:border-[#1CB0F6] p-3 rounded-2xl flex items-center justify-between gap-3 cursor-pointer transition active:translate-y-0.5"
                >
                  <div className="flex items-center gap-2.5 overflow-hidden">
                    {file.type === 'dir' ? (
                      <Folder className="w-4 h-4 text-[#FF9600] shrink-0 fill-[#FF9600]/20" />
                    ) : (
                      <FileText className="w-4 h-4 text-[#1CB0F6] shrink-0" />
                    )}
                    <span className="text-xs font-bold text-[#4B4B4B] truncate">
                      {file.name}
                    </span>
                  </div>

                  <span className="text-[10px] font-bold text-[#777] shrink-0">
                    {file.type === 'dir' ? 'Folder' : `${Math.round((file.size || 0) / 1024)} KB`}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-[#777] font-bold text-xs space-y-3">
              <p>No repository files loaded yet.</p>
              <p className="text-[11px] font-normal max-w-xs mx-auto">
                Click <strong>"Connect & Fetch Repository Files"</strong> above to inspect <code className="text-[#1CB0F6]">time63501-cyber/CA-Inter-Sept26</code>.
              </p>
            </div>
          )}
        </div>

        {/* Selected File Preview & Question Extractor */}
        <div className="bg-white border-4 border-[#E5E5E5] p-6 rounded-3xl text-[#4B4B4B] space-y-4 shadow-[0_4px_0_0_#E5E5E5]">
          <div className="flex items-center justify-between border-b-2 border-[#E5E5E5] pb-3">
            <h3 className="text-base font-black flex items-center gap-2 text-[#4B4B4B]">
              <BookOpen className="w-4 h-4 text-[#58CC02]" /> Material Content Inspector
            </h3>
            {selectedFile?.isPdf && (
              <div className="flex items-center gap-1 bg-[#FAFAFA] p-1 rounded-xl border-2 border-[#E5E5E5]">
                <button
                  type="button"
                  onClick={() => setPdfViewTab('viewer')}
                  className={`px-3 py-1 rounded-lg text-xs font-black transition cursor-pointer ${
                    pdfViewTab === 'viewer'
                      ? 'bg-[#1CB0F6] text-white shadow-xs'
                      : 'text-[#777] hover:text-[#4B4B4B]'
                  }`}
                >
                  📄 PDF Viewer
                </button>
                <button
                  type="button"
                  onClick={() => setPdfViewTab('text')}
                  className={`px-3 py-1 rounded-lg text-xs font-black transition cursor-pointer ${
                    pdfViewTab === 'text'
                      ? 'bg-[#1CB0F6] text-white shadow-xs'
                      : 'text-[#777] hover:text-[#4B4B4B]'
                  }`}
                >
                  📝 Extracted Text
                </button>
              </div>
            )}
          </div>

          {selectedFile ? (
            <div className="space-y-4">
              <div className="bg-[#FAFAFA] border-2 border-[#E5E5E5] p-3 rounded-2xl flex items-center justify-between gap-2">
                <div className="font-mono text-xs text-[#1CB0F6] font-bold truncate flex items-center gap-2">
                  <span>📄 {selectedFile.path}</span>
                </div>
                <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 bg-[#E5F6FF] text-[#1CB0F6] border border-[#1CB0F6] rounded-md shrink-0">
                  {selectedFile.isPdf ? 'PDF Document' : 'Text Material'}
                </span>
              </div>

              {selectedFile.isPdf && pdfViewTab === 'viewer' ? (
                <div className="space-y-3">
                  <div className="w-full h-[380px] rounded-2xl border-2 border-[#E5E5E5] overflow-hidden bg-[#2D2D2D] relative shadow-inner">
                    {selectedFile.blobUrl ? (
                      <iframe
                        src={selectedFile.blobUrl}
                        title={selectedFile.name}
                        className="w-full h-full border-none"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-white text-xs font-bold">
                        Loading PDF Preview...
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {selectedFile.blobUrl && (
                      <a
                        href={selectedFile.blobUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 bg-white hover:bg-[#FAFAFA] border-2 border-[#E5E5E5] text-[#1CB0F6] font-black text-xs py-2 px-3 rounded-xl shadow-[0_3px_0_0_#E5E5E5] flex items-center justify-center gap-1.5 cursor-pointer active:translate-y-0.5 transition"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Open PDF in New Window</span>
                      </a>
                    )}
                    {selectedFile.blobUrl && (
                      <a
                        href={selectedFile.blobUrl}
                        download={selectedFile.name}
                        className="bg-white hover:bg-[#FAFAFA] border-2 border-[#E5E5E5] text-[#4B4B4B] font-black text-xs py-2 px-3 rounded-xl shadow-[0_3px_0_0_#E5E5E5] flex items-center justify-center gap-1.5 cursor-pointer active:translate-y-0.5 transition"
                      >
                        <Download className="w-3.5 h-3.5 text-[#58CC02]" />
                        <span>Download PDF</span>
                      </a>
                    )}
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  {selectedFile.isPdf && (
                    <div className="text-[11px] text-[#777] font-medium bg-[#FFF8D6] border border-[#FFD900] p-2 rounded-xl flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#FF9600] shrink-0" />
                      <span>Text extracted from PDF pages. Edit or refine text below before importing:</span>
                    </div>
                  )}
                  <textarea
                    value={selectedFile.content}
                    onChange={(e) => setSelectedFile({ ...selectedFile, content: e.target.value })}
                    rows={10}
                    className="w-full bg-[#FAFAFA] border-2 border-[#E5E5E5] rounded-2xl p-3 text-xs font-mono text-[#4B4B4B] focus:border-[#1CB0F6] focus:outline-none resize-none leading-relaxed"
                  />
                </div>
              )}

              <button
                onClick={handleImportSelectedFile}
                className="w-full bg-[#58CC02] hover:brightness-110 text-white font-black py-3.5 rounded-xl shadow-[0_4px_0_0_#46A302] active:translate-y-1 active:shadow-none transition-all text-xs flex items-center justify-center gap-2 cursor-pointer uppercase tracking-wider"
              >
                <Sparkles className="w-4 h-4" />
                <span>Parse & Add to Quiz Question Engine</span>
              </button>
            </div>
          ) : (
            <div className="text-center py-12 text-[#777] font-bold text-xs space-y-2">
              <p>Select any file from the left tree to inspect its raw study content and import it into your quiz bank.</p>
              <p className="text-[11px] font-normal text-[#AFAFAF]">
                Supports full PDF viewing, raw text extraction, JSON question banks, and Markdown study notes!
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
