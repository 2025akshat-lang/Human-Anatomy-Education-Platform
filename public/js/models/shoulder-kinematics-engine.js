/* Human Atlas — shoulder kinematics (educational only).

   Glenohumeral + scapulothoracic coupled rhythm (~2:1 glenohumeral-to-
   scapulothoracic elevation ratio), rotator-cuff centering force balance
   against deltoid upward shear and the humeral rotation sequence.
   Units: deg, N.
 */
export const SHOULDER = {
  elevation: [0, 30, 60, 90, 120, 150, 180],
  ghRatio: 2,               // glenohumeral : scapulothoracic ratio
  deltoidForce: 300,        // N
  cuffForce: 250,           // N
  plane: 30,                // deg scapular plane
};

export function createShoulderModel(opts = {}) {
  const P = Object.assign({}, SHOULDER, opts);

  function state(elev) {
    const st = elev / (P.ghRatio + 1);        // scapulothoracic contribution
    const gh = elev - st;
    /* deltoid upward shear grows with elevation; the cuff must cancel it */
    const deltoidShear = P.deltoidForce * Math.sin(elev * Math.PI / 180);
    const cuffNeeded = deltoidShear;
    const cuffBalance = cuffNeeded - P.cuffForce * Math.cos(elev * Math.PI / 360);
    /* humeral external rotation accompanies elevation (plane of the scapula) */
    const humeralRotation = 0.6 * gh;
    return { elevation: elev, glenohumeral: gh, scapulothoracic: st, deltoidShear, cuffNeeded,
      cuffMargin: -cuffBalance, humeralRotation, plane: P.plane };
  }

  return { P, state, sweep: () => P.elevation.map(state) };
}

export default { SHOULDER, createShoulderModel };
