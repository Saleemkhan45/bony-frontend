/**
 * Two one-shot signals shared by the loader and the 3D scene:
 * the scene says when its first frame is ready, the loader says when it has lifted.
 */
function createSignal() {
  let resolve;
  const promise = new Promise((done) => {
    resolve = done;
  });
  return { promise, resolve };
}

let sceneReady = createSignal();
let introDone = createSignal();

export const markSceneReady = () => sceneReady.resolve();
export const whenSceneReady = () => sceneReady.promise;
export const markIntroDone = () => introDone.resolve();
export const whenIntroDone = () => introDone.promise;

/** Called when the home page mounts again (e.g. after visiting another page). */
export function resetIntroGate() {
  sceneReady = createSignal();
  introDone = createSignal();
}
