'use client';

import { useState } from 'react';
import { fetchPackageDetails } from '@/actions/pypi/retrievePackageDetails/actions';
import type { PackageVersion } from '@/types/interfaces/scan/pypi/types';
import type { PackageStats } from '@/types/interfaces/scan/shared/types';
import AnalyzingComponent from '@/components/analyzing-component/Component';
import TableResultsComponent from '@/components/generic-table-component/Component';
import SiteNavbar from '@/components/navbar/Component';
import PageHeaderComponent from '@/components/scan/shared/page-header/Component';
import UploadAreaComponent from '@/components/scan/shared/upload-area/Component';

export default function Page() {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [packageData, setPackageData] = useState<PackageVersion[] | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [fileType, setFileType] = useState<'requirements.txt' | null>(null);
  const [scannedTime, setScannedTime] = useState<string | undefined>(undefined);
  const [hasAnalysed, setHasAnalysed] = useState(false);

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
    const validFiles = ['requirements.txt'];
    if (!validFiles.includes(file.name)) {
      setError(
        'Please upload a valid Python dependency file (requirements.txt)',
      );
      return;
    }

    if (file.size > 1024 * 1024) {
      setError('File size exceeds 1MB limit');
      return;
    }

    setFileType(file.name as typeof fileType);

    try {
      setHasAnalysed(false);
      setIsAnalyzing(true);
      const content = await file.text();

      const packages = content
        .split('\n')
        .map((line) => line.split('#')[0].trim()) // strip inline comments
        .filter(
          (line) =>
            line !== '' &&
            !line.startsWith('-r') &&
            !line.startsWith('-i') &&
            !line.startsWith('-c') &&
            !line.startsWith('http'),
        )
        .map((line) => {
          // strip extras e.g. requests[security]==2.28.0 → requests==2.28.0
          const stripped = line.replace(/\[.*?\]/, '');
          // only handle pinned == versions; skip ranges/inequalities
          const match = stripped.match(/^([A-Za-z0-9_.-]+)==([^\s,;]+)/);
          if (!match) return null;
          return { name: match[1].trim(), current: match[2].trim() };
        })
        .filter(
          (pkg): pkg is { name: string; current: string } => pkg !== null,
        );

      // Reset and set initial package stats
      setPackageStats({
        total: packages.length,
        analyzed: 0,
        upToDate: 0,
        majorUpdate: 0,
        outdated: 0,
      });

      const analyzed: PackageVersion[] = [];

      for (const [index, pkg] of packages.entries()) {
        const packageData = await fetchPackageDetails(pkg.name, pkg.current);

        if (typeof packageData !== 'string') {
          analyzed.push(packageData);

          // Update stats based on version comparison
          setPackageStats((prev) => {
            const newStats = { ...prev, analyzed: index + 1 };

            if (packageData.status === 'up-to-date') {
              newStats.upToDate = prev.upToDate + 1;
            } else if (packageData.status === 'major-update') {
              newStats.majorUpdate = prev.majorUpdate + 1;
            } else if (packageData.status === 'outdated') {
              newStats.outdated = prev.outdated + 1;
            }

            return newStats;
          });
        } else {
          console.error(`Failed to analyze package: ${pkg.name}`);
          // Still increment analyzed count even if package analysis fails
          setPackageStats((prev) => ({ ...prev, analyzed: prev.analyzed + 1 }));
        }
      }

      setHasAnalysed(true);
      setPackageData(analyzed);
    } catch (err) {
      console.error(err);
      setError('Error processing file. Please check the file format.');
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
            title="Requirements.txt Version Analyzer"
            description="Analyze your requirements.txt dependencies and get recommendations for version updates."
            error={error}
          />
          {isAnalyzing ? null : (
            <UploadAreaComponent
              isDragging={isDragging}
              title="Upload Python Dependencies"
              description="Drop your requirements.txt here"
              accept=".txt"
              hint="Only requirements.txt files are supported"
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
            fileType={fileType}
            packageManager="pypi"
            scannedTime={scannedTime}
          />
        </div>
      </div>
    </div>
  );
}
