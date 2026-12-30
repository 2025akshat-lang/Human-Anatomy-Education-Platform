/* Minimal GLB (glTF 2.0 binary) reader for three.js r128. No loaders, no network.
   Supports: meshes with POSITION/NORMAL/COLOR_0/indices, node TRS or matrix, baseColorFactor, alphaMode, doubleSided, emissiveFactor.
   Returns {root: THREE.Group, meshes: [{name, mesh}]}. */
(function (global) {
  'use strict';
  var T = global.THREE;
  var DEC_URL = (document.currentScript && document.currentScript.src) ? new URL('./meshopt_decoder.module.js', document.currentScript.src).href : './organs/meshopt_decoder.module.js';
  var CT = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array };
  var NC = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };

  function parse(buf) {
    var dv = new DataView(buf);
    if (dv.getUint32(0, true) !== 0x46546c67) throw new Error('Not a GLB file');
    var off = 12, json = null, bin = null;
    while (off < buf.byteLength) {
      var len = dv.getUint32(off, true), type = dv.getUint32(off + 4, true);
      var chunk = buf.slice(off + 8, off + 8 + len);
      if (type === 0x4e4f534a) json = JSON.parse(new TextDecoder().decode(chunk));
      else if (type === 0x004e4942 && !bin) bin = chunk;
      off += 8 + len;
    }
    if (!json || !bin) throw new Error('GLB has no JSON or BIN chunk');
    var decCache = {};
    function viewBuf(bvi) {
      if (decCache[bvi]) return decCache[bvi];
      var bv = json.bufferViews[bvi];
      var ext = bv.extensions && bv.extensions.EXT_meshopt_compression;
      if (!ext) { var u = new Uint8Array(bin, bv.byteOffset || 0, bv.byteLength); decCache[bvi] = u; return u; }
      var dec = global.MeshoptDecoder;
      if (!dec || !dec.supported) throw new Error('MeshoptDecoder not ready');
      var src = new Uint8Array(bin, ext.byteOffset || 0, ext.byteLength);
      var out = new Uint8Array(ext.count * ext.byteStride);
      dec.decodeGltfBuffer(out, ext.count, ext.byteStride, src, ext.mode, ext.filter);
      decCache[bvi] = out;
      return out;
    }

    function accessor(i) {
      var a = json.accessors[i], bv = json.bufferViews[a.bufferView], vb = viewBuf(a.bufferView);
      var Arr = CT[a.componentType], n = NC[a.type], bytes = Arr.BYTES_PER_ELEMENT;
      var start = a.byteOffset || 0, stride = bv.byteStride || 0;
      if (!stride || stride === n * bytes) return new Arr(vb.slice(start, start + a.count * n * bytes).buffer);
      var out = new Arr(a.count * n), src = new DataView(vb.buffer, vb.byteOffset, vb.byteLength);
      for (var k = 0; k < a.count; k++) for (var c = 0; c < n; c++) {
        var p = start + k * stride + c * bytes, v;
        switch (a.componentType) { case 5126: v = src.getFloat32(p, true); break; case 5125: v = src.getUint32(p, true); break; case 5123: v = src.getUint16(p, true); break; case 5122: v = src.getInt16(p, true); break; case 5121: v = src.getUint8(p); break; default: v = src.getInt8(p); }
        out[k * n + c] = v;
      }
      return out;
    }

    /* KHR_mesh_quantization: r128 returns the raw integers from getX/applyMatrix4/bounding boxes, so turn normalized integer data into plain floats here. */
    function floats(arr, acc) {
      if (!acc.normalized || arr instanceof Float32Array) return arr;
      var d = arr instanceof Int16Array ? 32767 : arr instanceof Int8Array ? 127 : arr instanceof Uint16Array ? 65535 : 255, lo = (arr instanceof Int16Array || arr instanceof Int8Array) ? -1 : 0;
      var o = new Float32Array(arr.length);
      for (var i = 0; i < arr.length; i++) o[i] = Math.max(lo, arr[i] / d);
      return o;
    }

    function material(i, hasColor) {
      var m = (i != null && json.materials && json.materials[i]) || {}, pbr = m.pbrMetallicRoughness || {}, bc = pbr.baseColorFactor || [1, 1, 1, 1];
      var o = { color: new T.Color(bc[0], bc[1], bc[2]), roughness: pbr.roughnessFactor == null ? 0.8 : pbr.roughnessFactor, metalness: pbr.metallicFactor || 0, side: m.doubleSided ? T.DoubleSide : T.FrontSide, vertexColors: hasColor ? T.VertexColors : T.NoColors };
      var mat = new T.MeshStandardMaterial(o);
      /* glTF colours are linear; r128 renders without output encoding here, so keep the same numbers as the source viewers show */
      if (m.emissiveFactor) mat.emissive = new T.Color(m.emissiveFactor[0], m.emissiveFactor[1], m.emissiveFactor[2]);
      if (m.alphaMode === 'BLEND' || bc[3] < 1) { mat.transparent = true; mat.opacity = bc[3]; mat.depthWrite = bc[3] > 0.95; }
      mat.userData = { baseOpacity: bc[3], name: m.name || '' };
      return mat;
    }

    function meshObj(mi, name) {
      var me = json.meshes[mi], g = new T.Group();
      me.primitives.forEach(function (p) {
        if (p.mode != null && p.mode !== 4) return;
        var geo = new T.BufferGeometry(), at = p.attributes;
        geo.setAttribute('position', new T.BufferAttribute(floats(accessor(at.POSITION), json.accessors[at.POSITION]), 3));
        if (at.NORMAL != null) geo.setAttribute('normal', new T.BufferAttribute(floats(accessor(at.NORMAL), json.accessors[at.NORMAL]), 3));
        var hasColor = at.COLOR_0 != null;
        if (hasColor) {
          var c = accessor(at.COLOR_0), n = json.accessors[at.COLOR_0].type === 'VEC4' ? 4 : 3, rgb = new Float32Array(c.length / n * 3);
          var scale = c instanceof Float32Array ? 1 : (c instanceof Uint8Array ? 255 : 65535);
          for (var k = 0; k < rgb.length / 3; k++) { rgb[k * 3] = c[k * n] / scale; rgb[k * 3 + 1] = c[k * n + 1] / scale; rgb[k * 3 + 2] = c[k * n + 2] / scale; }
          geo.setAttribute('color', new T.BufferAttribute(rgb, 3));
        }
        if (p.indices != null) geo.setIndex(new T.BufferAttribute(accessor(p.indices), 1));
        if (at.NORMAL == null) geo.computeVertexNormals();
        var mesh = new T.Mesh(geo, material(p.material, hasColor));
        mesh.name = name || me.name || '';
        g.add(mesh);
      });
      return g;
    }

    var root = new T.Group(), list = [];
    function walk(ni, parent) {
      var n = json.nodes[ni], o;
      if (n.mesh != null) o = meshObj(n.mesh, n.name); else o = new T.Group();
      o.name = n.name || o.name || '';
      if (n.matrix) { var m = new T.Matrix4().fromArray(n.matrix); m.decompose(o.position, o.quaternion, o.scale); }
      else {
        if (n.translation) o.position.fromArray(n.translation);
        if (n.rotation) o.quaternion.fromArray(n.rotation);
        if (n.scale) o.scale.fromArray(n.scale);
      }
      parent.add(o);
      if (n.mesh != null) o.children.forEach(function (c) { if (c.isMesh) list.push({ name: o.name, mesh: c }); });
      (n.children || []).forEach(function (c) { walk(c, o); });
    }
    var sc = json.scenes[json.scene || 0];
    sc.nodes.forEach(function (ni) { walk(ni, root); });
    return { root: root, meshes: list, json: json };
  }

  function ensureDec() {
    if (global.MeshoptDecoder) return global.MeshoptDecoder.ready;
    return import(DEC_URL).then(function (m) { global.MeshoptDecoder = m.MeshoptDecoder; return m.MeshoptDecoder.ready; });
  }
  function load(url) {
    return Promise.all([ensureDec(), fetch(url).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status + ' for ' + url); return r.arrayBuffer(); })]).then(function (res) { return parse(res[1]); });
  }
  global.GLBLite = { parse: parse, load: load };
})(window);
