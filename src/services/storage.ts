import { StorageData, WebsiteData } from '@/types/index';

export const storage = {
  async save(data: Partial<StorageData>): Promise<void> {
    return new Promise((resolve, reject) => {
      chrome.storage.local.set(data, () => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
        } else {
          resolve();
        }
      });
    });
  },

  async get(keys: string[]): Promise<StorageData> {
    return new Promise((resolve, reject) => {
      chrome.storage.local.get(keys, (result) => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
        } else {
          resolve(result as StorageData);
        }
      });
    });
  },

  async getAll(): Promise<StorageData> {
    return new Promise((resolve, reject) => {
      chrome.storage.local.get(null, (result) => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
        } else {
          resolve(result as StorageData);
        }
      });
    });
  },

  async clear(): Promise<void> {
    return new Promise((resolve, reject) => {
      chrome.storage.local.clear(() => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
        } else {
          resolve();
        }
      });
    });
  },

  async remove(keys: string[]): Promise<void> {
    return new Promise((resolve, reject) => {
      chrome.storage.local.remove(keys, () => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
        } else {
          resolve();
        }
      });
    });
  },
};

export const apiKeyService = {
  async saveApiKey(apiKey: string): Promise<void> {
    await storage.save({ apiKey });
  },

  async getApiKey(): Promise<string | null> {
    const data = await storage.get(['apiKey']);
    return data.apiKey || null;
  },

  async removeApiKey(): Promise<void> {
    await storage.remove(['apiKey']);
  },
};
