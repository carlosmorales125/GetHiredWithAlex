import { MessageChannelMain, utilityProcess } from 'electron';
import type { WorkerProcess } from './worker-host';

/** Starts the harness worker in its own process and gives it one end of a private channel. */
export function spawnWorker(file: string, env: NodeJS.ProcessEnv): WorkerProcess {
  const child = utilityProcess.fork(file, [], { serviceName: 'Alex worker', env });
  const { port1, port2 } = new MessageChannelMain();
  child.postMessage(null, [port2]);

  return {
    endpoint: {
      postMessage: (message) => port1.postMessage(message),
      onMessage: (listener) => {
        port1.on('message', (event) => listener(event.data));
        port1.start();
      },
    },
    kill: () => void child.kill(),
    onExit: (listener) => void child.once('exit', listener),
  };
}
