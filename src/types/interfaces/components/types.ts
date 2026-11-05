import type { PackageVersion as ComposerPackageVersion } from '@/types/interfaces/scan/composer/types';
import type { PackageVersion as NpmPackageVersion } from '@/types/interfaces/scan/npm/types';
import type { PackageVersion as PyPiPackageVersion } from '@/types/interfaces/scan/pypi/types';
import type {
  BasePackageVersion,
  PackageStats,
} from '@/types/interfaces/scan/shared/types';

export interface TableResultsComponentProps<T extends BasePackageVersion> {
  packageData: T[] | null;
  isAnalyzing: boolean;
  packageManager: 'npm' | 'pypi' | 'composer' | string;
  fileType?: string | null;
  scannedTime?: string;
  downloadUpdatedFile?: (type: 'latest' | 'recommended') => void;
}

export interface PDFReportProps {
  fileName: string;
  scannedTime: string;
  packageData:
    | NpmPackageVersion[]
    | ComposerPackageVersion[]
    | PyPiPackageVersion[];
  packageStats: Pick<
    PackageStats,
    'total' | 'upToDate' | 'outdated' | 'majorUpdate'
  >;
}
