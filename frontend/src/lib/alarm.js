// Three-person alert, DEMO ONLY. Nothing leaves the browser: messages go over a BroadcastChannel
// to demo-friend.html open in another tab. A real version needs a server (docs/architecture/alert.md).
// State lives outside the React session on purpose, so Quick Exit or Lock cannot switch it off.
import { PIN_KEY, checkPin } from './pin.js';

let current = null; // { names, store } while the alert is on
let channel;

function link() {
  if (channel !== undefined) return channel;
  channel = typeof window !== 'undefined' && 'BroadcastChannel' in window ? new BroadcastChannel('demo-alert') : null;
  if (channel) {
    channel.onmessage = ({ data }) => {
      if (data?.type === 'hello' && current) channel.postMessage({ type: 'alert', names: current.names });
      // After a page reload the friends' tab still knows the alert is on.
      if (data?.type === 'still-on' && !current) {
        current = { names: data.names, store: globalThis.localStorage };
        window.dispatchEvent(new Event('alarm-change'));
      }
    };
  }
  return channel;
}

// A memory copy of the PIN record, so erasing and setting a new code cannot switch the alert off.
function copyOf(storage) {
  let value = storage.getItem(PIN_KEY);
  return { getItem: () => value, setItem: (_, next) => { value = next; } };
}

export const getAlarm = () => current;
export const askStatus = () => link()?.postMessage({ type: 'ask' });

export function startAlarm(names, storage = globalThis.localStorage) {
  current = { names: names.slice(0, 3), store: copyOf(storage) };
  link()?.postMessage({ type: 'alert', names: current.names });
}

// 'ok' | 'wrong' | 'locked'. Only 'ok' switches the alert off.
export async function stopAlarm(pin) {
  if (!current) return 'ok';
  const answer = await checkPin(pin, { storage: current.store });
  if (answer === 'ok') {
    current = null;
    link()?.postMessage({ type: 'cancel' });
  }
  return answer;
}
