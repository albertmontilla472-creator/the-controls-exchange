// Public-safe export: owner-specific private archive identity is omitted.
import {createHash} from 'node:crypto';
import {ICON_ASSETS,validateIconAsset} from './icons.mjs';
import {SHARE_CARD,validateShareCard} from './share-card.mjs';
import {assertResourceReportUrl} from './resource-report.mjs';

// Reviewed against the published v3.1 link inventory. New hosts require review;
// neither a suffix match nor a host found in newly imported content approves it.
export const APPROVED_HOSTS=Object.freeze([
 // Controls news (edition 6.68), terms read December 29, 2026: they say nothing against links
 'www.lynxspring.com',
 // Security notices in Controls news (edition 6.45), reviewed December 28, 2026
 'www.cisa.gov',
 // Tables behind the field calculators (edition 6.43), reviewed December 28, 2026
 'cdn.automationdirect.com','www.epluse.com','hyperphysics.gsu.edu',
 // Projects and service, Hands-on labs (edition 6.12): universities, public offices and a free textbook, reviewed December 27, 2026.
 'facilities.uw.edu',
 'facilities.wsu.edu',
 'orf.od.nih.gov',
 'pdc.ufl.edu',
 'workforce.libretexts.org',
 'www.cfm.va.gov',
 'www.fm.virginia.edu',
 'www.sbse.org',
 // Networks and cybersecurity (edition 6.11): public offices, BACnet makers, Wireshark and trade magazines, reviewed December 27, 2026.
 'assets.new.siemens.com',
 'bacnet.sourceforge.net',
 'csrc.nist.gov',
 'wiki.wireshark.org',
 'www.aaon.com',
  'www.mncee.org',
 'www.automatedbuildings.com',
 'www.beckhoff.com',
 'www.buildings.com',
 'www.energy.gov',
 'www.gsa.gov',
 'www.osti.gov',
 // HVAC control sequences (edition 6.10): national laboratories, universities, public offices and trade magazines, reviewed December 27, 2026.
 'cfm.va.gov',
 'education.wbdg.org',
 'facilities.duke.edu',
 'nvlpubs.nist.gov',
 'online2.ogs.ny.gov',
 'www.achrnews.com',
 'www.architects.uga.edu',
 'www.csemag.com',
 'www.kutztown.edu',
 'www.pnnl.gov',
 'www.smu.edu',
 'www.uvm.edu',
 'www.wbdg.org',
 // Panel and field wiring lessons (edition 6.6): college labs, a podcast transcript and makers' guides, reviewed December 27, 2026.
 'www.waketech.edu',
 'podcast.smartbuildingsacademy.com',
 'blog.functionaldevices.com',
 'www.functionaldevices.com',
 'www.fluke.com',
 // Makers' own sites for wall modules and I/O modules (edition 6.5), reviewed December 27, 2026.
 'deltacontrols.com',
 'www.deltacontrols.de',
 'ismacontrolli.com',
 'www.automatedlogic.com',
 // Public PPCL introduction of a college instructor (edition 5.78): linked from the Help of the PPCL simulator, reviewed December 26, 2026.
 'www.quia.com',
 // Carrier document library and Automated Logic educator site (edition 5.73): sources of the Snap simulator Help, reviewed December 26, 2026.
 'www.shareddocs.com',
 'eikonforeducators.automatedlogic.com',
 // Schneider Electric document portal (edition 5.68): Andover Continuum xP data sheet, reviewed December 23, 2026.
 'iportal.se.com',
 // Distech Controls documentation center (edition 5.66): Allure and ECLYPSE I/O documents, reviewed December 22, 2026.
 'docs.distech-controls.com',
 // BAS coming up weekly update (edition 5.62): Controls-Con, ACREX India and SMA Building event pages, reviewed December 14, 2026.
 'www.controlscon.com',
 'acrex.in',
 'secutech.tw.messefrankfurt.com',
 // ASHRAE folder (edition 5.57): public Guideline 36 report, Berkeley Lab OpenBuildingControl and open223 docs, reviewed December 13, 2026.
 'www.energy.ca.gov',
 'obc.lbl.gov',
 'docs.open223.info',
 // US brand folders (edition 5.58): Schneider Electric downloads and WebHelp, Siemens public document hosts, Trane's public literature library and KMC's site, reviewed December 13, 2026.
 'www.se.com',
 'download.se.com',
 'cache.industry.siemens.com',
 'cert-portal.siemens.com',
 'sid.siemens.com',
 'elibrary.tranetechnologies.com',
 'kmccontrols.com',
 'www.kmccontrols.com',
 // Carrier i-Vu section (edition 5.57): Carrier product pages and the public guide PDFs they link, reviewed December 13, 2026.
 'brandportal.carrier.com',
 'www.carrier.com',
 // BAS coming up weekly update (edition 5.55): Light + Intelligent Building NA, Smart Buildings Show and Smart Building Expo pages, reviewed December 7, 2026.
 'lightintelligentbuildingna.us.messefrankfurt.com',
 'www.smartbuildingsshow.com',
 'smartbuildingexpo.it',
 // BAS coming up weekly update (edition 5.54): Nexus Labs, KNX Association and IBS event pages, reviewed December 5, 2026.
 'nexuslabs.online',
 'attend.siemens.com',
 'ibs-event-middle-east.com',
 'guangzhou-electrical-building-technology.hk.messefrankfurt.com',
 'knx.org',
 'www.salon-ibs.com',
 // OPC UA folder (edition 5.52): OPC Foundation site and newsletter, Prosys OPC homepage and manual, reviewed November 28, 2026.
 'opcfoundation.org',
 'opcconnect.opcfoundation.org',
 'downloads.prosysopc.com',
 'prosysopc.com',
 // Forest Rock knowledge base (Niagara Network version rule), reviewed November 27, 2026.
 'docs.forestrock.co.uk',
 // BAS coming up (edition 5.48): official event and webinar pages, reviewed November 27, 2026.
 'www.trane.com',
 'www.realcomm.com',
 'www.bigmarker.com',
 'events.jci.com',
 'light-middle-east.ae.messefrankfurt.com',
 'www.ashrae.org',
 'www.ahrexpo.com',
 'ahr27.mapyourshow.com',
 'ish.messefrankfurt.com',
 'www.mcee.ca',
 'www.cxenergy.com',
 'www.haystackconnect.org',
 'www.ahrexpomexico.com',
 // EnOcean's LON wiki and Echelon document archive, METZ CONNECT's U10 page and ABB's technical library, reviewed November 23, 2026.
 'enoceanwiki.atlassian.net',
 'downloads.echelon.com',
 'www.metz-connect.com',
 'library.e.abb.com',
 // Official CODESYS online help and the PLCopen standards organization, reviewed November 14, 2026.
 'content.helpme-codesys.com',
 'www.plcopen.org',
 // Honeywell's official press releases and product-security bulletins (incl. Tridium), reviewed November 14, 2026.
 'www.honeywell.com',
 // LumenRadio's own W-BACnet documentation, reviewed November 3, 2026.
 'lumenradio.com',
 // Original protocol learning and publisher homepages reviewed November 3, 2026.
 // Milesight's own support domains, Enless, The Things publishers and Tyrrell.
 'enless-wireless.com',
 'milesight-iot.freshdesk.com',
 'www.thethingsnetwork.org',
 'support.milesight-iot.com',
 'resource.milesight.com',
 'tyrrellproducts.com',
 'www.thethingsindustries.com',
 'www.milesight.com',
 // Original protocol-owner/manufacturer documentation and credited video owners.
 'www.ccontrols.com',
 'www.modbus.org',
 'www.loytec.com',
 'www.lonmark.org',
 'support.enocean.com',
 'assetlibrary.msasafety.com',
 's4integrationsolutions.com',
 'www.realpars.com',
 // Original VYKON/Tridium data sheet, SBC vendor-hosted legacy guide, Innon KB
 // and Travis Hall’s original public BAS Briefing article, reviewed October 30, 2026.
 'www.vykon.com',
 'sbc-support.com',
 'know.innon.com',
 'basbriefing.substack.com',
 // Original BMS Parts worked article and public Periscope product documentation.
 'building-controls.atlassian.net',
 'bacnet.org',
 'buildings.honeywell.com',
 'docs.github.com',
 'docs.johnsoncontrols.com',
 'github.com',
 'guides.smartbuildingsacademy.com',
 // Official iSMA CONTROLLI public manuals/KB, reviewed for platform-only examples.
 'icdocs.ismacontrolli.com',
 'mosquitto.org',
 'nodered.org',
 'pages1.tridium.com',
 'prod-edam.honeywell.com',
 'share.vidyard.com',
 'sourceforge.net',
 'systemcontroltech.net',
 'www.arduino.cc',
 'www.broudyprecision.com',
 'www.distech-controls.com',
 'www.johnsoncontrols.com',
 'www.instagram.com',
 'www.linkedin.com',
 'www.smartbuildingsacademy.com',
 'www.stromquist.com',
 'www.tridium.com',
 'www.wireshark.org',
 'www.youtube.com',
 'www.rit.edu','files.climatemaster.com','www.waterfurnace.com','www.addison-hvac.com','www.ctrlspecbuilder.com','www.etcconnect.com','lit.stromquist.com','hbtmkto.honeywell.com','www.jacksoncontrol.com','ilovebms.com','episensor.com'
]);
const approvedHosts=new Set(APPROVED_HOSTS);
const resourceId=/^[A-Z][0-9]{2,4}$/;
const slugId=/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
const newsId=/^NEWS-[A-Z0-9]+(?:-[A-Z0-9]+)*$/;
const eventId=/^EV-[A-Z0-9]+(?:-[A-Z0-9]+)*$/,isoDate=/^\d{4}-\d{2}-\d{2}$/;
const reservedIds=new Set(['constructor','prototype','__proto__']);
// Connection-type folders inside each protocol family (Albert, November 3, 2026).
const PROTOCOL_SECTIONS=Object.freeze(['wireless-lorawan','wireless-lora-radio','wireless-lumenradio','bacnet-general','bacnet-ip','bacnet-mstp','modbus-general','modbus-tcp','modbus-rtu','lon-general','lon-ft10','lon-ip852']);

