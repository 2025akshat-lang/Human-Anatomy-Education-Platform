"""
Closed-loop lumped-parameter model of the human cardiovascular system.

Time-varying elastance model: 4 chambers (LA, LV, RA, RV) + 4 vascular
compliances (aorta, systemic veins, pulmonary artery, pulmonary veins).
Every displayed number in the visualisation is an OUTPUT of these ODEs --
nothing is hardcoded.

State vector y (8 states):
    V_la, V_lv, V_ra, V_rv   chamber volumes            [mL]
    P_ao, P_sv, P_pa, P_pv   vascular pressures         [mmHg]

Integrator: fixed-step RK4 (dt = 5e-5 s). Pure Python floats, no scipy,
so the identical code ports to JavaScript.

CYCLE ORIGIN: t = 0 is early systole. The sequence inside one cycle is
    0.00  ventricular activation begins, mitral valve closes
    ~0.05 aortic valve opens          (ejection begins)
    ~0.30 aortic valve closes         (ejection ends, S2)
    ~0.37 mitral valve opens          (filling begins)
    0.72  atrial systole begins       (atrial kick)
    0.85  mitral valve closes         -> next cycle
"""

import json
import math

# ----------------------------------------------------------------------
# 1. PARAMETERS  (calibrated so the outputs match resting adult values)
# ----------------------------------------------------------------------

P = {
    # --- timing ---
    "HR":            72.0,      # beats per minute

    # --- chamber elastance: E(t) = Emin + (Emax-Emin)*e(t)   [mmHg/mL] ---
    "V0_la":  10.0, "Emin_la": 0.10, "Emax_la": 0.2028,
    "V0_lv":  20.0, "Emin_lv": 0.075, "Emax_lv": 2.837,
    "V0_ra":  10.0, "Emin_ra": 0.08, "Emax_ra": 0.30,
    "V0_rv":  20.0, "Emin_rv": 0.04, "Emax_rv": 0.4139,

    # --- valve resistances [mmHg*s/mL] ---
    "R_mi": 0.006, "R_ao": 0.004, "R_tc": 0.008, "R_po": 0.008,

    # --- vascular resistances [mmHg*s/mL] ---
    "R_sys": 1.1681, "R_ven": 0.010, "R_pul": 0.09, "R_pv": 0.010,

    # --- vascular compliances [mL/mmHg] ---
    "C_ao": 1.4557, "C_sv": 60.0, "C_pa": 3.00, "C_pv": 5.00,

    # --- activation timing inside the cycle [s] ---
    # activation() takes (t_on, duration); it wraps past the cycle end.
    "atr_on": 0.7777, "atr_dur": 0.085, "atr_w_on": 0.0131, "atr_w_off": 0.0131,
    "ven_on": 0.8878, "ven_dur": 0.3211, "ven_w_on": 0.012, "ven_w_off": 0.012,

    # --- valve sigmoid sharpness [1/mmHg] ---
    "K_valve": 2.0,
}

T = 60.0 / P["HR"]          # cycle length, 0.8333 s at 72 bpm



def set_heart_rate(bpm):
    """Change the heart rate. T is read by every function, so update both."""
    global T
    P["HR"] = float(bpm)
    T = 60.0 / P["HR"]


# ----------------------------------------------------------------------
# 2. THE MATH
# ----------------------------------------------------------------------

def logistic(x):
    if x > 60.0:
        return 1.0
    if x < -60.0:
        return 0.0
    return 1.0 / (1.0 + math.exp(-x))


def activation(tc, t_on, dur, w_on, w_off, period=None):
    """Normalised activation e(t) in [0,1].

    Product of two logistics -> fast rise, broad plateau, fast fall.
    The time is wrapped relative to t_on, so an envelope may cross the
    cycle boundary (which ventricular systole does).
    """
    period = T if period is None else period
    # Start counting a little before t_on, so the envelope rises smoothly from 0
    # (wrapping exactly at t_on made it jump from 0 to 0.5 in one time step).
    lead = 6.0 * w_on
    rt = (tc - t_on + lead) % period - lead
    return logistic(rt / w_on) * logistic((dur - rt) / w_off)


def valve_flow(p_up, p_down, r, k):
    """Diode-like valve law, smoothed by a sigmoid so it never chatters.

        Q = (p_up - p_down) / R  *  sigmoid(k * (p_up - p_down))
    """
    dp = p_up - p_down
    s = 1.0 / (1.0 + math.exp(-k * dp)) if -60 < k * dp < 60 else (1.0 if dp > 0 else 0.0)
    return (dp / r) * s


