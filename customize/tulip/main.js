import { mountCustomize } from '../../shared/customize/app.js';
import * as flower from '../../tulip/js/tulip.js';
import { startViewer } from '../../shared/kits/tulip/viewer.js';
import tpl from './standalone.tpl.js';
import meta from './meta.js';

mountCustomize({ flower, tpl, startViewer, tips: meta.tips });
