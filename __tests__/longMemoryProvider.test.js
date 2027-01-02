import { spawnSync } from 'child_process';
import path from 'path';
import { pathToFileURL } from 'url';

const repositoryRoot = path.resolve(__dirname, '..');
const providerUrl = pathToFileURL(
  path.resolve(repositoryRoot, 'src/longMemoryProvider.js')
).href;

describe('LongMemory provider', () => {
  it('ingests and recalls text with the installed longmemory package', () => {
    const script = `
      import { createLongMemoryProvider } from ${JSON.stringify(providerUrl)};

      const provider = await createLongMemoryProvider();

      try {
        await provider.ingest({
          user_id: 'alice',
          text: 'I prefer TypeScript'
        });

        const result = await provider.recall({
          text: 'What language?',
          mode: 'strict'
        });

        console.log(JSON.stringify({
          count: result.items.length,
          raw: result.items[0].node.content.raw,
          context: result.context.text
        }));
      } finally {
        await provider.close();
      }
    `;

    const child = spawnSync(
      process.execPath,
      ['--input-type=module', '-e', script],
      {
        cwd: repositoryRoot,
        encoding: 'utf8',
        timeout: 30000
      }
    );

    expect(child.status).toBe(0);
    expect(child.stdout).toBeTruthy();

    const output = JSON.parse(child.stdout.trim());

    expect(output.count).toBeGreaterThan(0);
    expect(output.raw).toBe('I prefer TypeScript');
    expect(output.context).toContain('I prefer TypeScript');
  }, 40000);
});
