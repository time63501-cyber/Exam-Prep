import React, { useState, useEffect } from 'react';
import { Github, Folder, FileText, Download, CheckCircle2, AlertCircle, Key, RefreshCw, Layers, Sparkles, BookOpen, ExternalLink } from 'lucide-react';
import { CustomDocument, Question } from '../types';
import { sounds } from '../utils/sound';

interface GitHubRepoSyncProps {
  onAddDocument: (doc: CustomDocument) => void;
  onParseDocumentToQuestions: (text: string, title: string) => void;
}

interface RepoFile {
  name: string;
  path: string;
  type: 'file' | 'dir';
  size?: number;
  download_url?: string;
  url?: string;
}

export const GitHubRepoSync: React.FC<GitHubRepoSyncProps> = ({
  onAddDocument,
  onParseDocumentToQuestions,
}) => {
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
  const [selectedFile, setSelectedFile] = useState<{ path: string; content: string } | null>(null);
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

  // Fetch content of a specific file
  const handleFetchSingleFile = async (file: RepoFile) => {
    setIsLoading(true);
    setErrorMsg(null);
    const targetRepo = getOwnerRepo();

    try {
      const headers: Record<string, string> = {};
      if (patToken.trim()) {
        headers['Authorization'] = `token ${patToken.trim()}`;
      }

      let contentText = '';
      if (file.download_url) {
        const rawRes = await fetch(file.download_url, { headers });
        contentText = await rawRes.text();
      } else {
        const fileApiUrl = `https://api.github.com/repos/${targetRepo}/contents/${file.path}?ref=${branch}`;
        const res = await fetch(fileApiUrl, { headers: { ...headers, Accept: 'application/vnd.github.v3+json' } });
        const data = await res.json();
        if (data.content && data.encoding === 'base64') {
          // Decode Base64 string safely
          contentText = decodeURIComponent(
            escape(window.atob(data.content.replace(/\s/g, '')))
          );
        } else {
          contentText = data.content || '';
        }
      }

      setSelectedFile({
        path: file.path,
        content: contentText,
      });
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
    const fileName = selectedFile.path.split('/').pop() || 'GitHub Document';
    
    // Add as custom document
    onAddDocument({
      id: 'gh_doc_' + Date.now(),
      title: `[GitHub] ${fileName}`,
      examCategory: 'CA Inter',
      subjectName: 'Repository Material',
      fileType: fileName.endsWith('.json') ? 'JSON' : fileName.endsWith('.md') ? 'MD' : 'TXT',
      size: `${Math.round(selectedFile.content.length / 1024)} KB`,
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
          <h3 className="text-base font-black flex items-center gap-2 text-[#4B4B4B]">
            <BookOpen className="w-4 h-4 text-[#58CC02]" /> Material Content Inspector
          </h3>

          {selectedFile ? (
            <div className="space-y-4">
              <div className="bg-[#FAFAFA] border-2 border-[#E5E5E5] p-3 rounded-2xl font-mono text-xs text-[#1CB0F6] font-bold truncate">
                📄 {selectedFile.path}
              </div>

              <textarea
                readOnly
                value={selectedFile.content}
                rows={10}
                className="w-full bg-[#FAFAFA] border-2 border-[#E5E5E5] rounded-2xl p-3 text-xs font-mono text-[#4B4B4B] focus:outline-none resize-none leading-relaxed"
              />

              <button
                onClick={handleImportSelectedFile}
                className="w-full bg-[#58CC02] hover:brightness-110 text-white font-black py-3.5 rounded-xl shadow-[0_4px_0_0_#46A302] active:translate-y-1 active:shadow-none transition-all text-xs flex items-center justify-center gap-2 cursor-pointer uppercase tracking-wider"
              >
                <Sparkles className="w-4 h-4" />
                <span>Parse & Add to Quiz Question Engine</span>
              </button>
            </div>
          ) : (
            <div className="text-center py-12 text-[#777] font-bold text-xs">
              Select any file from the left tree to inspect its raw study content and import it into your quiz bank.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