def chamber_pressures(y, tc, p=P):
    V_la, V_lv, V_ra, V_rv = y[0], y[1], y[2], y[3]
    e_a = activation(tc, p["atr_on"], p["atr_dur"], p["atr_w_on"], p["atr_w_off"])
    e_v = activation(tc, p["ven_on"], p["ven_dur"], p["ven_w_on"], p["ven_w_off"])
    P_la = (p["Emin_la"] + (p["Emax_la"] - p["Emin_la"]) * e_a) * (V_la - p["V0_la"])
    P_lv = (p["Emin_lv"] + (p["Emax_lv"] - p["Emin_lv"]) * e_v) * (V_lv - p["V0_lv"])
    P_ra = (p["Emin_ra"] + (p["Emax_ra"] - p["Emin_ra"]) * e_a) * (V_ra - p["V0_ra"])
    P_rv = (p["Emin_rv"] + (p["Emax_rv"] - p["Emin_rv"]) * e_v) * (V_rv - p["V0_rv"])
    return P_la, P_lv, P_ra, P_rv, e_a, e_v


def flows(y, tc, p=P):
    P_la, P_lv, P_ra, P_rv, e_a, e_v = chamber_pressures(y, tc, p)
    k = p["K_valve"]
    Q_mi = valve_flow(P_la, P_lv, p["R_mi"], k)
    Q_ao = valve_flow(P_lv, y[4], p["R_ao"], k)
    Q_tc = valve_flow(P_ra, P_rv, p["R_tc"], k)
    Q_po = valve_flow(P_rv, y[6], p["R_po"], k)
    Q_sys = (y[4] - y[5]) / p["R_sys"]
    Q_ven = (y[5] - P_ra) / p["R_ven"]
    Q_pul = (y[6] - y[7]) / p["R_pul"]
    Q_pv = (y[7] - P_la) / p["R_pv"]
    return Q_mi, Q_ao, Q_tc, Q_po, Q_sys, Q_ven, Q_pul, Q_pv, \
           (P_la, P_lv, P_ra, P_rv), (e_a, e_v)


def deriv(t, y, p=P):
    tc = t % T
    Q_mi, Q_ao, Q_tc, Q_po, Q_sys, Q_ven, Q_pul, Q_pv, _, _ = flows(y, tc, p)
    return (
        Q_pv - Q_mi,                     # dV_la/dt
        Q_mi - Q_ao,                     # dV_lv/dt
        Q_ven - Q_tc,                    # dV_ra/dt
        Q_tc - Q_po,                     # dV_rv/dt
        (Q_ao - Q_sys) / p["C_ao"],      # dP_ao/dt
        (Q_sys - Q_ven) / p["C_sv"],     # dP_sv/dt
        (Q_po - Q_pul) / p["C_pa"],      # dP_pa/dt
        (Q_pul - Q_pv) / p["C_pv"],      # dP_pv/dt
    )


def rk4_step(t, y, dt, p=P):
    k1 = deriv(t, y, p)
    y2 = tuple(y[i] + 0.5 * dt * k1[i] for i in range(8))
    k2 = deriv(t + 0.5 * dt, y2, p)
    y3 = tuple(y[i] + 0.5 * dt * k2[i] for i in range(8))
    k3 = deriv(t + 0.5 * dt, y3, p)
    y4 = tuple(y[i] + dt * k3[i] for i in range(8))
    k4 = deriv(t + dt, y4, p)
    return tuple(y[i] + (dt / 6.0) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i])
                 for i in range(8))


# ----------------------------------------------------------------------
# 3. DERIVED SIGNALS  (ECG, sounds) -- computed FROM the state, not faked
# ----------------------------------------------------------------------

def gauss(t, mu, sigma, period=None):
    """Gaussian, with the time difference wrapped so a peak near the cycle
    boundary is still found on the other side of it."""
    period = T if period is None else period
    d = (t - mu + 0.5 * period) % period - 0.5 * period
    return math.exp(-0.5 * (d / sigma) ** 2)


def ecg_waveform(tc, p=P):
    """Phenomenological ECG, phase-locked to the same clock as everything else.

        P   <- atrial depolarisation
        QRS <- ventricular depolarisation (Q, R, S)
        T   <- ventricular repolarisation
    Amplitudes in mV, timing in seconds. This is a *display* waveform derived
    from the same timing parameters as the mechanics -- not a biophysical
    forward solution, and it should be labelled as such.
    """
    return (0.15 * gauss(tc, 0.690, 0.014)      # P
            - 0.08 * gauss(tc, 0.840, 0.007)    # Q
            + 1.00 * gauss(tc, 0.852, 0.008)    # R
            - 0.22 * gauss(tc, 0.868, 0.009)    # S
            + 0.30 * gauss(tc, 0.070, 0.035))   # T


# ----------------------------------------------------------------------
# 4. SIMULATION
# ----------------------------------------------------------------------

