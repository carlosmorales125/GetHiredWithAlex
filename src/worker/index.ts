import { RpcError, RpcPeer, type Endpoint } from '@shared/rpc';
import { hostMethods, workerEvents, workerMethods, type Secrets } from '@shared/worker-protocol';

/** In memory only. The model providers read it from milestone M1 on. */
const memory: { secrets: Secrets | null } = { secrets: null };

function serve(endpoint: Endpoint): void {
  const main = new RpcPeer(endpoint, {
    calls: hostMethods,
    serves: workerMethods,
    emits: workerEvents,
    hears: {},
    handlers: {
      ping: () => ({ pid: process.pid }),
      'secrets:set': (next) => {
        memory.secrets = next;
      },
      shutdown: () => {
        memory.secrets = null;
        // Leave time for the reply to be sent.
        setImmediate(() => process.exit(0));
      },
      'test:busy': ({ ms }) => {
        if (process.env.ALEX_TEST_HOOKS !== '1') throw new RpcError('forbidden');
        const end = Date.now() + ms;
        while (Date.now() < end);
      },
    },
  });
  main.emit('ready', {});
}

process.parentPort.once('message', ({ ports: [port] }) => {
  if (!port) throw new Error('The worker was started without a port');
  serve({
    postMessage: (message) => port.postMessage(message),
    onMessage: (listener) => {
      port.on('message', (event) => listener(event.data));
      port.start();
    },
  });
});
