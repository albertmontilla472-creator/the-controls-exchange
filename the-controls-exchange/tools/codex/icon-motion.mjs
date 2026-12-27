// Edition 6.1: how the icons move. The workbench has the same rules in its stylesheet (generate-public checks that) and its own
// script; the collection pages use both exports. Every moving part carries an i-... class in icons.mjs.
export const ICON_MOTION_CSS=String.raw`
/* Edition 6.1: icons move like the thing they show, once, when you point at them, tap them or open their page.
   Moving parts carry an i-... class (tools/codex/icons.mjs); the page adds is-live. Units are icon units (16 x 16). */
:where(.wb-icon) :where(g,path,circle):where([class^=i-]){transform-box:view-box;transform-origin:8px 8px}
.wb-icon .i-hour{transform:rotate(var(--cx-hour,305deg))}
.wb-icon .i-minute{transform:rotate(var(--cx-minute,60deg))}
@media(prefers-reduced-motion:no-preference){
 .wb-icon.is-live,.wb-icon.is-live>svg{overflow:visible}
 .is-live .i-gear1{transform-origin:5.9px 5.9px;animation:i-gear1 .9s cubic-bezier(.45,0,.2,1)}
 .is-live .i-gear2{transform-origin:12px 12px;animation:i-gear2 .9s cubic-bezier(.45,0,.2,1)}
 .is-live .i-bell{transform-origin:8px 2px;animation:i-swing .95s ease-in-out}
 .is-live .i-clapper{animation:i-clapper .95s ease-in-out}
 .is-live .i-flap{transform-origin:1.3px 14px;animation:i-flap .6s cubic-bezier(.4,0,.2,1)}
 .is-live .i-up{animation:i-up .42s cubic-bezier(.4,0,.2,1)}
 .is-live .i-left{animation:i-left .42s cubic-bezier(.4,0,.2,1)}
 .is-live .i-right{animation:i-right .42s cubic-bezier(.4,0,.2,1)}
 .is-live :is(.i-led,.i-led1){animation:i-blink .5s steps(1)}
 .is-live .i-led2{animation:i-blink .5s .14s steps(1)}
 .is-live .i-led3{animation:i-blink .5s .28s steps(1)}
 .is-live .i-led4{animation:i-blink .5s .4s steps(1)}
 .is-live .i-led5{animation:i-blink .5s .5s steps(1)}
 .is-live .i-flick{animation:i-flick .8s steps(1)}
 .is-live .i-drop{animation:i-drop .6s cubic-bezier(.5,0,.5,1)}
 .is-live .i-shackle{animation:i-shackle .6s cubic-bezier(.4,0,.2,1)}
 .is-live .i-fox{transform-origin:7px 14px;animation:i-tilt .8s cubic-bezier(.4,0,.2,1)}
 .is-live .i-eyes{transform-origin:7px 7.6px;animation:i-wink .8s ease-in-out}
 .is-live .i-drawer{transform-origin:8px 8.5px;animation:i-drawer .65s cubic-bezier(.4,0,.2,1)}
 .is-live .i-cloud{animation:i-drift .9s ease-in-out}
 .is-live .i-swoop{transform-origin:10px 9px;animation:i-swoop .55s cubic-bezier(.3,0,.2,1)}
 .is-live .i-write>path{stroke-dasharray:12;animation:i-write .35s cubic-bezier(.4,0,.6,1) backwards}
 .is-live .i-write>path:nth-child(2){animation-delay:.16s}
 .is-live .i-write>path:nth-child(3){animation-delay:.32s}
 .is-live .i-write>path:nth-child(4){animation-delay:.48s}
 .is-live .i-fan1{transform-origin:4px 14px;animation:i-fan1 .6s cubic-bezier(.4,0,.2,1)}
 .is-live .i-fan2{transform-origin:4px 14px;animation:i-fan2 .6s cubic-bezier(.4,0,.2,1)}
 .is-live .i-trend{transform-origin:2px 13.1px;animation:i-grow .55s cubic-bezier(.23,1,.32,1)}
 .is-live .i-spin{transform-origin:11.6px 11.5px;animation:i-turn .8s cubic-bezier(.45,0,.2,1)}
 .is-live .i-leaf{transform-origin:8px 5.8px;animation:i-leaf .55s cubic-bezier(.4,0,.2,1)}
 .is-live .i-glass{animation:i-look .8s ease-in-out}
 .is-live :is(.i-in1,.i-in2,.i-in3){animation:i-in .4s ease-in}
 .is-live .i-in2{animation-delay:.1s}
 .is-live .i-in3{animation-delay:.2s}
 .is-live .i-out{animation:i-out .4s .45s ease-out}
 .is-live .i-play{transform-origin:11.2px 11.2px;animation:i-press .4s ease-in-out}
 .is-live .i-sign1{animation:i-sign .7s ease-in-out}
 .is-live .i-sign2{animation:i-sign .7s .12s ease-in-out}
 .is-live .i-sheet{transform-origin:1px 14px;animation:i-sheet .6s ease-in-out}
 .is-live .i-hour{animation:i-hour .9s cubic-bezier(.45,0,.2,1)}
 .is-live .i-minute{animation:i-minute .9s cubic-bezier(.45,0,.2,1)}
 .is-live .i-hop{animation:i-hop .4s ease-in-out}
 .is-live .i-star{transform-origin:8px 8.4px;animation:i-star .6s cubic-bezier(.4,0,.2,1)}
 .is-live .i-pencil{animation:i-pencil .85s linear}
 .is-live .i-lid{transform-origin:4px 4px;animation:i-lid .65s cubic-bezier(.4,0,.2,1)}
 .is-live .i-beans{animation:i-beans .65s ease-in-out}
 .is-live .i-door{transform-origin:6.5px 12px;animation:i-door .8s cubic-bezier(.4,0,.2,1)}
 .is-live .i-smoke{animation:i-smoke .8s ease-out}
 .is-live .i-tri{animation:i-tri .45s ease-in-out}
 .is-live .i-bar{transform-origin:2.3px 12.5px;animation:i-bar .8s linear}
 .is-live .i-knob{animation:i-knob .8s linear}
 .is-live .i-sun{animation:i-sun .8s cubic-bezier(.23,1,.32,1)}
 .is-live :is(.i-win1,.i-win2,.i-win3,.i-win4,.i-win5,.i-win6,.i-win7,.i-win8,.i-win9){animation:i-window .9s steps(1)}
 .is-live .i-win2{animation-delay:.03s}
 .is-live .i-win3{animation-delay:.07s}
 .is-live .i-win4{animation-delay:.11s}
 .is-live .i-win5{animation-delay:.14s}
 .is-live .i-win6{animation-delay:.18s}
 .is-live .i-win7{animation-delay:.22s}
 .is-live .i-win8{animation-delay:.26s}
 .is-live .i-win9{animation-delay:.3s}
 .is-live :is(.i-lamp1,.i-lamp2,.i-lamp3){animation:i-lamp .7s steps(1)}
 .is-live .i-lamp2{animation-name:i-lampb}
 .is-live .i-lamp3{animation-name:i-lampc}
 .is-live :is(.i-in1b,.i-in2b,.i-in3b){animation:i-blink .5s steps(1)}
 .is-live .i-in2b{animation-delay:.12s}
 .is-live .i-in3b{animation-delay:.24s}
 .is-live .i-fan{transform-origin:0 0;animation:i-turn .9s cubic-bezier(.45,0,.2,1)}
 .is-live .i-token{animation:i-token .9s cubic-bezier(.45,0,.55,1)}
 .is-live .i-rock{animation:i-rock .8s ease-in-out}
 .is-live :is(.i-twinkle,.i-twinkle2){transform-box:fill-box;transform-origin:center;animation:i-twinkle .7s ease-in-out}
 .is-live .i-twinkle2{animation-delay:.18s}
 .is-live .i-pulse{stroke-dasharray:12;animation:i-write .7s linear}
 .is-live .i-legs1{transform-origin:8px 9px;animation:i-legs .64s ease-in-out}
 .is-live .i-legs2{transform-origin:8px 9px;animation:i-legs .64s ease-in-out reverse}
 .is-live .i-hopa{animation:i-hopa .7s linear}
 .is-live .i-hopb{animation:i-hopb .7s .1s linear}
 .is-live .i-hopc{animation:i-hopc .7s linear}
 .is-live .i-hopd{animation:i-hopd .7s linear}
 .is-live .i-close{animation:i-show .9s steps(1)}
 .is-live .i-coil{animation:i-show .75s .15s steps(1)}
 .is-live :is(.i-line1,.i-line2,.i-line3,.i-line4){transform-origin:5px 8px;animation:i-type .22s steps(5) backwards}
 .is-live .i-line2{animation-delay:.2s}
 .is-live .i-line3{animation-delay:.4s}
 .is-live .i-line4{animation-delay:.6s}
 .is-live :is(.i-wire1,.i-wire2){stroke-dasharray:9;animation:i-wire .4s cubic-bezier(.4,0,.6,1) backwards}
 .is-live .i-wire2{animation-delay:.12s}
 .is-live .i-runa{animation:i-runa .45s .4s linear}
 .is-live .i-runb{animation:i-runb .45s .48s linear}
 .is-live .i-lit{animation:i-lit 1s steps(1)}
 .is-live .i-lit2{animation:i-lit2 1s steps(1)}
 .is-live .i-bracel{animation:i-bracel .5s cubic-bezier(.23,1,.32,1)}
 .is-live .i-bracer{animation:i-bracer .5s cubic-bezier(.23,1,.32,1)}
 .is-live :is(.i-pop1,.i-pop2,.i-pop3){transform-box:fill-box;transform-origin:center;animation:i-pop .3s .3s cubic-bezier(.3,1.5,.6,1) backwards}
 .is-live .i-pop2{animation-delay:.46s}
 .is-live .i-pop3{animation-delay:.62s}
 .is-live :is(.i-snap1,.i-snap2,.i-snap3){animation:i-snap .38s cubic-bezier(.3,1.3,.6,1) backwards}
 .is-live .i-snap2{animation-delay:.2s}
 .is-live .i-snap3{animation-delay:.4s}
 .is-live .i-visit{animation:i-visit 1s cubic-bezier(.45,0,.55,1)}
 .is-live :is(.i-state1,.i-state2,.i-state3){transform-box:fill-box;transform-origin:center;animation:i-state .26s .3s ease-in-out}
 .is-live .i-state3{animation-delay:.6s}
 .is-live .i-state1{animation-delay:.76s}
 .is-live .i-loop{animation:i-turn 1s cubic-bezier(.45,0,.3,1)}
 .is-live .i-beat{animation:i-press .4s .5s ease-in-out}
 .is-live :is(.i-key1,.i-key2){transform-box:fill-box;transform-origin:0 50%;animation:i-type .28s .05s steps(4) backwards}
 .is-live .i-key2{animation-delay:.36s}
 .is-live .i-cursor{animation:i-cursor 1s steps(1)}
 .is-live :is(.i-plug1,.i-plug2,.i-plug3){animation:i-plugin .34s cubic-bezier(.3,1.2,.6,1) backwards}
 .is-live .i-plug2{animation-delay:.16s}
 .is-live .i-plug3{animation-delay:.32s}
 .is-live :is(.i-screw1,.i-screw2,.i-screw3){transform-box:fill-box;transform-origin:center;animation:i-screw .5s .3s ease-out}
 .is-live .i-screw2{animation-delay:.46s}
 .is-live .i-screw3{animation-delay:.62s}
 .is-live .i-cross{animation:i-cross .85s linear}
 .is-live .i-spark{animation:i-spark .8s steps(1)}
 .is-live .i-arm{transform-origin:4px 2.9px;animation:i-arm 1s cubic-bezier(.4,0,.2,1)}
 .is-live .i-warm{animation:i-warm 1s ease-out backwards}
 .is-live .i-heat{animation:i-heat .9s ease-in-out}
 .is-live .i-blade{transform-origin:8.15px 12.25px;animation:i-blade 1.1s cubic-bezier(.45,0,.3,1)}
 .is-live .i-knob{transform-origin:8px 4.4px;animation:i-blade 1.1s cubic-bezier(.45,0,.3,1)}
 .is-live .i-drain{animation:i-drain .8s cubic-bezier(.4,0,.6,1)}
 .is-live .i-send{animation:i-send .9s linear}
 .is-live .i-dial{transform-origin:8px 9.6px;animation:i-dial .9s cubic-bezier(.45,0,.3,1)}
 .is-live .i-read{animation:i-read .9s steps(1)}
 .is-live :is(.i-rise1,.i-rise2,.i-rise3){animation:i-rise .7s ease-in backwards}
 .is-live .i-rise2{animation-delay:.2s}
 .is-live .i-rise3{animation-delay:.4s}
 .is-live .i-fall{animation:i-fall .45s ease-in 2}
 .is-live .i-back{transform-origin:8px 10px;animation:i-back .9s cubic-bezier(.45,0,.3,1)}
 .is-live .i-hand{transform-origin:8px 10.3px;animation:i-back .9s cubic-bezier(.45,0,.3,1)}
 .is-live .i-point{animation:i-point .9s cubic-bezier(.4,0,.2,1)}
 .is-live .i-scan{animation:i-scan 1s cubic-bezier(.45,0,.3,1)}
 .is-live .i-odd{transform-origin:8.6px 11.1px;animation:i-odd 1s cubic-bezier(.3,1.2,.6,1)}
 .is-live .i-badge{animation:i-badge 1s cubic-bezier(.4,0,.2,1)}
 .is-live .i-crane{animation:i-crane .8s cubic-bezier(.4,0,.3,1) backwards}
 .is-live .i-vane{transform-origin:6.95px 8px;animation:i-vane 1s cubic-bezier(.45,0,.3,1)}
 .is-live .i-coilon{animation:i-coilon 1s ease-in-out}
 .is-live .i-gust{animation:i-gust .8s ease-in-out}
 .is-live .i-slat{transform-box:fill-box;transform-origin:center;animation:i-slat 1.1s cubic-bezier(.45,0,.3,1)}
 .is-live .i-walk{animation:i-walk 1.1s cubic-bezier(.45,0,.3,1)}
 .is-live .i-flame{transform-origin:7.6px 12px;animation:i-flame .9s ease-in-out}
 .is-live .i-night{transform-origin:7.3px 7.3px;animation:i-turn 1s cubic-bezier(.45,0,.2,1)}
 .is-live .i-roll{animation:i-roll .8s cubic-bezier(.3,.8,.4,1)}
 .is-live .i-write2{stroke-dasharray:1;animation:i-write2 .5s .45s cubic-bezier(.4,0,.6,1) backwards}
 .is-live .i-plugin{animation:i-plugin2 .8s cubic-bezier(.3,0,.2,1)}
 .is-live .i-msg1{animation:i-msg1 .85s cubic-bezier(.4,0,.2,1)}
 .is-live .i-msg2{animation:i-msg2 .85s cubic-bezier(.4,0,.2,1)}
 .is-live .i-msg3{animation:i-msg3 .85s cubic-bezier(.4,0,.2,1)}
 .is-live .i-flame2{transform-origin:8px 12px;animation:i-flame .9s ease-in-out}
 .is-live .i-stamp{transform-origin:11.3px 10px;animation:i-stamp .6s .35s cubic-bezier(.3,0,.2,1) backwards}
 .is-live .i-globe{transform-origin:5.9px 5.9px;animation:i-globe 1.1s ease-in-out}
 .is-live .i-hat{transform-origin:10px 14px;animation:i-hat .8s .1s ease-in-out}
 .is-live .i-tagswing{transform-origin:8px 1px;animation:i-tagswing .95s ease-in-out}
 .is-live :is(.i-calc1,.i-calc2,.i-calc3){animation:i-calc .2s .05s ease-out 1}
 .is-live .i-calc2{animation-delay:.25s}
 .is-live .i-calc3{animation-delay:.45s}
 .is-live .i-coin{transform-origin:11.8px 11.4px;animation:i-coin .7s .35s ease-in-out}
 .is-live :is(.i-bar1,.i-bar2,.i-bar3){transform-box:fill-box;transform-origin:0 50%;animation:i-bar .3s cubic-bezier(.3,0,.2,1) backwards}
 .is-live .i-bar2{animation-delay:.25s}
 .is-live .i-bar3{animation-delay:.5s}
 .is-live :is(.i-tick1,.i-tick2,.i-tick3){stroke-dasharray:1;animation:i-write2 .25s .05s linear backwards}
 .is-live .i-tick2{animation-delay:.35s}
 .is-live .i-tick3{animation-delay:.65s}
 .is-live .i-wrench{transform-origin:9px 9px;animation:i-wrench .85s cubic-bezier(.3,0,.2,1)}
 .is-live .i-turnlight{transform-origin:8px 5px;animation:i-turnlight 1s linear}
 .is-live .i-flash{animation:i-flash 1s steps(1)}
 .is-live .i-sweep{transform-origin:8px 6.9px;animation:i-sweep 1s cubic-bezier(.4,0,.3,1)}
 .is-live .i-tassel{transform-origin:8px 5.9px;animation:i-tassel .95s ease-in-out}
 .is-live :is(.i-bub1,.i-bub2,.i-bub3){animation:i-bub .9s ease-in}
 .is-live .i-bub2{animation-delay:.15s}
 .is-live .i-bub3{animation-delay:.3s}
 .is-live .i-drive{transform-origin:9px 11.8px;animation:i-drive .9s ease-in-out}
 .is-live .i-toggle{transform-origin:4.7px 10.2px;animation:i-toggle 1s cubic-bezier(.3,0,.2,1)}
 .is-live .i-glow{transform-origin:11.2px 8.2px;animation:i-glow 1s ease-out}
 .is-live .i-jawa{transform-origin:11px 5.6px;animation:i-jawa .9s cubic-bezier(.4,0,.2,1)}
 .is-live .i-jawb{transform-origin:11px 5.6px;animation:i-jawb .9s cubic-bezier(.4,0,.2,1)}
 .is-live .i-cube{transform-origin:8px 12px;animation:i-cube .9s ease-in-out}
 .event-date.is-live strong{transform-origin:50% 0;animation:i-leaf .55s cubic-bezier(.4,0,.2,1)}
}
@keyframes i-gear1{to{transform:rotate(80deg)}}
@keyframes i-gear2{to{transform:rotate(-120deg)}}
@keyframes i-turn{to{transform:rotate(360deg)}}
@keyframes i-swing{18%{transform:rotate(13deg)}40%{transform:rotate(-10deg)}62%{transform:rotate(6deg)}82%{transform:rotate(-3deg)}}
@keyframes i-clapper{24%{transform:translateX(1.1px)}46%{transform:translateX(-1px)}68%{transform:translateX(.6px)}}
@keyframes i-flap{35%,60%{transform:skewX(-13deg) scaleY(.84)}}
@keyframes i-up{45%{transform:translateY(-1.6px)}}
@keyframes i-left{45%{transform:translateX(-1.6px)}}
@keyframes i-right{45%{transform:translateX(1.6px)}}
@keyframes i-blink{0%,50%{opacity:.15}25%,75%{opacity:1}}
@keyframes i-flick{0%,22%,56%,70%{opacity:.15}12%,40%,62%,84%{opacity:1}}
@keyframes i-drop{0%,99%{opacity:1}100%{opacity:1;transform:translateY(1.9px)}}
@keyframes i-shackle{35%,60%{transform:translateY(-1.1px)}}
@keyframes i-tilt{30%,65%{transform:rotate(-6deg)}}
@keyframes i-wink{22%,46%{transform:none}34%{transform:scaleY(.1)}58%{transform:scaleY(.1)}70%{transform:none}}
@keyframes i-drawer{40%,60%{transform:translateY(.9px) scale(1.1)}}
@keyframes i-drift{45%{transform:translateX(1px)}}
@keyframes i-swoop{from{transform:rotate(-34deg);opacity:0}40%{opacity:1}}
@keyframes i-write{from{stroke-dashoffset:12}to{stroke-dashoffset:0}}
@keyframes i-fan1{40%,60%{transform:rotate(5deg)}}
@keyframes i-fan2{40%,60%{transform:rotate(10deg)}}
@keyframes i-grow{from{transform:scaleY(.12)}}
@keyframes i-leaf{45%{transform:scaleY(0)}50%{transform:scaleY(0)}}
@keyframes i-look{25%{transform:translate(-.9px,-.4px)}50%{transform:translate(.2px,-1px)}75%{transform:translate(1px,.2px)}}
@keyframes i-in{from{opacity:1}to{opacity:1;transform:translateX(3.6px)}}
@keyframes i-out{from{opacity:1}to{opacity:1;transform:translateX(2.8px)}}
@keyframes i-press{40%{transform:scale(.86)}}
@keyframes i-sign{35%{transform:scaleX(.72)}70%{transform:scaleX(1.05)}}
@keyframes i-sheet{45%{transform:rotate(-5deg)}}
@keyframes i-hour{to{transform:rotate(calc(var(--cx-hour,305deg) + 360deg))}}
@keyframes i-minute{to{transform:rotate(calc(var(--cx-minute,60deg) + 720deg))}}
@keyframes i-hop{45%{transform:translateY(-1.1px)}}
@keyframes i-star{50%{transform:rotate(44deg) scale(1.1)}to{transform:rotate(72deg)}}
@keyframes i-pencil{0%{transform:translate(-3.6px,-3.4px)}28%{transform:translate(.6px,-3.4px)}36%{transform:translate(-3.6px,-1.8px)}60%{transform:translate(-.6px,-1.8px)}68%{transform:translate(-3.6px,-.3px)}84%{transform:translate(-1.6px,-.3px)}}
@keyframes i-lid{35%,62%{transform:translate(-.3px,-.7px) rotate(-9deg)}}
@keyframes i-beans{45%{transform:translateY(-.9px)}}
@keyframes i-door{32%,64%{transform:scaleX(.22)}}
@keyframes i-smoke{0%{opacity:0}30%{opacity:1}100%{opacity:0;transform:translate(1.6px,-.4px)}}
@keyframes i-tri{45%{transform:translateX(1px)}}
@keyframes i-bar{from{transform:scaleX(.02)}}
@keyframes i-knob{from{transform:translateX(-4.6px)}}
@keyframes i-sun{from{transform:translateY(5px)}}
@keyframes i-window{0%{opacity:0}20%,80%{opacity:1}}
@keyframes i-lamp{0%,34%{opacity:1}35%,99%{opacity:.35}}
@keyframes i-lampb{0%,33%{opacity:.35}34%,66%{opacity:1}67%,99%{opacity:.35}}
@keyframes i-lampc{0%,66%{opacity:.35}67%{opacity:1}}
@keyframes i-token{0%,100%{opacity:1}100%{transform:translateX(13.6px)}}
@keyframes i-rock{30%{transform:rotate(-9deg)}65%{transform:rotate(6deg)}}
@keyframes i-twinkle{45%{transform:scale(.25)}}
@keyframes i-legs{20%,60%{transform:rotate(5deg)}40%,80%{transform:rotate(-5deg)}}
@keyframes i-hopa{0%{opacity:1}45%{opacity:1;transform:translateX(2.9px)}100%{opacity:1;transform:translate(2.9px,3px)}}
@keyframes i-hopb{0%{opacity:1}50%{opacity:1;transform:translateY(4.7px)}100%{opacity:1;transform:translate(4.4px,4.7px)}}
@keyframes i-hopc{0%{opacity:1}50%{opacity:1;transform:translateX(3.4px)}100%{opacity:1;transform:translate(3.4px,3.1px)}}
@keyframes i-hopd{0%{opacity:1}35%{opacity:1;transform:translateX(1.4px)}70%{opacity:1;transform:translate(1.4px,2px)}100%{opacity:1;transform:translate(2.4px,2px)}}
@keyframes i-show{0%,100%{opacity:1}}
@keyframes i-type{from{transform:scaleX(0)}}
@keyframes i-wire{from{stroke-dashoffset:9}to{stroke-dashoffset:0}}
@keyframes i-runa{0%{opacity:1}32%{opacity:1;transform:translateX(2.1px)}70%{opacity:1;transform:translate(2.1px,3.3px)}100%{opacity:1;transform:translate(4.2px,3.3px)}}
@keyframes i-runb{0%{opacity:1}32%{opacity:1;transform:translateX(2.1px)}70%{opacity:1;transform:translate(2.1px,-3.3px)}100%{opacity:1;transform:translate(4.2px,-3.3px)}}
@keyframes i-lit{0%,55%{opacity:0}56%,68%{opacity:1}69%,76%{opacity:0}77%{opacity:1}}
@keyframes i-lit2{0%,86%{opacity:0}87%{opacity:1}}
@keyframes i-bracel{from{transform:translateX(3.4px)}}
@keyframes i-bracer{from{transform:translateX(-3.4px)}}
@keyframes i-pop{from{transform:scale(0)}}
@keyframes i-snap{from{opacity:0;transform:translate(4px,1.6px)}}
@keyframes i-visit{12%{transform:none}38%,46%{transform:translate(5px,8.6px)}68%,76%{transform:translate(-5px,8.6px)}}
@keyframes i-state{50%{transform:scale(1.16)}}
@keyframes i-cursor{0%{opacity:0;transform:translateY(0)}62%{opacity:1}75%{opacity:0}87%{opacity:1}}
@keyframes i-plugin{from{transform:translateY(-3.6px)}}
@keyframes i-screw{to{transform:rotate(360deg)}}
@keyframes i-cross{0%{opacity:1}92%{opacity:1;transform:translateX(7.8px)}100%{opacity:0;transform:translateX(7.8px)}}
@keyframes i-spark{0%,30%,60%{opacity:.15}15%,45%,75%{opacity:1}}
@keyframes i-arm{0%,45%{transform:rotate(-9deg)}60%,100%{transform:none}}
@keyframes i-warm{from{opacity:0;stroke-dasharray:0 2}to{stroke-dasharray:2 0}}
@keyframes i-heat{0%{opacity:0;transform:translateY(1.4px)}50%{opacity:1}}
@keyframes i-blade{50%,60%{transform:rotate(90deg)}}
@keyframes i-drain{0%{opacity:1}25%{opacity:1;transform:translate(0,2px)}55%{opacity:1;transform:translate(-3.3px,2.6px)}90%{opacity:1;transform:translate(-3.3px,5px)}100%{opacity:0;transform:translate(-3.3px,5px)}}
@keyframes i-send{0%{opacity:1}94%{opacity:1;transform:translateX(8.8px)}100%{opacity:0;transform:translateX(8.8px)}}
@keyframes i-dial{0%{transform:rotate(-120deg)}60%,100%{transform:none}}
@keyframes i-read{0%{opacity:0}60%{opacity:1}70%{opacity:0}80%{opacity:1}}
@keyframes i-rise{from{transform:translateY(2px)}to{transform:translateY(-3.4px)}}
@keyframes i-fall{from{transform:translateY(-1.6px)}to{transform:translateY(2px)}}
@keyframes i-back{to{transform:rotate(-360deg)}}
@keyframes i-point{0%{transform:translate(-2.6px,1.4px)}60%{transform:none}72%{transform:scale(.8)}84%,100%{transform:none}}
@keyframes i-scan{0%{transform:translate(-4.6px,0)}70%,100%{transform:none}}
@keyframes i-odd{0%,55%{transform:scaleY(.45)}}
@keyframes i-badge{0%,100%{transform:none}35%,65%{transform:translateX(1.7px)}}
@keyframes i-crane{from{transform:translateY(-3.4px)}}
@keyframes i-vane{0%{transform:rotate(30deg)}55%,70%{transform:rotate(-58deg)}100%{transform:none}}
@keyframes i-coilon{0%,30%{opacity:.35}65%,100%{opacity:1}}
@keyframes i-gust{0%{opacity:0;transform:translateX(-1.6px)}60%{opacity:1;transform:translateX(.5px)}}
@keyframes i-slat{0%{transform:scaleY(1.9)}55%,75%{transform:scaleY(.45)}100%{transform:none}}
@keyframes i-walk{0%{transform:translate(-2.8px,-3px)}65%{transform:translate(2.8px,3px)}}
@keyframes i-flame{25%{transform:scale(.86,1.13)}50%{transform:scale(1.06,.9)}75%{transform:scale(.92,1.08)}}
@keyframes i-roll{0%{transform:translateY(-9.6px)}}
@keyframes i-write2{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
@keyframes i-plugin2{0%{transform:none}35%{transform:translateX(-3px)}70%{transform:translateX(.3px)}}
@keyframes i-msg1{0%{opacity:0}20%,80%{opacity:1}100%{opacity:0;transform:translateY(-6.3px)}}
@keyframes i-msg2{0%{opacity:0}20%,80%{opacity:1}100%{opacity:0;transform:translate(-5.3px,4.6px)}}
@keyframes i-msg3{0%{opacity:0}20%,80%{opacity:1}100%{opacity:0;transform:translate(5.3px,4.6px)}}
@keyframes i-stamp{0%{opacity:0;transform:translateY(-3px) scale(1.5)}55%{opacity:1;transform:scale(.92)}100%{transform:none}}
@keyframes i-globe{0%{transform:scaleX(.1)}50%{transform:scaleX(1.9)}100%{transform:none}}
@keyframes i-hat{0%,100%{transform:none}30%{transform:translateY(-2px) rotate(-9deg)}65%{transform:translateY(-.6px) rotate(4deg)}}
@keyframes i-tagswing{0%,100%{transform:none}20%{transform:rotate(-9deg)}50%{transform:rotate(7deg)}75%{transform:rotate(-3deg)}}
@keyframes i-calc{50%{fill:#8fc2f2}}
@keyframes i-coin{0%,100%{transform:none}50%{transform:scaleX(.12)}}
@keyframes i-wrench{0%,100%{transform:none}35%{transform:translateY(-1.2px) rotate(-14deg)}65%{transform:translateY(-1px) rotate(10deg)}}
@keyframes i-turnlight{0%,100%{transform:none}25%,75%{transform:scaleX(.15)}50%{transform:scaleX(1.5)}}
@keyframes i-flash{0%,50%{opacity:1}25%,75%{opacity:0}}
@keyframes i-sweep{0%{transform:none}55%{transform:rotate(88deg)}75%{transform:rotate(78deg)}100%{transform:none}}
@keyframes i-tassel{0%,100%{transform:none}30%{transform:rotate(-7deg)}65%{transform:rotate(5deg)}}
@keyframes i-bub{0%{transform:none}70%{opacity:1}100%{transform:translateY(-3px);opacity:0}}
@keyframes i-drive{0%,100%{transform:none}25%,75%{transform:rotate(10deg)}50%{transform:rotate(-10deg)}}
@keyframes i-toggle{0%{transform:rotate(-28deg)}30%{transform:rotate(-28deg)}50%,100%{transform:none}}
@keyframes i-glow{0%,45%{opacity:0;transform:scale(.6)}60%{opacity:1;transform:none}100%{opacity:0;transform:scale(1.15)}}
@keyframes i-jawa{0%,100%{transform:none}30%{transform:rotate(7deg)}65%{transform:rotate(-9deg)}}
@keyframes i-jawb{0%,100%{transform:none}30%{transform:rotate(-5deg)}65%{transform:rotate(6deg)}}
@keyframes i-cube{0%,100%{transform:none}28%{transform:translateY(-1.1px) scaleX(.72)}52%{transform:translateY(-1.1px) scaleX(1.04)}76%{transform:translateY(-.3px) scaleX(.9)}}
`;
export const ICON_MOTION_SCRIPT=`(()=>{'use strict';const calm=matchMedia('(prefers-reduced-motion: reduce)'),HOST='.collection-card,.resource,.collection-hero,article,h1';let over=null,wait=0;
const play=part=>{if(!part||calm.matches||part.classList.contains('is-live'))return;part.classList.add('is-live');setTimeout(()=>part.classList.remove('is-live'),1050);};
document.addEventListener('pointerover',event=>{if(event.pointerType==='touch')return;const host=event.target.closest(HOST);if(host===over)return;over=host;clearTimeout(wait);if(host)wait=setTimeout(()=>play(host.querySelector('.wb-icon')),70);},{passive:true});
document.addEventListener('pointerdown',event=>{if(event.pointerType==='touch')play(event.target.closest(HOST)?.querySelector('.wb-icon'));},{passive:true});
})();`;
