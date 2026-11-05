import axios from 'axios';

const REGISTRY_TIMEOUT = 10_000;

function createRegistryClient(baseURL: string) {
  const instance = axios.create({ baseURL, timeout: REGISTRY_TIMEOUT });

  instance.interceptors.response.use(
    (response) => response,
    (error) => {
      if (axios.isAxiosError(error)) {
        console.error('Registry request failed', {
          url: error.config?.url,
          status: error.response?.status,
          message: error.response?.data?.message ?? error.message,
        });
      } else {
        console.error('Registry unknown error', error);
      }
      return Promise.reject(error);
    },
  );

  return instance;
}

export const npmApi = createRegistryClient('https://registry.npmjs.org');
export const packagistApi = createRegistryClient('https://packagist.org');
export const pypiApi = createRegistryClient('https://pypi.org');

export { axios };
