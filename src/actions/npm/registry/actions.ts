import { npmApi } from '@/lib/api';
import semver from 'semver';

export interface NpmPackageInfo {
  latest: string;
  recommended: string;
}

export const npmRegistryLookUp = async (
  packageName: string,
  currentVersion: string,
): Promise<NpmPackageInfo> => {
  const failed: NpmPackageInfo = {
    latest: 'failed',
    recommended: currentVersion,
  };
  try {
    console.log(`Looking up ${packageName} on NPM registry`);
    const response = await npmApi.get(`/${packageName}`);

    const data = response.data;
    const latest: string = data['dist-tags'].latest;

    console.log(`Latest version of ${packageName} is ${latest}`);

    if (!data.versions) {
      return { latest, recommended: latest };
    }

    const currentMajor = semver.coerce(currentVersion)?.major;
    if (currentMajor === undefined) {
      return { latest, recommended: latest };
    }

    const stableVersions = Object.keys(data.versions as Record<string, unknown>)
      .filter((v) => semver.valid(v) && semver.prerelease(v) === null)
      .filter((v) => semver.major(v) === currentMajor);

    const recommended =
      stableVersions.length > 0
        ? (semver.sort(stableVersions).reverse()[0] ?? currentVersion)
        : currentVersion;

    console.log(`Recommended version of ${packageName} is ${recommended}`);

    return { latest, recommended };
  } catch (e) {
    console.error(e);
    return failed;
  }
};
