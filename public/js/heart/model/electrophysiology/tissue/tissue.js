import { createTissue, planarProtocol, spiralSeed, measureConductionVelocity } from './monodomain.js';
import { pseudoEcg, limbElectrodes, limbLeads } from './pseudo-ecg.js';

/* Convenience wrapper: run a protocol and return the numbers that matter.

   Everything here is synchronous and CPU-only, so it runs in node on a laptop
   and in the browser without a build step. */
export function runProtocol(options) {
  const o = options || {};
  const tissue = createTissue(o);
  const protocol = o.protocol || 'planar';

  let conductionVelocity = null;

  if (protocol === 'spiral') {
    spiralSeed(tissue);
    tissue.run(o.durationMs === undefined ? 800 : o.durationMs);
  } else {
    planarProtocol(tissue, o.stimulusMs);
    if (o.measureVelocity !== false) {
      conductionVelocity = measureConductionVelocity(
        tissue, Math.floor(tissue.ny / 2), 5, tissue.nx - 5
      );
    }
    tissue.run(o.durationMs === undefined ? 60 : o.durationMs);
  }

  const elec = limbElectrodes(tissue);
  const phi = pseudoEcg(tissue, [elec.RA, elec.LA, elec.LL]);
  const leads = limbLeads({ RA: phi[0], LA: phi[1], LL: phi[2] });

  return {
    protocol,
    nx: tissue.nx, ny: tissue.ny, dx: tissue.dx, dt: tissue.dt, D: tissue.D,
    timeMs: tissue.time(),
    steps: tissue.steps(),
    excited: tissue.excitedCount(),
    activity: tissue.activity(),
    conductionVelocity,
    leads,
    electrodes: elec
  };
}

/* Sample the pseudo-ECG over time, for plotting. Returns arrays of lead I and
   lead II against time. */
export function sampleEcg(options) {
  const o = options || {};
  const tissue = createTissue(o);
  if (o.protocol === 'spiral') spiralSeed(tissue);
  else planarProtocol(tissue, o.stimulusMs);

  const elec = limbElectrodes(tissue);
  const electrodes = [elec.RA, elec.LA, elec.LL];
  const durationMs = o.durationMs === undefined ? 200 : o.durationMs;
  const sampleEveryMs = o.sampleEveryMs === undefined ? 1 : o.sampleEveryMs;

  const t = [], leadI = [], leadII = [];
  const samples = Math.floor(durationMs / sampleEveryMs);

  for (let s = 0; s < samples; s++) {
    const phi = pseudoEcg(tissue, electrodes);
    const leads = limbLeads({ RA: phi[0], LA: phi[1], LL: phi[2] });
    t.push(tissue.time());
    leadI.push(leads.I);
    leadII.push(leads.II);
    tissue.run(sampleEveryMs);
  }

  return { t, leadI, leadII };
}
