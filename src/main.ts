import { getInput, setFailed, setOutput } from '@actions/core';
import {
  fetchLatestMatchingTag,
  fetchLatestReleaseTag,
} from './services/githubService';
import { getNewReleaseTag } from './services/releaseService';
import { extractTagPrefix } from './utils';

export const resolvePreviousTag = async (
  tagPrefix: string,
  hasWildcard: boolean
) =>
  getInput('previous_tag') ||
  (hasWildcard ? fetchLatestMatchingTag(tagPrefix) : fetchLatestReleaseTag());

export const run = async (): Promise<void> => {
  try {
    const tagPrefixInput = getInput('tag_prefix');
    const tagTemplate = getInput('tag_template');
    // Throws unless the only '*' (if any) is the last character.
    const tagPrefix = extractTagPrefix(tagPrefixInput);
    const previousTag = await resolvePreviousTag(
      tagPrefix,
      tagPrefixInput.endsWith('*')
    );

    const newReleaseTag = getNewReleaseTag(tagPrefix, tagTemplate, previousTag);

    console.log(`Previous Release Tag: ${previousTag}`);
    console.log(`New Release Tag: ${newReleaseTag}`);

    setOutput('prev_release_tag', previousTag);
    setOutput('next_release_tag', newReleaseTag);
  } catch (error_) {
    if (error_ instanceof Error) {
      setFailed(error_.message);
    } else {
      setFailed(JSON.stringify(error_));
    }
  }
};
