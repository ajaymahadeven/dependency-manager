export interface SearchEngineResultsForNpm {
  id: string;
  name: string;
  description: string;
  version: string;
  monthlyDownloads: number;
  weeklyDownloads: number;
  type: string;
  url: string;
}

export interface SearchEngineResultsForPyPi {
  id: string;
  name: string;
  description: string;
  version: string;
  downloads: string;
  type: string;
  url: string;
}

export interface AxiosResponseDataForNpm {
  downloads: {
    monthly: string;
    weekly: string;
  };
  package: {
    name: string;
    description: string;
    version: string;
    publisher: {
      username: string;
    };
  };
}

export type SearchRegistryType = 'npm' | 'pypi' | 'composer' | 'all';

export interface AxiosResponseDataForComposer {
  name: string;
  description: string;
  url: string;
  repository: string;
  downloads: string;
  favers: string;
}

export interface AxiosResponseDataForPyPi {
  info: Record<string, unknown>;
  last_serial: number;
  releases: Record<string, unknown>;
  urls: Array<Record<string, unknown>>;
  version: string;
}

export interface SearchSuggestions {
  id: string;
  name: string;
  type: SearchRegistryType;
}
