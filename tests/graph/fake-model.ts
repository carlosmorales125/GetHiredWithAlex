import type { Model, Request } from '../../src/main/harness/models';

/** Gives scripted answers in turn. An Error in the script is thrown instead. */
export function fakeModel(script: unknown[], tools: boolean | Error = true) {
  const requests: Request<unknown>[] = [];
  const model: Model = {
    ask<T>(request: Request<T>): Promise<T> {
      requests.push(request);
      const next = script.shift();
      if (next === 'wait') {
        return new Promise((_, reject) => {
          request.signal.addEventListener('abort', () => reject(new Error('aborted')));
        });
      }
      if (next instanceof Error) return Promise.reject(next);
      return Promise.resolve(request.schema.parse(next));
    },
    canCallTools: () => (tools instanceof Error ? Promise.reject(tools) : Promise.resolve(tools)),
  };
  return { model, requests };
}
