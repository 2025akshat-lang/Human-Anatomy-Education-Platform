/* Chamber deformation: how much to scale a chamber mesh for a given volume.

   A chamber is roughly a sphere, so its radius scales as the cube root of its
   volume. Normalising against end-diastolic volume gives 1.0 at full and
   about 0.74 at end-systole for the left ventricle -- a visible contraction
   that is also the real one, not an exaggerated one.

   `gain` exaggerates the motion for teaching. Keep it at 1 for honest
   physiology, raise it if the chamber is small on screen. */
export const CHAMBER_REFERENCE_VOLUME = {
  la: 50,
  lv: 120,
  ra: 50,
  rv: 120
};

export function chamberScale(volume, referenceVolume, gain) {
  const g = gain === undefined ? 1 : gain;
  if (volume <= 0) return 0.35;
  const raw = Math.cbrt(volume / referenceVolume);
  return 1 + (raw - 1) * g;
}

/* All four chambers at once, from a snapshot. */
export function chamberScales(snapshot, gain) {
  return {
    la: chamberScale(snapshot.V_la, CHAMBER_REFERENCE_VOLUME.la, gain),
    lv: chamberScale(snapshot.V_lv, CHAMBER_REFERENCE_VOLUME.lv, gain),
    ra: chamberScale(snapshot.V_ra, CHAMBER_REFERENCE_VOLUME.ra, gain),
    rv: chamberScale(snapshot.V_rv, CHAMBER_REFERENCE_VOLUME.rv, gain)
  };
}
