import { BlockList, isIP } from 'node:net';

const blocked = new BlockList();
for (const [network, prefix] of [
  ['0.0.0.0', 8],
  ['10.0.0.0', 8],
  ['100.64.0.0', 10],
  ['127.0.0.0', 8],
  ['169.254.0.0', 16],
  ['172.16.0.0', 12],
  ['192.168.0.0', 16],
  ['224.0.0.0', 3],
] as const) {
  blocked.addSubnet(network, prefix, 'ipv4');
}
for (const [network, prefix] of [
  ['::', 96],
  ['64:ff9b:1::', 48],
  ['fc00::', 7],
  ['fe80::', 10],
  ['fec0::', 10],
  ['ff00::', 8],
] as const) {
  blocked.addSubnet(network, prefix, 'ipv6');
}

const LOCAL_NAME =
  /(?:^|\.)(?:localhost|local|internal|intranet|lan|home|corp|private|home\.arpa)$/;

/**
 * The IPv4 address inside an IPv6 one, for the two ways to carry it. Networks without IPv4 reach
 * every older site like this, so these can't all be refused.
 */
function carriedIpv4(address: string): string | null {
  // Written as "::a.b.c.d", the last part becomes two groups here.
  const [head = '', tail] = new URL(`http://[${address}]`).hostname.slice(1, -1).split('::');
  const groups = (part: string) => (part ? part.split(':') : []);
  const [before, after] = [groups(head), groups(tail ?? '')];
  const zeros = Array<string>(Math.max(0, 8 - before.length - after.length)).fill('0');
  const all = [...before, ...zeros, ...after].map((group) => parseInt(group, 16));
  const start =
    all[0] === 0x2002 ? 1 : all[0] === 0x64 && all[1] === 0xff9b && all[2] === 0 ? 6 : null;
  if (start === null) return null;
  return [all[start]!, all[start + 1]!].flatMap((group) => [group >> 8, group & 255]).join('.');
}

/** True for this computer and the local network, where a web page has no business looking. */
export function isPrivateAddress(host: string): boolean {
  const name = host
    .replace(/^\[|\]$/g, '')
    .replace(/%.*$/, '')
    .replace(/\.$/, '')
    .toLowerCase();
  const version = isIP(name);
  // Names without a dot only mean something on the local network.
  if (version === 0) return !name.includes('.') || LOCAL_NAME.test(name);
  if (version === 4) return blocked.check(name, 'ipv4');
  const carried = carriedIpv4(name);
  return blocked.check(name, 'ipv6') || (carried !== null && blocked.check(carried, 'ipv4'));
}