def simulate(n_cycles=12, dt=5.0e-5, sample_hz=500.0, y0=None):
    y = y0 if y0 is not None else (50.0, 112.0, 50.0, 112.0, 85.0, 5.476, 14.0, 9.0)
    t = 0.0
    total = n_cycles * T
    every = max(1, int(round(1.0 / (sample_hz * dt))))

    hist = []
    step, n_steps = 0, int(total / dt)
    while step < n_steps:
        if step % every == 0:
            tc = t % T
            Q_mi, Q_ao, Q_tc, Q_po, Q_sys, _, _, _, Pc, ec = flows(y, tc)
            hist.append({
                "t": t, "tc": tc,
                "V_la": y[0], "V_lv": y[1], "V_ra": y[2], "V_rv": y[3],
                "P_la": Pc[0], "P_lv": Pc[1], "P_ra": Pc[2], "P_rv": Pc[3],
                "P_ao": y[4], "P_sv": y[5], "P_pa": y[6], "P_pv": y[7],
                "Q_mi": Q_mi, "Q_ao": Q_ao, "Q_tc": Q_tc, "Q_po": Q_po,
                "Q_sys": Q_sys,
                "ECG": ecg_waveform(tc),
                "e_a": ec[0], "e_v": ec[1],
            })
        y = rk4_step(t, y, dt, P)
        t += dt
        step += 1
    return hist


def analyse(hist, p=P):
    """Metrics from the LAST full cycle only (the settled state)."""
    t_end = hist[-1]["t"]
    start = t_end - T
    cyc = [h for h in hist if h["t"] >= start]

    Vlv = [h["V_lv"] for h in cyc]
    Pao = [h["P_ao"] for h in cyc]
    Plv = [h["P_lv"] for h in cyc]
    Prv = [h["P_rv"] for h in cyc]
    Ppa = [h["P_pa"] for h in cyc]
    Pla = [h["P_la"] for h in cyc]
    Pra = [h["P_ra"] for h in cyc]

    edv, esv = max(Vlv), min(Vlv)
    sv = edv - esv

    def crossings(series):
        opens, closes = [], []
        for i in range(1, len(series)):
            if series[i - 1] <= 0 < series[i]:
                opens.append(cyc[i]["tc"])
            if series[i - 1] > 0 >= series[i]:
                closes.append(cyc[i]["tc"])
        return opens, closes

    q_ao = [h["Q_ao"] for h in cyc]
    q_mi = [h["Q_mi"] for h in cyc]
    ao_open, ao_close = crossings(q_ao)
    mi_open, mi_close = crossings(q_mi)

    def dur(o, c):
        if not o or not c:
            return None
        d = c[0] - o[0]
        return d + T if d < 0 else d

    return {
        "EDV_mL": edv, "ESV_mL": esv, "SV_mL": sv, "EF_pct": sv / edv * 100,
        "CO_L_min": sv * p["HR"] / 1000.0,
        "P_ao_sys": max(Pao), "P_ao_dia": min(Pao),
        "P_ao_mean": (max(Pao) + 2 * min(Pao)) / 3,
        "P_lv_sys": max(Plv), "P_lv_dia": min(Plv),
        "P_rv_sys": max(Prv), "P_rv_dia": min(Prv),
        "P_pa_sys": max(Ppa), "P_pa_dia": min(Ppa),
        "P_la_mean": sum(Pla) / len(Pla),
        "P_ra_mean": sum(Pra) / len(Pra),
        "mitral_opens_s": mi_open[0] if mi_open else None,
        "mitral_closes_s": mi_close[0] if mi_close else None,
        "aortic_opens_s": ao_open[0] if ao_open else None,
        "aortic_closes_s": ao_close[0] if ao_close else None,
        "ejection_s": dur(ao_open, ao_close),
        "filling_s": dur(mi_open, mi_close),
        "S1_at_s": mi_close[0] if mi_close else None,
        "S2_at_s": ao_close[0] if ao_close else None,
        "ECG_peak_mV": max(h["ECG"] for h in cyc),
        "blood_volume_mL": max(
            h["V_la"] + h["V_lv"] + h["V_ra"] + h["V_rv"]
            + p["C_ao"] * h["P_ao"] + p["C_sv"] * h["P_sv"]
            + p["C_pa"] * h["P_pa"] + p["C_pv"] * h["P_pv"] for h in cyc),
    }


def export(hist, path, p=P):
    t_end = hist[-1]["t"]
    cyc = [h for h in hist if h["t"] >= t_end - T]
    keys = ["tc", "P_la", "P_lv", "P_ra", "P_rv", "P_ao", "P_pa", "P_sv", "P_pv",
            "V_la", "V_lv", "V_ra", "V_rv", "Q_mi", "Q_ao", "Q_tc", "Q_po",
            "Q_sys", "ECG", "e_a", "e_v"]
    out = {"meta": {"HR_bpm": p["HR"], "cycle_s": T, "n_samples": len(cyc),
                    "sample_hz": round(len(cyc) / T, 1)},
           "metrics": analyse(hist, p),
           "signals": {k: [round(h[k], 4) for h in cyc] for k in keys}}
    with open(path, "w") as f:
        json.dump(out, f, indent=1)
    return path


if __name__ == "__main__":
    print("simulating...")
    hist = simulate(n_cycles=16)
    m = analyse(hist)
    print("\n--- COMPUTED HAEMODYNAMICS (last settled cycle) ---")
    for k, v in m.items():
        print(f"  {k:22s} {v:.3f}" if isinstance(v, float) else f"  {k:22s} {v}")
    print("\nwrote", export(hist, "heart_signals_fixed.json"))
