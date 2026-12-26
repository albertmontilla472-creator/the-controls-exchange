// Builds honeywell-spyder-simulator.html.
import {buildWorkbenchPage} from './wb-page.mjs';

export const SPYDER_FILE='honeywell-spyder-simulator.html';
export const buildSpyderPage=({version})=>buildWorkbenchPage({version,file:SPYDER_FILE,title:'Honeywell Spyder Program Simulator',heading:'Honeywell Spyder program simulator',maker:'Honeywell',
 description:'Practice Honeywell Spyder programming in your browser: 57 function blocks and points on a wire sheet, 21 BACnet and Lon controller models, simulation and online debugging with forced values, and a Help page for every block. Free and independent.',
 scripts:['engine.js','spy-models.js','spy-blocks.js','irm-icons.js','spy-icons.js','irm-route.js','wb-core.js','spy-programs.js','spy-help.js','wb-side.js','wb-ui.js','spy-dialogs.js','spy-views.js','spy-side.js','spy-ui.js']});
