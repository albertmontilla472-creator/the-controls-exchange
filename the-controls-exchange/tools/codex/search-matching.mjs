// Shared, local-only controls vocabulary for the workbench and public collections.
// Keep both functions self-contained for exact-source browser injection.
export function normalizeControlsSearch(value){
 return String(value??'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
  .replace(/\bcipher\b/g,'ciper')
  .replace(/\b(?:ec[\s-]*)?gfx[\s-]*program\b/g,'gfx')
  .replace(/\binputs?\s*(?:and|\/|&)\s*outputs?\b|\binputs?\s+outputs?\b/g,'io')
  .replace(/\bi\s*\/\s*o\b|\bi\s+o\b/g,'io')
  .replace(/\binputs\b/g,'input').replace(/\boutputs\b/g,'output')
  .replace(/\bniagara[\s-]*network\b/g,'niagaranetwork').replace(/\bniagara\s*(?:n?4)\b/g,'n4').replace(/\bniagara\s*(?:n?5)\b/g,'n5').replace(/\bniagara\s*ax\b/g,'ax')
  .replace(/\bfacility\s+explorer\b|\bjohnson\s+controls\b/g,'jci')
  .replace(/\bcontroller\s+configuration\s+tool\b/g,'cct')
  .replace(/\bkit[\s-]*control\b/g,'kitcontrol').replace(/\bn[\s-]+rio\b/g,'nrio')
  .replace(/\bopc[\s-]*unified[\s-]*architecture\b|\bopc[\s-]*ua\b/g,'opcua').replace(/\bua[\s-]+expert\b/g,'uaexpert').replace(/\bms[\s/-]*tp\b/g,'mstp').replace(/\bft[\s-]*10\b/g,'ft10').replace(/\bip[\s-]*852\b/g,'ip852').replace(/\blora[\s-]+wan\b/g,'lorawan').replace(/\bcontrols[\s-]+con\b/g,'controlscon')
  .replace(/\bi[\s-]*sma\b/g,'isma').replace(/\bi[\s-]*c[\s-]+tool\b/g,'ictool').replace(/\bnano[\s-]*edge[\s-]*engine\b|\bnee\b/g,'nanoedgeengine')
  .replace(/\bashrae[\s-]*36\b/g,'ashrae g36').replace(/\b(?:guide[\s-]*line|standard|std|gl)[\s-]*36\b|\bg[\s-]+36\b/g,'g36').replace(/\bi[\s-]*vu\b/g,'ivu').replace(/\bweb[\s-]*(?:ctrl|cntrl|control)\b/g,'webctrl').replace(/\bautomated[\s-]+logic\b/g,'alc')
  .replace(/\b(?:schneider|schnieder|scheider|shneider)\b/g,'schneider').replace(/\beco[\s-]+struxure\b/g,'ecostruxure').replace(/\becostruxure\s+building\s+operation\b/g,'ecostruxure building operation ebo').replace(/\bsmart[\s-]+x\b/g,'smartx').replace(/\bspace[\s-]+logic\b/g,'spacelogic').replace(/\bcyber[\s-]+station\b/g,'cyberstation')
  .replace(/\b(?:siemens|seimens|siemen)\b/g,'siemens').replace(/\bdesigo[\s-]*cc\b/g,'desigocc').replace(/\babt[\s-]+site\b/g,'abtsite').replace(/\bsc[\s-]*(?:\+|plus)(?![a-z0-9])/g,'scplus').replace(/\buc[\s-]*(\d00)\b/g,'uc$1').replace(/\bentell?i[\s-]*web\b/g,'enteliweb').replace(/\bentell?i[\s-]*viz\b/g,'enteliviz').replace(/\bgcl[\s-]*(?:\+|plus)(?![a-z0-9])/g,'gclplus').replace(/\bcontrol[\s-]+basic\b/g,'controlbasic').replace(/\btotal[\s-]+control\b/g,'totalcontrol')
  .replace(/\b(tc|tr|ns|tec)[\s-]+(\d{2,4})\b/g,'$1$2').replace(/\bsmart[\s-]+(vue|air|comfort|light|blind)\b/g,'smart$1').replace(/\becx[\s-]+(\d{3})\b/g,'ecx$1').replace(/\b(iod?)[\s-]*(4|8|16)[\s-]*(uio|ui|di|dore|dor|ao)\b/g,'$1$2$3').replace(/\b(sio|xfl?|cliop)[\s-]+(\d{3,5}[a-z]?)\b/g,'$1$2').replace(/\bpanel[\s-]*bus\b/g,'panelbus').replace(/\b(qmx|rdy|txm|txs|txa)[\s-]+(\d)/g,'$1$2').replace(/\b(ser?)[\s-]+(\d{4})\b/g,'$1$2').replace(/\bstr[\s-]+(\d{3})\b/g,'str$1').replace(/\b(qmx\d)\s*\.\s*(?=p\d)/g,'$1 ').replace(/\b(tx|ip)[\s-]*io\b/g,'$1 io').replace(/\bxp[\s-]+(ui|di|do|ao|ba|bd)[\s-]*(\d)\b/g,'xp$1$2').replace(/\bxenta[\s-]*(\d)/g,'xenta $1').replace(/\bas[\s-]*([pb])\b/g,'as$1').replace(/\bdo[\s-]*f([ac])[\s-]*(\d{1,2})\b/g,'dof$1$2').replace(/\bao[\s-]*v[\s-]*(\d)\b/g,'aov$1').replace(/\b(ui|di|ao)[\s-]*(\d{1,2})\b/g,'$1$2').replace(/\bpcd\s*3[\s.-]*m[\s.-]*6893\b/g,'pcd3m6893').replace(/\b(?:kronox|chronox|qronos)\b/g,'qronox')
  .replace(/\b(ste|can|hpo|bac|xm|pm|sfar|zs|eqt|syst|ofx|fio|33tcspl?|xpio)[\s-]+(\d)/g,'$1$2').replace(/\bair[\s-]+fi\b/g,'airfi').replace(/\btouch[\s-]+point\b/g,'touchpoint').replace(/\bcontrolpoint\b/g,'control point').replace(/\b(net)[\s-]+(sensor)\b/g,'$1$2').replace(/\b(app|flex)[\s-]+stats?\b/g,'$1stat').replace(/\bbac[\s-]+stat\b/g,'bacstat').replace(/\btru[\s-]+vu\b/g,'truvu').replace(/\bcomfort[\s-]+vu\b/g,'comfortvu').replace(/\bopti[\s-]+flex\b/g,'optiflex').replace(/\bred[\s-]+5\b/g,'red5').replace(/\bo[\s-]+3\b/g,'o3').replace(/\bentell?i[\s-]*bus\b/g,'entelibus').replace(/\be[\s-]*zn([st])\b/g,'ezn$1').replace(/\bsf[\s-]+ar\b/g,'sfar').replace(/\bw[\s-]+0202\b/g,'w0202').replace(/\btp[\s-]*2(?:\s*\.\s*0)?\b/g,'touchpoint 2.0').replace(/\brs[\s-]*pro\b/g,'rs pro').replace(/\bmulti[\s-]+meters?\b/g,'multimeter').replace(/\b(24|120)[\s-]*v(?:olts?)?[\s-]*(ac|dc)?\b/g,(m,v,k)=>v+'v'+(k||'')).replace(/\b(4)[\s-]*(?:to[\s-]*)?20[\s-]*ma\b/g,'4-20ma').replace(/\b0[\s-]*(?:to[\s-]*)?10[\s-]*v(?:olts?)?(?:[\s-]*dc)?\b/g,'0-10v').replace(/\b(?:eia|rs|tia)[\s-]*485\b/g,'rs485').replace(/\bhand[\s-]+off[\s-]+auto\b/g,'hoa').replace(/\bshielded\b/g,'shield').replace(/\beconomiser(s?)\b/g,'economizer$1').replace(/\bre[\s-]+tun(e|es|ed|ing)\b/g,'retun$1').replace(/\bdead[\s-]+band(s?)\b/g,'deadband$1').replace(/\boptimum[\s-]+(start|stop)\b/g,'optimal $1').replace(/\bset[\s-]+back\b/g,'setback').replace(/\bretro[\s-]+commissioning\b/g,'retrocommissioning').replace(/\bmulti[\s-]+state\b/g,'multistate').replace(/\bweb[\s-]+view\b/g,'webview').replace(/\bwork[\s-]+bench\b/g,'workbench').replace(/\blog[\s-]+in\b/g,'login').replace(/\bedge[\s-]+10\b/g,'edge10').replace(/\bm[\s-]*bus\b/g,'mbus').replace(/\b(?:2[\s-]*fa|mfa|(?:2|two)[\s-]*factor(?:[\s-]+auth[a-z]*)?)\b/g,'twofactor').replace(/\bb[\s-]+format\b/g,'bformat').replace(/\bt[\s-]+stats?\b/g,'tstat').replace(/\bfancoils?\b/g,'fan coil').replace(/\bwi[\s-]+fi\b/g,'wifi').replace(/\b(vav|rac|uac|zac|mac|aac)[\s-]+(14|18|28|24|36|20)(nl)?\b/g,'$1$2$3').replace(/\bmg[\s-]*ip\b/g,'mgip').replace(/\bpro[\s-]*tips?\b/g,'protips').replace(/\btridium[\s-]*talks?\b/g,'tridiumtalk').replace(/\bweb[\s-]*wire[\s-]*sheets?\b/g,'webwiresheet').replace(/\bux[\s-]+media\b/g,'uxmedia').replace(/\bsingle[\s-]+sign[\s-]*on\b/g,'singlesignon').replace(/\bsso\b/g,'singlesignon').replace(/\bpx[\s-]*includes?\b/g,'pxinclude').replace(/\broll[\s-]*ups?\b/g,'rollup').replace(/\bweb[\s-]*charts?\b/g,'webchart').replace(/\bfox[\s-]+c\b/g,'foxc').replace(/\bopen[\s-]+adr\b/g,'openadr').replace(/\bcov[\u2019']?s\b/g,'cov').replace(/\bnds\b/g,'niagara data service').replace(/\bjace[\s-]*(\d{4})\b/g,'jace $1').replace(/\biec[\s-]*61131(?:[\s-]*3)?\b/g,'iec61131').replace(/\bco[\s-]+de[\s-]+sys\b/g,'codesys').replace(/\bplcs\b/g,'plc')
  .replace(/\bprogram\s+objects\b/g,'program object')
  .replace(/\bftt[\s-]*10a?\b/g,'ft10').replace(/\blon[\s-]+works\b/g,'lonworks').replace(/\bnode[\s-]+util\b/g,'nodeutil')
  .replace(/\blon[\s-]+scanner\b/g,'lonscanner').replace(/\bopen[\s-]+ldv\b/g,'openldv').replace(/\bu[\s-]+10\b/g,'u10')
  .replace(/\//g,' ')
  .replace(/[\u2018\u2019`]/g,"'")
  .replace(/(^|[^a-z0-9'])(?:a|an|the|to|how|do|does|doesn'?t|don'?t|i|my|is|isn'?t|not|won'?t|wont|can'?t|cant|for|of|with|what|why|when|where|which)(?=$|[^a-z0-9'])/g,'$1 ')
  .replace(/\s+/g,' ').trim();
}

export function controlsTermMatches(text,term,focusedText=text){
 if(['irm','cct','gfx','jci','vav','pid','ax','n4','n5','nrio','io','cov'].includes(term))return focusedText.split(/[^a-z0-9]+/).includes(term);
 if(text.includes(term))return true;
 if(!/^[a-z]{4,}$/.test(term))return false;
 const forms=[];
 if(/ies$/.test(term))forms.push(term.slice(0,-3)+'y');
 for(const ending of ['ing','ed']){if(term.endsWith(ending)){const base=term.slice(0,-ending.length);forms.push(base,base+'e');if(/([b-df-hj-np-tv-z])\1$/.test(base))forms.push(base.slice(0,-1));}}
 if(/[sxz]es$|[cs]hes$/.test(term))forms.push(term.slice(0,-2));
 if(/[^s]s$/.test(term))forms.push(term.slice(0,-1));
 return forms.some(form=>form.length>=3&&form!==term&&new RegExp('(?:^|[^a-z0-9])'+form+'(?:e|s|es|d|ed|ing|er|ers)?(?![a-z0-9])').test(text));
}
