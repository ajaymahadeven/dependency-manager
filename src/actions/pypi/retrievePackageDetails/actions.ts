import { updateStatus } from '@/actions/npm/semver/updateStatus/actions';
import { pypiApi } from '@/lib/api';
import type { PackageVersion } from '@/types/interfaces/scan/pypi/types';
import semver from 'semver';

const PRERELEASE_PATTERN = /a\d*|b\d*|rc\d*|\.dev\d*|\.post\d*/i;

interface PypiResponse {
  info: { name: string; version: string };
  releases: string[];
}

export const fetchPackageDetails = async (
  packageName: string,
  currentVersion: string,
): Promise<PackageVersion | string> => {
  try {
    const response = await pypiApi.get<PypiResponse>(
      `/pypi/${packageName}/json`,
      {
        transformResponse: (raw: unknown) => {
          if (typeof raw !== 'string') return raw;
          const parsed = JSON.parse(raw) as {
            info: { name: string; version: string };
            releases: Record<string, unknown>;
          };
          return {
            info: parsed.info,
            releases: Object.keys(parsed.releases ?? {}),
          };
        },
      },
    );
    const data = response.data;

    const latestVersion: string = data.info.version;
    const allVersions: string[] = data.releases;

    const currentMajor = semver.coerce(currentVersion)?.major;
    if (currentMajor === undefined) {
      return 'failed';
    }

    const stableVersions = allVersions.filter((version) => {
      const coerced = semver.coerce(version);
      return (
        coerced !== null &&
        coerced.major === currentMajor &&
        !PRERELEASE_PATTERN.test(version)
      );
    });

    const sorted = semver
      .sort(stableVersions.filter((v) => semver.valid(semver.coerce(v))))
      .reverse();

    const recommendedVersion = sorted.length > 0 ? sorted[0] : currentVersion;

    const status = updateStatus(latestVersion, currentVersion);
    if (status === 'failed') return 'failed';

    const packageDetails: PackageVersion = {
      name: data.info.name,
      current: currentVersion,
      latest: latestVersion,
      recommended: recommendedVersion,
      status,
    };

    return packageDetails;
  } catch {
    return 'failed';
  }
};
