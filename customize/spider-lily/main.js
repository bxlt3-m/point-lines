import { mountCustomize } from '../../shared/customize/app.js';
import * as flower from '../../garden/flowers/spider-lily/spider-lily.js';
import { startViewer } from '../../shared/kits/garden/viewer.js';
import tpl from './standalone.tpl.js';
import meta from './meta.js';

mountCustomize({ flower, tpl, startViewer, tips: meta.tips });
