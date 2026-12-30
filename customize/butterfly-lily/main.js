import { mountCustomize } from '../../shared/customize/app.js';
import * as flower from '../../butterfly-lily/js/flower.js';
import { startViewer } from '../../shared/kits/butterfly/viewer.js';
import tpl from './standalone.tpl.js';
import meta from './meta.js';

mountCustomize({ flower, tpl, startViewer, tips: meta.tips });
