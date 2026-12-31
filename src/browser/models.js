import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

// Everything is fetched together, so waiting takes only as long as the slowest file.
export async function loadModels(models) {
  const loader = new GLTFLoader();
  const files = models.flatMap((model) => Object.entries(model.files));
  const meshes = await Promise.all(files.map(([name, file]) => loadMesh(loader, name, file)));
  return Object.fromEntries(files.map(([name], i) => [name, meshes[i]]));
}

async function loadMesh(loader, name, file) {
  try {
    const { scene } = await loader.loadAsync(file);
    // Each of our files holds one mesh and nothing else.
    const [mesh] = scene.children;
    // The loader only logs a broken picture, which would leave him plain white.
    if (name === 'raccoon' && !mesh.material.map) throw new Error('His picture is missing.');
    return mesh;
  } catch (cause) {
    // The loader's own errors do not always name the file.
    throw new Error(`Could not load ${file}`, { cause });
  }
}
