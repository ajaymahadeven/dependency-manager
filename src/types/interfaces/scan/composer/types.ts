export interface VersionPackages {
  dist: object;
  version: string;
  version_normalized: string;
  time: string;
  source: object;
  require: object;
}

export interface PackageVersion {
  name: string;
  current: string;
  latest: string;
  recommended: string;
  status: 'up-to-date' | 'outdated' | 'major-update' | 'failed' | 'unknown';
}

export interface Dependencies {
  [name: string]: string;
}
