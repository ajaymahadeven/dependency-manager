'use client';

import { useState } from 'react';
import { npmRegistryLookUp } from '@/actions/npm/registry/actions';
import { updateStatus } from '@/actions/npm/semver/updateStatus/actions';
import type {
  Dependencies,
  PackageVersion,
} from '@/types/interfaces/scan/npm/types';
import type { PackageStats } from '@/types/interfaces/scan/shared/types';
import semver from 'semver';
import AnalyzingComponent from '@/components/analyzing-component/Component';
import TableResultsComponent from '@/components/generic-table-component/Component';
import SiteNavbar from '@/components/navbar/Component';
import PageHeaderComponent from '@/components/scan/shared/page-header/Component';
import UploadAreaComponent from '@/components/scan/shared/upload-area/Component';

export default function PackageAnalyzer() {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [packageData, setPackageData] = useState<PackageVersion[] | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [hasAnalysed, setHasAnalysed] = useState(false);
  const [scannedTime, setScannedTime] = useState<string | undefined>(undefined);

  const [packageStats, setPackageStats] = useState<PackageStats>({
    total: 0,
    analyzed: 0,
    upToDate: 0,
    majorUpdate: 0,
    outdated: 0,
  });

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    setError(null);

    const file = e.dataTransfer.files[0];
    await processFile(file);
  };

  const handleFileInput = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = e.target.files?.[0];
    if (file) {
      await processFile(file);
    }
  };

  const processFile = async (file: File) => {
    if (file.name !== 'package.json') {
      setError('Please upload a valid package.json file');
      return;
    }

    try {
      setHasAnalysed(false);
      setIsAnalyzing(true);
      const content = await file.text();
      const json = JSON.parse(content);

      if (!json.dependencies && !json.devDependencies) {
        setError('No dependencies found in package.json');
        return;
      }

      const dependencies = {
        ...(json.dependencies as Dependencies),
        ...(json.devDependencies as Dependencies),
      };

      // Reset stats before analysis
      const totalPackages = Object.keys(dependencies).length;
      setPackageStats({
        total: totalPackages,
        analyzed: 0,
        upToDate: 0,
        majorUpdate: 0,
        outdated: 0,
      });

      // Process packages sequentially to avoid race conditions
      const analyzed: PackageVersion[] = [];
      let upToDateCount = 0;
      let majorUpdateCount = 0;
      let outdatedCount = 0;

      for (const [index, [name, version]] of Object.entries(
        dependencies,
      ).entries()) {
        const raw = version as string;
        const current =
          semver.minVersion(raw)?.version ?? semver.coerce(raw)?.version ?? raw;
        const { latest, recommended } = await npmRegistryLookUp(name, current);
        let status: PackageVersion['status'] = 'unknown';

        if (latest !== 'failed') {
          status = updateStatus(latest, current);

          // Update counts based on status
          if (status === 'up-to-date') upToDateCount++;
          if (status === 'major-update') majorUpdateCount++;
          if (status === 'outdated') outdatedCount++;
        }

        analyzed.push({
          name,
          current,
          latest,
          recommended,
          status,
        });

        // Update stats after each package is analyzed
        setPackageStats({
          total: totalPackages,
          analyzed: index + 1,
          upToDate: upToDateCount,
          majorUpdate: majorUpdateCount,
          outdated: outdatedCount,
        });
      }

      setHasAnalysed(true);
      setPackageData(analyzed);
    } catch (err) {
      console.error(err);
      setError(
        "Error processing package.json. Please ensure it's a valid JSON file.",
      );
    } finally {
      setScannedTime(new Date().toLocaleString());
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="bg-background min-h-screen">
      <SiteNavbar />
      <div className="container mx-auto px-4 py-8">
        <div className="space-y-6">
          <PageHeaderComponent
            title="Package.json Version Analyzer"
            description="Analyze your package.json dependencies and get recommendations for version updates."
            error={error}
          />
          {isAnalyzing ? null : (
            <UploadAreaComponent
              isDragging={isDragging}
              title="Upload package.json"
              description="Drag and drop your package.json file or click to browse"
              accept="application/json"
              hint="Only package.json files are supported"
              handleDragOver={handleDragOver}
              handleDragLeave={handleDragLeave}
              handleDrop={handleDrop}
              handleFileInput={handleFileInput}
            />
          )}

          <AnalyzingComponent
            isAnalyzing={isAnalyzing}
            packageStats={packageStats}
            hasAnalysed={hasAnalysed}
          />
          <TableResultsComponent
            packageData={packageData}
            isAnalyzing={isAnalyzing}
            packageManager="npm"
            scannedTime={scannedTime}
          />
        </div>
      </div>
    </div>
  );
}
