import { UserStats, CustomDocument } from '../types';

export interface AppBackupData {
  version: string;
  timestamp: string;
  stats: UserStats;
  completedQuestionIds: string[];
  mistakeQuestionIds: string[];
  documents: CustomDocument[];
  userProfiles?: any[];
  activeProfileId?: string;
  githubConfig?: {
    repoUrl: string;
    patToken: string;
  };
  supabaseConfig?: {
    url: string;
    anonKey: string;
  };
}

/**
 * Exports current local storage and state to a downloadable JSON file.
 */
export function exportLocalStorageBackup(
  stats: UserStats,
  completedQuestionIds: string[],
  mistakeQuestionIds: string[],
  documents: CustomDocument[]
): void {
  const userProfilesRaw = localStorage.getItem('sp_user_profiles');
  const userProfiles = userProfilesRaw ? JSON.parse(userProfilesRaw) : undefined;
  const activeProfileId = localStorage.getItem('sp_active_profile_id') || undefined;
  const repoUrl = localStorage.getItem('gh_repo_owner_repo') || '';
  const patToken = localStorage.getItem('gh_pat_token') || '';
  const spUrl = localStorage.getItem('sp_url') || '';
  const spAnonKey = localStorage.getItem('sp_anon_key') || '';

  const backupPayload: AppBackupData = {
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    stats,
    completedQuestionIds,
    mistakeQuestionIds,
    documents,
    userProfiles,
    activeProfileId,
    githubConfig: { repoUrl, patToken },
    supabaseConfig: { url: spUrl, anonKey: spAnonKey },
  };

  const jsonStr = JSON.stringify(backupPayload, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const dateStr = new Date().toISOString().split('T')[0];
  const a = document.createElement('a');
  a.href = url;
  a.download = `CA_Inter_ExamPrep_Backup_${dateStr}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Validates and restores backup JSON payload.
 * Returns true if restored successfully, false otherwise.
 */
export function restoreLocalStorageBackup(
  jsonText: string,
  onRestoreCallback: (data: AppBackupData) => void
): { success: boolean; message: string } {
  try {
    const data = JSON.parse(jsonText) as AppBackupData;

    if (!data || typeof data !== 'object') {
      return { success: false, message: 'Invalid JSON backup file structure.' };
    }

    // Persist restored fields into LocalStorage
    if (data.stats) {
      localStorage.setItem('duo_prep_stats', JSON.stringify(data.stats));
    }
    if (Array.isArray(data.completedQuestionIds)) {
      localStorage.setItem('duo_completed_qids', JSON.stringify(data.completedQuestionIds));
    }
    if (Array.isArray(data.mistakeQuestionIds)) {
      localStorage.setItem('duo_mistake_qids', JSON.stringify(data.mistakeQuestionIds));
    }
    if (Array.isArray(data.documents)) {
      localStorage.setItem('duo_documents', JSON.stringify(data.documents));
    }
    if (data.userProfiles) {
      localStorage.setItem('sp_user_profiles', JSON.stringify(data.userProfiles));
    }
    if (data.activeProfileId) {
      localStorage.setItem('sp_active_profile_id', data.activeProfileId);
    }
    if (data.githubConfig) {
      if (data.githubConfig.repoUrl) localStorage.setItem('gh_repo_owner_repo', data.githubConfig.repoUrl);
      if (data.githubConfig.patToken) localStorage.setItem('gh_pat_token', data.githubConfig.patToken);
    }
    if (data.supabaseConfig) {
      if (data.supabaseConfig.url) localStorage.setItem('sp_url', data.supabaseConfig.url);
      if (data.supabaseConfig.anonKey) localStorage.setItem('sp_anon_key', data.supabaseConfig.anonKey);
    }

    // Execute app state callback
    onRestoreCallback(data);

    return {
      success: true,
      message: `Backup successfully restored! (${data.completedQuestionIds?.length || 0} completed Qs, ${data.mistakeQuestionIds?.length || 0} mistakes).`,
    };
  } catch (err: any) {
    return {
      success: false,
      message: `Failed to parse JSON backup file: ${err.message}`,
    };
  }
}
