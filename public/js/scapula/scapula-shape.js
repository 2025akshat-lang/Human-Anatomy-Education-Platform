/* scapula-shape.js
 * Solid scapula model used by (a) the whole-body skeleton and (b) the Scapula detail view (scapula-section.js).
 * Shape source: the user's traced anterior-view scapula outline (smoothed signed-distance grid below).
 * Everything else (curvature, thickness, spine, coracoid, acromion, neck, borders) is a small parametric model
 * you can tune in function F(). Units inside F() are "reference pixels" (the traced SVG, 1x); create(S) converts
 * them to world units with S = world units per pixel.
 *
 * Axes of the returned model: +X lateral = image-left is mirrored to -X (left scapula in anterior view, glenoid at -X),
 * +Y up, +Z anterior (towards the ribs / viewer in front view). Thickness is exaggerated about 2x for readability.
 */
(function (root) {
  'use strict';
  var D = { x0: 150, y0: 76, step: 3, gw: 111, gh: 115, k: 4, data: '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f39/f39/f39/f39/f316eHV0c3Jyc3V3ent8fn5/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f394bGBUSDwwJBgM//LmgYGBgYyYpK+6xc/Z4uvx9vj49/Xz9PsGERwnMz9KVmFteH9/f39/f39/f39/f39/f39/f39/f35+f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f394bGBUSDwwJBgM//LmgYGBgYmUn6q1v8jR2uHn6+zs6+ro6/UBDRkkMDtHUl5qdX9/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f394bGBUSDwwJBgM//LmgYGBgYSPmqSuuMDJ0dfb3+Dg397e5/L+ChUhLThEUFtnc35/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f394bGBUSDwwJBgM//LmgYGBgYGKlJ2nr7jAxszQ09TU1NPY4+/7BxMeKjVBTVhkcHx/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f392al5TRzsvIxcL//LmgYGBgYGDjZaep6+2vMHFx8jIyMvV4Oz4BBAbJzM+SlZibnl/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f392al5SRjouIhYK/fHlgYGBgYGBhY2WnqWssba5vLy8vsbS3un1AQ0ZJTE8SFRgbHh/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f392al5SRjouIhYK/fDkgYGBgYGBgYWNlZuhpqqusLCxuMTP2+fz/wwYIy87R1Nfa3d/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f390aFxRRTktIRUJ/PDkgYGBgYGBgYGEi5GWm5+ipKWrtsLO2uXx/QoWIi46RlJeanZ/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f390aFxQRDgsIBQI++/jgYGBgYGBgYGBgYaLkJSWmJ6ptcDM2OTw/QoWIi45RVFdaXV/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f390aFxQRDgsIBQI+u7igYGBgYGBgYGBgYGBhYiLkZyotMDM2OTw/AkUICw4RFBcaHR/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f390aFxQRDgsIBQI+u7igYGBgYGBgYGBgYGBgYGEj5uns7/L1+Lu+ggUICw4RFBcaHR/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f390aFxQRDgsIBQI+u7igYGBgYGBgYGBgYGBgYGCjpqmsr7K1uLu+ggUICw4RFBcZ3N+f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f390aFxQRDgsIBQI+u7igYGBgYGBgYGBgYGBgYGCjpqmsr7K1uLu+gcTHys2Qk5aZW91e39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f390aFxQRDgsIBQI+u7igYGBgYGBgYGBgYGBgYGCjpqmsb3J1eHt+QYSHSg0QEtXYGZrcHZ8f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f390aFxQRDgsIBQI++/jgYGBgYGBgYGBgYGBgYGBjJiksLzI1ODr9wMPGiYyPklSV1tgZWxzen9/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f390aFxRRTktIRUJ/PDkgYGBgYGBgYGBgYGBgYGBi5ejr7rG0t3p9AENGCQwO0RIS1BVW2JpcXp/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f392al5SRjouIhYK/fDkgYGBgYGBgYGBgYGBgYGBiZWgrLjDz9vm8v4KFiEtNjo8QEVLUVlgaXF4f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f392al5SRjouIhYK/fDlgYGBgYGBgYGBgYGBgYGBhpKeqbXBzNjk7/sHEh4nLC4xNTpBSE9YYGdvd39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f392al5SRjouIxcL/vLmgYGBgYGBgYGBgYGBgYGBhI+bp7K+ydXg7PcDDxkeICIlKjA3PkdPV15mbnd/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f393a19TSDwwJBgM//LmgYGBgYGBgYGBgYGBgYGBgYyYpK+6xtHd6PP+CRATFRcaICYuNj5GTVVdZm53f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f394bGBUSDwwJBgNAPTogYGBgYGBgYGBgYGBgYGBgYmUoKu3ws3Y4+73AAUHCQsPFR0lLTU8RExVXWZveX9/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f395bWFVST0yJhoOAfTogYGBgYGBgYGBgYGBgYGBgYWRnKezvsjT3ebv9fj6/P8FDBQcJCszO0RMVV5ocnt/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f396bmJWSj4yJhoOAvXqgYGBgYGBgYGBgYGBgYGBgYGNmKOuuMPN1t7l6uzu8PT6AgsUGyIqMztETVdha3R9f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f397b2NXSz8zJxwQA/bqgYGBgYGBgYGBgYGBgYGBgYGIk56osrzFzdXb3+Hj5erx+QMLERkiKjM9R1BaY2x1fn9/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f398cGRYTEA0KBwQBPbqgYGBgYGBgYGBgYGBgYGBgYGDjZihq7S8xMvQ09XX2uDo8foBCBEaIiw2QElSW2RtdX5/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f398cGRYTEA0KB0RBfjsgYGBgYGBgYGBgYGBgYGBgYGBh5Gao6uzusDEx8nLz9fg6fD2/wkSHCYvOEFKU1xkbXZ/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f399cWVZTUI2Kh4SBvjsgYGBgYGBgYGBgYGBgYGBgYGBgYmSmqKqsLW5u73Axs/Y4Obu9wEMFR4nMDpCS1NcZW95f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39+cmZaTkI2Kh4SBvjsgYGBgYGBgYGBgYGBgYGBgYGBgYGJkZmgpaqtsLG2v8fP1t3m8PoEDRYfKTE6QktVXmlzfH9/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39+cmZaTkI2Kh4SBvntgYGBgYGBgYGBgYGBgYGBgYGBgYGBiI+Vmp+ipKeutr/GzNbg6fL7BQ8YISkyOkROWGJsdX5/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39+cmZaTkI3Kx8TB/rugYGBgYGBgYGBgYGBgYGBgYGBgYGBgYWLj5OWmJ2lrrW8xc/Y4erz/QcQGCEqMz5IUVtkbXd/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/c2dcUEQ4LCAUCPrugYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBhIiKjZSdpKy1vsfQ2uPs9f4HEBkjLTdASlNdZm95f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/dGhcUEQ4LCAUCPrugYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBhIyTm6SttsDJ0tvk7PX+CBMdJjA5QkxVXmhyfH9/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/dGhcUEQ4LCAUCPrugYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYOKk52mr7jBytPb5O33AgwWHygxO0ROV2FrdX5/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/dGhcUEQ4LCAUCPrugYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGCjJWep7C5wsrT3efx+wUOFyEqMz1HUFpkbnd/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/dGhcUEQ4LCAUCPrugYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBhI2Wn6ixucPN1+Dq8/wHEBkjLDZASVNdZ3F6f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/dGhcUEQ4LCAUCPrugYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYWOl6CpsrzG0Nni6/X+CBIbJS85QkxWYGpzfX9/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/dGhcUEQ4LCAUCPrugYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGGj5iirLW/yNHb5O33AQsVHigyO0VPWWJsdX9/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/c2hcUEQ4LCAUCPrugYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBh5Gbpa63wMrT3ebv+QQOFyErNT5IUltlbnd/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f399cmZaTkM3KyAUCPrugYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYqUnaawucLM1d/p8vwHEBokLjdBSlRdZ3B5f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f398cGRYTEA1KR0SBvrugYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYOMlZ+osrvEztji6/X/ChMdJzA6Q0xWX2hye39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f398cGRYTEA0KBwQBPfsgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGFjpehqrS9x9Hb5O74AgwWHykyO0VOV2Fqc31/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f398cGRYTEA0KBwQA/bqgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBhpCZo622wMrU3ufx+wUPGCErND1HUFlibHV/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f398cGRYTEA0KBwQA/bqgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYiSnKavucPN1+Dq8/0HERojLDY/SFJbZG53f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f398cGRYTEA0KBwQA/bqgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGLlZ+osrzG0Nnj7PX/CRIcJS43QUpUXWZveH9/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f398cGRYTEA0KBwQA/bqgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGEjpiiq7W/yNLb5e73AQsUHScwOUNMVV9ncXp/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f398cGRYTEA0KBwQA/bqgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBh5GbpK64wcrU3ebw+QMNFh8pMjtFTldganR+f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f398cGRYTEA0KBwQA/bqgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYqUnaewusPM1t/o8fsFDhghKjQ9Rk9ZY254f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f398cGRYTEA0KBwQA/bqgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYOMlp+psrvFztfh6vP9BxEaIyw1PklTXWdxen9/f39/f39/f39/f39/f39/f39/f39/f39/f39/f398cGRYTEA0KBwQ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gYGBgYGBgYGBgYGBgYGBgYGBgYKLlJ2lrbS8w8zT2+Ho7/X7AQcMEhYbICQoLC8zNzxCSE9QSkQ6LyUbEAX57uPXgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGDjJSco6uzu8PK0dfe5Ovx9vsBBwsQFRkdICMnLDE4P0VFQDozKh8VCv/06t/UgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBg4uTmqKqsrnAx83U2uHm6/H2+wAFCg0RFRgcIScuNTo6NTAqIxoPBPnv5NrPgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYKJkZmhqK+2vcPK0Nbb4ebr8PX5/gIGCQ0RFx0kKi8vKiUfGhQLAPTp3tTJgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBiJCYn6ass7nAxsvQ1tvg5eru8vb5/QEGDRQaHyMjHxsVDwoE/PHm2s/EgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYeOlZyiqa+1u8DGy9DV2t/j5+ru8fX7AwoQFBgXFBALBf/58+zi18zAgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGEi5KYn6WrsLa7wMbKz9TX29/i5uvx+P8FCQwMCQX/+vTu6OLb0se9gYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYiOlJugpquwtru/xMjM0NTX2+Ho7/T5/f///fn07+nj3tjSysG3gYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGEipCWm6Cmq7C0ub3BxcjM0Nfe5Onu8fLy8e3p5N/Z087IwbmwgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYWLkJaboKWprrK1ub3Axs3U2d7j5ubm5eLe2dTOycO9t7Co' };
  var sdfArr = null;
  var CX = 316.8, CY = 247;                         // centre of the outline (reference px)
  var SPINE = { rx: 470, ry: 170, ax: 250, ay: 108 }; // spine root on medial border -> acromion base

  function decode() {
    if (sdfArr) return;
    var b = atob(D.data), n = b.length; sdfArr = new Int8Array(n);
    for (var i = 0; i < n; i++) sdfArr[i] = (b.charCodeAt(i) << 24) >> 24;
  }
  var NOTCH = { x: 268, y: 103, r: 7.5 };           // suprascapular (scapular) notch carved into the superior border
  function sdf(x, y) { var s = sdf0(x, y), n = Math.hypot(x - NOTCH.x, y - NOTCH.y) - NOTCH.r; return s < n ? s : n; }
  function G(x, y, cx, cy, r) { var q = Math.hypot(x - cx, y - cy) / r; return Math.exp(-q * q); }   // smooth bump weight
  function sdf0(x, y) {                               // signed distance in px, inside > 0
    var fx = (x - D.x0) / D.step, fy = (y - D.y0) / D.step;
    if (fx < 0 || fy < 0 || fx >= D.gw - 1 || fy >= D.gh - 1) return -30;
    var i = Math.floor(fx), j = Math.floor(fy), u = fx - i, v = fy - j, w = D.gw;
    var a = sdfArr[j * w + i], b = sdfArr[j * w + i + 1], c = sdfArr[(j + 1) * w + i], d = sdfArr[(j + 1) * w + i + 1];
    return ((a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v) / D.k;
  }
  function ss(a, b, x) { var t = (x - a) / (b - a); t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }
  function segD(px, py, ax, ay, bx, by) {
    var dx = bx - ax, dy = by - ay, t = ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy);
    t = t < 0 ? 0 : t > 1 ? 1 : t; var X = ax + t * dx - px, Y = ay + t * dy - py; return Math.sqrt(X * X + Y * Y);
  }

  /* ---- the parametric depth model (reference px). d = distance to outline (px, >= 0) ---- */
  function F(x, y, d) {
    var wA = 1 - ss(10, 20, segD(x, y, 170, 98, 240, 102));                 // acromion lobe weight
    var wC = 1 - ss(11, 21, segD(x, y, 186, 135, 270, 138));                // coracoid lobe weight
    var wN = 1 - ss(0.65, 1.15, Math.sqrt(Math.pow((x - 257) / 36, 2) + Math.pow((y - 190) / 42, 2))); // neck / glenoid lump
    var q = Math.pow((x - 372) / 160, 2) + Math.pow((y - 250) / 190, 2); if (q > 1.3) q = 1.3;
    var hook = Math.pow(ss(285, 188, x), 1.3);                              // coracoid: rises forward and hooks anteriorly
    var arch = ss(250, 165, x);                                             // acromion: from the back (spine level) sweeping forward over the glenoid
    var zm = 20 * (q - 0.55) + 40 * wC * hook + wA * (-14 + 34 * arch) + 6 * wN;
    var twist = 5 * ss(250, 420, y) * ss(300, 220, x) * 0;                  // (reserved)
    var t = 3.4 + 31 * wN + 7 * wC + 4 * wA;                                // plate thickness
    var lw = ss(205, 235, y) * (1 - ss(430, 450, x)), mw = ss(420, 450, x);
    var dd = d < 0 ? 0 : d;
    t += 7 * Math.exp(-dd / 7) * lw + 3 * Math.exp(-dd / 5) * mw;           // thick lateral border, firm medial border
    var gSup = G(x, y, 240, 150, 9), gInf = G(x, y, 240, 212, 10), gAng = G(x, y, 172, 106, 10), gNotch = G(x, y, 272, 150, 11);
    t += 8 * gSup + 10 * gInf + 3 * gAng;                                   // supraglenoid + infraglenoid tubercles, acromial angle
    var dx = SPINE.ax - SPINE.rx, dy = SPINE.ay - SPINE.ry, s = ((x - SPINE.rx) * dx + (y - SPINE.ry) * dy) / (dx * dx + dy * dy), ridge = 0, above = false;
    var lineY = SPINE.ry + (x - SPINE.rx) * (dy / dx); above = y < lineY;
    if (s > -0.02 && s < 1.02) {
      var qx = SPINE.rx + s * dx, qy = SPINE.ry + s * dy, u = Math.sqrt((x - qx) * (x - qx) + (y - qy) * (y - qy));
      var hr = 22 * ss(0, 0.22, s) * (1 - 0.5 * ss(0.72, 1, s)) + 5 * G(x, y, 415, 154, 9), wr = 8 + 9 * (1 - s), r = u / wr;   // + deltoid tubercle on the crest
      ridge = r < 1 ? hr * Math.pow(1 - r, 1.25) : 0;
    }
    var rid = Math.pow(Math.max(0, Math.cos((x * 0.55 + y * 0.8) * 0.085)), 8) * 1.8 * ss(14, 30, dd) * (1 - wN);   // faint oblique ridges of the subscapular fossa
    var zf = zm + t / 2 + rid, zb = zm - t / 2 - ridge - 6 * gInf - 3 * gAng + 7 * gNotch;                        // spinoglenoid notch = dimple behind the neck
    return { zm: zm, t: t, zf: zf, zb: zb, ridge: ridge, wA: wA, wC: wC, wN: wN, above: above, s: s, gSup: gSup, gInf: gInf, gAng: gAng, gNotch: gNotch };
  }

  var NAMES = ['Acromion', 'Acromial angle', 'Clavicular (acromial) facet', 'Spine of scapula', 'Root of spine', 'Deltoid tubercle',
    'Coracoid process', 'Suprascapular notch', 'Supraglenoid tubercle', 'Infraglenoid tubercle', 'Spinoglenoid (greater scapular) notch', 'Scapular neck',
    'Superior angle', 'Inferior angle', 'Medial border', 'Lateral border', 'Superior border', 'Supraspinous fossa', 'Infraspinous fossa', 'Subscapular fossa'];

  function classify(x, y, d, side, f) {
    if (Math.hypot(x - NOTCH.x, y - NOTCH.y) < NOTCH.r + 5) return 'Suprascapular notch';
    if (side === 'back' && f.ridge > 1.5 && Math.hypot(x - 415, y - 154) < 11) return 'Deltoid tubercle';
    if (f.gSup > 0.45) return 'Supraglenoid tubercle';
    if (f.gInf > 0.45) return 'Infraglenoid tubercle';
    if (side === 'back' && f.gNotch > 0.5) return 'Spinoglenoid (greater scapular) notch';
    if (f.wA > 0.3 && Math.hypot(x - 203, y - 90) < 13 && d < 12) return 'Clavicular (acromial) facet';
    if (side === 'back' && f.gAng > 0.4) return 'Acromial angle';
    if (f.wA > 0.55 && y < 126) return 'Acromion';
    if (f.wC > 0.55 && y < 153) return 'Coracoid process';
    if (f.wN > 0.5) return 'Scapular neck';
    if (side === 'back' && f.ridge > 2.5) return 'Spine of scapula';
    if (side === 'back' && f.s < 0.12 && f.s > -0.02 && f.ridge > 0.3) return 'Root of spine';
    if (Math.hypot(x - 425, y - 90) < 42 && d < 26) return 'Superior angle';
    if (Math.hypot(x - 445, y - 408) < 46) return 'Inferior angle';
    if (d < 13) { if (x > 440) return 'Medial border'; if (y < 150 && x > 225) return 'Superior border'; if (y > 215) return 'Lateral border'; }
    if (side === 'front') return 'Subscapular fossa';
    return f.above ? 'Supraspinous fossa' : 'Infraspinous fossa';
  }

  function create(S) {
    decode();
    var W = function (x, y, z) { return [(x - CX) * S, -(y - CY) * S, z * S]; };
    var st = 1.5, gw = Math.floor((D.gw - 2) * D.step / st), gh = Math.floor((D.gh - 2) * D.step / st), idx = new Int32Array(gw * gh).fill(-1), P = [], i, j;
    function sv0(i2, j2) { return sdf(D.x0 + i2 * st, D.y0 + j2 * st); }
    for (j = 0; j < gh; j++) for (i = 0; i < gw; i++) {
      var x = D.x0 + i * st, y = D.y0 + j * st, s = sv0(i, j);
      if (s >= 0) {
        var edge = (i === 0 || j === 0 || i === gw - 1 || j === gh - 1) || sv0(i - 1, j) < 0 || sv0(i + 1, j) < 0 || sv0(i, j - 1) < 0 || sv0(i, j + 1) < 0;
        if (edge) {                                                     // slide onto the true contour
          for (var k = 0; k < 3; k++) {
            var sv = sdf(x, y), gx = (sdf(x + 1, y) - sdf(x - 1, y)) / 2, gy = (sdf(x, y + 1) - sdf(x, y - 1)) / 2, gl = Math.hypot(gx, gy) || 1;
            x -= sv * gx / gl; y -= sv * gy / gl;
          }
        }
        idx[j * gw + i] = P.length; P.push({ x: x, y: y, d: edge ? 0 : s, edge: edge });
      }
    }
    var n = P.length, pos = new Float32Array(n * 6);
    P.forEach(function (p, v) {
      var f = F(p.x, p.y, p.d); p.f = f;
      var a = W(p.x, p.y, f.zf), b = W(p.x, p.y, f.zb);
      pos.set(a, v * 3); pos.set(b, (n + v) * 3);
    });
    // triangles from grid cells (4 corners inside -> 2 tris, 3 corners -> 1 tri)
    var tris = [];
    for (j = 0; j < gh - 1; j++) for (i = 0; i < gw - 1; i++) {
      var c = [idx[j * gw + i], idx[j * gw + i + 1], idx[(j + 1) * gw + i + 1], idx[(j + 1) * gw + i]], ok = c.filter(function (q) { return q >= 0; });
      if (ok.length === 4) { if ((i + j) & 1) { tris.push([c[0], c[1], c[2]], [c[0], c[2], c[3]]); } else { tris.push([c[0], c[1], c[3]], [c[1], c[2], c[3]]); } }
      else if (ok.length === 3) { var m = c.findIndex(function (q) { return q < 0; }); tris.push([c[(m + 1) % 4], c[(m + 2) % 4], c[(m + 3) % 4]]); }
    }
    function nrm(a, b, c) {
      var ux = pos[b * 3] - pos[a * 3], uy = pos[b * 3 + 1] - pos[a * 3 + 1], uz = pos[b * 3 + 2] - pos[a * 3 + 2],
        vx = pos[c * 3] - pos[a * 3], vy = pos[c * 3 + 1] - pos[a * 3 + 1], vz = pos[c * 3 + 2] - pos[a * 3 + 2];
      return [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
    }
    var cls = {}; NAMES.forEach(function (nm) { cls[nm] = []; });
    function put(nm, a, b, c, want) {                                   // want = desired normal direction test
      var nv = nrm(a, b, c);
      if (want(nv, a, b, c) < 0) { var t = b; b = c; c = t; }
      cls[nm].push(a, b, c);
    }
    var edges = {};
    tris.forEach(function (t) {
      var A = P[t[0]], B = P[t[1]], C = P[t[2]], cx = (A.x + B.x + C.x) / 3, cy = (A.y + B.y + C.y) / 3, d = (A.d + B.d + C.d) / 3;
      var f = F(cx, cy, d);
      put(classify(cx, cy, d, 'front', f), t[0], t[1], t[2], function (nv) { return nv[2]; });
      put(classify(cx, cy, d, 'back', f), t[0] + n, t[2] + n, t[1] + n, function (nv) { return -nv[2]; });
      for (var e = 0; e < 3; e++) { var a = t[e], b = t[(e + 1) % 3], key = Math.min(a, b) * n + Math.max(a, b); (edges[key] = edges[key] || []).push([a, b]); }
    });
    var mx = 0, my = 0, mz = 0; for (i = 0; i < n; i++) { mx += pos[i * 3]; my += pos[i * 3 + 1]; mz += (pos[i * 3 + 2] + pos[(n + i) * 3 + 2]) / 2; } mx /= n; my /= n; mz /= n;
    Object.keys(edges).forEach(function (k2) {
      if (edges[k2].length !== 1) return;
      var a = edges[k2][0][0], b = edges[k2][0][1], A = P[a], B = P[b], cx = (A.x + B.x) / 2, cy = (A.y + B.y) / 2, f = F(cx, cy, 0), nm = classify(cx, cy, 0, 'front', f);
      if (nm === 'Subscapular fossa') nm = 'Lateral border';
      var want = function (nv, p, q, r) { var wx = (pos[p * 3] + pos[q * 3] + pos[r * 3]) / 3 - mx, wy = (pos[p * 3 + 1] + pos[q * 3 + 1] + pos[r * 3 + 1]) / 3 - my; return nv[0] * wx + nv[1] * wy; };
      put(nm, a, b, b + n, want); put(nm, a, b + n, a + n, want);
    });
    var all = []; NAMES.forEach(function (nm) { for (var q = 0; q < cls[nm].length; q++) all.push(cls[nm][q]); });
    var out = { S: S, W: W, names: NAMES, pos: pos, n: n, cls: cls, all: all, F: F, sdf: sdf };

    /* smooth normals (shared by every part so shading is continuous) */
    var nor = new Float32Array(pos.length), I = all;
    for (i = 0; i < I.length; i += 3) {
      var nv = nrm(I[i], I[i + 1], I[i + 2]);
      for (var q = 0; q < 3; q++) { nor[I[i + q] * 3] += nv[0]; nor[I[i + q] * 3 + 1] += nv[1]; nor[I[i + q] * 3 + 2] += nv[2]; }
    }
    for (i = 0; i < nor.length; i += 3) { var l = Math.hypot(nor[i], nor[i + 1], nor[i + 2]) || 1; nor[i] /= l; nor[i + 1] /= l; nor[i + 2] /= l; }
    out.nor = nor;

    /* lateral face x of the outline at row y (reference px) */
    function edgeX(y) { for (var x = 190; x < 320; x += 0.5) if (sdf(x, y) > 0) return x; return 224; }
    out.edgeX = edgeX;

    /* cartilage dish on the glenoid (pear shape, rim thicker than centre) + labrum ring path */
    var YG = 178, A = 27, rings = 7, segs = 36, gp = [], gi = [], ring = [];
    function dishPt(r, th) {
      var sy = Math.sin(th), cz = Math.cos(th), y = YG + A * r * sy, b = 11 + 5 * (sy + 1) / 2, f = F(edgeX(y) + 2, y, 3), z = f.zm + 3 + b * r * cz, x = edgeX(y) - (1.2 + 2.8 * r * r);
      return [x, y, z];
    }
    for (var ri = 0; ri <= rings; ri++) for (var si = 0; si < segs; si++) { var pt = dishPt(ri / rings, si / segs * 6.2832); gp.push.apply(gp, W(pt[0], pt[1], pt[2])); }
    for (ri = 0; ri < rings; ri++) for (si = 0; si < segs; si++) {
      var a0 = ri * segs + si, a1 = ri * segs + (si + 1) % segs, b0 = (ri + 1) * segs + si, b1 = (ri + 1) * segs + (si + 1) % segs;
      gi.push(a0, b0, a1, a1, b0, b1);
    }
    for (si = 0; si <= segs; si++) { var pr = dishPt(1.02, si / segs * 6.2832); ring.push(W(pr[0] - 1, pr[1], pr[2])); }
    out.glenoid = { pos: new Float32Array(gp), idx: gi, ring: ring };
    // make dish face -X (outward normal): flip if needed
    var g0 = gi[0], g1 = gi[1], g2 = gi[2], ux = gp[g1 * 3] - gp[g0 * 3], uy = gp[g1 * 3 + 1] - gp[g0 * 3 + 1], uz = gp[g1 * 3 + 2] - gp[g0 * 3 + 2],
      vx = gp[g2 * 3] - gp[g0 * 3], vy = gp[g2 * 3 + 1] - gp[g0 * 3 + 1], vz = gp[g2 * 3 + 2] - gp[g0 * 3 + 2];
    if (uy * vz - uz * vy > 0) for (i = 0; i < gi.length; i += 3) { var tt = gi[i + 1]; gi[i + 1] = gi[i + 2]; gi[i + 2] = tt; }

    /* horizontal cut: runs of samples across the bone at reference row y */
    out.section = function (y) {
      var runs = [], cur = null;
      for (var x = 150; x <= 482; x += 1) {
        var d = sdf(x, y);
        if (d >= 0) { var f = F(x, y, d); (cur = cur || []).push({ x: x, zf: f.zf, zb: f.zb, d: d }); }
        else if (cur) { runs.push(cur); cur = null; }
      }
      if (cur) runs.push(cur);
      return runs.filter(function (r) { return r.length > 3; });
    };
    /* single merged BufferGeometry for the body model */
    out.geometry = function (T, mirror) {
      var g = new T.BufferGeometry(), p = pos;
      if (mirror) { p = new Float32Array(pos); for (var q = 0; q < p.length; q += 3) p[q] = -p[q]; }
      g.setAttribute('position', new T.BufferAttribute(p, 3));
      var nn = nor; if (mirror) { nn = new Float32Array(nor); for (q = 0; q < nn.length; q += 3) nn[q] = -nn[q]; }
      g.setAttribute('normal', new T.BufferAttribute(nn, 3));
      var ix = all.slice(); if (mirror) for (q = 0; q < ix.length; q += 3) { var tt2 = ix[q + 1]; ix[q + 1] = ix[q + 2]; ix[q + 2] = tt2; }
      g.setIndex(ix); return g;
    };
    return out;
  }
  root.ScapulaShape = { create: create, names: NAMES, refHeight: 328.5, refCenter: [CX, CY] };
})(window);
