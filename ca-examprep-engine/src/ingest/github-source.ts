import { Octokit } from '@octokit/rest';

export interface SourcePdfFile {
  path: string; // e.g. "Advanced Accounting/PYQ/Nov24.pdf"
  sha: string; // git blob sha — used to detect changes since the last ingest run
  sizeBytes: number;
}

/** Reads the PAT from env — never hardcode it, never pass it in a prompt/chat. */
export function makeSourceOctokit(): Octokit {
  const token = process.env.GITHUB_SOURCE_PAT;
  if (!token) throw new Error('GITHUB_SOURCE_PAT is not set');
  return new Octokit({ auth: token });
}

/** Recursively lists every .pdf in the private source repo via one Git Trees API call (not one call per folder). */
export async function listSourcePdfs(octokit: Octokit, owner: string, repo: string, branch = 'main'): Promise<SourcePdfFile[]> {
  const { data: refData } = await octokit.git.getRef({ owner, repo, ref: `heads/${branch}` });
  const { data: tree } = await octokit.git.getTree({ owner, repo, tree_sha: refData.object.sha, recursive: '1' });

  return tree.tree
    .filter((entry) => entry.type === 'blob' && entry.path?.toLowerCase().endsWith('.pdf'))
    .map((entry) => ({ path: entry.path!, sha: entry.sha!, sizeBytes: entry.size ?? 0 }));
}

export async function downloadPdf(octokit: Octokit, owner: string, repo: string, path: string): Promise<Buffer> {
  const { data } = await octokit.repos.getContent({ owner, repo, path });
  if (Array.isArray(data) || data.type !== 'file' || !('content' in data)) {
    throw new Error(`Unexpected content type for ${path}`);
  }
  return Buffer.from(data.content, 'base64');
}

/**
 * Infers source_type + subject hint from any folder path depth.
 * Supports DT and IDT as separate subjects.
 */
export function inferMetaFromPath(path: string): { subjectHint: string; sourceType: string } | null {
  const parts = path.split('/').map((p) => p.trim());
  if (parts.length === 0) return null;

  const fullPathLower = path.toLowerCase();

  // 1. Determine Subject
  let subjectHint = parts[0];
  if (fullPathLower.includes('direct tax') || fullPathLower.includes('direct_tax') || /\bdt\b/.test(fullPathLower)) {
    subjectHint = 'direct-taxation';
  } else if (fullPathLower.includes('indirect tax') || fullPathLower.includes('indirect_tax') || fullPathLower.includes('gst') || /\bidt\b/.test(fullPathLower)) {
    subjectHint = 'indirect-taxation';
  } else if (fullPathLower.includes('law') || fullPathLower.includes('corporate')) {
    subjectHint = 'corporate-and-other-laws';
  } else if (fullPathLower.includes('account') || fullPathLower.includes('adv acc')) {
    subjectHint = 'advanced-accounting';
  }

  // 2. Determine Source Type across all path parts
  const typeMap: Record<string, string> = {
    pyq: 'pyq', 'previous-year': 'pyq', 'previous year': 'pyq', 'past-papers': 'pyq',
    mtp: 'mtp', 'mock-test': 'mtp', 'mock test': 'mtp',
    rtp: 'rtp', 'revision-test': 'rtp', 'revision test': 'rtp',
    qb: 'qb', 'question-bank': 'qb', 'question bank': 'qb',
    concept: 'concept', 'concept-books': 'concept', 'concept notes': 'concept',
    textbook: 'textbook', textbooks: 'textbook', 'study-material': 'textbook', 'module': 'textbook',
  };

  let sourceType: string | null = null;
  for (const part of parts) {
    const cleanPart = part.toLowerCase();
    for (const [key, val] of Object.entries(typeMap)) {
      if (cleanPart === key || cleanPart.includes(key)) {
        sourceType = val;
        break;
      }
    }
    if (sourceType) break;
  }

  if (!sourceType) sourceType = 'pyq'; // default fallback if unassigned

  return { subjectHint, sourceType };
}

