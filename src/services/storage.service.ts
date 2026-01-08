import type { AppData, AppSettings } from '@/types';

const STORAGE_KEY = 'cck-data';

// Default empty data
const defaultData: AppData = {
    meetings: [],
    dailyLogs: [],
    weeklySummaries: [],
    statusUpdates: [],
    riskAnalyses: [],
    settings: {
        aiProvider: 'openai',
    },
};

// Get all data
export const getData = (): AppData => {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (!stored) return defaultData;
        return JSON.parse(stored);
    } catch (error) {
        console.error('Error reading from localStorage:', error);
        return defaultData;
    }
};

// Save data
export const saveData = (data: Partial<AppData>): void => {
    try {
        const current = getData();
        const updated = { ...current, ...data };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (error) {
        console.error('Error saving to localStorage:', error);
        throw new Error('Failed to save data');
    }
};

// Settings
export const getSettings = (): AppSettings => {
    try {
        const data = getData();
        return data.settings;
    } catch (error) {
        console.error('Error reading settings:', error);
        return { aiProvider: 'openai' };
    }
};

export const saveSettings = (settings: Partial<AppSettings>): void => {
    try {
        const data = getData();
        const updated = {
            ...data,
            settings: { ...data.settings, ...settings },
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (error) {
        console.error('Error saving settings:', error);
        throw new Error('Failed to save settings');
    }
};

// Export data as JSON
export const exportData = (): string => {
    const data = getData();
    return JSON.stringify(data, null, 2);
};

// Import data from JSON
export const importData = (jsonString: string): void => {
    try {
        const parsed = JSON.parse(jsonString);
        // Basic validation
        if (typeof parsed !== 'object') {
            throw new Error('Invalid data format');
        }
        localStorage.setItem(STORAGE_KEY, jsonString);
    } catch (error) {
        console.error('Error importing data:', error);
        throw new Error('Failed to import data: Invalid JSON');
    }
};

// Clear all data
export const clearData = (): void => {
    localStorage.removeItem(STORAGE_KEY);
};
