import { LocalDiskStorage } from './local-disk';
import type { StorageProvider } from './provider';

export * from './provider';
export * from './validator';
export * from './local-disk';

// Instancia singleton por defecto del storage provider (desacoplada tras la interfaz)
export const defaultStorage: StorageProvider = new LocalDiskStorage();
