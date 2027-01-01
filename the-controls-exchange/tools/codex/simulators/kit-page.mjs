// Builds niagara-kitcontrol-simulator.html.
import {buildWorkbenchPage} from './wb-page.mjs';

export const KIT_FILE='niagara-kitcontrol-simulator.html';
export const buildKitPage=({version})=>buildWorkbenchPage({version,file:KIT_FILE,id:'kit',styles:['kit.css'],
 about:'Practice Niagara 4 programming in your browser: 139 kitControl blocks, control points, alarm extensions and schedules on a live wire sheet, with priority levels, overrides, status flags and a Help page for every block.',
 scripts:['engine.js','kit-engine.js','kit-blocks.js','kit-plan.js','irm-icons.js','own-icons.js','kit-icons.js','irm-route.js','wb-core.js','kit-programs.js','kit-help.js','wb-side.js','wb-ui.js','kit-schedule.js','kit-views.js','kit-side.js','kit-ui.js']});
