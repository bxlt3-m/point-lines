import { startViewer } from '../../../shared/kits/garden/viewer.js';
import * as flower from './blue-spider-lily.js';

startViewer({ canvas: document.getElementById('gl'), flowers: [flower], initial: flower.key });
