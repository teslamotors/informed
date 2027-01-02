import { Debug } from './debug.js';

const logger = Debug('informed:longMemory' + '\t');

export const createLongMemoryProvider = async (options = {}) => {
  const { createMemory } = await import('longmemory');

  const memory = await createMemory(options);

  logger('LongMemory provider created');

  return {
    ingest: ({ user_id, text }) => memory.ingest({ user_id, text }),
    recall: ({ text, mode = 'strict' }) => memory.recall({ text, mode }),
    close: () => memory.close()
  };
};
