// One browser-safe resolver for Nav, folder rows, search results and document tabs.
// Keep this function self-contained: the builder injects its source, not imports.
export function resolveFolderIcon(node={}){
 const id=String(node.id||''),topic=String(node.criteria?.topic||''),tool=String(node.iconTool||node.criteria?.tool||''),track=String(node.criteria?.track||'');
 const fixed={
  host:'host',platform:'platform','platform-commissioning':'config','platform-software':'software','platform-docs':'document','platform-application-director':'station','platform-station-copier':'files','platform-tcp-ip':'drivers','platform-administration':'config','platform-backup':'backup',
  station:'station',home:'home',config:'config',services:'services','service-vykon-pro':'vykon-pro',drivers:'drivers',honeywell:'honeywell','honeywell-wall-modules':'wall-module',
  'track-bas':'bas','general-bas':'bas','general-bas-sba':'bas','general-bas-wiring':'wiring','general-bas-sequences':'sequence','general-bas-networks':'network','general-bas-projects':'project','general-bas-labs':'lab','general-bas-3d':'scene3d','general-bas-ashrae':'creator-ashrae','communication-protocols':'protocol-communications',plc:'plc','plc-honeywell-qronox':'honeywell','programming-niagara-program-objects':'niagara','protocol-wireless':'protocol-wireless','protocol-wireless-lorawan':'protocol-lorawan','protocol-wireless-lora-radio':'protocol-lora','protocol-wireless-lumenradio':'creator-lumenradio','protocol-bacnet':'protocol-bacnet','protocol-bacnet-general':'protocol-bacnet','protocol-bacnet-ip':'protocol-bacnet','protocol-bacnet-mstp':'protocol-bacnet','protocol-modbus':'protocol-modbus','protocol-modbus-general':'protocol-modbus','protocol-modbus-tcp':'protocol-modbus','protocol-modbus-rtu':'protocol-modbus','protocol-lon':'protocol-lon','protocol-lon-general':'protocol-lon','protocol-lon-ft10':'protocol-lon','protocol-lon-ip852':'protocol-lon','protocol-n2':'creator-johnson-controls','protocol-opcua':'protocol-opcua','track-niagara':'niagara','niagara-ax':'niagara-ax','niagara-n4':'niagara-n4','niagara-n5':'niagara-n5',
  'track-optimizer':'irm','program-simulators':'simulator','simulator-honeywell':'prog-wires','simulator-honeywell-irm':'irm-sim','simulator-honeywell-spyder':'spyder','simulator-schneider':'prog-braces','simulator-schneider-ebo':'ebo','simulator-niagara':'prog-blocks','simulator-niagara-kitcontrol':'kitcontrol','simulator-carrier':'prog-gate','simulator-carrier-snap':'snap','simulator-jci':'prog-states','simulator-jci-cct':'cct-sim','simulator-distech':'prog-loop','simulator-distech-gfx':'gfx-sim','simulator-siemens':'prog-terminal','simulator-siemens-ppcl':'ppcl-sim','simulator-honeywell-qronox':'qx-sim','track-spyder':'spyder','track-ciper':'honeywell','ciper-10':'ciper-10','ciper-30':'ciper-30','ciper-50':'ciper-50',
  'track-jci':'fx','track-distech':'creator-distech-controls','track-isma':'creator-isma-controlli','track-carrier':'creator-carrier','track-alc':'creator-automated-logic','track-schneider':'creator-schneider-electric','track-siemens':'creator-siemens','track-trane':'creator-trane','track-delta':'creator-delta-controls','track-kmc':'creator-kmc-controls','controls-standard':'document',programming:'program','programming-kitcontrol':'niagara','programming-cct':'cct','study-route':'route',files:'files',documentation:'document',
  'field-calculators':'field-calc','bas-words':'bas-words','trend-patterns':'trend-patterns','wiring-diagrams':'wiring-diagrams','points-list':'points-list','sequence-reader':'sequence-reader',troubleshooting:'troubleshooting','brand-translator':'brand-translator','who-is-in-command':'command-rack',downloads:'software',history:'history',news:'news','release-watch':'release',updates:'info',bookmarks:'bookmark',notes:'notes',recommended:'collection'
 };
 if(fixed[id])return fixed[id];
 if(node.wallModule||node.wallModuleBrand)return 'wall-module';
 if(node.ioModule||node.ioModuleBrand)return 'points';
 // A format branch identifies what opens there; its parent retains the subject icon.
 if(id.endsWith('-videos'))return 'video';
 if(id.endsWith('-docs')||node.view==='docs'&&!id.startsWith('niagara-n4-docs-'))return 'document';
 if(tool==='VYKON Pro')return 'vykon-pro';
 const topics={
  'Foundations':'bas','Electrical fundamentals':'points','Control modes':'program','System architecture':'drivers',
  'Alarms':'alarm','Alarms / trends':'alarm','Histories':'history','Schedules':'schedule',
  'Security':'security','Security / operations':'security','Tags / queries':'query',
  'Programming':'program','PID / control loops':'program','Simulation / testing':'program',
  'Graphics':'graphics','BACnet / networks':'drivers','Integration':'drivers','Sylk devices':'points',
  'Commissioning':'config','I/O':'points','Templates / reuse':'collection','Mixed collection':'collection',
  'Events / troubleshooting':'services','Troubleshooting':'prj-tools','Hardware / lineup':'lineup','Lineup':'lineup',
  'Documentation':'document','Software / licensing':'software','Licensing / compatibility':'security',
  'Migration':'route','Migration / compatibility':'route','Niagara 5':'niagara-n5','Release notes':'release','Wall modules':'wall-module','Backup / restore':'backup','Software modules':'software',
  'Control drawings':'wire-drawing','24 VAC power':'wire-power','Relays':'wire-relay','Sensors and inputs':'wire-sensor','Outputs and actuators':'wire-actuator','Grounding and shielding':'wire-ground','RS-485 and MS/TP wiring':'wire-bus','Test instruments':'wire-meter','Zones and VAV boxes':'seq-zone','Air handlers':'seq-ahu','Economizers and outdoor air':'seq-econ','Resets and control loops':'seq-reset','Chilled water plants':'seq-chiller','Hot water plants':'seq-boiler','Schedules and energy saving':'seq-schedule','Complete sequences to read':'seq-library','Trends and testing':'seq-trend','IP networks':'net-ip','BACnet on IP networks':'net-hub','Protect a building system':'net-wall','Certificates and encryption':'net-cert','Users and passwords':'net-login','Remote access and VPN':'net-remote','Servers and backups':'net-server','Find network faults':'net-tester','Plans and specifications':'prj-plans','Point names and lists':'prj-tag','Estimating and site surveys':'prj-calc','Run a project':'prj-gantt','Commissioning and checkout':'prj-check','Alarms and daily operation':'prj-beacon','Maintenance and energy':'prj-meter','Careers and training':'prj-cap','Build your own trainer':'lab-board','Inputs and outputs labs':'lab-switch','Network labs':'lab-crimp','Logic and programming labs':'lab-gate',
  'Setup and cloud portal':'cloud-portal','Niagara Data Service':'cloud-data','Niagara Recover':'cloud-recover','Niagara Remote':'cloud-remote','Analytics':'analytics','Access control':'badge','Containers and licensing':'container',
  'iSMA-B-FCU':'fan-coil','Fan coils with RAC18-IP':'fan-coil','RS-485 network':'wire-bus','Controller manuals':'controller','Ready-made applications':'program','Gateways':'drivers'
 };
 if(topics[topic])return topics[topic];
 const tools={
  'BAS fundamentals':'bas','Niagara station':'station','Niagara platform':'platform','Niagara PX':'graphics',
  'Niagara Workbench':'niagara','Niagara Cloud Suite':'cloud-suite','Niagara development':'niagara','Niagara release information':'release','Niagara integration':'drivers',
  'Honeywell suite':'honeywell','IRM':'irm','Optimizer Advanced':'optimizer','Optimizer Essential':'optimizer',
  'Honeywell BMS Startup':'honeywell','Classic Spyder':'spyder','CIPer Model 10':'ciper-10','CIPer Model 30':'ciper-30','CIPer Model 50':'ciper-50','WEB-HMI':'honeywell',
  'APLT':'cct','FX system':'fx','FX Workbench':'fx','CCT':'cct','MAP Gateway':'cct','FX controller firmware':'fx',
  'Distech engineering':'engineering','EC-gfxProgram':'distech','Xpressgfx Points':'points','ECLYPSE tools':'eclypse','ECLYPSE / ENVYSION':'graphics',
  'Wall modules':'wall-module','nano EDGE ENGINE (iC Tool / nE2 Link)':'creator-isma-controlli','MAC36 / RAC18 (Niagara)':'niagara','AAC20 & iSMA Tool (Sedona)':'creator-isma-controlli','I/O modules':'points','Fan coil controllers (FCU)':'fan-coil',
  'i-Vu':'creator-carrier','Open controllers & networks':'drivers','WebCTRL':'creator-automated-logic','ASHRAE standards and guidelines':'creator-ashrae',
  'EcoStruxure Building Operation (EBO)':'creator-schneider-electric','SmartX & SpaceLogic controllers':'controller','Andover Continuum':'creator-schneider-electric','Desigo':'creator-siemens','APOGEE':'creator-siemens',
  'Tracer SC+ & Tracer apps':'creator-trane','Symbio & UC controllers':'controller','enteliWEB & enteliVIZ':'creator-delta-controls','GCL+ programming':'program','Delta systems & devices':'controller','TruVu controllers':'controller',
  'KMC Conquest':'creator-kmc-controls','Control Basic':'program','KMC software & tools':'software'
 };
 if(tools[tool])return tools[tool];
 // Known subject families still get a meaningful symbol when new topic labels arrive.
 const subject=(topic+' '+tool+' '+String(node.label||'')).toLowerCase();
 if(/alarm/.test(subject))return 'alarm';
 if(/histor|trend/.test(subject))return 'history';
 if(/schedul|calendar/.test(subject))return 'schedule';
 if(/secur|licens|certificate/.test(subject))return 'security';
 if(/graphic|envysion|hmi|\bpx\b/.test(subject))return 'graphics';
 if(/program|control loop|\bpid\b|simulat/.test(subject))return 'program';
 if(/network|bacnet|gateway|integrat|architecture/.test(subject))return 'drivers';
 if(/\bi\/o\b|point|sylk|electrical/.test(subject))return 'points';
 if(/commission|troubleshoot|startup/.test(subject))return 'config';
 if(/hardware|lineup/.test(subject))return 'lineup';
 if(/document|manual|reference/.test(subject))return 'document';
 if(/migrat|compatib/.test(subject))return 'route';
 if(/fundamental|foundation/.test(subject))return 'bas';
 if(tool&&/optimizer/.test(tool.toLowerCase()))return 'optimizer';
 const family={bas:'bas',niagara:'niagara',optimizer:'irm',spyder:'spyder',ciper:'honeywell',jci:'fx',distech:'engineering',isma:'creator-isma-controlli',carrier:'creator-carrier',alc:'creator-automated-logic',schneider:'creator-schneider-electric',siemens:'creator-siemens',trane:'creator-trane',delta:'creator-delta-controls',kmc:'creator-kmc-controls'};
 return family[track]||(node.content==='videos'?'video':'collection');
}
