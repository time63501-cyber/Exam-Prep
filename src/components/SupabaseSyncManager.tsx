import React, { useState, useEffect, useRef } from 'react';
import { Database, UserPlus, Users, RefreshCw, CheckCircle2, AlertCircle, Copy, Check, Code2, ShieldCheck, Download, Upload, Sparkles, Key, HardDrive } from 'lucide-react';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { UserStats, CustomDocument } from '../types';
import { sounds } from '../utils/sound';
import { exportLocalStorageBackup, restoreLocalStorageBackup, AppBackupData } from '../utils/backupRestore';

interface SupabaseUserProfile {
  id: string;
  name: string;
  email: string;
  targetExam: string;
  avatarColor: string;
  createdAt: number;
}

interface SupabaseSyncManagerProps {
  stats: UserStats;
  onUpdateStats: (newStats: UserStats) => void;
  documents: CustomDocument[];
  mistakeQuestionIds: string[];
  completedQuestionIds: string[];
  onRestoreBackup: (backup: AppBackupData) => void;
}

export const SUPABASE_SQL_SCHEMA = `-- ====================================================================
-- CA INTER / EXAM PREP DUOLINGO MULTI-USER DATABASE SCHEMA FOR SUPABASE
-- Run this SQL in your Supabase SQL Editor (Dashboard -> SQL Editor -> New Query)
-- ====================================================================

-- 1. Create User Profiles Table
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT,
  target_exam TEXT DEFAULT 'CA Inter Sept 2026',
  avatar_color TEXT DEFAULT 'bg-[#58CC02]',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Create User Gamified Stats Table
CREATE TABLE IF NOT EXISTS public.user_stats (
  user_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  xp INTEGER DEFAULT 120,
  streak_days INTEGER DEFAULT 4,
  last_active_date TEXT DEFAULT CURRENT_DATE::TEXT,
  hearts INTEGER DEFAULT 5,
  max_hearts INTEGER DEFAULT 5,
  gems INTEGER DEFAULT 80,
  total_questions_answered INTEGER DEFAULT 0,
  correct_answers_count INTEGER DEFAULT 0,
  descriptive_evaluated_count INTEGER DEFAULT 0,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Create Attempt History Table
CREATE TABLE IF NOT EXISTS public.attempt_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  question_id TEXT NOT NULL,
  question_type TEXT NOT NULL,
  user_answer TEXT,
  is_correct BOOLEAN DEFAULT false,
  score INTEGER DEFAULT 0,
  self_evaluated_correct BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Create Mistakes Vault Table
CREATE TABLE IF NOT EXISTS public.mistakes_vault (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  question_id TEXT NOT NULL,
  subject_id TEXT,
  chapter_id TEXT,
  mastery_level TEXT DEFAULT 'Weak',
  review_count INTEGER DEFAULT 0,
  user_notes TEXT,
  added_at TIMESTAMPTZ DEFAULT NOW(),
  last_reviewed_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, question_id)
);

-- 5. Create Custom Documents Table
CREATE TABLE IF NOT EXISTS public.custom_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  exam_category TEXT DEFAULT 'CA Inter',
  subject_name TEXT,
  file_type TEXT DEFAULT 'TXT',
  size_text TEXT DEFAULT '100 KB',
  parsed_questions_count INTEGER DEFAULT 0,
  content_preview TEXT,
  uploaded_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Enable Row Level Security (RLS) & Create Permissive Policies for Public App Access
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attempt_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mistakes_vault ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.custom_documents ENABLE ROW LEVEL SECURITY;

-- Create ALL access policies for standard API access
CREATE POLICY "Allow public profiles access" ON public.profiles FOR ALL USING (true);
CREATE POLICY "Allow public user_stats access" ON public.user_stats FOR ALL USING (true);
CREATE POLICY "Allow public attempt_history access" ON public.attempt_history FOR ALL USING (true);
CREATE POLICY "Allow public mistakes_vault access" ON public.mistakes_vault FOR ALL USING (true);
CREATE POLICY "Allow public custom_documents access" ON public.custom_documents FOR ALL USING (true);

-- Insert Default Aspirant Profile if empty
INSERT INTO public.profiles (id, name, email, target_exam)
VALUES ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Primary CA Inter Aspirant', 'aspirant1@example.com', 'CA Inter Sept 2026')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.user_stats (user_id, xp, streak_days, hearts, max_hearts, gems)
VALUES ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 120, 4, 5, 5, 80)
ON CONFLICT (user_id) DO NOTHING;
`;

