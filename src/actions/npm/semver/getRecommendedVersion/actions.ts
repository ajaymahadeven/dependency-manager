// Recommended version logic is now handled inside npmRegistryLookUp
// to avoid a duplicate HTTP request per package.
// This file is kept for any direct callers but delegates to the registry action.
export { npmRegistryLookUp as getRecommendedVersion } from '@/actions/npm/registry/actions';
