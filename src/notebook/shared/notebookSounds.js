import { NOTEBOOK_SOUNDS } from "../constants";

// One preloaded <audio> per sound. Playing clones it, so overlapping plays stack
// (several riffling sheets each get their own flip) instead of restarting one sound.
const loadedSounds = {};

const loadSound = (soundName) => {
  if (!loadedSounds[soundName]) {
    const { source, volume } = NOTEBOOK_SOUNDS[soundName];
    const audioElement = new Audio(source);
    audioElement.preload = "auto";
    audioElement.volume = volume;
    loadedSounds[soundName] = audioElement;
  }
  return loadedSounds[soundName];
};

/** Plays a sound from NOTEBOOK_SOUNDS ("pageFlip" or "coverClose") on top of any already playing. */
export function playNotebookSound(soundName) {
  const template = loadSound(soundName);
  const soundCopy = template.cloneNode();
  soundCopy.volume = template.volume; // volume isn't an attribute, so cloneNode drops it
  soundCopy.play().catch(() => {}); // the browser blocks sound until the visitor first interacts; nothing to do then
}

/** Starts loading every sound, so the first turn isn't silent while the file downloads. */
export function preloadNotebookSounds() {
  Object.keys(NOTEBOOK_SOUNDS).forEach(loadSound);
}
