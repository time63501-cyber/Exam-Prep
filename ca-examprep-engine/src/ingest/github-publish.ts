import { Octokit } from '@octokit/rest';

export interface FileToPublish {
  path: string; // path in the destination (website) repo
  content: string; // full file text
}

export function makeDestOctokit(): Octokit {
  const token = process.env.GITHUB_DEST_PAT;
  if (!token) throw new Error('GITHUB_DEST_PAT is not set');
  return new Octokit({ auth: token });
}

/**
 * Commits many generated files in a single atomic commit using the Git Data
 * API (blob -> tree -> commit -> ref update) instead of one Contents-API
 * call per file. Far faster for hundreds of files per ingest run, and avoids
 * a half-published state if something fails midway.
 */
export async function publishFiles(
  octokit: Octokit,
  owner: string,
  repo: string,
  branch: string,
  files: FileToPublish[],
  commitMessage: string
): Promise<string> {
  if (files.length === 0) return '';

  const { data: refData } = await octokit.git.getRef({ owner, repo, ref: `heads/${branch}` });
  const baseCommitSha = refData.object.sha;
  const { data: baseCommit } = await octokit.git.getCommit({ owner, repo, commit_sha: baseCommitSha });

  const blobs = await Promise.all(
    files.map(async (f) => {
      const { data: blob } = await octokit.git.createBlob({
        owner, repo, content: Buffer.from(f.content, 'utf-8').toString('base64'), encoding: 'base64',
      });
      return { path: f.path, sha: blob.sha };
    })
  );

  const { data: newTree } = await octokit.git.createTree({
    owner, repo, base_tree: baseCommit.tree.sha,
    tree: blobs.map((b) => ({ path: b.path, mode: '100644' as const, type: 'blob' as const, sha: b.sha })),
  });

  const { data: newCommit } = await octokit.git.createCommit({
    owner, repo, message: commitMessage, tree: newTree.sha, parents: [baseCommitSha],
  });

  await octokit.git.updateRef({ owner, repo, ref: `heads/${branch}`, sha: newCommit.sha });
  return newCommit.sha;
}
