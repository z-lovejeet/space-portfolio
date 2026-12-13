import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/** Attribute layout key: meshes can only be merged when their vertex layouts match. */
function layoutKey(geo: THREE.BufferGeometry): string {
  const attrs = Object.keys(geo.attributes)
    .sort()
    .map((name) => {
      const a = geo.getAttribute(name) as THREE.BufferAttribute;
      return `${name}:${a.itemSize}:${a.normalized ? 1 : 0}:${(a.array as ArrayLike<number>).constructor.name}`;
    });
  return attrs.join('|');
}

/** Merging needs a consistent layout: interleaved → plain, and every bucket indexed. */
function prepare(geo: THREE.BufferGeometry, matrix: THREE.Matrix4): THREE.BufferGeometry {
  let g = geo.clone();
  for (const name of Object.keys(g.attributes)) {
    const attr = g.getAttribute(name);
    if ((attr as THREE.InterleavedBufferAttribute).isInterleavedBufferAttribute) {
      g.setAttribute(name, (attr as THREE.InterleavedBufferAttribute).clone());
    }
  }
  g.morphAttributes = {};
  if (!g.index) {
    const count = g.getAttribute('position').count;
    const index = count > 65535 ? new Uint32Array(count) : new Uint16Array(count);
    for (let i = 0; i < count; i++) index[i] = i;
    g.setIndex(new THREE.BufferAttribute(index, 1));
  }
  g = g.applyMatrix4(matrix);
  return g;
}

export type MergedModel = {
  /** A fresh group holding one mesh per (material × vertex layout). */
  group: THREE.Group;
  /** Geometries created here; dispose them on unmount (the source model is untouched). */
  dispose: () => void;
  drawCallsBefore: number;
  drawCallsAfter: number;
};

/**
 * Bakes every mesh's transform into its vertices and merges meshes that share a
 * material, turning e.g. the 131-part ISS model into ~28 draw calls.
 * Multi-material meshes are kept as-is. The input object is not modified, so a
 * cached GLTF scene stays reusable.
 */
export function mergeByMaterial(source: THREE.Object3D): MergedModel {
  source.updateMatrixWorld(true);
  const rootInverse = new THREE.Matrix4().copy(source.matrixWorld).invert();

  const buckets = new Map<string, { material: THREE.Material; geometries: THREE.BufferGeometry[] }>();
  const passthrough: THREE.Mesh[] = [];
  const created: THREE.BufferGeometry[] = [];
  let drawCallsBefore = 0;

  source.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh || !mesh.visible) return;
    const local = new THREE.Matrix4().multiplyMatrices(rootInverse, mesh.matrixWorld);

    if (Array.isArray(mesh.material)) {
      drawCallsBefore += Math.max(1, mesh.geometry.groups.length);
      const copy = new THREE.Mesh(mesh.geometry, mesh.material);
      copy.applyMatrix4(local);
      passthrough.push(copy);
      return;
    }

    drawCallsBefore += 1;
    const key = `${mesh.material.uuid}#${layoutKey(mesh.geometry)}`;
    let bucket = buckets.get(key);
    if (!bucket) {
      bucket = { material: mesh.material, geometries: [] };
      buckets.set(key, bucket);
    }
    bucket.geometries.push(prepare(mesh.geometry, local));
  });

  const group = new THREE.Group();
  for (const { material, geometries } of buckets.values()) {
    let merged: THREE.BufferGeometry | null = null;
    try {
      merged = geometries.length === 1 ? geometries[0] : mergeGeometries(geometries, false);
    } catch {
      merged = null;
    }
    if (merged) {
      if (merged !== geometries[0]) geometries.forEach((g) => g.dispose());
      merged.computeBoundingSphere();
      merged.computeBoundingBox();
      created.push(merged);
      group.add(new THREE.Mesh(merged, material));
    } else {
      // Layouts that refuse to merge stay separate; correctness over draw calls.
      geometries.forEach((g) => {
        created.push(g);
        group.add(new THREE.Mesh(g, material));
      });
    }
  }
  passthrough.forEach((m) => group.add(m));

  return {
    group,
    dispose: () => created.forEach((g) => g.dispose()),
    drawCallsBefore,
    drawCallsAfter: group.children.reduce((n, c) => {
      const m = c as THREE.Mesh;
      return n + (Array.isArray(m.material) ? Math.max(1, m.geometry.groups.length) : 1);
    }, 0),
  };
}
