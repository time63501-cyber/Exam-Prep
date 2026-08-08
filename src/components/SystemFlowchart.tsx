import React, { useState } from 'react';
import { Layers, ArrowRight, Database, Github, Cpu, Sparkles, User, CheckCircle2, Shield, FileText, Zap, BookOpen, Target, Brain, RefreshCw } from 'lucide-react';
import { sounds } from '../utils/sound';

export const SystemFlowchart: React.FC = () => {
  const [viewMode, setViewMode] = useState<'both' | 'backend' | 'user'>('both');

  return (
    <div className="w-full max-w-5xl mx-auto py-6 px-4 space-y-6">
      {/* Header Banner */}
      <div className="bg-white border-4 border-[#E5E5E5] p-6 rounded-3xl shadow-[0_4px_0_0_#E5E5E5] text-[#4B4B4B] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-1.5 rounded-xl bg-[#E5F6FF] border-2 border-[#1CB0F6] text-[#1CB0F6]">
              <Layers className="w-5 h-5" />
            </span>
            <span className="text-xs font-black text-[#1CB0F6] uppercase tracking-widest">
              Architectural Overview & Flowcharts
            </span>
          </div>
          <h2 className="text-2xl font-black text-[#4B4B4B]">System Architecture & User Journey Flowchart</h2>
          <p className="text-xs font-medium text-[#777] mt-1 max-w-xl leading-relaxed">
            Detailed breakdown of how the application operates under the hood from the Backend POV and how the student navigates from the User POV.
          </p>
        </div>

        {/* View Switcher */}
        <div className="flex items-center gap-2 bg-[#FAFAFA] p-2 rounded-2xl border-2 border-[#E5E5E5] shrink-0">
          <button
            onClick={() => {
              sounds.playClick();
              setViewMode('both');
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider transition cursor-pointer ${
              viewMode === 'both'
                ? 'bg-[#1CB0F6] text-white shadow-[0_2px_0_0_#0096D6]'
                : 'text-[#777] hover:bg-white'
            }`}
          >
            Side-by-Side
          </button>
          <button
            onClick={() => {
              sounds.playClick();
              setViewMode('backend');
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider transition cursor-pointer ${
              viewMode === 'backend'
                ? 'bg-[#58CC02] text-white shadow-[0_2px_0_0_#46A302]'
                : 'text-[#777] hover:bg-white'
            }`}
          >
            Backend POV
          </button>
          <button
            onClick={() => {
              sounds.playClick();
              setViewMode('user');
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider transition cursor-pointer ${
              viewMode === 'user'
                ? 'bg-[#FF9600] text-white shadow-[0_2px_0_0_#D47A00]'
                : 'text-[#777] hover:bg-white'
            }`}
          >
            User POV
          </button>
        </div>
      </div>

      {/* FLOWCHART SECTION */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* BACKEND POV FLOWCHART */}
        {(viewMode === 'both' || viewMode === 'backend') && (
          <div className="bg-white border-4 border-[#E5E5E5] p-6 rounded-3xl text-[#4B4B4B] space-y-6 shadow-[0_4px_0_0_#E5E5E5]">
            <div className="border-b-2 border-[#E5E5E5] pb-3 flex items-center justify-between">
              <h3 className="text-lg font-black text-[#4B4B4B] flex items-center gap-2">
                <Cpu className="w-5 h-5 text-[#58CC02]" /> Backend Architecture POV
              </h3>
              <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-xl bg-[#E5F6FF] text-[#1CB0F6] border border-[#1CB0F6]">
                Data & API Pipelines
              </span>
            </div>

            {/* Step 1: Presentation Layer */}
            <div className="space-y-2">
              <div className="bg-[#FAFAFA] border-2 border-[#E5E5E5] p-4 rounded-2xl flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-[#58CC02] text-white font-black flex items-center justify-center shrink-0 text-xs">
                  1
                </div>
                <div>
                  <div className="text-xs font-black text-[#4B4B4B]">Client Presentation Layer</div>
                  <p className="text-[11px] text-[#777] font-medium mt-0.5">
                    React 19 SPA + Vite + Tailwind CSS. Handles UI reactivity, audio Web Audio API synthesizer, and responsive layout.
                  </p>
                </div>
              </div>
              <div className="flex justify-center text-[#AFAFAF]">
                <ArrowRight className="w-4 h-4 rotate-90" />
              </div>
            </div>

            {/* Step 2: Local Cache Layer */}
            <div className="space-y-2">
              <div className="bg-[#FAFAFA] border-2 border-[#E5E5E5] p-4 rounded-2xl flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-[#1CB0F6] text-white font-black flex items-center justify-center shrink-0 text-xs">
                  2
                </div>
                <div>
                  <div className="text-xs font-black text-[#4B4B4B]">Offline Persistence Cache</div>
                  <p className="text-[11px] text-[#777] font-medium mt-0.5">
                    LocalStorage & Browser IndexedDB sync current streak, XP, custom uploaded materials, and pending mistake IDs instantly with zero server latency.
                  </p>
                </div>
              </div>
              <div className="flex justify-center text-[#AFAFAF]">
                <ArrowRight className="w-4 h-4 rotate-90" />
              </div>
            </div>

            {/* Step 3: GitHub Material Fetcher */}
            <div className="space-y-2">
              <div className="bg-[#FAFAFA] border-2 border-[#E5E5E5] p-4 rounded-2xl flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-[#4B4B4B] text-white font-black flex items-center justify-center shrink-0 text-xs">
                  3
                </div>
                <div>
                  <div className="text-xs font-black text-[#4B4B4B]">GitHub REST API Connector</div>
                  <p className="text-[11px] text-[#777] font-medium mt-0.5">
                    Fetches files from <code className="bg-[#E5F6FF] text-[#1CB0F6] px-1 font-bold">time63501-cyber/CA-Inter-Sept26</code> using GitHub PAT tokens. Decodes Base64 payloads and parses raw Markdown/JSON into active quiz questions.
                  </p>
                </div>
              </div>
              <div className="flex justify-center text-[#AFAFAF]">
                <ArrowRight className="w-4 h-4 rotate-90" />
              </div>
            </div>

            {/* Step 4: Supabase Database Sync */}
            <div className="space-y-2">
              <div className="bg-[#FAFAFA] border-2 border-[#E5E5E5] p-4 rounded-2xl flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-[#FF9600] text-white font-black flex items-center justify-center shrink-0 text-xs">
                  4
                </div>
                <div>
                  <div className="text-xs font-black text-[#4B4B4B]">Supabase PostgreSQL Cloud DB</div>
                  <p className="text-[11px] text-[#777] font-medium mt-0.5">
                    Syncs multi-user profiles (<code className="font-mono">profiles</code>), stats (<code className="font-mono">user_stats</code>), attempt logs (<code className="font-mono">attempt_history</code>), and mistakes (<code className="font-mono">mistakes_vault</code>).
                  </p>
                </div>
              </div>
              <div className="flex justify-center text-[#AFAFAF]">
                <ArrowRight className="w-4 h-4 rotate-90" />
              </div>
            </div>

            {/* Step 5: Gemini AI Evaluation Engine */}
            <div className="bg-[#FAFAFA] border-2 border-[#E5E5E5] p-4 rounded-2xl flex items-start gap-3">
              <div className="w-8 h-8 rounded-xl bg-[#AB47BC] text-white font-black flex items-center justify-center shrink-0 text-xs">
                5
              </div>
              <div>
                <div className="text-xs font-black text-[#4B4B4B]">Descriptive AI & Keyword Evaluation</div>
                <p className="text-[11px] text-[#777] font-medium mt-0.5">
                  Evaluates subjective ICAI answers using statutory section matching, key concepts, and mandatory legal keywords.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* USER POV FLOWCHART */}
        {(viewMode === 'both' || viewMode === 'user') && (
          <div className="bg-white border-4 border-[#E5E5E5] p-6 rounded-3xl text-[#4B4B4B] space-y-6 shadow-[0_4px_0_0_#E5E5E5]">
            <div className="border-b-2 border-[#E5E5E5] pb-3 flex items-center justify-between">
              <h3 className="text-lg font-black text-[#4B4B4B] flex items-center gap-2">
                <User className="w-5 h-5 text-[#1CB0F6]" /> User Journey POV
              </h3>
              <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-xl bg-[#FFF8D6] text-[#FF9600] border border-[#FFD900]">
                Student Experience
              </span>
            </div>

            {/* User Step 1 */}
            <div className="space-y-2">
              <div className="bg-[#FAFAFA] border-2 border-[#E5E5E5] p-4 rounded-2xl flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-[#1CB0F6] text-white font-black flex items-center justify-center shrink-0 text-xs">
                  1
                </div>
                <div>
                  <div className="text-xs font-black text-[#4B4B4B]">Exam & Subject Onboarding</div>
                  <p className="text-[11px] text-[#777] font-medium mt-0.5">
                    Select target exam (CA Inter Sept 2026 / CFA Level 1) and active subject (Taxation, Corporate Law, Advanced Accounts).
                  </p>
                </div>
              </div>
              <div className="flex justify-center text-[#AFAFAF]">
                <ArrowRight className="w-4 h-4 rotate-90" />
              </div>
            </div>

            {/* User Step 2 */}
            <div className="space-y-2">
              <div className="bg-[#FAFAFA] border-2 border-[#E5E5E5] p-4 rounded-2xl flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-[#58CC02] text-white font-black flex items-center justify-center shrink-0 text-xs">
                  2
                </div>
                <div>
                  <div className="text-xs font-black text-[#4B4B4B]">Gamified Duolingo Study Path</div>
                  <p className="text-[11px] text-[#777] font-medium mt-0.5">
                    Navigate through chapter nodes (Residential Status, Income from Salary, Corporate Governance). Click nodes to unlock unit practice tests.
                  </p>
                </div>
              </div>
              <div className="flex justify-center text-[#AFAFAF]">
                <ArrowRight className="w-4 h-4 rotate-90" />
              </div>
            </div>

            {/* User Step 3 */}
            <div className="space-y-2">
              <div className="bg-[#FAFAFA] border-2 border-[#E5E5E5] p-4 rounded-2xl flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-[#FF4B4B] text-white font-black flex items-center justify-center shrink-0 text-xs">
                  3
                </div>
                <div>
                  <div className="text-xs font-black text-[#4B4B4B]">Active Quiz Arena & Immediate Feedback</div>
                  <p className="text-[11px] text-[#777] font-medium mt-0.5">
                    Solve MCQs & type ICAI case-scenario provision reasoning. Instant feedback rates mandatory keyword matches (+15 XP per correct answer).
                  </p>
                </div>
              </div>
              <div className="flex justify-center text-[#AFAFAF]">
                <ArrowRight className="w-4 h-4 rotate-90" />
              </div>
            </div>

            {/* User Step 4 */}
            <div className="space-y-2">
              <div className="bg-[#FAFAFA] border-2 border-[#E5E5E5] p-4 rounded-2xl flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-[#FF9600] text-white font-black flex items-center justify-center shrink-0 text-xs">
                  4
                </div>
                <div>
                  <div className="text-xs font-black text-[#4B4B4B]">Mistakes Vault & Spaced Repetition</div>
                  <p className="text-[11px] text-[#777] font-medium mt-0.5">
                    Incorrect questions automatically move to the Mistakes Vault. Re-test weak questions to eliminate concept gaps before exam day.
                  </p>
                </div>
              </div>
              <div className="flex justify-center text-[#AFAFAF]">
                <ArrowRight className="w-4 h-4 rotate-90" />
              </div>
            </div>

            {/* User Step 5 */}
            <div className="bg-[#FAFAFA] border-2 border-[#E5E5E5] p-4 rounded-2xl flex items-start gap-3">
              <div className="w-8 h-8 rounded-xl bg-[#AB47BC] text-white font-black flex items-center justify-center shrink-0 text-xs">
                5
              </div>
              <div>
                <div className="text-xs font-black text-[#4B4B4B]">GitHub Sync & Free Material Storage</div>
                <p className="text-[11px] text-[#777] font-medium mt-0.5">
                  Fetch question banks from private GitHub repos or upload custom study notes without paying hosting fees!
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
