export interface BasePackageVersion {
  name: string;
  current: string;
  latest: string;
  recommended: string;
  status: 'up-to-date' | 'outdated' | 'major-update' | 'failed' | 'unknown';
}

export interface PackageStats {
  total: number;
  analyzed: number;
  upToDate: number;
  majorUpdate: number;
  outdated: number;
}
