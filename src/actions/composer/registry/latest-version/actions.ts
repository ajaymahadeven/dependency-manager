import { packagistApi } from '@/lib/api';
import type { VersionPackages } from '@/types/interfaces/scan/composer/types';
import semver from 'semver';

export interface PackagistResult {
  latest: string | null;
  recommended: string | null;
}

export async function packagistRegistryLookup(
  packageName: string,
  current: string,
): Promise<PackagistResult> {
  try {
    const response = await packagistApi.get(`/packages/${packageName}.json`);

    if (!response?.data.package) {
      throw new Error('Package not found');
    }

    const versions: Record<string, VersionPackages> =
      response.data.package.versions;
    const versionStrings = Object.keys(versions);

    const stableVersions = versionStrings.filter((v) => {
      if (/dev|alpha|beta|rc/i.test(v)) return false;
      return semver.valid(v) !== null;
    });

    if (stableVersions.length === 0) {
      return { latest: null, recommended: null };
    }

    stableVersions.sort(semver.rcompare);
    const latest = stableVersions[0] ?? null;

    const currentCoerced = semver.coerce(current);
    let recommended: string | null = null;

    if (currentCoerced && !/^dev-|\.x-dev$/.test(current)) {
      const currentMajor = currentCoerced.major;
      const sameMajor = stableVersions.filter((v) => {
        const coerced = semver.coerce(v);
        return coerced && coerced.major === currentMajor;
      });
      recommended = sameMajor[0] ?? null;
    }

    return { latest, recommended };
  } catch (error) {
    return { latest: null, recommended: null };
  }
}
