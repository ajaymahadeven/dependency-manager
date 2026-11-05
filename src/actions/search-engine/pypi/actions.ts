import { axios, pypiApi } from '@/lib/api';

export const searchPyPiRegistry = async (
  searchTerm: string,
  { signal }: { signal: AbortSignal },
) => {
  try {
    if (searchTerm === '') {
      return [];
    }
    const response = await pypiApi.get(
      `/search/?q=${encodeURIComponent(searchTerm)}&format=json`,
      { signal },
    );

    const results = response.data?.results ?? [];

    return results.map(
      (result: { name: string; description: string; version: string }) => ({
        id: result.name,
        name: result.name,
        description: result.description,
        version: result.version,
        type: 'pypi',
        url: `https://pypi.org/project/${result.name}`,
      }),
    );
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (error.response?.status === 404) {
        return [];
      }
      if (error.name === 'CanceledError') {
        return [];
      }
    }
    console.error('Unexpected error:', error);
    throw error;
  }
};
