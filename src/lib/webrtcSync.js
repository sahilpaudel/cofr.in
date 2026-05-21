const SIGNAL_URL = import.meta.env.VITE_SIGNAL_URL || '';
const ICE = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
];
const CHUNK = 16 * 1024;

function code6() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

async function sig(method, code, type, body) {
  const url = `${SIGNAL_URL}/signal/${code}/${type}`;
  const opts = method === 'POST'
    ? { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }
    : { method };
  const r = await fetch(url, opts);
  if (method === 'GET') return r.ok ? r.json() : null;
}

async function waitIce(pc) {
  if (pc.iceGatheringState === 'complete') return;
  await new Promise(resolve => {
    const t = setTimeout(resolve, 10000);
    pc.onicegatheringstatechange = () => {
      if (pc.iceGatheringState === 'complete') { clearTimeout(t); resolve(); }
    };
  });
}

function sendPayload(channel, payload, onProgress) {
  const n = Math.ceil(payload.length / CHUNK);
  channel.send(JSON.stringify({ t: 'meta', n }));
  let i = 0;
  channel.bufferedAmountLowThreshold = CHUNK * 2;

  const pump = () => {
    while (i < n) {
      if (channel.bufferedAmount > CHUNK * 4) {
        channel.onbufferedamountlow = pump;
        return;
      }
      channel.send(JSON.stringify({ t: 'c', i, d: payload.slice(i * CHUNK, (i + 1) * CHUNK) }));
      onProgress((++i) / n);
    }
    channel.onbufferedamountlow = null;
    channel.send(JSON.stringify({ t: 'done' }));
  };
  pump();
}

// Returns { code, cancel }
export function startSend(payload, { onPhase, onProgress }) {
  const abort = new AbortController();
  let pc;
  let code;

  (async () => {
    try {
      onPhase('creating');
      code = code6();
      pc = new RTCPeerConnection({ iceServers: ICE });
      const ch = pc.createDataChannel('vault');

      ch.onopen = () => {
        onPhase('sending');
        sendPayload(ch, payload, onProgress);
      };
      ch.onclose = () => {};
      ch.onmessage = ({ data: raw }) => {
        try {
          const msg = JSON.parse(raw);
          if (msg.t === 'done') onPhase('done');
        } catch {}
      };

      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      await waitIce(pc);
      await sig('POST', code, 'offer', pc.localDescription.toJSON());
      onPhase('waiting', code);

      // Poll for answer
      while (!abort.signal.aborted) {
        const answer = await sig('GET', code, 'answer');
        if (answer) {
          await pc.setRemoteDescription(answer);
          onPhase('connecting');
          break;
        }
        await new Promise(r => setTimeout(r, 2000));
      }
    } catch (e) {
      if (!abort.signal.aborted) onPhase('error', null, e.message);
    }
  })();

  return {
    code,
    cancel() { abort.abort(); pc?.close(); },
  };
}

// Returns { cancel }
export function startReceive(code, { onPhase, onProgress, onDone }) {
  const abort = new AbortController();
  let pc;

  (async () => {
    try {
      onPhase('fetching');
      const offer = await sig('GET', code, 'offer');
      if (!offer) throw new Error('Code not found or expired.');

      pc = new RTCPeerConnection({ iceServers: ICE });

      const dataPromise = new Promise((resolve, reject) => {
        pc.ondatachannel = ({ channel }) => {
          let meta = null;
          const chunks = [];
          channel.onopen = () => onPhase('receiving');
          channel.onmessage = ({ data: raw }) => {
            const msg = JSON.parse(raw);
            if (msg.t === 'meta') { meta = msg; }
            else if (msg.t === 'c') {
              chunks[msg.i] = msg.d;
              if (meta) onProgress(chunks.filter(Boolean).length / meta.n);
            }
            else if (msg.t === 'done') { resolve(chunks.join('')); }
          };
          channel.onerror = reject;
        };
      });

      await pc.setRemoteDescription(offer);
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      await waitIce(pc);
      await sig('POST', code, 'answer', pc.localDescription.toJSON());
      onPhase('connecting');

      const raw = await dataPromise;
      onDone(JSON.parse(raw));
      onPhase('done');
    } catch (e) {
      if (!abort.signal.aborted) onPhase('error', null, e.message);
    }
  })();

  return { cancel() { abort.abort(); pc?.close(); } };
}
