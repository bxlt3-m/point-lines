import { startViewer } from '../../shared/kits/butterfly/viewer.js';
import * as lily from './lily.js';
import { createButterflies } from './butterflies.js';

window.__bfly = startViewer({ canvas: document.getElementById('gl'), buildScene: lily.build, createButterflies, view: lily.config.view, seed: lily.config.seed }); // debug hook
