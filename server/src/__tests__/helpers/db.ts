/**
 * In this environment, mongodb-memory-server cannot download its binary.
 * We use model-level mocking instead (jest.mock on models).
 * This file is kept as a no-op so imports don't break.
 */
import mongoose from 'mongoose';

export const connectTestDB = async (): Promise<void> => {
  // No-op: models are mocked at the jest.mock level
};

export const disconnectTestDB = async (): Promise<void> => {
  // No-op
};

export const clearTestDB = async (): Promise<void> => {
  // No-op
};

// Export mongoose so tests can inspect connection state if needed
export { mongoose };
