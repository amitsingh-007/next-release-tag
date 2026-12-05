import { getInput } from '@actions/core';
import { context, getOctokit } from '@actions/github';

const getClient = () => {
  const githubToken = getInput('github_token', { required: true });
  const octokit = getOctokit(githubToken);
  const { owner, repo } = context.repo;
  return { octokit, owner, repo };
};

export const fetchLatestReleaseTag = async () => {
  const { octokit, owner, repo } = getClient();
  // Fetch only latest tag
  const response = await octokit.rest.repos.listTags({
    owner,
    repo,
    page: 1,
    per_page: 1,
  });
  return response.data?.at(0)?.name;
};

export const fetchLatestMatchingTag = async (pattern: string) => {
  const { octokit, owner, repo } = getClient();

  // This endpoint returns all matching tags in a single response; it ignores
  // the per_page/page pagination parameters (see github/docs issue #3863).
  const response = await octokit.rest.git.listMatchingRefs({
    owner,
    repo,
    ref: `tags/${pattern}`,
  });

  // Refs come back in lexicographic order, so re-sort numerically to find the
  // true latest tag (e.g. v1.10 > v1.9 and ...100 > ...99).
  const tags = response.data
    .map((entry) => entry.ref.split('/').pop())
    .filter((tag): tag is string => tag !== undefined)
    .toSorted((a, b) => a.localeCompare(b, undefined, { numeric: true }));

  return tags.at(-1);
};
