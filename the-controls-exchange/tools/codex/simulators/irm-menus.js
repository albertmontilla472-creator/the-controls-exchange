// The right-click menus of the Nav tree, in the order of the engineering tool. A name without an ability in irm-ui.js stays in the menu but is grey.
const IrmMenus=(()=>{
 const HELP=['-','New View','-','Guide Help','Bajadoc Help','Spy Local','Spy Remote'];
 const LINKS=['Mass Link Delete','Mass Delete','Mass Link','Mass Copy'],SLOTS=['Category Browser','AX Slot Sheet','Relation Manager','AX Relation Sheet'],CATEGORY=['Category Sheet',...SLOTS];
 const PLAIN=['AX Property Sheet','AX Wire Sheet','Property Sheet','Tag Manager','Enhanced Wire Sheet',...LINKS,...CATEGORY,...HELP];
 const VIEWS={
  device:['Honeywell Device Wizard','AX Property Sheet','Flow Balancing View','Peripheral Summary View','Error View','Terminal Assignment View','AX Wire Sheet','Property Sheet','Tag Manager','Enhanced Wire Sheet',...LINKS,...CATEGORY,'Easy Binding',...HELP],
  program:['Irm Wiresheet','Sylk Parameter Summary','Sylk Device Summary','AX Property Sheet','Property Sheet','Tag Manager',...LINKS,...SLOTS,'Easy Binding',...HELP],
  sheet:['Irm Wiresheet','AX Property Sheet','Property Sheet','Tag Manager',...LINKS,...SLOTS,'Easy Binding',...HELP],
  points:['Hon Bacnet Point Manager',...PLAIN],plain:PLAIN};
 VIEWS.folder=VIEWS.sheet;VIEWS.pfolder=VIEWS.points;VIEWS.manager=VIEWS.block=VIEWS.point=PLAIN;
 const ACTIONS={
  network:['Ping'],
  device:['Ping','Upload','Download','Migrate Onboard Io','Attach Hon Wizard Tags','Generate Wizard Configuration','Generate Tag Mapping File','Validate Hon Wizard Tags','Upgrade Wizard Tags'],
  program:['Reset Overrides','Ping','Teach To Controller','Teach Full Application To Controller','Learn From Controller','Check Hw Compatibility','Check Application Compatibility','Clear Controller','Clear Project','Take Snapshot','Restore Snapshot','Swap','Restart Controller','Set Controller Password','Reset Tool Password','Ping Sylk Devices','Validate Sylk Devices','Toggle Parameter Default Action Visibility','Update All Bacnet Object Values From Controller To Application','Replace Text A Block And Ws Text Blocks With Irm Ws Text Block'],
  manager:['Reset Live Updates']};
 const NEW=['Folder','IconFolder','TextBlock','-','BooleanWritable','NumericWritable','EnumWritable','StringWritable'];
 // Everything below New, one list per separator.
 const REST=[['Edit Tags'],['Make Template'],['Cut','Copy','Paste','Paste Special','Duplicate','Delete'],['Find'],['Link Mark','Link From','Link To'],['Relation Mark','Relate From','Relate To'],['Rename','Set Display Name','Reorder','Composite'],['Export'],['Refresh Tree Node','Go Into']];
 const KEYS={Cut:'Ctrl+X',Copy:'Ctrl+C',Paste:'Ctrl+V',Duplicate:'Ctrl+D',Delete:'Delete',Rename:'Ctrl+R',Find:'Ctrl+F','Guide Help':'F1'};
 // The folders every BACnet device has. Points works; the others explain what they are for. IP Settings is there for the IP models only.
 const DEVICE=[
  {id:'alarmsource',label:'Alarm Source Info',icon:'bell',type:'Alarm Source Info',note:'How the station raises an alarm when the controller itself goes down: the alarm class, the texts and the time delay.'},
  {id:'points',label:'Points',icon:'points',type:'Bacnet Point Device Ext'},
  {id:'virtual',label:'Virtual',icon:'virtual',type:'Bacnet Virtual Gateway',note:'Reads objects of the controller on demand, without adding points to the station. Graphics often use virtual points for values that nobody trends or alarms.'},
  {id:'devalarms',label:'Alarms',icon:'bell',own:'alarm',type:'Bacnet Alarm Device Ext',note:'Receives the BACnet event notifications this controller sends and passes them to an alarm class of the station.'},
  {id:'schedules',label:'Schedules',icon:'calendar',own:'schedule',type:'Bacnet Schedule Device Ext',note:'Brings in schedules that live in the controller, or sends a station schedule to it.'},
  {id:'trends',label:'Trend Logs',icon:'trend',type:'Bacnet History Device Ext',note:'Brings the trend logs that the controller records itself into the station as histories.'},
  {id:'config',label:'Config',icon:'wheel',own:'config',type:'Bacnet Config Device Ext',note:'The configuration objects of the controller, such as the device object and the four notification classes. This is where alarm recipients are set.'},
  {id:'ipsettings',label:'IP Settings',icon:'cube',type:'IP Settings',ip:true,note:'The network settings of an IP controller: an address from a DHCP server or a fixed address with its subnet mask and gateway, and the time server. Only the IP models have it.'},
  {id:'renamer',label:'Rename Bacnet Objects',icon:'cube',type:'Rename Bacnet Objects',note:'Rules for the names the BACnet objects get, such as adding the device or folder name in front. In the simulator an object has the name of its block, with the folder in front when two are the same.'},
  {id:'wizard',label:'Wizard Configuration',icon:'cube',type:'Wizard Configuration',note:'What the Honeywell Device Wizard stored when it built an application. A program you make by hand has nothing here.'},
  {id:'rules',label:'Rule Store',icon:'rules',type:'Rule Store',note:'The tag rules that the wizard and the graphics use to recognize the points of an application.'}];
 // The other objects of the station, with the object each one sits in. They explain what they are for.
 const STATION=[
  {id:'niagaranet',up:'drivers',label:'NiagaraNetwork',icon:'network',type:'Niagara Network',note:'The other stations this station talks to. Points, histories, alarms and schedules are shared between stations through it.'},
  {id:'localdevice',up:'network',label:'Local Device',icon:'local',type:'Local Bacnet Device',note:'The station itself as a BACnet device, with its own name and Device ID. Every device of a BACnet network needs an ID that no other device has.'},
  {id:'bacnetcomm',up:'network',label:'Bacnet Comm',icon:'comm',type:'Bacnet Stack',note:'The BACnet communication of the station: its ports for IP and MS/TP, the network numbers and the settings for answering other devices.'},
  {id:'monitor',up:'network',label:'Monitor',icon:'monitor',type:'Ping Monitor',note:'Asks every device from time to time whether it still answers. A device that doesn’t answer is marked as down.'},
  {id:'tuning',up:'network',label:'Tuning Policies',icon:'wrench',type:'Bacnet Tuning Policy Map',note:'Rules for reading and writing points: when a value counts as stale and when it is written again. Each BACnet point names the policy it follows.'},
  {id:'hondevconfig',up:'network',label:'HonBacnetDeviceConfig',icon:'setup',type:'Hon Bacnet Device Config',note:'The engineering tool adds this object to the network. The public guide doesn’t describe it, so there is nothing more to say about it here.'},
  {id:'apps',up:'stconfig',label:'Apps',icon:'apps',type:'Application Container',note:'Applications that run in the station beside its drivers and services.'},
  {id:'files',up:'station',label:'Files',icon:'files',type:'Station files',note:'The folders of the station on its disk, such as graphics, pictures and exported files.'}];
 const isIp=model=>/^VA\d\dI/.test(model||''),deviceOf=model=>DEVICE.filter(d=>!d.ip||isIp(model)),noteOf=id=>DEVICE.find(d=>d.id===id)||STATION.find(d=>d.id===id)||null;
 return {VIEWS,ACTIONS,NEW,REST,KEYS,DEVICE,STATION,deviceOf,noteOf};
})();