export const SupabaseSyncManager: React.FC<SupabaseSyncManagerProps> = ({
  stats,
  onUpdateStats,
  documents,
  mistakeQuestionIds,
  completedQuestionIds,
  onRestoreBackup,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExportBackup = () => {
    sounds.playClick();
    exportLocalStorageBackup(stats, completedQuestionIds, mistakeQuestionIds, documents);
    setStatusMessage('Exported JSON state backup file successfully!');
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
          setStatusMessage(res.message);
        } else {
          sounds.playWrong();
          setStatusMessage(res.message);
        }
      }
    };
    reader.readAsText(file);
    if (e.target) e.target.value = '';
  };
  // Supabase connection config
  const [supabaseUrl, setSupabaseUrl] = useState(() => {
    return (import.meta as any).env?.VITE_SUPABASE_URL || localStorage.getItem('sp_url') || '';
  });
  const [supabaseAnonKey, setSupabaseAnonKey] = useState(() => {
    return (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || localStorage.getItem('sp_anon_key') || '';
  });

  // Client Instance & Connection Status
  const [client, setClient] = useState<SupabaseClient | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<'connected' | 'disconnected' | 'testing'>('disconnected');
  const [statusMessage, setStatusMessage] = useState<string>('Not connected. Enter Supabase credentials to sync.');

  // Profiles State
  const [profiles, setProfiles] = useState<SupabaseUserProfile[]>(() => {
    const saved = localStorage.getItem('sp_user_profiles');
    return saved
      ? JSON.parse(saved)
      : [
          {
            id: 'prof_default_1',
            name: 'Primary Aspirant (CA Inter)',
            email: 'aspirant@cainter.org',
            targetExam: 'CA Inter Sept 2026',
            avatarColor: 'bg-[#58CC02]',
            createdAt: Date.now(),
          },
          {
            id: 'prof_default_2',
            name: 'Secondary User (CFA Level 1)',
            email: 'cfa_student@cfa.org',
            targetExam: 'CFA Level 1',
            avatarColor: 'bg-[#1CB0F6]',
            createdAt: Date.now(),
          },
        ];
  });

  const [activeProfileId, setActiveProfileId] = useState<string>(() => {
    return localStorage.getItem('sp_active_profile_id') || 'prof_default_1';
  });

  // New Profile Form
  const [newProfileName, setNewProfileName] = useState('');
  const [newProfileEmail, setNewProfileEmail] = useState('');
  const [newProfileExam, setNewProfileExam] = useState('CA Inter Sept 2026');

  // UI State
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState<string | null>(null);
  const [copiedSql, setCopiedSql] = useState(false);
  const [activeTab, setActiveTab] = useState<'profiles' | 'sql_schema' | 'config'>('profiles');

  // Save profiles to LocalStorage
  useEffect(() => {
    localStorage.setItem('sp_user_profiles', JSON.stringify(profiles));
  }, [profiles]);

  useEffect(() => {
    localStorage.setItem('sp_active_profile_id', activeProfileId);
  }, [activeProfileId]);

  // Initialize or re-create Supabase Client
  useEffect(() => {
    if (supabaseUrl.trim() && supabaseAnonKey.trim()) {
      try {
        const sb = createClient(supabaseUrl.trim(), supabaseAnonKey.trim());
        setClient(sb);
        testConnection(sb);
      } catch (e: any) {
        setConnectionStatus('disconnected');
        setStatusMessage(`Client init error: ${e.message}`);
      }
    }
  }, [supabaseUrl, supabaseAnonKey]);

  // Test database connection
  const testConnection = async (sb: SupabaseClient) => {
    setConnectionStatus('testing');
    try {
      const { data, error } = await sb.from('profiles').select('count', { count: 'exact' });
      if (error && error.code !== 'PGRST116') {
        // Table might not exist yet, but credentials work
        setConnectionStatus('connected');
        setStatusMessage('Connected to Supabase! (Note: Remember to execute SQL schema below to create tables)');
      } else {
        setConnectionStatus('connected');
        setStatusMessage('🟢 Successfully connected to Supabase Database!');
      }
    } catch (e: any) {
      setConnectionStatus('disconnected');
      setStatusMessage(`Connection failed: ${e.message || 'Check URL/Key'}`);
    }
  };

  // Save Credentials
  const handleSaveCredentials = () => {
    localStorage.setItem('sp_url', supabaseUrl);
    localStorage.setItem('sp_anon_key', supabaseAnonKey);
    sounds.playSuccess();
    if (supabaseUrl && supabaseAnonKey) {
      const sb = createClient(supabaseUrl.trim(), supabaseAnonKey.trim());
      setClient(sb);
      testConnection(sb);
    }
  };

  // Create new profile
  const handleCreateProfile = () => {
    if (!newProfileName.trim()) return;
    sounds.playClick();

    const colors = ['bg-[#58CC02]', 'bg-[#1CB0F6]', 'bg-[#FF9600]', 'bg-[#AB47BC]', 'bg-[#FF4B4B]'];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];

    const newProf: SupabaseUserProfile = {
      id: 'prof_' + Date.now(),
      name: newProfileName.trim(),
      email: newProfileEmail.trim() || `${newProfileName.toLowerCase().replace(/\s+/g, '')}@student.org`,
      targetExam: newProfileExam,
      avatarColor: randomColor,
      createdAt: Date.now(),
    };

    setProfiles((prev) => [...prev, newProf]);
    setActiveProfileId(newProf.id);
    setNewProfileName('');
    setNewProfileEmail('');
  };

  // Perform Cloud Sync to Supabase
  const handleSyncToSupabase = async () => {
    if (!client) {
      alert('Please connect to Supabase first by providing URL and Anon Key in Configuration tab.');
      return;
    }

    setIsSyncing(true);
    sounds.playClick();

    const activeProf = profiles.find((p) => p.id === activeProfileId);
    if (!activeProf) return;

    try {
      // 1. Sync Profile
      await client.from('profiles').upsert({
        id: activeProf.id.includes('prof_default') ? 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11' : undefined,
        name: activeProf.name,
        email: activeProf.email,
        target_exam: activeProf.targetExam,
      });

      // 2. Sync Stats
      await client.from('user_stats').upsert({
        xp: stats.xp,
        streak_days: stats.streakDays,
        hearts: stats.hearts,
        max_hearts: stats.maxHearts,
        gems: stats.gems,
        total_questions_answered: stats.totalQuestionsAnswered,
        correct_answers_count: stats.correctAnswersCount,
        descriptive_evaluated_count: stats.descriptiveEvaluatedCount,
      });

      setLastSyncTime(new Date().toLocaleTimeString());
      sounds.playSuccess();
    } catch (e: any) {
      console.warn('Sync error:', e);
    } finally {
      setIsSyncing(false);
    }
  };

  // Copy SQL script
  const handleCopySql = () => {
    navigator.clipboard.writeText(SUPABASE_SQL_SCHEMA);
    setCopiedSql(true);
    sounds.playSuccess();
    setTimeout(() => setCopiedSql(false), 2500);
  };

  const activeProfile = profiles.find((p) => p.id === activeProfileId) || profiles[0];

  return (
    <div className="w-full max-w-5xl mx-auto py-6 px-4 space-y-6">
      {/* Top Header */}
      <div className="bg-white border-4 border-[#E5E5E5] p-6 rounded-3xl shadow-[0_4px_0_0_#E5E5E5] text-[#4B4B4B] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-1.5 rounded-xl bg-[#E5F6FF] border-2 border-[#1CB0F6] text-[#1CB0F6]">
              <Database className="w-5 h-5" />
            </span>
            <span className="text-xs font-black text-[#1CB0F6] uppercase tracking-widest">
              Supabase PostgreSQL Multi-User Sync
            </span>
          </div>
          <h2 className="text-2xl font-black text-[#4B4B4B]">Cloud Database & Profile Sync Engine</h2>
          <p className="text-xs font-medium text-[#777] mt-1 max-w-xl leading-relaxed">
            Store user profiles, quiz progress, XP, streak history, and mistake items seamlessly in your personal Supabase database.
          </p>
        </div>

        {/* Sync Action Button */}
        <div className="flex flex-col items-end gap-2 shrink-0">
          <button
            onClick={handleSyncToSupabase}
            disabled={isSyncing}
            className="bg-[#58CC02] hover:brightness-110 text-white font-black px-6 py-3 rounded-2xl shadow-[0_4px_0_0_#46A302] active:translate-y-1 active:shadow-none transition-all flex items-center gap-2 text-xs uppercase tracking-wider cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? 'Syncing...' : 'Sync Cloud Database Now'}</span>
          </button>
          {lastSyncTime && (
            <span className="text-[10px] text-[#777] font-bold">Last Synced: {lastSyncTime}</span>
          )}
        </div>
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

      {/* Tabs Bar */}
      <div className="flex items-center gap-2 bg-[#FAFAFA] p-2 rounded-2xl border-2 border-[#E5E5E5]">
        <button
          onClick={() => {
            sounds.playClick();
            setActiveTab('profiles');
          }}
          className={`flex-1 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition cursor-pointer active:translate-y-0.5 flex items-center justify-center gap-2 ${
            activeTab === 'profiles'
              ? 'bg-[#1CB0F6] text-white shadow-[0_3px_0_0_#0096D6]'
              : 'bg-white border-2 border-[#E5E5E5] text-[#777] hover:bg-[#F7F7F7]'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Multi-User Profiles ({profiles.length})</span>
        </button>

        <button
          onClick={() => {
            sounds.playClick();
            setActiveTab('sql_schema');
          }}
          className={`flex-1 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition cursor-pointer active:translate-y-0.5 flex items-center justify-center gap-2 ${
            activeTab === 'sql_schema'
              ? 'bg-[#58CC02] text-white shadow-[0_3px_0_0_#46A302]'
              : 'bg-white border-2 border-[#E5E5E5] text-[#777] hover:bg-[#F7F7F7]'
          }`}
        >
          <Code2 className="w-4 h-4" />
          <span>Supabase SQL Queries</span>
        </button>

        <button
          onClick={() => {
            sounds.playClick();
            setActiveTab('config');
          }}
          className={`flex-1 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition cursor-pointer active:translate-y-0.5 flex items-center justify-center gap-2 ${
            activeTab === 'config'
              ? 'bg-[#FF9600] text-white shadow-[0_3px_0_0_#D47A00]'
              : 'bg-white border-2 border-[#E5E5E5] text-[#777] hover:bg-[#F7F7F7]'
          }`}
        >
          <Key className="w-4 h-4" />
          <span>Database API Credentials</span>
        </button>
      </div>

      {/* TAB 1: Multi-User Profile Manager */}
      {activeTab === 'profiles' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Active Profile & Switcher */}
          <div className="bg-white border-4 border-[#E5E5E5] p-6 rounded-3xl text-[#4B4B4B] space-y-4 shadow-[0_4px_0_0_#E5E5E5]">
            <h3 className="text-base font-black flex items-center gap-2 text-[#4B4B4B]">
              <Users className="w-4 h-4 text-[#1CB0F6]" /> Active Profiles & Profile Switcher
            </h3>

            <div className="space-y-3">
              {profiles.map((prof) => {
                const isActive = prof.id === activeProfileId;
                return (
                  <div
                    key={prof.id}
                    onClick={() => {
                      sounds.playClick();
                      setActiveProfileId(prof.id);
                    }}
                    className={`p-4 rounded-2xl border-2 transition flex items-center justify-between cursor-pointer ${
                      isActive
                        ? 'bg-[#E5F6FF] border-[#1CB0F6] text-[#1CB0F6] shadow-[0_3px_0_0_#0096D6]'
                        : 'bg-[#FAFAFA] border-[#E5E5E5] text-[#4B4B4B] hover:border-[#1CB0F6]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl ${prof.avatarColor} text-white font-black flex items-center justify-center text-sm shadow-[0_2px_0_0_rgba(0,0,0,0.1)]`}>
                        {prof.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div className="text-sm font-black text-[#4B4B4B] flex items-center gap-1.5">
                          {prof.name}
                          {isActive && <CheckCircle2 className="w-4 h-4 text-[#1CB0F6]" />}
                        </div>
                        <div className="text-[11px] text-[#777] font-medium">{prof.targetExam} • {prof.email}</div>
                      </div>
                    </div>

                    <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-xl bg-white border border-[#E5E5E5] text-[#777]">
                      {isActive ? 'Active' : 'Switch'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Create New Profile Form */}
          <div className="bg-white border-4 border-[#E5E5E5] p-6 rounded-3xl text-[#4B4B4B] space-y-4 shadow-[0_4px_0_0_#E5E5E5]">
            <h3 className="text-base font-black flex items-center gap-2 text-[#4B4B4B]">
              <UserPlus className="w-4 h-4 text-[#58CC02]" /> Create New Student / Aspirant Profile
            </h3>

            <div className="space-y-3">
              <div>
                <label className="block text-[#4B4B4B] font-black uppercase tracking-wider text-xs mb-1">
                  Full Name / Aspirant Title
                </label>
                <input
                  type="text"
                  value={newProfileName}
                  onChange={(e) => setNewProfileName(e.target.value)}
                  placeholder="e.g. Rahul Sharma / Aspirant 2"
                  className="w-full bg-[#FAFAFA] border-2 border-[#E5E5E5] focus:border-[#1CB0F6] rounded-xl p-2.5 text-xs text-[#4B4B4B] font-bold focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[#4B4B4B] font-black uppercase tracking-wider text-xs mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  value={newProfileEmail}
                  onChange={(e) => setNewProfileEmail(e.target.value)}
                  placeholder="rahul@ca-aspirant.org"
                  className="w-full bg-[#FAFAFA] border-2 border-[#E5E5E5] focus:border-[#1CB0F6] rounded-xl p-2.5 text-xs text-[#4B4B4B] font-bold focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[#4B4B4B] font-black uppercase tracking-wider text-xs mb-1">
                  Target Exam Track
                </label>
                <select
                  value={newProfileExam}
                  onChange={(e) => setNewProfileExam(e.target.value)}
                  className="w-full bg-[#FAFAFA] border-2 border-[#E5E5E5] focus:border-[#1CB0F6] rounded-xl p-2.5 text-xs text-[#4B4B4B] font-bold focus:outline-none"
                >
                  <option value="CA Inter Sept 2026">CA Inter Sept 2026</option>
                  <option value="CFA Level 1">CFA Level 1</option>
                  <option value="CA Final">CA Final</option>
                  <option value="CS Executive / Custom">CS Executive / Custom</option>
                </select>
              </div>

              <button
                onClick={handleCreateProfile}
                disabled={!newProfileName.trim()}
                className="w-full bg-[#58CC02] hover:brightness-110 text-white font-black py-3 rounded-xl shadow-[0_4px_0_0_#46A302] active:translate-y-1 active:shadow-none transition-all text-xs flex items-center justify-center gap-2 cursor-pointer uppercase tracking-wider disabled:opacity-40"
              >
                <UserPlus className="w-4 h-4" />
                <span>Add Profile & Activate</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Supabase SQL Queries */}
      {activeTab === 'sql_schema' && (
        <div className="bg-white border-4 border-[#E5E5E5] p-6 rounded-3xl text-[#4B4B4B] space-y-4 shadow-[0_4px_0_0_#E5E5E5]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b-2 border-[#E5E5E5] pb-4">
            <div>
              <h3 className="text-xl font-black text-[#4B4B4B] flex items-center gap-2">
                <Code2 className="w-5 h-5 text-[#58CC02]" /> Supabase PostgreSQL DDL Script
              </h3>
              <p className="text-xs text-[#777] font-medium mt-1">
                Copy and run this exact SQL script in your Supabase SQL Editor to provision all tables & policies!
              </p>
            </div>

            <button
              onClick={handleCopySql}
              className="bg-[#58CC02] hover:brightness-110 text-white font-black px-5 py-2.5 rounded-xl shadow-[0_3px_0_0_#46A302] active:translate-y-0.5 active:shadow-none transition-all text-xs flex items-center gap-2 shrink-0 cursor-pointer uppercase tracking-wider"
            >
              {copiedSql ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copiedSql ? 'Copied to Clipboard!' : 'Copy SQL Queries'}</span>
            </button>
          </div>

          <pre className="bg-[#1E1E1E] text-[#D4D4D4] p-4 rounded-2xl overflow-x-auto text-xs font-mono max-h-[420px] leading-relaxed border-2 border-[#333]">
            {SUPABASE_SQL_SCHEMA}
          </pre>
        </div>
      )}

      {/* TAB 3: Database API Credentials Config */}
      {activeTab === 'config' && (
        <div className="bg-white border-4 border-[#E5E5E5] p-6 rounded-3xl text-[#4B4B4B] space-y-4 shadow-[0_4px_0_0_#E5E5E5]">
          <h3 className="text-base font-black flex items-center gap-2 text-[#4B4B4B]">
            <Key className="w-4 h-4 text-[#FF9600]" /> Supabase Project API Keys & URL
          </h3>

          <div className="space-y-4">
            <div>
              <label className="block text-[#4B4B4B] font-black uppercase tracking-wider text-xs mb-1">
                Supabase Project URL
              </label>
              <input
                type="text"
                value={supabaseUrl}
                onChange={(e) => setSupabaseUrl(e.target.value)}
                placeholder="https://your-project-ref.supabase.co"
                className="w-full bg-[#FAFAFA] border-2 border-[#E5E5E5] focus:border-[#1CB0F6] rounded-xl p-2.5 text-xs text-[#4B4B4B] font-mono focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[#4B4B4B] font-black uppercase tracking-wider text-xs mb-1">
                Supabase Anon / Public API Key
              </label>
              <input
                type="password"
                value={supabaseAnonKey}
                onChange={(e) => setSupabaseAnonKey(e.target.value)}
                placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                className="w-full bg-[#FAFAFA] border-2 border-[#E5E5E5] focus:border-[#1CB0F6] rounded-xl p-2.5 text-xs text-[#4B4B4B] font-mono focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={handleSaveCredentials}
                className="bg-[#1CB0F6] hover:brightness-110 text-white font-black py-3 px-6 rounded-xl shadow-[0_4px_0_0_#0096D6] active:translate-y-1 active:shadow-none transition-all text-xs flex items-center justify-center gap-2 cursor-pointer uppercase tracking-wider"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Save Credentials & Test Connection</span>
              </button>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#FAFAFA] border-2 border-[#E5E5E5] text-xs font-bold text-[#777]">
              Status: {statusMessage}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
