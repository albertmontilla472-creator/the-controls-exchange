// The icons of the site inside the simulators with a Niagara Nav tree (IRM, Spyder, KitControl): their rule and their places in the sheets.
import {ICON_ART,ICON_ASSETS} from '../icons.mjs';
export const OWN_ICONS_CSS='/* An icon of the site is 18 pixels wide and takes the room of 15, so that the names stay in line. */\nsvg.ic.own{width:18px;height:18px;margin:-1.5px;overflow:hidden}\n';
export function withOwnIcons(script){
 const places=['station','config','drivers','alarm','schedule'].map(name=>{
  const at=/x="(-[\d.]+)" y="(-[\d.]+)"/.exec(ICON_ART[name]);if(!at||!ICON_ASSETS['icons/icon-'+name+'.webp'])throw Error('A simulator needs icons/icon-'+name+'.webp, see site-guide 7aa');
  return name+':'+(Math.floor(-at[1]/17)+11*Math.floor(-at[2]/17));});
 if(script.split('/* places */').length!==2)throw Error('own-icons.js has lost its mark for the places');return script.replace('/* places */',places.join(','));
}