export function normalizeLf(value){
 if(typeof value!=='string')throw new TypeError('Expected text');
 return value.replace(/\r\n?/g,'\n');
}

export function safeExternalUrl(value){
 if(typeof value!=='string'||!/^https:\/\//i.test(value)||/[\s\u0000-\u001f\u007f-\u009f\\]/u.test(value))throw new Error('External links must be absolute HTTPS URLs without whitespace, controls or backslashes');
 let url;
 try{url=new URL(value);}catch{throw new Error('Invalid external URL');}
 const authority=value.slice(value.indexOf('://')+3).split(/[/?#]/,1)[0];
 if(url.protocol!=='https:'||url.username||url.password||authority.includes('@')||(url.port&&url.port!=='443'))throw new Error('External URL credentials or nonstandard ports are not allowed');
 if(!approvedHosts.has(url.hostname))throw new Error('External URL host needs explicit review: '+url.hostname);
 return url.href;
}

function array(value,label){
 if(!Array.isArray(value))throw new Error('Expected array: '+label);
 return value;
}
function record(value,label){
 if(!value||typeof value!=='object'||Array.isArray(value))throw new Error('Expected object: '+label);
 return value;
}
function identifier(value,pattern,label){
 if(typeof value!=='string'||value.length>100||reservedIds.has(value)||!pattern.test(value))throw new Error('Unsafe or invalid identifier: '+label);
 return value;
}
function uniqueId(value,pattern,seen,label){
 identifier(value,pattern,label);
 if(seen.has(value))throw new Error('Duplicate identifier: '+label);
 seen.add(value);
}
function external(value,label){
 try{return safeExternalUrl(value);}catch(error){throw new Error(label+': '+error.message);}
}
function linkTuple(value,label){
 if(!Array.isArray(value)||value.length!==2||typeof value[0]!=='string'||!value[0].trim())throw new Error('Invalid source link: '+label);
 external(value[1],label);
}

// This gate prevents unsafe content entering an ordinary update. It cannot
// protect a repository whose owner account or publishing credentials are stolen.
export function validatePublicData(data){
 record(data,'public data');
 if(data.collectionPages!==undefined){
  const collectionIds=new Set();
  for(const page of array(data.collectionPages,'collection pages')){
   record(page,'collection page');uniqueId(page.id,slugId,collectionIds,'collection page ID');
   if(page.file!==page.id+'.html'||!slugId.test(page.folder||'')||reservedIds.has(page.folder)||typeof page.title!=='string'||!page.title.trim())throw Error('Collection links must be named local HTML pages with valid folders and titles');
  }
 }
 const groups=new Set(),items=new Set(),retired=new Set();
 for(const [index,group]of array(data.groups,'groups').entries()){
  record(group,'group');uniqueId(group.id,slugId,groups,'groups.'+index+'.id');
  external(group.source,'groups.'+index+'.source');
 }
 const generations=new Set();
 for(const generation of array(data.niagaraGenerations,'niagaraGenerations')){
  record(generation,'Niagara generation');uniqueId(generation.id,slugId,generations,'Niagara generation');
  if(!['ax','n4','n5'].includes(generation.id)||generation.icon!=='niagara-'+generation.id||typeof generation.label!=='string'||!generation.label.trim()||typeof generation.description!=='string'||!generation.description.trim())throw Error('Invalid Niagara generation');
 }
 if(generations.size!==3)throw Error('AX, N4 and N5 generation folders are required');
 if(!groups.size)throw new Error('Public study groups cannot be empty');
 for(const [index,item]of array(data.items,'items').entries()){
  record(item,'item');uniqueId(item.id,resourceId,items,'items.'+index+'.id');
  if(item.track==='niagara'&&(!Array.isArray(item.niagaraVersions)||!item.niagaraVersions.length||new Set(item.niagaraVersions).size!==item.niagaraVersions.length||item.niagaraVersions.some(version=>!generations.has(version))))throw Error('Invalid Niagara generation membership: '+item.id);
  if(item.serviceModules!==undefined&&(!Array.isArray(item.serviceModules)||!item.serviceModules.length||new Set(item.serviceModules).size!==item.serviceModules.length||item.serviceModules.some(id=>!slugId.test(id)||reservedIds.has(id))))throw Error('Invalid station service module membership: '+item.id);
  if(item.protocols!==undefined&&(!Array.isArray(item.protocols)||!item.protocols.length||new Set(item.protocols).size!==item.protocols.length||item.protocols.some(protocol=>!['wireless','bacnet','modbus','lon','n2','opcua'].includes(protocol))))throw Error('Invalid communication protocol membership: '+item.id);
  // Edition 5.68: a resource that also appears in a module folder of its own or another brand (more brands since edition 6.5).
  if(item.moduleFolders!==undefined&&(!Array.isArray(item.moduleFolders)||!item.moduleFolders.length||new Set(item.moduleFolders).size!==item.moduleFolders.length||item.moduleFolders.some(id=>!['ciper-10','tool-siemens-i-o-modules-tx-i-o-modules','tool-schneider-wall-modules-se8000-room-controllers','tool-trane-i-o-modules-xm-expansion-modules','tool-kmc-wall-modules-ste-9000-netsensor','tool-kmc-i-o-modules-can-5900-expansion-modules','tool-delta-wall-modules-o3-sense-edge-and-hub','tool-delta-wall-modules-ezns-eznt-and-bacstat','tool-delta-i-o-modules-red5-and-entelibus-modules','tool-carrier-i-o-modules-open-i-o-expanders','tool-alc-wall-modules-zs-and-rs-pro-sensors','tool-alc-wall-modules-equipment-touch-and-system-touch','general-bas-projects-plans-and-specifications','general-bas-projects-point-names-and-lists','general-bas-projects-estimating-and-site-surveys','general-bas-projects-run-a-project','general-bas-projects-commissioning-and-checkout','general-bas-projects-troubleshooting','general-bas-projects-alarms-and-daily-operation','general-bas-projects-maintenance-and-energy','general-bas-projects-careers-and-training','general-bas-labs-build-your-own-trainer','general-bas-labs-inputs-and-outputs-labs','general-bas-labs-network-labs','general-bas-labs-logic-and-programming-labs','general-bas-networks-ip-networks','general-bas-networks-bacnet-on-ip-networks','general-bas-networks-protect-a-building-system','general-bas-networks-certificates-and-encryption','general-bas-networks-users-and-passwords','general-bas-networks-remote-access-and-vpn','general-bas-networks-servers-and-backups','general-bas-networks-find-network-faults','general-bas-sequences-zones-and-vav-boxes','general-bas-sequences-air-handlers','general-bas-sequences-economizers-and-outdoor-air','general-bas-sequences-resets-and-control-loops','general-bas-sequences-chilled-water-plants','general-bas-sequences-hot-water-plants','general-bas-sequences-schedules-and-energy-saving','general-bas-sequences-complete-sequences-to-read','general-bas-sequences-trends-and-testing','general-bas-wiring-control-drawings','general-bas-wiring-24-vac-power','general-bas-wiring-relays','general-bas-wiring-sensors-and-inputs','general-bas-wiring-outputs-and-actuators','general-bas-wiring-rs-485-and-ms-tp-wiring','general-bas-wiring-test-instruments'].includes(id))))throw Error('Invalid module folder membership: '+item.id);
  // Edition 5.67: I/O-module membership (Honeywell > I/O modules).
  if(item.ioModules!==undefined&&(!Array.isArray(item.ioModules)||!item.ioModules.length||new Set(item.ioModules).size!==item.ioModules.length||item.ioModules.some(id=>!['honeywell-optimizer-advanced','honeywell-panel-bus','honeywell-ciper30','honeywell-sylk'].includes(id))))throw Error('Invalid I/O module membership: '+item.id);
  // Edition 5.65: wall-module membership (Honeywell > Wall modules).
  if(item.wallModules!==undefined&&(!Array.isArray(item.wallModules)||!item.wallModules.length||new Set(item.wallModules).size!==item.wallModules.length||item.wallModules.some(id=>!['honeywell-tc500','honeywell-tc300','honeywell-tr100','honeywell-tr120','honeywell-tr70-tr75','honeywell-tr40-tr42','honeywell-tr50','honeywell-tr21-tr24','honeywell-t7460'].includes(id))))throw Error('Invalid wall module membership: '+item.id);
  if(item.plcs!==undefined&&(!Array.isArray(item.plcs)||!item.plcs.length||new Set(item.plcs).size!==item.plcs.length||item.plcs.some(plc=>!['honeywell-qronox'].includes(plc))))throw Error('Invalid PLC membership: '+item.id);
  if(item.protocolSections!==undefined&&(!Array.isArray(item.protocolSections)||!item.protocolSections.length||new Set(item.protocolSections).size!==item.protocolSections.length||item.protocolSections.some(section=>!PROTOCOL_SECTIONS.includes(section)||!item.protocols?.includes(section.split('-')[0]))))throw Error('Invalid communication protocol section: '+item.id);
  if(item.platformSections!==undefined&&(!Array.isArray(item.platformSections)||!item.platformSections.length||new Set(item.platformSections).size!==item.platformSections.length||item.platformSections.some(section=>!['commissioning','software-manager','station-copier','application-director','tcp-ip','administration','backup'].includes(section))||item.track!=='niagara'||item.tool!=='Niagara platform'))throw Error('Invalid Niagara platform scope: '+item.id);
  if(item.track==='ciper'&&(!Array.isArray(item.ciperModels)||!item.ciperModels.length||new Set(item.ciperModels).size!==item.ciperModels.length||item.ciperModels.some(model=>!['10','30','50'].includes(model))))throw Error('Invalid CIPer model membership: '+item.id);
  if(!groups.has(item.track))throw new Error('Unknown item track: '+item.id);
  external(item.url,'items.'+index+'.url');external(item.source,'items.'+index+'.source');
 }
 if(!items.size)throw new Error('Public resources cannot be empty');
 for(const id of array(data.retiredResourceIds||[],'retiredResourceIds')){
  uniqueId(id,resourceId,retired,'retiredResourceIds');
  if(items.has(id))throw new Error('Retired resource is also active: '+id);
 }
 const refs=(values,label)=>{
  for(const id of array(values,label)){
   identifier(id,resourceId,label);
   if(!items.has(id))throw new Error('Unknown public resource reference: '+label);
  }
 };
 for(const [index,source]of array(data.sources,'sources').entries())linkTuple(source,'sources.'+index);
 for(const [index,session]of array(data.sessions,'sessions').entries()){
  if(!Array.isArray(session)||session.length!==4||typeof session[0]!=='string'||!/^\d{1,3}$/.test(session[0]))throw new Error('Invalid study session: '+index);
  refs(session[2],'sessions.'+index+'.resources');
 }
 for(const [index,card]of array(data.learningCards,'learningCards').entries())refs(record(card,'learning card').resources,'learningCards.'+index+'.resources');
 const paths=new Set();
 for(const [index,path]of array(data.programming,'programming').entries()){
  record(path,'programming path');uniqueId(path.id,slugId,paths,'programming.'+index+'.id');
  refs(path.resources,'programming.'+index+'.resources');
 }
 const niagara5=record(data.niagara5,'niagara5');
 refs(niagara5.resources,'niagara5.resources');
 for(const [index,card]of array(niagara5.cards,'niagara5.cards').entries())external(record(card,'Niagara 5 card').url,'niagara5.cards.'+index+'.url');
 const tools=new Set();
 for(const [index,tool]of array(data.software,'software').entries()){
  record(tool,'software');uniqueId(tool.id,slugId,tools,'software.'+index+'.id');
  external(tool.url,'software.'+index+'.url');
  if(tool.source!==undefined&&tool.source!=='')external(tool.source,'software.'+index+'.source');
 }
 const filenames=new Set();
 for(const [index,download]of array(data.downloads,'downloads').entries()){
  record(download,'download');
  if(typeof download.file!=='string'||download.file.length>100||!(/^[a-z0-9]+(?:-[a-z0-9]+)*\.md$/).test(download.file)||filenames.has(download.file))throw new Error('Unsafe or duplicate worksheet filename: '+index);
  filenames.add(download.file);
 }
 const news=record(data.news,'news'),newsIds=new Set();
 for(const [index,item]of array(news.items,'news.items').entries()){
  record(item,'news item');uniqueId(item.id,newsId,newsIds,'news.items.'+index+'.id');
  external(item.url,'news.items.'+index+'.url');
  for(const field of ['sourceUrl','sourceURL'])if(item[field]!==undefined)external(item[field],'news.items.'+index+'.'+field);
  refs(item.resources,'news.items.'+index+'.resources');
 }
 for(const [index,source]of array(news.sources,'news.sources').entries())external(record(source,'news source').url,'news.sources.'+index+'.url');
 // BAS coming up: official links, real dates, and every label a visitor sees.
 const events=record(data.events,'events'),eventIds=new Set();
 for(const [index,item]of array(events.items,'events.items').entries()){
  const at='events.items.'+index;record(item,'event');uniqueId(item.id,eventId,eventIds,at+'.id');external(item.url,at+'.url');
  if(!isoDate.test(item.start)||!isoDate.test(item.end)||item.end<item.start)throw Error('Event dates must be YYYY-MM-DD, ending on or after the start: '+at);
  for(const field of ['title','organizer','format','location','cost','summary','checked'])if(typeof item[field]!=='string'||!item[field].trim())throw Error('Missing event label: '+at+'.'+field);
  if(!['Online','In person','Hybrid'].includes(item.format))throw Error('Event format must be Online, In person or Hybrid: '+at);
  if(!array(item.topics,at+'.topics').every(topic=>typeof topic==='string'&&topic.trim()))throw Error('Invalid event topics: '+at);
  for(const [linkIndex,link]of array(item.links||[],at+'.links').entries())linkTuple(link,at+'.links.'+linkIndex);
  for(const [sessionIndex,session]of array(item.sessions||[],at+'.sessions').entries()){
   record(session,'event session');
   if(!isoDate.test(session.date)||session.date<item.start||session.date>item.end)throw Error('Event session date outside the event: '+at+'.sessions.'+sessionIndex);
   for(const field of ['title','time','room','type'])if(typeof session[field]!=='string'||!session[field].trim())throw Error('Missing event session label: '+at+'.sessions.'+sessionIndex+'.'+field);
  }
 }
 const recommended=record(data.recommended,'recommended'),publishers=new Set(),creditedProviders=new Set();
 for(const [index,publisher]of array(recommended.publishers,'recommended.publishers').entries()){
  record(publisher,'recommended publisher');uniqueId(publisher.id,slugId,publishers,'recommended.publishers.'+index+'.id');
  if(publisher.channel===undefined&&publisher.website===undefined)throw Error('A creator needs a verified channel or official homepage');
  if(publisher.channel!==undefined){external(publisher.channel,'recommended.publishers.'+index+'.channel');const channel=new URL(publisher.channel);if(channel.hostname!=='www.youtube.com'||!/^\/(?:@[A-Za-z0-9_.-]+|(?:c|user)\/[A-Za-z0-9_.-]+|channel\/UC[A-Za-z0-9_-]{22})$/.test(channel.pathname)||channel.search||channel.hash)throw Error('Recommendations must link directly to a public YouTube channel');}
  if(publisher.website!==undefined){external(publisher.website,'recommended.publishers.'+index+'.website');const website=new URL(publisher.website);if(website.pathname!=='/'||website.search||website.hash)throw Error('Recommended websites must identify publishers at their official homepage, not a course or enrollment page');}
  const aliases=array(publisher.providers,'recommended publisher credits');if(!aliases.length||new Set(aliases).size!==aliases.length||aliases.some(name=>typeof name!=='string'||!name.trim()))throw Error('Invalid creator provider aliases');for(const name of aliases)creditedProviders.add(name);
  for(const field of ['name','focus','description','access','scope','checked'])if(typeof publisher[field]!=='string'||!publisher[field].trim())throw Error('Missing recommended publisher label: '+field);
 }
 for(const item of data.items)if(item.format!=='Reference'&&!creditedProviders.has(item.provider))throw Error('Video publisher missing from creator directory: '+item.provider);
 const site=record(data.publicSite,'publicSite');
 const purpose=record(site.purpose,'publicSite.purpose');
 for(const field of ['title','noteTitle','note'])if(typeof purpose[field]!=='string'||!purpose[field].trim())throw Error('Missing community-purpose text: '+field);
 if(!array(purpose.paragraphs,'publicSite.purpose.paragraphs').length||purpose.paragraphs.some(p=>typeof p!=='string'||!p.trim()))throw Error('Invalid community-purpose paragraphs');
 const creator=record(site.creator,'publicSite.creator'),profiles=new Set();
 if(creator.email!=='smarty.ctrl@gmail.com')throw Error('Unexpected public brand contact email');
 if(typeof creator.name!=='string'||!creator.name.trim())throw Error('Missing creator name');
 for(const profile of array(creator.profiles,'publicSite.creator.profiles')){
  record(profile,'creator profile');uniqueId(profile.id,slugId,profiles,'creator profile');external(profile.url,'creator profile URL');
  const url=new URL(profile.url),allowed={instagram:['www.instagram.com',/^\/[A-Za-z0-9._]+\/$/],linkedin:['www.linkedin.com',/^\/in\/[A-Za-z0-9-]+\/$/]}[profile.id];
  if(!allowed||url.hostname!==allowed[0]||!allowed[1].test(url.pathname)||url.search||url.hash)throw Error('Creator profiles must be clean original Instagram/LinkedIn profile URLs');
  if(typeof profile.label!=='string'||!profile.label.trim()||typeof profile.platform!=='string'||!profile.platform.trim())throw Error('Missing creator profile label');
 }
 if(profiles.size!==2)throw Error('Instagram and LinkedIn creator profiles are required');
 external(site.repositoryUrl,'publicSite.repositoryUrl');external(site.contactUrl,'publicSite.contactUrl');
 if(typeof site.repository!=='string'||!(/^[A-Za-z0-9][A-Za-z0-9_.-]*\/[A-Za-z0-9][A-Za-z0-9_.-]*$/).test(site.repository))throw new Error('Invalid public repository identity');
 if(site.repositoryUrl!=='https://github.com/'+site.repository||site.contactUrl!==site.repositoryUrl+'/issues')throw new Error('Public repository and issue-contact URLs must match their declared identity');
 for(const kind of ['privacy','terms'])for(const [index,section]of array(site[kind],'publicSite.'+kind).entries()){
  record(section,'legal section');
  if(section.id!==undefined&&(typeof section.id!=='string'||!/^[a-z][a-z0-9-]*$/.test(section.id)))throw Error('Invalid legal section anchor');
  if(section.email!==undefined&&section.email!==true)throw Error('Invalid legal email contact flag');
  for(const [linkIndex,link]of array(section.links||[],'legal links').entries())linkTuple(link,'publicSite.'+kind+'.'+index+'.links.'+linkIndex);
 }
 return data;
}

// connect: the addresses of the visit counter (visits.mjs), or for Albert's own page visits.html the place where the numbers are read. Without it a page can not talk to any server.
const CONNECTIONS=['https://gateway.umami.is/api/send https://controls-exchange.goatcounter.com/count','https://controls-exchange.goatcounter.com/api/v0/'];
export function contentSecurityPolicy({scripts=[],styles=[],connect}={}){
 if(connect!==undefined&&!CONNECTIONS.includes(connect))throw new Error('Unreviewed connection');
 const hashes=values=>[...new Set(array(values,'CSP contents').map(value=>"'sha256-"+createHash('sha256').update(normalizeLf(value),'utf8').digest('base64')+"'"))].join(' ')||"'none'";
 return [
  "default-src 'none'",
  'script-src '+hashes(scripts),
  "script-src-attr 'none'",
  'style-src '+hashes(styles),
  "style-src-attr 'none'",
  "img-src 'self'",
  "connect-src "+(connect||"'none'"),
  "frame-src 'none'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
  "worker-src 'none'",
  "media-src 'none'",
  "font-src 'none'",
  "manifest-src 'none'",
  'upgrade-insecure-requests'
 ].join('; ')+';';
}

// A local last check supplements GitHub secret scanning. Pattern checks cannot
// identify every possible credential, so only the reviewed file list is published.
export function validatePublicationFile(file,content){
 if(file===SHARE_CARD)return validateShareCard(file,content);
 if(Object.hasOwn(ICON_ASSETS,file))return validateIconAsset(file,content);
 if(typeof content!=='string'||content.includes('\u0000'))throw new Error('Public files must be UTF-8 text: '+file);
 const privateData=/C:[\\/]|Documents[\\/]Codex|Bearer\s+[A-Za-z0-9._~-]{16,}|\bgh[pousr]_[A-Za-z0-9]{20,}|\bgithub_pat_[A-Za-z0-9_]{20,}|\b(?:AKIA|ASIA)[A-Z0-9]{16}\b|\bxox[baprs]-[A-Za-z0-9-]{10,}|-----BEGIN (?:[A-Z0-9 ]+ )?PRIVATE KEY-----|"kind"\s*:\s*"(?:albert|ame)-controls-study-backup"/i;
 if(privateData.test(content))throw new Error('Potential private data or credential in public file: '+file);
 if(file.endsWith('.svg')&&(!/^<svg\s[^>]*xmlns="http:\/\/www\.w3\.org\/2000\/svg"/.test(content.trim())||/<(?:script|foreignObject|image|use|style|animate|set)\b|\bon[a-z]+\s*=|\b(?:href|style)\s*=|<!DOCTYPE|<!ENTITY/i.test(content)))throw new Error('Unexpected active or external SVG content: '+file);
 // mail.google.com is reviewed only for the exact report-compose template, not as a general resource host.
 for(const match of content.matchAll(/href="((?:mailto:|https?:\/\/mail\.google\.com)[^"]*)"/gi)){
  const target=match[1].replace(/&(amp|quot|lt|gt|#39);/g,(_,entity)=>({amp:'&',quot:'"',lt:'<',gt:'>','#39':"'"}[entity]));
  if(target!=='mailto:smarty.ctrl@gmail.com')assertResourceReportUrl(target);
 }
 if(file.endsWith('.html')){
  if(!/<meta http-equiv="Content-Security-Policy" content="/.test(content))throw new Error('Missing browser policy: '+file);
  if(/<script\b[^>]*\bsrc\s*=|<(?:iframe|object|embed|form|base)\b/i.test(content))throw new Error('Unexpected active third-party content: '+file);
 }
 return content;
}

export function assertRemotePublicationTree(tree,expectedHashes){
 if(!tree||tree.truncated!==false||!Array.isArray(tree.tree))throw new Error('A complete remote tree is required before publication');
 const expected=new Map(Object.entries(expectedHashes)),found=new Set();
 for(const entry of tree.tree){
  if(entry.type==='tree'&&[...expected.keys()].some(file=>file.startsWith(entry.path+'/')))continue;
  if(entry.type!=='blob'||entry.mode!=='100644'||!expected.has(entry.path))throw new Error('Unexpected remote file or mode; preserve it and investigate before publishing: '+entry.path);
  if(entry.sha!==expected.get(entry.path))throw new Error('Unexpected remote edit; preserve and review before publishing: '+entry.path);
  found.add(entry.path);
 }
 if(found.size!==expected.size)throw new Error('A previously published file is missing; review before publishing');
 return true;
}
