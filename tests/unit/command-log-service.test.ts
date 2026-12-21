import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { openDatabase, type AlexDatabase } from '../../src/main/db';
import { commandLog } from '../../src/main/db/schema';
import { CommandLogService } from '../../src/main/services/command-log-service';

let folder: string;
let database: AlexDatabase;
let clock: number;
let service: CommandLogService;
const APPLICATION = '22222222-2222-4222-8222-222222222222';

const entry = {
  applicationId: null,
  threadId: 'voice-1',
  inputKind: 'typed' as const,
  transcriptRedacted: 'call me on {{dictated.1}}',
  command: { name: 'pause_queue' as const, args: {} },
  result: 'done' as const,
};

beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'alex command log '));
  database = openDatabase({
    file: join(folder, 'alex.db'),
    migrationsFolder: 'src/main/db/migrations',
  });
  database.client
    .prepare(
      'insert into jobs (id, url, structured_json, problem, created_at, updated_at) values (?, ?, ?, ?, 1, 1)',
    )
    .run('job', 'https://a.example/1', null, null);
  database.client
    .prepare(
      "insert into applications (id, job_id, status, language, created_at, updated_at) values (?, 'job', 'queued', 'en', 1, 1)",
    )
    .run(APPLICATION);
  clock = 1000;
  service = new CommandLogService({ database, now: () => clock++ });
});

afterEach(() => {
  database.close();
  rmSync(folder, { recursive: true, force: true });
});

describe('the command log', () => {
  it('keeps what it is given, redacted, with the columns of the plan', () => {
    service.add({ ...entry, applicationId: APPLICATION, sttEngine: 'whisper', costUsd: 0.001 });
    const columns = (
      database.client.prepare('pragma table_info(command_log)').all() as { name: string }[]
    ).map(({ name }) => name);
    expect(columns).toEqual([
      'id',
      'application_id',
      'thread_id',
      'input_kind',
      'transcript_redacted',
      'command_json',
      'result',
      'document_version_id',
      'stt_engine',
      'cost_usd',
      'created_at',
    ]);
    const [row] = service.forApplication(APPLICATION, 10);
    expect(row).toMatchObject({
      applicationId: APPLICATION,
      threadId: 'voice-1',
      inputKind: 'typed',
      transcriptRedacted: 'call me on {{dictated.1}}',
      command: { name: 'pause_queue', args: {} },
      result: 'done',
      documentVersionId: null,
      sttEngine: 'whisper',
      costUsd: 0.001,
    });
  });

  it('has no place for the raw transcript', () => {
    expect(() => service.add({ ...entry, transcript: '+1 555 0100' } as never)).toThrow();
    expect(Object.keys(commandLog)).not.toContain('transcript');
    expect(database.db.select().from(commandLog).all()).toHaveLength(0);
  });

  it('refuses a command outside the catalog and a result it does not know', () => {
    expect(() =>
      service.add({ ...entry, command: { name: 'submit', args: {} } } as never),
    ).toThrow();
    expect(() => service.add({ ...entry, result: 'maybe' } as never)).toThrow();
  });

  it('lists newest first, for one application or for none, up to a limit', () => {
    service.add({ ...entry, transcriptRedacted: 'one' });
    service.add({ ...entry, transcriptRedacted: 'two', applicationId: APPLICATION });
    service.add({ ...entry, transcriptRedacted: 'three' });
    service.add({ ...entry, transcriptRedacted: 'four', result: 'not_yet' });
    expect(service.forApplication(null, 10).map((row) => row.transcriptRedacted)).toEqual([
      'four',
      'three',
      'one',
    ]);
    expect(service.forApplication(null, 2)).toHaveLength(2);
    expect(service.forApplication(APPLICATION, 10).map((row) => row.transcriptRedacted)).toEqual([
      'two',
    ]);
    expect(service.forApplication(null, 10)[0]!.result).toBe('not_yet');
  });
});
