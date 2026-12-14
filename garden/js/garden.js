import { startViewer } from '../../shared/kits/garden/viewer.js';
import { flowers } from './flowers.js';

window.__garden = startViewer({ canvas: document.getElementById('gl'), flowers, initial: flowers[0].key }); // debug hook: __garden.show(key)
