// Her testte zaman sahte saatle yönetilir; test bitince ekranda kalanlar kaldırılır.
import { cleanup } from './harness';

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  cleanup();
  jest.clearAllTimers();
  jest.useRealTimers();
});
