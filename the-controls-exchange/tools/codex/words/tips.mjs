// Edition 6.75: technical words that explain themselves on a tap. One list for the 3D trainers (index.html), the troubleshooting guide and the sequence reader.
import {WORDS} from './words.mjs';
import {wordId,units} from './words-page.mjs';
// [what the text says, word of the dictionary, how many of its first sentences]. The first bracket is an article that must stand before the word but gets no line.
const LIST=[
 ["()(energy wheels?)","Energy wheel",2],
 ["()(setpoints?)","SP",1],
 ["(the |a |its |this |room |heat )(load)","Load",1],
 ["()(actuators?)","Actuator",2],
 ["(unit |has |one is |stays )(lock(?:ed|s)? out)","Lockout",2, "loto"],
 ["()(lock(?:ed|s)? (?:[a-z]+ ){0,3}out)","LOTO",2],
 ["()(BBMDs?)","BBMD",2],
 ["()(broadcasts?)","Broadcast",1],
 ["()(routers?)","Router",1],
 ["(mask or its |default )(gateway)","Default gateway",2, "gateway"],
 ["()(gateways?)","Gateway",1],
 ["()(token)","Token",2],
 ["()(relay coils?)","Relay coil",2, "coil"],
 ["()(relays?)","Relay",1],
 ["()(hunt(?:s|ing)?)","Hunting",2],
 ["()(proof)","Proof",1],
 ["()(gain)","Gain",2],
 ["()(integral)","Integral",1],
 ["()(wet bulb)","WB",2],
 ["()(BACnet)","BACnet",1],
 ["()(MS/TP)","MS/TP",2],
 ["()(condensing boilers?)","Condensing boiler",2],
 ["()(expansion tank)","Expansion tank",2],
 ["()(delta T)","Delta T",1],
 ["()(freezestat)","Freezestat",2],
 ["()(dry contact)","Dry contact",2],
 ["()(triacs?)","Triac",1],
 ["()(device instance)","Device instance",2],
 ["()(Max Master)","Max Master",2],
 ["()(RS-485)","RS-485",2],
 ["()(economizers?)","ECON",1],
 ["()(static pressure)","DSP",2],
 ["()(differential pressure)","DP",1],
 ["()(thermistors?)","Thermistor",2],
 ["()(three-way valves?)","Three-way valve",2],
 ["(the |a |its |each )(drives?)","VFD",2],
 ["(the |a )(status)","STS",1],
 ["(the |a )(command)","Command",2],
 ["()(psi)","psi",1],
 ["()(Hz)","Hz",2],
 ["()(gpm)","GPM",1],
 ["()(cfm)","CFM",1],
 ["()(polling)","Polling",2],
 ["()(plenum)","Plenum",1],
 ["()(glycol)","Glycol",2],
 ["()(deadband)","Deadband",2],
 ["()(interlocks?)","Interlock",2],
 ["()(modulat(?:e|es|ing))","Modulate",1],
 ["()(priority array)","Priority array",2],
 ["()(subnet masks?)","Subnet mask",1],
 ["()(DHCP)","DHCP",2],
 ["()(VLANs?)","VLAN",1],
 ["()(firewalls?)","Firewall",2],
 ["()(end switch(?:es)?)","End switch",2],
 ["()(lead and lag)","Lead and lag",2],
 ["()(chillers?)","CH",1],
 ["()(condenser water)","CW",1],
 ["()(VAV box(?:es)?)","VAV",2],
 ["()(fan coils?(?: units?)?)","FCU",1],
 ["()(air handlers?)","AHU",1],
 ["()(energy recovery ventilators?)","ERV",2],
 ["(fan )?(coils?(?! with the power off))","Coil",2],
 ["()(compressors?)","Compressor",1],
 ["()(dampers?)","Damper",1],
 ["()(diffusers?)","Diffuser",2],
 ["()(refrigerant)","Refrigerant",2],
 ["(never )(bypass)","Bypassed safety",2, "bypass"],
 ["()(bypass)","Bypass",2],
 ["()(condensers?(?! water))","Condenser",2],
 ["()(evaporators?)","Evaporator",2],
 ["()(flue)","Flue",1],
 ["()(strainers?)","Strainer",2],
 ["(the |a )(trends?)","Trend",1],
 ["()(trips?|tripped)","Trip",2],
 ["(the )(shield)","Shield",2],
 ["()(BAS)","BAS",1],
];
const by=new Map(WORDS.map(w=>[w[0],w]));
export const WORD_TIPS=LIST.map(([find,short,n,root])=>{const w=by.get(short);if(!w)throw new Error('Explained words: '+short+' is not in the BAS words');return [find,wordId(short),short==='SP'?'Setpoint':w[1]&&/^[A-Z][a-z]{4,}/.test(short)?short+' ('+w[1][0].toLowerCase()+w[1].slice(1)+')':w[1]||short,units(w[2].split(/(?<=[.]) /).slice(0,n).join(' ')),...(root?[root]:[])];});
const TIP_RULES=WORD_TIPS.map(([find,id,,,root])=>({id,root:root||id,find:new RegExp('(^|[^\\w-])'+find+'(?![\\w-])','gi')}));
const firstWord=(t,text)=>{for(const m of text.matchAll(t.find))if(!/^fan $/i.test(m[2]||''))return m;return null;};
// Marks each word once per card, at most `left` of them, and never the word that the title itself names. `swap` gives a word its other meaning: in a panel a coil belongs to a relay.
export const withWords=(title='',swap={},left=5)=>{const seen=new Set(TIP_RULES.filter(t=>firstWord(t,title)).map(t=>t.root));return html=>{for(const t of TIP_RULES){if(!left)break;if(seen.has(t.root))continue;let hit=false;html=html.split(/(<span[^]*?<\/span>|<[^>]*>)/).map(piece=>{const m=hit||piece[0]==='<'?null:firstWord(t,piece);if(!m)return piece;hit=true;return piece.slice(0,m.index)+m[1]+(m[2]||'')+`<span class="word-tip" role="button" tabindex="0" title="What does it mean?" data-word="${swap[t.id]||t.id}" aria-expanded="false">${m[3]}</span>`+piece.slice(m.index+m[0].length);}).join('');if(hit){seen.add(t.root);left--;}}return html;};};
export const usedTips=html=>{const ids=new Set([...html.matchAll(/data-word="([^"]+)"/g)].map(m=>m[1]));return Object.fromEntries(WORD_TIPS.filter(t=>ids.has(t[1])).map(([,id,name,text])=>[id,[name,text]]));};
export const TIPS_CSS=`
.word-tip{text-decoration:underline dotted;text-decoration-thickness:1px;text-underline-offset:3px;cursor:help}
.word-tip:hover,.word-tip[aria-expanded=true]{text-decoration-style:solid}
.word-tip:focus-visible{outline:2px solid currentColor;outline-offset:2px;border-radius:2px}
.word-said{margin:7px 0 12px!important;padding:8px 11px;border-radius:4px;background:#eef1f4;font-size:13px;line-height:1.45}
.word-said strong{display:block}
.word-said a{white-space:nowrap}
@media print{.word-tip{text-decoration:none}.word-said{display:none}}
`;
export const TIPS_JS=String.raw`// One meaning is open at a time. Escape closes it before it closes anything else.
function closeWords(){const word=document.querySelector('.word-tip[aria-expanded=true]'),said=document.querySelector('.word-said'),seen=said&&said.offsetParent;word?.setAttribute('aria-expanded','false');said?.remove();return seen?word:null;}
document.addEventListener('keydown',event=>{if((event.key==='Enter'||event.key===' ')&&event.target.matches?.('.word-tip')){event.preventDefault();event.target.click();}});
document.addEventListener('keydown',event=>{if(event.key!=='Escape')return;const word=closeWords();if(word){event.preventDefault();event.stopPropagation();word.focus({preventScroll:true});}},true);
document.addEventListener('click',event=>{const word=event.target.closest?.('.word-tip');if(!word)return;const open=word.getAttribute('aria-expanded')==='true',line=word.closest('p');closeWords();if(open)return;const [name,text]=Tips[word.dataset.word],said=document.createElement('p'),strong=document.createElement('strong'),link=document.createElement('a');said.className='word-said';said.setAttribute('role','status');strong.textContent=name;link.href='bas-words.html#'+word.dataset.word;link.textContent='All BAS words';word.setAttribute('aria-expanded','true');line.after(said);said.append(strong,' '+text+' ',link);});
`;
