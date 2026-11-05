import axios from 'axios';

const REGISTRY_TIMEOUT = 10_000;
const PYPI_TIMEOUT = 60_000;

function createRegistryClient(baseURL: string, timeout = REGISTRY_TIMEOUT) {
  const instance = axios.create({ baseURL, timeout });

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
export const pypiApi = createRegistryClient('https://pypi.org', PYPI_TIMEOUT);

export { axios };
