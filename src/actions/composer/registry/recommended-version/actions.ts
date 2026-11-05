import { packagistApi } from '@/lib/api';
import type { VersionPackages } from '@/types/interfaces/scan/composer/types';
import semver from 'semver';

export async function findRecommendedPackageVersion(
  packageName: string,
  current: string,
): Promise<string | null> {
  try {
    const response = await packagistApi.get(`/packages/${packageName}.json`);

    const versions = Object.keys(
      response.data.package.versions as Record<string, VersionPackages>,
    );

    const currentCoerced = semver.coerce(current);
    if (!currentCoerced || /^dev-|\.x-dev$/.test(current)) {
      throw new Error(`Invalid current version: ${current}`);
    }

    const currentMajor = currentCoerced.major;

    const filtered = versions.filter((version) => {
      const v = semver.coerce(version);
      return (
        v && v.major === currentMajor && !/dev|alpha|beta|RC/i.test(version)
      );
    });

    const recommended = filtered
      .filter((v) => semver.coerce(v) !== null)
      .sort((a, b) =>
        semver.rcompare(
          semver.coerce(a) as semver.SemVer,
          semver.coerce(b) as semver.SemVer,
        ),
      )[0];

    return recommended || null;
  } catch (error) {
    console.error(`Error looking up ${packageName}:`, error);
    return null;
  }
}
