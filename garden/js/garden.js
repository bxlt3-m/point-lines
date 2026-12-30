import { startViewer } from '../../shared/kits/garden/viewer.js';
import { flowers } from './flowers.js';

window.__garden = startViewer({ canvas: document.getElementById('gl'), flowers, initial: flowers[0].key }); // debug hook: __garden.show(key)

// The Customize button follows the flower on screen. The bouquet has no customize page.
const link = document.getElementById('customize'), nav = document.getElementById('ui');
const FOLDERS = { lily: 'lily', rose: 'rose', spider: 'spider-lily', bluespider: 'blue-spider-lily', sunflower: 'sunflower', lavender: 'lavender', hydrangea: 'hydrangea' };
function followFlower() {
  const folder = FOLDERS[nav.querySelector('.pill.active')?.dataset.flower];
  link.hidden = !folder;
  if (folder) link.href = `../customize/${folder}/`;
}
new MutationObserver(followFlower).observe(nav, { subtree: true, attributes: true, attributeFilter: ['class'] });
followFlower();
