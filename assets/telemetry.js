// Gearix play analytics -> POST {api}/events on the shared-levels Worker (server/). Without an API URL it only keeps the device id.
// Sends: one 'open' per page load (store + environment), 'ping' with foreground time (on hide/close and every 5 min),
// and one 'level' row per level attempt (time, moves, hints, cleared).
function createGearixTelemetry({api, store}) {
  let device = '';
  try {
    device = localStorage.getItem('gearix_device_v1') || '';
    if (!device) localStorage.setItem('gearix_device_v1', device = crypto.randomUUID());
  } catch (_) {
    device ||= crypto.randomUUID();
  }
  const session = crypto.randomUUID();
  const queue = [];
  let active = 0;
  let shownAt = document.hidden ? 0 : performance.now();
  let run = null;

  function flush(beacon = false) {
    while (api && queue.length) {
      const body = JSON.stringify({device, session, events: queue.splice(0, 50)});
      if (beacon && navigator.sendBeacon) navigator.sendBeacon(api + '/events', new Blob([body], {type: 'text/plain'}));
      else fetch(api + '/events', {method: 'POST', headers: {'Content-Type': 'text/plain'}, body, keepalive: true}).catch(() => {});
    }
  }
  const activeMs = () => Math.round(active + (shownAt ? performance.now() - shownAt : 0));
  const ping = () => queue.push({t: 'ping', active: activeMs()});

  function endLevel(cleared) {
    if (!run) return;
    const {ms, moves} = run.stats();
    queue.push({t: 'level', ref: run.ref, kind: run.kind, ms: Math.round(ms), moves, fake: run.fake, gear: run.gear, cleared});
    run = null;
  }

  const ua = navigator.userAgent;
  queue.push({
    t: 'open', store,
    os: /Android/.test(ua) ? 'android' : /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? 'ios'
      : /Windows/.test(ua) ? 'windows' : /CrOS/.test(ua) ? 'chromeos' : /Mac OS X/.test(ua) ? 'mac' : /Linux/.test(ua) ? 'linux' : 'other',
    browser: /Edg\//.test(ua) ? 'edge' : /SamsungBrowser/.test(ua) ? 'samsung' : /Firefox\//.test(ua) ? 'firefox'
      : /Chrome\//.test(ua) ? 'chrome' : /Safari\//.test(ua) ? 'safari' : 'other',
    mobile: matchMedia('(pointer: coarse)').matches,
    screen: `${screen.width}x${screen.height}`,
    lang: navigator.language,
    tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
    embedded: window.top !== window.self,
  });
  setTimeout(flush, 0);
  setInterval(() => { if (!document.hidden) { ping(); flush(); } }, 300000);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) { shownAt = performance.now(); return; }
    active = activeMs();
    shownAt = 0;
    ping();
    flush(true);
  });
  addEventListener('pagehide', () => { endLevel(false); ping(); flush(true); });

  return {
    device,
    // ref: c:<id> | i:<diff>:<n> | s:<shared key> | u:<local id>; stats() -> {ms, moves} from the game at the moment it ends.
    startLevel(ref, kind, stats) { endLevel(false); run = {ref, kind, stats, fake: 0, gear: 0}; flush(); },
    hint(type) { if (run) run[type]++; },
    endLevel(cleared) { endLevel(cleared); flush(); },
  };
}
