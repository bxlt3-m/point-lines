import { startViewer } from '../../shared/kits/tulip/viewer.js';
import * as tulip from './tulip.js';

window.__tulip = startViewer({ canvas: document.getElementById('gl'), build: tulip.build, view: tulip.config.view, seed: tulip.config.seed }); // debug hook
