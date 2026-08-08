import React, { useState, useEffect, useRef } from 'react';
import { Copy, Check, Github, Sparkles, Upload, FileCode, Play, Eye, ExternalLink, RefreshCw, Layers, Image as ImageIcon, MessageSquare, AlertCircle, CheckCircle2, ShieldCheck, ArrowRight, FileText, CheckSquare, Award, BookOpen } from 'lucide-react';
import mermaid from 'mermaid';
import { CA_INTER_SEPT_2026 } from '../data/caInterData';
import { sounds } from '../utils/sound';

// Engine logic imports
import { segmentQuestions, RawExtractedQuestion } from '../../ca-examprep-engine/src/ingest/segment-questions';
import { classifyChapter } from '../../ca-examprep-engine/src/ingest/classify-chapter';
import { draftModelAnswer } from '../../ca-examprep-engine/src/ingest/draft-model-answer';
import { gradeDescriptiveAnswer, ModelAnswer } from '../../ca-examprep-engine/src/grading/match-engine';
import { Subject } from '../../ca-examprep-engine/src/config/syllabus';

interface StoredAsset {
  id: string;
  title: string;
  type: string;
  path: string;
  content: string;
  githubUrl: string;
  rawUrl: string;
  pushedAt: string;
}

export const ExternalContentStudio: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'prompt' | 'push' | 'gallery' | 'pdf_ingest'>('prompt');

  // Prompt Generator State
  const [assetType, setAssetType] = useState<'mermaid' | 'mindmap_json' | 'case_matrix' | 'question_json' | 'image_prompt'>('mermaid');
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('direct_tax');
  const [selectedChapterId, setSelectedChapterId] = useState<string>('');
  const [customTopic, setCustomTopic] = useState<string>('');
  const [includeExemptions, setIncludeExemptions] = useState(true);
  const [includeDecisionNodes, setIncludeDecisionNodes] = useState(true);
  const [includeCaseLaws, setIncludeCaseLaws] = useState(true);
  const [generatedPrompt, setGeneratedPrompt] = useState<string>('');
  const [isCopied, setIsCopied] = useState(false);

  // PDF Ingestion & Engine Testing State
  const [pdfRawText, setPdfRawText] = useState<string>(`Q.1 (a) Mr. Rajesh, an Indian citizen, left India for employment in Dubai on 15th May 2024. He has never been out of India prior to this. Calculate his residential status under Section 6(1) for Assessment Year 2025-26. [5 Marks]

(b) ABC Ltd purchased machinery worth Rs. 50,00,000 on 1st July 2024. Compute depreciation admissible under Section 32 assuming rate of depreciation is 15%. [5 Marks]

Q.2 Which of the following is a timing difference under AS 22?
(a) Permanent disallowance of penalty
(b) Depreciation rate difference between books and tax laws
(c) Non-deductible fine
(d) Exemption under section 10

ANSWERS
1(a) Since Mr. Rajesh was in India for 45 days during PY 2024-25, he does not satisfy 182 days rule under Section 6(1). Thus he is Non-Resident for AY 2025-26.
2(b)`);
  const [pdfSubject, setPdfSubject] = useState<Subject>('direct-taxation');
  const [extractedQuestions, setExtractedQuestions] = useState<RawExtractedQuestion[]>([]);
  const [selectedExtractedQIndex, setSelectedExtractedQIndex] = useState<number>(0);
  const [testStudentAnswer, setTestStudentAnswer] = useState<string>('Since Mr. Rajesh left India for employment and stayed for less than 182 days (45 days), under Section 6(1) he is Non-Resident.');
  const [gradingResult, setGradingResult] = useState<any>(null);

  // GitHub Push State
  const [repoOwnerRepo, setRepoOwnerRepo] = useState(() => {
    return localStorage.getItem('gh_repo_owner_repo') || 'time63501-cyber/CA-Inter-Sept26';
  });
  const [patToken, setPatToken] = useState(() => {
    return localStorage.getItem('gh_pat_token') || '';
  });
  const [branch, setBranch] = useState('main');
  
  // Ingested Content State
  const [assetTitle, setAssetTitle] = useState('');
  const [inputContent, setInputContent] = useState('');
  const [filePath, setFilePath] = useState('');
  const [commitMessage, setCommitMessage] = useState('');
  const [isUploadingFile, setIsUploadingFile] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);

  // Rendering & Push Status
  const [renderedMermaidSvg, setRenderedMermaidSvg] = useState<string | null>(null);
  const [renderError, setRenderError] = useState<string | null>(null);
  const [isPushing, setIsPushing] = useState(false);
  const [pushStatus, setPushStatus] = useState<{ success: boolean; message: string; githubUrl?: string; rawUrl?: string } | null>(null);

  // Stored Assets Gallery
  const [storedAssets, setStoredAssets] = useState<StoredAsset[]>(() => {
    const saved = localStorage.getItem('gh_stored_assets');
    return saved ? JSON.parse(saved) : [];
  });

  const mermaidContainerRef = useRef<HTMLDivElement>(null);

  // Run initial segmentation test
  useEffect(() => {
    handleRunPdfSegmentation();
  }, [pdfSubject]);

  const handleRunPdfSegmentation = () => {
    if (!pdfRawText.trim()) return;
    const results = segmentQuestions([pdfRawText]);
    setExtractedQuestions(results);
    setSelectedExtractedQIndex(0);
    setGradingResult(null);
  };

  const handleEvaluateCurrentDescriptiveQ = () => {
    if (extractedQuestions.length === 0) return;
    const currentQ = extractedQuestions[selectedExtractedQIndex];
    if (!currentQ || !currentQ.rawAnswerText) return;

    const modelAns: ModelAnswer = draftModelAnswer(currentQ.rawAnswerText);
    const result = gradeDescriptiveAnswer(modelAns, testStudentAnswer);
    setGradingResult({ result, modelAns });
    sounds.playSuccess();
  };

  // Initialize Mermaid configuration
  useEffect(() => {
    mermaid.initialize({
      startOnLoad: false,
      theme: 'neutral',
      securityLevel: 'loose',
      fontFamily: 'Poppins, sans-serif',
    });
  }, []);

  // Sync GitHub config to localStorage
  useEffect(() => {
    localStorage.setItem('gh_repo_owner_repo', repoOwnerRepo);
  }, [repoOwnerRepo]);

  useEffect(() => {
    localStorage.setItem('gh_pat_token', patToken);
  }, [patToken]);

  useEffect(() => {
    localStorage.setItem('gh_stored_assets', JSON.stringify(storedAssets));
  }, [storedAssets]);

  // Subject & Chapter selectors
  const activeSubject = CA_INTER_SEPT_2026.subjects.find((s) => s.id === selectedSubjectId) || CA_INTER_SEPT_2026.subjects[0];
  const activeChapters = activeSubject.chapters;

  // Auto-generate prompt whenever options change
  useEffect(() => {
    generatePrompt();
  }, [assetType, selectedSubjectId, selectedChapterId, customTopic, includeExemptions, includeDecisionNodes, includeCaseLaws]);

  // Default File Path & Commit Message when Asset Title or Type changes
  useEffect(() => {
    const chapterName = activeChapters.find((c) => c.id === selectedChapterId)?.name || 'concept';
    const cleanTopic = (customTopic || chapterName).toLowerCase().replace(/[^a-z0-9]/g, '_').slice(0, 30);
    
    let ext = 'mmd';
    if (assetType === 'mindmap_json' || assetType === 'question_json') ext = 'json';
    if (assetType === 'case_matrix') ext = 'md';
    if (assetType === 'image_prompt') ext = 'txt';

    const path = `flowcharts/${selectedSubjectId}_${cleanTopic}.${ext}`;
    setFilePath(path);
    setCommitMessage(`Add external ${assetType} asset for ${activeSubject.name}: ${customTopic || chapterName}`);
    if (!assetTitle) {
      setAssetTitle(`${activeSubject.shortName} - ${customTopic || chapterName}`);
    }
  }, [assetType, selectedSubjectId, selectedChapterId, customTopic]);

  // Render Mermaid dynamically when content changes in push tab
  useEffect(() => {
    if (assetType === 'mermaid' && inputContent.trim()) {
      renderMermaidDiagram(inputContent);
    } else {
      setRenderedMermaidSvg(null);
      setRenderError(null);
    }
  }, [inputContent, assetType]);

  const renderMermaidDiagram = async (code: string) => {
    try {
      setRenderError(null);
      // Clean mermaid block wrappers if pasted with markdown backticks
      let cleanCode = code.trim();
      if (cleanCode.startsWith('```mermaid')) {
        cleanCode = cleanCode.replace(/^```mermaid\n?/, '').replace(/\n?```$/, '');
      } else if (cleanCode.startsWith('```')) {
        cleanCode = cleanCode.replace(/^```\w*\n?/, '').replace(/\n?```$/, '');
      }

      const id = `mermaid-svg-${Date.now()}`;
      const { svg } = await mermaid.render(id, cleanCode);
      setRenderedMermaidSvg(svg);
    } catch (err: any) {
      setRenderError(err?.message || 'Invalid Mermaid flowchart syntax.');
      setRenderedMermaidSvg(null);
    }
  };

  const generatePrompt = () => {
    const subject = activeSubject;
    const chapter = activeChapters.find((c) => c.id === selectedChapterId);
    const chapterTitle = chapter ? chapter.name : 'All Core Chapter Provisions';
    const topicText = customTopic.trim() ? customTopic : chapterTitle;

    let prompt = '';

    if (assetType === 'mermaid') {
      prompt = `You are an expert Chartered Accountancy professor specializing in ${subject.name} for CA Intermediate.
Generate a comprehensive, error-free Mermaid.js flowchart (using 'graph TD' or 'flowchart TD') on the topic:
"${topicText}" (Subject: ${subject.name}).

STRICT REQUIREMENTS:
1. Start with 'graph TD' or 'flowchart TD'.
2. Create logical decision nodes using brackets e.g. A["Condition Check?"] -->|Yes| B["Outcome A"] and A -->|No| C["Outcome B"].
3. ${includeDecisionNodes ? 'Include decision sub-branches for key statutory limits, exceptions, thresholds, and monetary caps.' : ''}
4. ${includeExemptions ? 'Highlight statutory exemption criteria and non-applicability provisos clearly.' : ''}
5. ${includeCaseLaws ? 'Cite relevant Sections, Rules, or ICAI past year exam case law scenarios in node titles.' : ''}
6. Keep node text concise and highly scannable.
7. Apply classDef styles or inline node styling for key outcomes (e.g., style Taxable fill:#ffebee,stroke:#f44336; style Exempt fill:#e8f5e9,stroke:#4caf50).
8. Return ONLY valid Mermaid syntax inside a \`\`\`mermaid code block, with no conversational preamble.`;
    } else if (assetType === 'mindmap_json') {
      prompt = `You are an expert CA Intermediate educator. Generate a structured JSON mindmap on the topic:
"${topicText}" (Subject: ${subject.name}).

JSON SCHEMA:
{
  "topic": "${topicText}",
  "subject": "${subject.name}",
  "nodes": [
    {
      "id": "1",
      "label": "Core Section / Principle",
      "sectionRef": "Section XXX",
      "keySummary": "Summary statement",
      "subnodes": [
        {
          "id": "1.1",
          "label": "Key Condition / Rule",
          "details": "Specific threshold or formula",
          "icaiExamTip": "Past paper trigger point"
        }
      ]
    }
  ]
}

STRICT INSTRUCTIONS:
- Ensure 100% valid JSON markup.
- Include all critical statutory limits and provisions.
- Return ONLY the JSON object without any backticks or markdown preamble.`;
    } else if (assetType === 'case_matrix') {
      prompt = `You are a senior ICAI Law & Tax examiner. Generate a comprehensive Markdown Table Summary Matrix on:
"${topicText}" for CA Intermediate ${subject.name}.

FORMAT REQUIREMENTS:
Create a multi-column Markdown table with columns:
| Section / Rule | Core Provision | Threshold / Limit | Exceptions & Provisos | Landmark Case Law / ICAI Scenario | Exam Focus Tip |

${includeCaseLaws ? '- Include past exam case law citations (e.g. May 2024, Nov 2023).' : ''}
${includeExemptions ? '- Include all specific monetary limits and penalty clauses.' : ''}

Provide a concise, tabular breakdown formatted in high-contrast Markdown text.`;
    } else if (assetType === 'question_json') {
      prompt = `Generate a CA Intermediate Exam Question in strict JSON format for ${subject.name} on topic:
"${topicText}".

JSON FORMAT:
{
  "id": "custom_q_${Date.now()}",
  "subjectId": "${subject.id}",
  "subjectName": "${subject.name}",
  "chapterName": "${chapterTitle}",
  "title": "Concise Question Title",
  "type": "mcq",
  "difficulty": "Hard",
  "questionText": "Detailed scenario question text...",
  "options": [
    { "id": "opt_1", "text": "Option 1", "isCorrect": false, "explanation": "Why incorrect" },
    { "id": "opt_2", "text": "Option 2", "isCorrect": true, "explanation": "Why correct with statutory citation" },
    { "id": "opt_3", "text": "Option 3", "isCorrect": false, "explanation": "Why incorrect" },
    { "id": "opt_4", "text": "Option 4", "isCorrect": false, "explanation": "Why incorrect" }
  ],
  "solutionExplanation": "Detailed step-by-step solution referencing exact provisions.",
  "mnemonic": "Memorable mnemonic rule"
}

Return ONLY valid JSON.`;
    } else if (assetType === 'image_prompt') {
      prompt = `Create a detailed image generation prompt (for Midjourney/DALL-E/Gemini Imagine) to design an educational infographic cheat sheet diagram for CA Intermediate ${subject.name} on topic: "${topicText}".

IMAGE PROMPT DETAIL:
A clean, modern, ultra-hd vector infographic cheat sheet on a white background with beige and pastel accents. Modern typography showing "${topicText}". Title in bold navy blue. Includes 3 distinct visual sections with rounded card containers, clean icons, flow arrows, statutory section callouts, and key numerical formulas. Minimalist aesthetic, high readability, zero clutter.`;
    }

    setGeneratedPrompt(prompt);
  };

  const handleCopyPrompt = () => {
    sounds.playClick();
    navigator.clipboard.writeText(generatedPrompt);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  // Handle local file upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingFile(true);
    setUploadedFileName(file.name);

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setInputContent(content);
      if (!assetTitle) {
        setAssetTitle(file.name.replace(/\.[^/.]+$/, ''));
      }
      setIsUploadingFile(false);
      sounds.playSuccess();
    };

    reader.onerror = () => {
      setIsUploadingFile(false);
      setRenderError('Failed to read uploaded file.');
    };

    reader.readAsText(file);
  };

  // Clean owner/repo string
  const getOwnerRepo = () => {
    let clean = repoOwnerRepo.trim();
    if (clean.startsWith('https://github.com/')) {
      clean = clean.replace('https://github.com/', '');
    }
    if (clean.endsWith('.git')) {
      clean = clean.slice(0, -4);
    }
    return clean.replace(/\/$/, '');
  };

  // Push directly to GitHub REST API using PUT /repos/{owner}/{repo}/contents/{path}
  const handlePushToGitHub = async () => {
    if (!inputContent.trim()) {
      setPushStatus({ success: false, message: 'Please enter or upload content to push.' });
      return;
    }

    if (!patToken.trim()) {
      setPushStatus({
        success: false,
        message: 'GitHub Personal Access Token (PAT) with "repo" scope is required to push to GitHub.',
      });
      return;
    }

    setIsPushing(true);
    setPushStatus(null);
    sounds.playClick();

    const targetRepo = getOwnerRepo();
    const cleanPath = filePath.trim().replace(/^\//, '') || `assets/content_${Date.now()}.txt`;
    const apiUrl = `https://api.github.com/repos/${targetRepo}/contents/${cleanPath}`;

    try {
      // 1. Check if file already exists to get its SHA for update
      let sha: string | undefined = undefined;
      const getRes = await fetch(`${apiUrl}?ref=${branch}`, {
        headers: {
          Authorization: `token ${patToken.trim()}`,
          Accept: 'application/vnd.github.v3+json',
        },
      });

      if (getRes.ok) {
        const existingData = await getRes.json();
        sha = existingData.sha;
      }

      // 2. Prepare Base64 content encoding safely with UTF-8 support
      const utf8Bytes = new TextEncoder().encode(inputContent);
      let binaryStr = '';
      for (let i = 0; i < utf8Bytes.length; i++) {
        binaryStr += String.fromCharCode(utf8Bytes[i]);
      }
      const base64Content = btoa(binaryStr);

      // 3. Send PUT request to create/update file
      const putBody = {
        message: commitMessage.trim() || `Add study asset: ${assetTitle || cleanPath}`,
        content: base64Content,
        branch: branch.trim() || 'main',
        ...(sha ? { sha } : {}),
      };

      const putRes = await fetch(apiUrl, {
        method: 'PUT',
        headers: {
          Authorization: `token ${patToken.trim()}`,
          Accept: 'application/vnd.github.v3+json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(putBody),
      });

      if (!putRes.ok) {
        const errData = await putRes.json().catch(() => ({}));
        throw new Error(errData.message || `GitHub API error (${putRes.status}): ${putRes.statusText}`);
      }

      const responseData = await putRes.json();
      const commitHtmlUrl = responseData.commit?.html_url || `https://github.com/${targetRepo}/blob/${branch}/${cleanPath}`;
      const rawUrl = `https://raw.githubusercontent.com/${targetRepo}/${branch}/${cleanPath}`;

      const newAsset: StoredAsset = {
        id: 'asset_' + Date.now(),
        title: assetTitle || cleanPath,
        type: assetType,
        path: cleanPath,
        content: inputContent,
        githubUrl: commitHtmlUrl,
        rawUrl: rawUrl,
        pushedAt: new Date().toLocaleString(),
      };

      setStoredAssets((prev) => [newAsset, ...prev]);
      setPushStatus({
        success: true,
        message: `Successfully pushed '${cleanPath}' directly to '${targetRepo}' on branch '${branch}'!`,
        githubUrl: commitHtmlUrl,
        rawUrl: rawUrl,
      });

      sounds.playSuccess();
    } catch (err: any) {
      setPushStatus({
        success: false,
        message: err.message || 'Failed to push file to GitHub.',
      });
    } finally {
      setIsPushing(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-[#8E24AA] via-[#9C27B0] to-[#AB47BC] rounded-3xl p-6 sm:p-8 text-white shadow-[0_6px_0_0_#6A1B9A]">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest text-white">
              <Sparkles className="w-3.5 h-3.5 text-[#FFD900]" />
              External Asset & Prompt Studio (0% Internal AI Cost)
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              Flowchart Prompt Generator & Direct GitHub Push
            </h1>
            <p className="text-white/90 text-sm font-medium max-w-2xl leading-relaxed">
              Generate structured prompts for external AI models (ChatGPT, Claude, Gemini). Copy the prompt, generate flowcharts or study media, paste/upload back here, and push directly to your GitHub repository!
            </p>
          </div>

          <div className="flex items-center gap-2 bg-black/20 p-2 rounded-2xl border border-white/20 self-stretch md:self-auto justify-center">
            <button
              onClick={() => {
                sounds.playClick();
                setActiveTab('prompt');
              }}
              className={`px-4 py-2 rounded-xl text-xs font-black transition flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'prompt'
                  ? 'bg-white text-[#8E24AA] shadow-md font-black'
                  : 'text-white/80 hover:text-white hover:bg-white/10'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              1. PROMPT GEN
            </button>
            <button
              onClick={() => {
                sounds.playClick();
                setActiveTab('push');
              }}
              className={`px-4 py-2 rounded-xl text-xs font-black transition flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'push'
                  ? 'bg-white text-[#8E24AA] shadow-md font-black'
                  : 'text-white/80 hover:text-white hover:bg-white/10'
              }`}
            >
              <Upload className="w-3.5 h-3.5" />
              2. PREVIEW & PUSH
            </button>
            <button
              onClick={() => {
                sounds.playClick();
                setActiveTab('gallery');
              }}
              className={`px-4 py-2 rounded-xl text-xs font-black transition flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'gallery'
                  ? 'bg-white text-[#8E24AA] shadow-md font-black'
                  : 'text-white/80 hover:text-white hover:bg-white/10'
              }`}
            >
              <Github className="w-3.5 h-3.5" />
              3. GALLERY ({storedAssets.length})
            </button>
            <button
              onClick={() => {
                sounds.playClick();
                setActiveTab('pdf_ingest');
              }}
              className={`px-4 py-2 rounded-xl text-xs font-black transition flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'pdf_ingest'
                  ? 'bg-white text-[#8E24AA] shadow-md font-black'
                  : 'text-white/80 hover:text-white hover:bg-white/10'
              }`}
            >
              <FileText className="w-3.5 h-3.5 text-[#FFD900]" />
              4. ENGINE TESTER
            </button>
          </div>
        </div>
      </div>

      {/* TAB 1: PROMPT GENERATOR */}
      {activeTab === 'prompt' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Controls Panel */}
          <div className="lg:col-span-5 bg-white border-4 border-[#E5E5E5] rounded-3xl p-5 sm:p-6 space-y-5 shadow-sm">
            <div className="border-b-2 border-[#E5E5E5] pb-3">
              <h2 className="text-base font-black text-[#4B4B4B] uppercase tracking-wide flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-[#8E24AA]" />
                Configure External Prompt
              </h2>
              <p className="text-xs text-[#777] font-medium mt-0.5">
                Select your subject and asset structure requirements.
              </p>
            </div>

            {/* Asset Type Picker */}
            <div className="space-y-1.5">
              <label className="text-xs font-black text-[#4B4B4B] uppercase tracking-wider">
                Asset Target Type
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setAssetType('mermaid')}
                  className={`p-2.5 rounded-xl border-2 text-left text-xs font-bold transition cursor-pointer ${
                    assetType === 'mermaid'
                      ? 'border-[#8E24AA] bg-[#F3E5F5] text-[#8E24AA]'
                      : 'border-[#E5E5E5] hover:border-[#CCC] text-[#555]'
                  }`}
                >
                  📊 Mermaid Flowchart (.mmd)
                </button>
                <button
                  type="button"
                  onClick={() => setAssetType('mindmap_json')}
                  className={`p-2.5 rounded-xl border-2 text-left text-xs font-bold transition cursor-pointer ${
                    assetType === 'mindmap_json'
                      ? 'border-[#8E24AA] bg-[#F3E5F5] text-[#8E24AA]'
                      : 'border-[#E5E5E5] hover:border-[#CCC] text-[#555]'
                  }`}
                >
                  🧠 Concept Mindmap (.json)
                </button>
                <button
                  type="button"
                  onClick={() => setAssetType('case_matrix')}
                  className={`p-2.5 rounded-xl border-2 text-left text-xs font-bold transition cursor-pointer ${
                    assetType === 'case_matrix'
                      ? 'border-[#8E24AA] bg-[#F3E5F5] text-[#8E24AA]'
                      : 'border-[#E5E5E5] hover:border-[#CCC] text-[#555]'
                  }`}
                >
                  📜 Case Law Matrix (.md)
                </button>
                <button
                  type="button"
                  onClick={() => setAssetType('question_json')}
                  className={`p-2.5 rounded-xl border-2 text-left text-xs font-bold transition cursor-pointer ${
                    assetType === 'question_json'
                      ? 'border-[#8E24AA] bg-[#F3E5F5] text-[#8E24AA]'
                      : 'border-[#E5E5E5] hover:border-[#CCC] text-[#555]'
                  }`}
                >
                  🎯 Exam Question (.json)
                </button>
              </div>
            </div>

            {/* Subject Dropdown */}
            <div className="space-y-1.5">
              <label className="text-xs font-black text-[#4B4B4B] uppercase tracking-wider">
                Target Subject
              </label>
              <select
                value={selectedSubjectId}
                onChange={(e) => {
                  setSelectedSubjectId(e.target.value);
                  setSelectedChapterId('');
                }}
                className="w-full bg-[#F7F7F7] border-2 border-[#E5E5E5] rounded-xl px-3 py-2 text-xs font-bold text-[#4B4B4B] focus:border-[#8E24AA] outline-none"
              >
                {CA_INTER_SEPT_2026.subjects.map((sub) => (
                  <option key={sub.id} value={sub.id}>
                    {sub.name} ({sub.code})
                  </option>
                ))}
              </select>
            </div>

            {/* Chapter Dropdown */}
            <div className="space-y-1.5">
              <label className="text-xs font-black text-[#4B4B4B] uppercase tracking-wider">
                Select Chapter (Optional)
              </label>
              <select
                value={selectedChapterId}
                onChange={(e) => setSelectedChapterId(e.target.value)}
                className="w-full bg-[#F7F7F7] border-2 border-[#E5E5E5] rounded-xl px-3 py-2 text-xs font-bold text-[#4B4B4B] focus:border-[#8E24AA] outline-none"
              >
                <option value="">-- All Syllabus Chapters --</option>
                {activeChapters.map((ch) => (
                  <option key={ch.id} value={ch.id}>
                    {ch.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Custom Topic Focus */}
            <div className="space-y-1.5">
              <label className="text-xs font-black text-[#4B4B4B] uppercase tracking-wider">
                Specific Topic / Provision Focus
              </label>
              <input
                type="text"
                placeholder="e.g. Sec 6(1) Residence conditions & CDC crew 183 days rule"
                value={customTopic}
                onChange={(e) => setCustomTopic(e.target.value)}
                className="w-full bg-[#F7F7F7] border-2 border-[#E5E5E5] rounded-xl px-3 py-2 text-xs font-bold text-[#4B4B4B] focus:border-[#8E24AA] outline-none"
              />
            </div>

            {/* Prompt Features Checkboxes */}
            <div className="space-y-2 pt-2 border-t-2 border-[#E5E5E5]">
              <label className="text-xs font-black text-[#4B4B4B] uppercase tracking-wider">
                Prompt Quality Enhancers
              </label>

              <label className="flex items-center gap-2 text-xs font-bold text-[#555] cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeDecisionNodes}
                  onChange={(e) => setIncludeDecisionNodes(e.target.checked)}
                  className="w-4 h-4 rounded text-[#8E24AA] focus:ring-0"
                />
                Include Decision Nodes & Sub-branches
              </label>

              <label className="flex items-center gap-2 text-xs font-bold text-[#555] cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeExemptions}
                  onChange={(e) => setIncludeExemptions(e.target.checked)}
                  className="w-4 h-4 rounded text-[#8E24AA] focus:ring-0"
                />
                Include Exemptions & Statutory Limits
              </label>

              <label className="flex items-center gap-2 text-xs font-bold text-[#555] cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeCaseLaws}
                  onChange={(e) => setIncludeCaseLaws(e.target.checked)}
                  className="w-4 h-4 rounded text-[#8E24AA] focus:ring-0"
                />
                Include ICAI Past Year Scenarios / Case Laws
              </label>
            </div>
          </div>

          {/* Generated Prompt Output Panel */}
          <div className="lg:col-span-7 bg-white border-4 border-[#E5E5E5] rounded-3xl p-5 sm:p-6 space-y-4 shadow-sm flex flex-col">
            <div className="flex items-center justify-between border-b-2 border-[#E5E5E5] pb-3">
              <div>
                <h2 className="text-base font-black text-[#4B4B4B] uppercase tracking-wide flex items-center gap-2">
                  <FileCode className="w-4 h-4 text-[#8E24AA]" />
                  Generated Structured Prompt
                </h2>
                <p className="text-xs text-[#777] font-medium mt-0.5">
                  Copy this prompt to ChatGPT / Claude / Gemini to generate your content.
                </p>
              </div>

              <button
                type="button"
                onClick={handleCopyPrompt}
                className="bg-[#8E24AA] hover:bg-[#7B1FA2] text-white px-4 py-2 rounded-2xl font-black text-xs shadow-[0_3px_0_0_#6A1B9A] active:translate-y-0.5 active:shadow-none transition flex items-center gap-1.5 cursor-pointer"
              >
                {isCopied ? <Check className="w-4 h-4 text-[#FFD900]" /> : <Copy className="w-4 h-4" />}
                {isCopied ? 'COPIED TO CLIPBOARD!' : 'COPY PROMPT'}
              </button>
            </div>

            {/* Code / Text Area */}
            <div className="flex-1 min-h-[320px] bg-[#2D2D2D] text-[#A6E22E] font-mono text-xs p-4 rounded-2xl overflow-y-auto border-2 border-[#1E1E1E] leading-relaxed whitespace-pre-wrap">
              {generatedPrompt}
            </div>

            {/* Quick Next Steps */}
            <div className="bg-[#E5F6FF] border-2 border-[#1CB0F6] rounded-2xl p-4 flex items-start gap-3 text-xs text-[#006699] font-medium">
              <ArrowRight className="w-5 h-5 text-[#1CB0F6] shrink-0 mt-0.5" />
              <div>
                <strong className="font-black">Next Step:</strong> Paste this prompt into ChatGPT, Claude, Gemini, or Midjourney. Once generated, switch to the{' '}
                <button
                  type="button"
                  onClick={() => setActiveTab('push')}
                  className="font-black underline text-[#8E24AA] hover:text-[#6A1B9A]"
                >
                  PREVIEW & PUSH tab
                </button>{' '}
                to render it and sync directly to your GitHub repo!
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: INGEST, PREVIEW & PUSH TO GITHUB */}
      {activeTab === 'push' && (
        <div className="space-y-6">
          {/* GitHub Repo Credentials Config Box */}
          <div className="bg-white border-4 border-[#E5E5E5] rounded-3xl p-5 sm:p-6 space-y-4 shadow-sm">
            <div className="flex items-center justify-between border-b-2 border-[#E5E5E5] pb-3">
              <div className="flex items-center gap-2">
                <Github className="w-5 h-5 text-[#4B4B4B]" />
                <h2 className="text-base font-black text-[#4B4B4B] uppercase tracking-wide">
                  GitHub Repository Connection
                </h2>
              </div>
              <span className="text-[10px] bg-[#E8F5E9] text-[#2E7D32] px-2.5 py-1 rounded-full font-black uppercase tracking-wider border border-[#A5D6A7]">
                Direct REST API Push
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-[11px] font-black text-[#4B4B4B] uppercase tracking-wider block mb-1">
                  Repository (Owner/Repo)
                </label>
                <input
                  type="text"
                  value={repoOwnerRepo}
                  onChange={(e) => setRepoOwnerRepo(e.target.value)}
                  placeholder="time63501-cyber/CA-Inter-Sept26"
                  className="w-full bg-[#F7F7F7] border-2 border-[#E5E5E5] rounded-xl px-3 py-2 text-xs font-bold text-[#4B4B4B] focus:border-[#8E24AA] outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] font-black text-[#4B4B4B] uppercase tracking-wider block mb-1">
                  Target Branch
                </label>
                <input
                  type="text"
                  value={branch}
                  onChange={(e) => setBranch(e.target.value)}
                  placeholder="main"
                  className="w-full bg-[#F7F7F7] border-2 border-[#E5E5E5] rounded-xl px-3 py-2 text-xs font-bold text-[#4B4B4B] focus:border-[#8E24AA] outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] font-black text-[#4B4B4B] uppercase tracking-wider block mb-1">
                  GitHub Personal Access Token (PAT)
                </label>
                <input
                  type="password"
                  value={patToken}
                  onChange={(e) => setPatToken(e.target.value)}
                  placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
                  className="w-full bg-[#F7F7F7] border-2 border-[#E5E5E5] rounded-xl px-3 py-2 text-xs font-bold text-[#4B4B4B] focus:border-[#8E24AA] outline-none"
                />
              </div>
            </div>
          </div>

          {/* Input & Live Preview Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Input Panel */}
            <div className="lg:col-span-6 bg-white border-4 border-[#E5E5E5] rounded-3xl p-5 sm:p-6 space-y-4 shadow-sm">
              <div className="flex items-center justify-between border-b-2 border-[#E5E5E5] pb-3">
                <h3 className="text-sm font-black text-[#4B4B4B] uppercase tracking-wide flex items-center gap-2">
                  <Upload className="w-4 h-4 text-[#8E24AA]" />
                  Paste Content or Upload File
                </h3>

                {/* Upload File Button */}
                <label className="bg-[#F0F0F0] hover:bg-[#E5E5E5] text-[#4B4B4B] px-3 py-1.5 rounded-xl font-bold text-xs transition cursor-pointer flex items-center gap-1.5 border border-[#CCC]">
                  <Upload className="w-3.5 h-3.5" />
                  {isUploadingFile ? 'Reading File...' : 'Choose Local File'}
                  <input
                    type="file"
                    accept=".mmd,.json,.md,.txt,.svg,.png,.jpg"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              </div>

              {uploadedFileName && (
                <div className="text-xs bg-[#E5F6FF] text-[#1CB0F6] px-3 py-1.5 rounded-xl font-bold flex items-center justify-between border border-[#BEE3F8]">
                  <span>📄 Uploaded File: {uploadedFileName}</span>
                  <button
                    onClick={() => {
                      setUploadedFileName(null);
                      setInputContent('');
                    }}
                    className="text-[#FF4B4B] font-black hover:underline"
                  >
                    Clear
                  </button>
                </div>
              )}

              {/* Title & File Path Inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-black text-[#4B4B4B] uppercase tracking-wider block mb-1">
                    Asset Title
                  </label>
                  <input
                    type="text"
                    value={assetTitle}
                    onChange={(e) => setAssetTitle(e.target.value)}
                    placeholder="e.g. DT Residence Status Flowchart"
                    className="w-full bg-[#F7F7F7] border-2 border-[#E5E5E5] rounded-xl px-3 py-2 text-xs font-bold text-[#4B4B4B] focus:border-[#8E24AA] outline-none"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-black text-[#4B4B4B] uppercase tracking-wider block mb-1">
                    GitHub File Path
                  </label>
                  <input
                    type="text"
                    value={filePath}
                    onChange={(e) => setFilePath(e.target.value)}
                    placeholder="flowcharts/dt_residence_flowchart.mmd"
                    className="w-full bg-[#F7F7F7] border-2 border-[#E5E5E5] rounded-xl px-3 py-2 text-xs font-bold text-[#4B4B4B] focus:border-[#8E24AA] outline-none"
                  />
                </div>
              </div>

              {/* Commit Message */}
              <div>
                <label className="text-[11px] font-black text-[#4B4B4B] uppercase tracking-wider block mb-1">
                  Commit Message
                </label>
                <input
                  type="text"
                  value={commitMessage}
                  onChange={(e) => setCommitMessage(e.target.value)}
                  placeholder="Add study flowchart: DT Sec 6 Residence"
                  className="w-full bg-[#F7F7F7] border-2 border-[#E5E5E5] rounded-xl px-3 py-2 text-xs font-bold text-[#4B4B4B] focus:border-[#8E24AA] outline-none"
                />
              </div>

              {/* Main Content Area */}
              <div>
                <label className="text-[11px] font-black text-[#4B4B4B] uppercase tracking-wider block mb-1">
                  Pasted Asset Data (Mermaid Code / JSON / Markdown)
                </label>
                <textarea
                  rows={10}
                  value={inputContent}
                  onChange={(e) => setInputContent(e.target.value)}
                  placeholder={`Paste your generated content here...\n\nExample Mermaid:\ngraph TD\n  A[Start Sec 6] --> B{Stay in India >= 182 days?}\n  B -->|Yes| C[Resident ROR]\n  B -->|No| D[Non-Resident]`}
                  className="w-full bg-[#2D2D2D] text-[#F8F8F2] font-mono text-xs p-3 rounded-2xl border-2 border-[#1E1E1E] focus:border-[#8E24AA] outline-none leading-relaxed"
                />
              </div>

              {/* Push Action Button */}
              <button
                type="button"
                onClick={handlePushToGitHub}
                disabled={isPushing || !inputContent.trim()}
                className="w-full bg-[#8E24AA] hover:bg-[#7B1FA2] disabled:opacity-50 text-white py-3 rounded-2xl font-black text-sm shadow-[0_4px_0_0_#6A1B9A] active:translate-y-0.5 active:shadow-none transition flex items-center justify-center gap-2 cursor-pointer"
              >
                {isPushing ? (
                  <RefreshCw className="w-4 h-4 animate-spin text-white" />
                ) : (
                  <Github className="w-4 h-4" />
                )}
                {isPushing ? 'COMMITTING & PUSHING TO GITHUB...' : 'PUSH FILE DIRECTLY TO GITHUB'}
              </button>

              {/* Push Status Banner */}
              {pushStatus && (
                <div
                  className={`p-4 rounded-2xl border-2 text-xs space-y-2 ${
                    pushStatus.success
                      ? 'bg-[#E8F5E9] border-[#A5D6A7] text-[#1B5E20]'
                      : 'bg-[#FFEBEE] border-[#FFCDD2] text-[#C62828]'
                  }`}
                >
                  <div className="font-black flex items-center gap-2">
                    {pushStatus.success ? (
                      <CheckCircle2 className="w-4 h-4 text-[#2E7D32]" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-[#C62828]" />
                    )}
                    {pushStatus.message}
                  </div>

                  {pushStatus.success && pushStatus.githubUrl && (
                    <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[#A5D6A7]">
                      <a
                        href={pushStatus.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="font-black text-[#8E24AA] hover:underline flex items-center gap-1"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        View Commit / File on GitHub
                      </a>

                      <a
                        href={pushStatus.rawUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="font-black text-[#1CB0F6] hover:underline flex items-center gap-1"
                      >
                        <FileCode className="w-3.5 h-3.5" />
                        Raw Asset URL
                      </a>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Live Visual Preview Panel */}
            <div className="lg:col-span-6 bg-white border-4 border-[#E5E5E5] rounded-3xl p-5 sm:p-6 space-y-4 shadow-sm flex flex-col">
              <div className="flex items-center justify-between border-b-2 border-[#E5E5E5] pb-3">
                <h3 className="text-sm font-black text-[#4B4B4B] uppercase tracking-wide flex items-center gap-2">
                  <Eye className="w-4 h-4 text-[#8E24AA]" />
                  Live Rendered Preview
                </h3>
                <span className="text-[10px] bg-[#F3E5F5] text-[#8E24AA] px-2.5 py-1 rounded-full font-black uppercase tracking-wider">
                  Interactive Diagram
                </span>
              </div>

              {/* Preview Window */}
              <div className="flex-1 min-h-[360px] bg-[#FAF9F6] border-2 border-[#E5E5E5] rounded-2xl p-4 overflow-auto flex items-center justify-center">
                {assetType === 'mermaid' && renderedMermaidSvg && (
                  <div
                    dangerouslySetInnerHTML={{ __html: renderedMermaidSvg }}
                    className="w-full flex justify-center overflow-x-auto"
                  />
                )}

                {assetType === 'mermaid' && renderError && (
                  <div className="text-center p-4 text-xs text-[#FF4B4B] bg-[#FFEBEE] border border-[#FFCDD2] rounded-2xl max-w-md">
                    <AlertCircle className="w-6 h-6 mx-auto mb-2 text-[#FF4B4B]" />
                    <div className="font-black mb-1">Mermaid Syntax Error</div>
                    <div className="font-mono text-[11px] text-left overflow-x-auto p-2 bg-white rounded border border-[#FFCDD2]">
                      {renderError}
                    </div>
                  </div>
                )}

                {assetType !== 'mermaid' && inputContent.trim() && (
                  <div className="w-full h-full font-mono text-xs text-[#333] whitespace-pre-wrap leading-relaxed overflow-auto">
                    {inputContent}
                  </div>
                )}

                {!inputContent.trim() && (
                  <div className="text-center text-[#999] space-y-2 p-6">
                    <Layers className="w-10 h-10 mx-auto text-[#CCC]" />
                    <div className="font-black text-xs text-[#777]">No Asset Content Provided Yet</div>
                    <div className="text-[11px] max-w-xs mx-auto">
                      Paste Mermaid flowchart code, JSON, or Markdown on the left to view a live visual preview before pushing to GitHub.
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: GALLERY OF STORED GITHUB ASSETS */}
      {activeTab === 'gallery' && (
        <div className="bg-white border-4 border-[#E5E5E5] rounded-3xl p-6 space-y-6 shadow-sm">
          <div className="flex items-center justify-between border-b-2 border-[#E5E5E5] pb-4">
            <div>
              <h2 className="text-lg font-black text-[#4B4B4B] uppercase tracking-wide flex items-center gap-2">
                <Github className="w-5 h-5 text-[#8E24AA]" />
                Pushed Study Assets Gallery ({storedAssets.length})
              </h2>
              <p className="text-xs text-[#777] font-medium mt-0.5">
                All flowcharts and external content directly committed to GitHub repository.
              </p>
            </div>

            {storedAssets.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  if (confirm('Clear local asset history gallery?')) {
                    setStoredAssets([]);
                  }
                }}
                className="text-xs text-[#FF4B4B] hover:underline font-bold"
              >
                Clear Local Gallery History
              </button>
            )}
          </div>

          {storedAssets.length === 0 ? (
            <div className="text-center py-12 space-y-3 bg-[#FAF9F6] border-2 border-dashed border-[#E5E5E5] rounded-3xl">
              <Github className="w-12 h-12 mx-auto text-[#CCC]" />
              <div className="font-black text-sm text-[#555]">No Pushed Assets in Gallery Yet</div>
              <p className="text-xs text-[#888] max-w-md mx-auto">
                Generate a prompt, copy the response, paste or upload it in the PREVIEW & PUSH tab, and click Push to GitHub!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {storedAssets.map((asset) => (
                <div
                  key={asset.id}
                  className="bg-[#FAF9F6] border-2 border-[#E5E5E5] rounded-2xl p-4 space-y-3 hover:border-[#8E24AA] transition shadow-xs flex flex-col justify-between"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] bg-[#F3E5F5] text-[#8E24AA] px-2.5 py-0.5 rounded-full font-black uppercase tracking-wider">
                        {asset.type}
                      </span>
                      <span className="text-[10px] text-[#888] font-bold">{asset.pushedAt}</span>
                    </div>

                    <h3 className="font-black text-sm text-[#333] line-clamp-1">{asset.title}</h3>
                    <div className="text-[11px] font-mono text-[#777] truncate">{asset.path}</div>
                  </div>

                  <div className="pt-2 border-t border-[#E5E5E5] flex items-center justify-between text-xs font-black">
                    <a
                      href={asset.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#8E24AA] hover:underline flex items-center gap-1"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      View on GitHub
                    </a>

                    <a
                      href={asset.rawUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#1CB0F6] hover:underline flex items-center gap-1"
                    >
                      <FileCode className="w-3.5 h-3.5" />
                      Raw URL
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: PDF INGESTION & ENGINE TESTER */}
      {activeTab === 'pdf_ingest' && (
        <div className="space-y-6">
          {/* Top Panel: PDF Text Input & Segmentation Controls */}
          <div className="bg-white border-4 border-[#E5E5E5] rounded-3xl p-5 sm:p-6 space-y-4 shadow-sm">
            <div className="flex items-center justify-between border-b-2 border-[#E5E5E5] pb-3">
              <div>
                <h2 className="text-base font-black text-[#4B4B4B] uppercase tracking-wide flex items-center gap-2">
                  <FileText className="w-5 h-5 text-[#8E24AA]" />
                  PDF Question Extractor & Segmentation Engine
                </h2>
                <p className="text-xs text-[#777] font-medium mt-0.5">
                  Paste raw text extracted from ICAI exam papers/RTPs/MTPs to run rule-based regex question segmentation, sub-question detection, chapter classification, and model answer drafting.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={pdfSubject}
                  onChange={(e) => setPdfSubject(e.target.value as Subject)}
                  className="bg-[#F7F7F7] border-2 border-[#E5E5E5] rounded-xl px-3 py-1.5 text-xs font-black text-[#4B4B4B] focus:border-[#8E24AA] outline-none"
                >
                  <option value="direct-taxation">Direct Taxation (DT)</option>
                  <option value="indirect-taxation">Indirect Taxation (IDT)</option>
                  <option value="advanced-accounting">Advanced Accounting</option>
                  <option value="corporate-and-other-laws">Corporate & Other Laws</option>
                </select>

                <button
                  type="button"
                  onClick={handleRunPdfSegmentation}
                  className="bg-[#8E24AA] hover:bg-[#7B1FA2] text-white px-4 py-2 rounded-xl font-black text-xs shadow-[0_3px_0_0_#6A1B9A] active:translate-y-0.5 transition flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  RUN PARSER ENGINE
                </button>
              </div>
            </div>

            <textarea
              rows={6}
              value={pdfRawText}
              onChange={(e) => setPdfRawText(e.target.value)}
              placeholder="Paste raw PDF text here..."
              className="w-full bg-[#2D2D2D] text-[#F8F8F2] font-mono text-xs p-3.5 rounded-2xl border-2 border-[#1E1E1E] focus:border-[#8E24AA] outline-none leading-relaxed"
            />
          </div>

          {/* Results Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Extracted Question Blocks List */}
            <div className="lg:col-span-5 bg-white border-4 border-[#E5E5E5] rounded-3xl p-5 space-y-3 shadow-sm">
              <div className="flex items-center justify-between border-b-2 border-[#E5E5E5] pb-2">
                <h3 className="text-xs font-black text-[#4B4B4B] uppercase tracking-wide flex items-center gap-1.5">
                  <CheckSquare className="w-4 h-4 text-[#8E24AA]" />
                  Extracted Questions ({extractedQuestions.length})
                </h3>
                <span className="text-[10px] bg-[#E8F5E9] text-[#2E7D32] px-2 py-0.5 rounded-full font-black">
                  Sub-question Aware
                </span>
              </div>

              {extractedQuestions.length === 0 ? (
                <div className="text-center py-8 text-xs text-[#888]">
                  No questions extracted. Paste text above and click RUN PARSER ENGINE.
                </div>
              ) : (
                <div className="space-y-2 max-h-[480px] overflow-y-auto pr-1">
                  {extractedQuestions.map((q, idx) => {
                    const classified = classifyChapter(q.text, pdfSubject);
                    const isSelected = selectedExtractedQIndex === idx;

                    return (
                      <div
                        key={idx}
                        onClick={() => {
                          setSelectedExtractedQIndex(idx);
                          setGradingResult(null);
                        }}
                        className={`p-3 rounded-2xl border-2 cursor-pointer transition space-y-1.5 ${
                          isSelected
                            ? 'bg-[#F3E5F5] border-[#8E24AA] shadow-xs'
                            : 'bg-[#FAF9F6] border-[#E5E5E5] hover:border-[#CCC]'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-black text-[#8E24AA] bg-white px-2 py-0.5 rounded-lg border border-[#E5E5E5]">
                            Q.{q.number} {q.marks ? `[${q.marks} Marks]` : ''}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] bg-[#E5F6FF] text-[#006699] px-2 py-0.5 rounded-full font-black uppercase">
                              {q.type}
                            </span>
                            <span
                              className={`text-[10px] px-2 py-0.5 rounded-full font-black ${
                                q.confidence >= 0.8
                                  ? 'bg-[#E8F5E9] text-[#2E7D32]'
                                  : 'bg-[#FFF3E0] text-[#E65100]'
                              }`}
                            >
                              {(q.confidence * 100).toFixed(0)}% Conf
                            </span>
                          </div>
                        </div>

                        <p className="text-xs text-[#333] font-medium line-clamp-2 leading-snug">
                          {q.text}
                        </p>

                        {classified && (
                          <div className="text-[10px] font-bold text-[#666] flex items-center gap-1">
                            <BookOpen className="w-3 h-3 text-[#8E24AA]" />
                            {classified.chapter.name}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Selected Question Detail & Match Engine Evaluator */}
            <div className="lg:col-span-7 bg-white border-4 border-[#E5E5E5] rounded-3xl p-5 space-y-4 shadow-sm">
              {extractedQuestions.length > 0 && extractedQuestions[selectedExtractedQIndex] ? (
                (() => {
                  const q = extractedQuestions[selectedExtractedQIndex];
                  const classified = classifyChapter(q.text, pdfSubject);
                  const drafted = q.rawAnswerText ? draftModelAnswer(q.rawAnswerText) : null;

                  return (
                    <div className="space-y-4">
                      {/* Header info */}
                      <div className="border-b-2 border-[#E5E5E5] pb-3 space-y-1">
                        <div className="flex items-center justify-between">
                          <h3 className="text-sm font-black text-[#8E24AA]">
                            Question {q.number} Inspection & Model Answer Draft
                          </h3>
                          {classified && (
                            <span className="text-[10px] bg-[#F3E5F5] text-[#8E24AA] px-2.5 py-0.5 rounded-full font-black">
                              Chapter: {classified.chapter.name}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#4B4B4B] font-medium leading-relaxed bg-[#F7F7F7] p-3 rounded-xl border border-[#E5E5E5]">
                          {q.text}
                        </p>
                      </div>

                      {/* Draft Model Answer Keywords & Steps */}
                      {drafted && (
                        <div className="bg-[#FAF9F6] border-2 border-[#E5E5E5] rounded-2xl p-3.5 space-y-2 text-xs">
                          <div className="font-black text-[#4B4B4B] flex items-center gap-1.5 uppercase text-[11px]">
                            <Award className="w-4 h-4 text-[#8E24AA]" />
                            Heuristic Model Answer Analysis
                          </div>

                          <div className="flex flex-wrap gap-1.5">
                            {drafted.keywords.map((kw, i) => (
                              <span
                                key={i}
                                className="bg-white text-[#8E24AA] border border-[#8E24AA]/30 px-2 py-0.5 rounded-md font-bold text-[10px]"
                              >
                                {kw.term} (w={kw.weight})
                              </span>
                            ))}
                          </div>

                          {drafted.finalAnswer && (
                            <div className="text-[11px] font-black text-[#2E7D32]">
                              Target Numerical Value: {drafted.finalAnswer.value} (tolerance ±{drafted.finalAnswer.tolerance})
                            </div>
                          )}
                        </div>
                      )}

                      {/* Answer Evaluation Input */}
                      {q.type === 'descriptive' && q.rawAnswerText && (
                        <div className="space-y-2 pt-2 border-t-2 border-[#E5E5E5]">
                          <label className="text-xs font-black text-[#4B4B4B] uppercase tracking-wider block">
                            Test Student Descriptive Answer (No-AI Scorer)
                          </label>
                          <textarea
                            rows={3}
                            value={testStudentAnswer}
                            onChange={(e) => setTestStudentAnswer(e.target.value)}
                            className="w-full bg-[#F7F7F7] border-2 border-[#E5E5E5] rounded-xl p-2.5 text-xs font-medium text-[#333] focus:border-[#8E24AA] outline-none"
                          />

                          <button
                            type="button"
                            onClick={handleEvaluateCurrentDescriptiveQ}
                            className="w-full bg-[#8E24AA] hover:bg-[#7B1FA2] text-white py-2 rounded-xl font-black text-xs shadow-[0_3px_0_0_#6A1B9A] active:translate-y-0.5 transition flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Play className="w-3.5 h-3.5" />
                            EVALUATE ANSWER WITH MATCH ENGINE
                          </button>
                        </div>
                      )}

                      {/* Evaluation Breakdown Output */}
                      {gradingResult && (
                        <div className="bg-[#E8F5E9] border-2 border-[#A5D6A7] rounded-2xl p-4 space-y-2 text-xs text-[#1B5E20]">
                          <div className="flex items-center justify-between font-black text-sm">
                            <span>Score: {gradingResult.result.totalScore}/100</span>
                            <span className="uppercase tracking-wider text-xs px-2 py-0.5 bg-[#2E7D32] text-white rounded-md">
                              Band: {gradingResult.result.suggestedBand}
                            </span>
                          </div>

                          <div className="space-y-1 pt-1 border-t border-[#A5D6A7]">
                            <p className="font-bold">{gradingResult.result.suggestedMarksNote}</p>
                            <div className="flex flex-wrap gap-1 pt-1">
                              {gradingResult.result.matchedKeywords.map((kw: string, idx: number) => (
                                <span key={idx} className="bg-white text-[#2E7D32] border border-[#A5D6A7] px-1.5 py-0.5 rounded text-[10px] font-bold">
                                  ✓ {kw}
                                </span>
                              ))}
                              {gradingResult.result.missingKeywords.map((kw: string, idx: number) => (
                                <span key={idx} className="bg-[#FFEBEE] text-[#C62828] border border-[#FFCDD2] px-1.5 py-0.5 rounded text-[10px] font-bold">
                                  ✗ Missing: {kw}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })()
              ) : (
                <div className="text-center py-12 text-xs text-[#888]">
                  Select an extracted question block on the left to view details and test answer evaluation.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

