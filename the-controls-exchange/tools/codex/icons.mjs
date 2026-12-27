import {createHash} from 'node:crypto';
// Fixed local artwork: original interface symbols and reviewed identifying logos.
// Manufacturer and creator marks identify subjects/publishers, not endorsement.
// Shared Lucid-style gradients; every page that draws icons includes this once.
export const ICON_DEFS="<svg class=\"icon-defs\" aria-hidden=\"true\" focusable=\"false\" width=\"0\" height=\"0\"><defs><linearGradient id=\"cxl-metal\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#ffffff\"/><stop offset=\".5\" stop-color=\"#e4e7ea\"/><stop offset=\"1\" stop-color=\"#b9bfc5\"/></linearGradient><linearGradient id=\"cxl-steel\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#eef0f2\"/><stop offset=\".5\" stop-color=\"#b8bec4\"/><stop offset=\"1\" stop-color=\"#7f878f\"/></linearGradient><linearGradient id=\"cxl-dark\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#7b838b\"/><stop offset=\".5\" stop-color=\"#4a5157\"/><stop offset=\"1\" stop-color=\"#2a2f34\"/></linearGradient><linearGradient id=\"cxl-gold\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#fff4b8\"/><stop offset=\".5\" stop-color=\"#f4c64e\"/><stop offset=\"1\" stop-color=\"#c8891a\"/></linearGradient><linearGradient id=\"cxl-fox\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#ffd27a\"/><stop offset=\".5\" stop-color=\"#f0962a\"/><stop offset=\"1\" stop-color=\"#bd630f\"/></linearGradient><linearGradient id=\"cxl-blue\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#a8d6ff\"/><stop offset=\".5\" stop-color=\"#3f8ddc\"/><stop offset=\"1\" stop-color=\"#1c5aa7\"/></linearGradient><linearGradient id=\"cxl-screen\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#9cc8f4\"/><stop offset=\".5\" stop-color=\"#3a7cd0\"/><stop offset=\"1\" stop-color=\"#1c4c99\"/></linearGradient><linearGradient id=\"cxl-red\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#ff9a86\"/><stop offset=\".5\" stop-color=\"#e33f2c\"/><stop offset=\"1\" stop-color=\"#a91e12\"/></linearGradient><linearGradient id=\"cxl-cream\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#fffdf0\"/><stop offset=\".5\" stop-color=\"#f8e7b2\"/><stop offset=\"1\" stop-color=\"#e9cd7f\"/></linearGradient><linearGradient id=\"cxl-paper\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#ffffff\"/><stop offset=\".5\" stop-color=\"#f3f4f6\"/><stop offset=\"1\" stop-color=\"#dde0e4\"/></linearGradient><linearGradient id=\"cxl-folder\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#fff0b3\"/><stop offset=\".5\" stop-color=\"#f7cf5c\"/><stop offset=\"1\" stop-color=\"#dca22a\"/></linearGradient><linearGradient id=\"cxl-folderb\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#f6d56b\"/><stop offset=\".5\" stop-color=\"#e5ae33\"/><stop offset=\"1\" stop-color=\"#c78c1c\"/></linearGradient><linearGradient id=\"cxl-green\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#d4f7c4\"/><stop offset=\".5\" stop-color=\"#5cc44f\"/><stop offset=\"1\" stop-color=\"#2c8a2b\"/></linearGradient><linearGradient id=\"cxl-purple\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#ead8fb\"/><stop offset=\".5\" stop-color=\"#a274db\"/><stop offset=\"1\" stop-color=\"#6b40a8\"/></linearGradient><linearGradient id=\"cxl-glass\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#ffffff\"/><stop offset=\".5\" stop-color=\"#eef4fa\"/><stop offset=\"1\" stop-color=\"#c9d7e5\"/></linearGradient><linearGradient id=\"cxl-sky\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#d7efff\"/><stop offset=\".5\" stop-color=\"#9fd2f7\"/><stop offset=\"1\" stop-color=\"#6bb2e6\"/></linearGradient><linearGradient id=\"cxl-chart\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#fde9a0\"/><stop offset=\".5\" stop-color=\"#f2c24c\"/><stop offset=\"1\" stop-color=\"#d39421\"/></linearGradient><linearGradient id=\"cxl-wood\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#c99a63\"/><stop offset=\".5\" stop-color=\"#9a6a36\"/><stop offset=\"1\" stop-color=\"#6f4a22\"/></linearGradient><linearGradient id=\"cxl-orange\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#ffd08a\"/><stop offset=\".5\" stop-color=\"#f59a32\"/><stop offset=\"1\" stop-color=\"#c9650e\"/></linearGradient><linearGradient id=\"cxl-steelh\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"0\"><stop offset=\"0\" stop-color=\"#8a929a\"/><stop offset=\"0.3\" stop-color=\"#f7f9fa\"/><stop offset=\"0.65\" stop-color=\"#bcc3c9\"/><stop offset=\"1\" stop-color=\"#6d757d\"/></linearGradient><linearGradient id=\"cxl-goldh\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"0\"><stop offset=\"0\" stop-color=\"#c88d1c\"/><stop offset=\"0.28\" stop-color=\"#ffeeb0\"/><stop offset=\"0.62\" stop-color=\"#efba42\"/><stop offset=\"1\" stop-color=\"#a96d0c\"/></linearGradient><linearGradient id=\"cxl-case\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#fdfdfc\"/><stop offset=\"0.55\" stop-color=\"#e9ebe8\"/><stop offset=\"1\" stop-color=\"#c6cbc9\"/></linearGradient><linearGradient id=\"cxl-char\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#6d757d\"/><stop offset=\"0.12\" stop-color=\"#454c53\"/><stop offset=\"1\" stop-color=\"#22272b\"/></linearGradient><linearGradient id=\"cxl-lcd\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#2b5f8f\"/><stop offset=\"1\" stop-color=\"#0f2f52\"/></linearGradient><radialGradient id=\"cxl-bgreen\" cx=\".36\" cy=\".3\" r=\".75\"><stop offset=\"0\" stop-color=\"#eaffdf\"/><stop offset=\"0.5\" stop-color=\"#55c647\"/><stop offset=\"1\" stop-color=\"#1c7a1d\"/></radialGradient><radialGradient id=\"cxl-bpurple\" cx=\".36\" cy=\".3\" r=\".75\"><stop offset=\"0\" stop-color=\"#f3e6ff\"/><stop offset=\"0.5\" stop-color=\"#a06fe0\"/><stop offset=\"1\" stop-color=\"#56309a\"/></radialGradient><radialGradient id=\"cxl-borange\" cx=\".36\" cy=\".3\" r=\".75\"><stop offset=\"0\" stop-color=\"#fff0cf\"/><stop offset=\"0.5\" stop-color=\"#f59a32\"/><stop offset=\"1\" stop-color=\"#b1560a\"/></radialGradient><radialGradient id=\"cxl-bblue\" cx=\".36\" cy=\".3\" r=\".75\"><stop offset=\"0\" stop-color=\"#e2f2ff\"/><stop offset=\"0.5\" stop-color=\"#4a97e6\"/><stop offset=\"1\" stop-color=\"#1a55a3\"/></radialGradient><radialGradient id=\"cxl-bred\" cx=\".36\" cy=\".3\" r=\".75\"><stop offset=\"0\" stop-color=\"#ffe0d8\"/><stop offset=\"0.5\" stop-color=\"#e8412e\"/><stop offset=\"1\" stop-color=\"#96170c\"/></radialGradient><radialGradient id=\"cxl-moon\" cx=\".36\" cy=\".3\" r=\".75\"><stop offset=\"0\" stop-color=\"#fffbe0\"/><stop offset=\"0.5\" stop-color=\"#f6cb55\"/><stop offset=\"1\" stop-color=\"#bd7d10\"/></radialGradient></defs></svg>";

export const ICON_ART=Object.freeze({
  "protocol-opcua": "<img class=\"logo-image\" src=\"icons/protocol-opcua.png\" alt=\"\" width=\"128\" height=\"128\" decoding=\"async\">",
  "wall-module": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><rect x=\"1.9\" y=\"1\" width=\"12.2\" height=\"14\" rx=\"1.9\" fill=\"url(#cxl-case)\" stroke=\"#565e66\" stroke-width=\".8\"/><path d=\"M3.5 1.9h9\" stroke=\"#fff\" stroke-width=\".6\" stroke-linecap=\"round\"/><rect x=\"3.2\" y=\"3\" width=\"9.6\" height=\"6.5\" rx=\".6\" fill=\"url(#cxl-lcd)\" stroke=\"#3b434a\" stroke-width=\".6\"/><g class=\"i-led1\"><path transform=\"translate(4.3 4.3) scale(0.65)\" d=\"M0 0H3.4L1.3 5.4\" stroke=\"#e8f6ff\" stroke-width=\"1.23\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path transform=\"translate(7.2 4.3) scale(0.65)\" d=\"M.1 1.4C.1.5.8 0 1.7 0S3.3.6 3.3 1.5C3.3 3 .1 3.6.1 5.4H3.4\" stroke=\"#e8f6ff\" stroke-width=\"1.23\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></g><g transform=\"translate(11.1 7.9)\"><g class=\"i-fan\"><path transform=\"rotate(0)\" d=\"M0 0C-.9-.4-.7-1.3 0-1.3.5-1 .4-.3 0 0z\" fill=\"#8ff08a\"/><path transform=\"rotate(120)\" d=\"M0 0C-.9-.4-.7-1.3 0-1.3.5-1 .4-.3 0 0z\" fill=\"#8ff08a\"/><path transform=\"rotate(240)\" d=\"M0 0C-.9-.4-.7-1.3 0-1.3.5-1 .4-.3 0 0z\" fill=\"#8ff08a\"/></g></g><circle cx=\"10.5\" cy=\"4.7\" r=\".45\" fill=\"none\" stroke=\"#e8f6ff\" stroke-width=\".45\"/><circle cx=\"4.6\" cy=\"12.2\" r=\"1.2\" fill=\"url(#cxl-metal)\" stroke=\"#69717a\" stroke-width=\".55\"/><circle cx=\"8\" cy=\"12.2\" r=\"1.2\" fill=\"url(#cxl-red)\" stroke=\"#86190e\" stroke-width=\".55\"/><circle cx=\"11.4\" cy=\"12.2\" r=\"1.2\" fill=\"url(#cxl-blue)\" stroke=\"#174886\" stroke-width=\".55\"/><path d=\"M4 12.2h1.2\" stroke=\"#434b52\" stroke-width=\".5\"/><path d=\"M7.3 12.4l.7-.7.7.7M10.7 12l.7.7.7-.7\" stroke=\"#fff\" stroke-width=\".5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>",
  "plc": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><rect x=\".2\" y=\"7\" width=\"15.6\" height=\"2.2\" rx=\".2\" fill=\"url(#cxl-steel)\" stroke=\"#565e66\" stroke-width=\".5\"/><rect x=\".8\" y=\"1.3\" width=\"5.6\" height=\"13.4\" rx=\".6\" fill=\"url(#cxl-case)\" stroke=\"#434b52\" stroke-width=\".8\"/><rect x=\"1.7\" y=\"2.4\" width=\"3.8\" height=\"2.9\" rx=\".3\" fill=\"url(#cxl-lcd)\" stroke=\"#3b434a\" stroke-width=\".4\"/><path d=\"M2.3 3.4h2.2M2.3 4.4h1.4\" stroke=\"#8ff08a\" stroke-width=\".5\" stroke-linecap=\"round\"/><circle cx=\"2.2\" cy=\"6.7\" r=\".6\" fill=\"#4fdc48\" stroke=\"#17651a\" stroke-width=\".3\" class=\"i-led1\"/><circle cx=\"3.6\" cy=\"6.7\" r=\".6\" fill=\"#ffc533\" stroke=\"#8a6005\" stroke-width=\".3\"/><circle cx=\"5\" cy=\"6.7\" r=\".6\" fill=\"#ef3b2d\" stroke=\"#86190e\" stroke-width=\".3\"/><rect x=\"1.8\" y=\"8.5\" width=\"3.6\" height=\"1.2\" rx=\".2\" fill=\"#c9ced4\" stroke=\"#69717a\" stroke-width=\".35\"/><rect x=\"1.9\" y=\"10.8\" width=\"1.5\" height=\"2.6\" rx=\".2\" fill=\"#22272b\"/><rect x=\"3.9\" y=\"10.8\" width=\"1.5\" height=\"2.6\" rx=\".2\" fill=\"#22272b\"/><rect x=\"6.8\" y=\"2\" width=\"2.6\" height=\"12\" rx=\".4\" fill=\"url(#cxl-blue)\" stroke=\"#123c72\" stroke-width=\".65\"/><path d=\"M7.3 2.7h1.6\" stroke=\"#fff\" stroke-width=\".4\" stroke-linecap=\"round\" stroke-opacity=\"0.8\"/><circle cx=\"7.6\" cy=\"4\" r=\".4\" fill=\"#fff\" class=\"i-led1\"/><circle cx=\"7.6\" cy=\"5.3\" r=\".4\" fill=\"#fff\" class=\"i-led2\"/><circle cx=\"7.6\" cy=\"6.6\" r=\".4\" fill=\"#fff\" class=\"i-led3\"/><rect x=\"7.3\" y=\"8.3\" width=\"1.6\" height=\"4.8\" rx=\".2\" fill=\"#22272b\"/><path d=\"M8.1 8.9v3.7\" stroke=\"#e6eaee\" stroke-width=\".7\" stroke-dasharray=\".6 .5\"/><rect x=\"9.75\" y=\"2\" width=\"2.6\" height=\"12\" rx=\".4\" fill=\"url(#cxl-green)\" stroke=\"#1c5f1b\" stroke-width=\".65\"/><path d=\"M10.25 2.7h1.6\" stroke=\"#fff\" stroke-width=\".4\" stroke-linecap=\"round\" stroke-opacity=\"0.8\"/><circle cx=\"10.55\" cy=\"4\" r=\".4\" fill=\"#fff\" class=\"i-led2\"/><circle cx=\"10.55\" cy=\"5.3\" r=\".4\" fill=\"#fff\" class=\"i-led3\"/><circle cx=\"10.55\" cy=\"6.6\" r=\".4\" fill=\"#fff\" class=\"i-led4\"/><rect x=\"10.25\" y=\"8.3\" width=\"1.6\" height=\"4.8\" rx=\".2\" fill=\"#22272b\"/><path d=\"M11.05 8.9v3.7\" stroke=\"#e6eaee\" stroke-width=\".7\" stroke-dasharray=\".6 .5\"/><rect x=\"12.7\" y=\"2\" width=\"2.6\" height=\"12\" rx=\".4\" fill=\"url(#cxl-orange)\" stroke=\"#8a470a\" stroke-width=\".65\"/><path d=\"M13.2 2.7h1.6\" stroke=\"#fff\" stroke-width=\".4\" stroke-linecap=\"round\" stroke-opacity=\"0.8\"/><circle cx=\"13.5\" cy=\"4\" r=\".4\" fill=\"#fff\" class=\"i-led3\"/><circle cx=\"13.5\" cy=\"5.3\" r=\".4\" fill=\"#fff\" class=\"i-led4\"/><circle cx=\"13.5\" cy=\"6.6\" r=\".4\" fill=\"#fff\" class=\"i-led5\"/><rect x=\"13.2\" y=\"8.3\" width=\"1.6\" height=\"4.8\" rx=\".2\" fill=\"#22272b\"/><path d=\"M14 8.9v3.7\" stroke=\"#e6eaee\" stroke-width=\".7\" stroke-dasharray=\".6 .5\"/></svg>",
  "creator-saia-burgess-controls": "<img class=\"logo-image\" src=\"icons/creator-saia-burgess-controls.png\" alt=\"\" width=\"128\" height=\"128\" decoding=\"async\">",
  "creator-connectiontimeout": "<img class=\"logo-image\" src=\"icons/creator-connectiontimeout.png\" alt=\"\" width=\"128\" height=\"128\" decoding=\"async\">",
  "protocol-lorawan": "<img class=\"logo-image\" src=\"icons/protocol-lorawan.png\" alt=\"\" width=\"192\" height=\"72\" decoding=\"async\">",
  "protocol-lora": "<img class=\"logo-image\" src=\"icons/protocol-lora.png\" alt=\"\" width=\"192\" height=\"72\" decoding=\"async\">",
  "creator-lumenradio": "<img class=\"logo-image\" src=\"icons/creator-lumenradio.png\" alt=\"\" width=\"128\" height=\"128\" decoding=\"async\">",
  "protocol-communications": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><rect x=\"4\" y=\".7\" width=\"8\" height=\"4.5\" rx=\".6\" fill=\"url(#cxl-char)\" stroke=\"#3b434a\" stroke-width=\".7\"/><path d=\"M4.9 1.4h6.2\" stroke=\"#9aa4ac\" stroke-width=\".4\" stroke-linecap=\"round\"/><rect x=\"4.9\" y=\"2.1\" width=\"3.5\" height=\"2.1\" rx=\".2\" fill=\"#bff5a4\" stroke=\"#1d5a1b\" stroke-width=\".35\"/><circle cx=\"10.6\" cy=\"2.5\" r=\".5\" fill=\"#6bf05f\" stroke=\"#17651a\" stroke-width=\".25\" class=\"i-led\"/><circle cx=\"10.6\" cy=\"3.9\" r=\".4\" fill=\"#ffc940\"/><path d=\"M8 5.2v2.8\" stroke=\"#434b52\" stroke-width=\"1\"/><path d=\"M.9 8.1h14.2\" stroke=\"#86190e\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><path d=\"M1 7.7h14\" stroke=\"#ff9a86\" stroke-width=\".6\" stroke-linecap=\"round\"/><path d=\"M2.8 9v1.6M8 9v1.6M13.2 9v1.6\" stroke=\"#434b52\" stroke-width=\"1\"/><rect x=\".6\" y=\"10.5\" width=\"4.4\" height=\"4.6\" rx=\".5\" fill=\"url(#cxl-blue)\" stroke=\"#123c72\" stroke-width=\".7\"/><path d=\"M1.4 11.3h2.8\" stroke=\"#e4f2ff\" stroke-width=\".45\" stroke-linecap=\"round\"/><rect x=\"1.4\" y=\"12.1\" width=\"1.8\" height=\"1.5\" rx=\".15\" fill=\"#dff1ff\" stroke=\"#123c72\" stroke-width=\".3\"/><circle cx=\"4.1\" cy=\"12.5\" r=\".4\" fill=\"#6bf05f\" class=\"i-led1\"/><rect x=\"5.8\" y=\"10.5\" width=\"4.4\" height=\"4.6\" rx=\".5\" fill=\"url(#cxl-blue)\" stroke=\"#123c72\" stroke-width=\".7\"/><path d=\"M6.6 11.3h2.8\" stroke=\"#e4f2ff\" stroke-width=\".45\" stroke-linecap=\"round\"/><rect x=\"6.6\" y=\"12.1\" width=\"1.8\" height=\"1.5\" rx=\".15\" fill=\"#dff1ff\" stroke=\"#123c72\" stroke-width=\".3\"/><circle cx=\"9.3\" cy=\"12.5\" r=\".4\" fill=\"#6bf05f\" class=\"i-led2\"/><rect x=\"11\" y=\"10.5\" width=\"4.4\" height=\"4.6\" rx=\".5\" fill=\"url(#cxl-blue)\" stroke=\"#123c72\" stroke-width=\".7\"/><path d=\"M11.8 11.3h2.8\" stroke=\"#e4f2ff\" stroke-width=\".45\" stroke-linecap=\"round\"/><rect x=\"11.8\" y=\"12.1\" width=\"1.8\" height=\"1.5\" rx=\".15\" fill=\"#dff1ff\" stroke=\"#123c72\" stroke-width=\".3\"/><circle cx=\"14.5\" cy=\"12.5\" r=\".4\" fill=\"#6bf05f\" class=\"i-led3\"/><circle cx=\"1.2\" cy=\"8.05\" r=\"1\" fill=\"#ffd23c\" stroke=\"#a06a05\" stroke-width=\".35\" class=\"i-token\" opacity=\"0\"/></svg>",
  "vykon-pro": "<img class=\"logo-image\" src=\"icons/brand-vykon.png\" alt=\"\" width=\"128\" height=\"128\" decoding=\"async\">",
  "folder": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><path d=\"M1.3 13.6V3.5q0-.8.8-.8h3.6q.4 0 .7.35L7.6 4.3h6.3q.8 0 .8.8v8.5z\" fill=\"url(#cxl-folderb)\" stroke=\"#946609\" stroke-width=\".75\" stroke-linejoin=\"round\"/><rect x=\"2.6\" y=\"4.9\" width=\"10.8\" height=\"3\" rx=\".2\" fill=\"#fff\" stroke=\"#b9bfc6\" stroke-width=\".35\"/><g class=\"i-flap\"><path d=\"M1.3 6.9q0-.7.7-.7h12q.7 0 .7.7v6.4q0 .8-.8.8H2.1q-.8 0-.8-.8z\" fill=\"url(#cxl-folder)\" stroke=\"#946609\" stroke-width=\".75\" stroke-linejoin=\"round\"/><path d=\"M2.3 7.2h11.4\" stroke=\"#fffbe0\" stroke-width=\".6\" stroke-linecap=\"round\"/><path d=\"M2.2 13.2h11.6\" stroke=\"#b77d14\" stroke-width=\".45\" stroke-linecap=\"round\" stroke-opacity=\"0.6\"/></g></svg>",
  "folder-up": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><path d=\"M1.3 13.6V3.5q0-.8.8-.8h3.6q.4 0 .7.35L7.6 4.3h6.3q.8 0 .8.8v8.5z\" fill=\"url(#cxl-folderb)\" stroke=\"#946609\" stroke-width=\".75\" stroke-linejoin=\"round\"/><rect x=\"2.6\" y=\"4.9\" width=\"10.8\" height=\"3\" rx=\".2\" fill=\"#fff\" stroke=\"#b9bfc6\" stroke-width=\".35\"/><g class=\"i-flap\"><path d=\"M1.3 6.9q0-.7.7-.7h12q.7 0 .7.7v6.4q0 .8-.8.8H2.1q-.8 0-.8-.8z\" fill=\"url(#cxl-folder)\" stroke=\"#946609\" stroke-width=\".75\" stroke-linejoin=\"round\"/><path d=\"M2.3 7.2h11.4\" stroke=\"#fffbe0\" stroke-width=\".6\" stroke-linecap=\"round\"/><path d=\"M2.2 13.2h11.6\" stroke=\"#b77d14\" stroke-width=\".45\" stroke-linecap=\"round\" stroke-opacity=\"0.6\"/></g><g class=\"i-up\"><path d=\"M8 5.9l3.7 3.6H9.6v3.7H6.4V9.5H4.3z\" fill=\"url(#cxl-green)\" stroke=\"#1f6a1e\" stroke-width=\".75\" stroke-linejoin=\"round\"/><path d=\"M8 7.1 6 9M7.2 9.6v2.8\" stroke=\"#fff\" stroke-width=\".5\" stroke-linecap=\"round\" stroke-opacity=\"0.75\"/></g></svg>",
  "folder-back": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><path d=\"M1.3 13.6V3.5q0-.8.8-.8h3.6q.4 0 .7.35L7.6 4.3h6.3q.8 0 .8.8v8.5z\" fill=\"url(#cxl-folderb)\" stroke=\"#946609\" stroke-width=\".75\" stroke-linejoin=\"round\"/><rect x=\"2.6\" y=\"4.9\" width=\"10.8\" height=\"3\" rx=\".2\" fill=\"#fff\" stroke=\"#b9bfc6\" stroke-width=\".35\"/><g class=\"i-flap\"><path d=\"M1.3 6.9q0-.7.7-.7h12q.7 0 .7.7v6.4q0 .8-.8.8H2.1q-.8 0-.8-.8z\" fill=\"url(#cxl-folder)\" stroke=\"#946609\" stroke-width=\".75\" stroke-linejoin=\"round\"/><path d=\"M2.3 7.2h11.4\" stroke=\"#fffbe0\" stroke-width=\".6\" stroke-linecap=\"round\"/><path d=\"M2.2 13.2h11.6\" stroke=\"#b77d14\" stroke-width=\".45\" stroke-linecap=\"round\" stroke-opacity=\"0.6\"/></g><g class=\"i-left\"><path d=\"M3.2 10.1l3.9-3.6v2.1h5.2v3H7.1v2.1z\" fill=\"url(#cxl-blue)\" stroke=\"#174886\" stroke-width=\".75\" stroke-linejoin=\"round\"/><path d=\"M4.5 9.8 6.5 8M7.3 9.3h4.3\" stroke=\"#fff\" stroke-width=\".5\" stroke-linecap=\"round\" stroke-opacity=\"0.75\"/></g></svg>",
  "folder-forward": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><path d=\"M1.3 13.6V3.5q0-.8.8-.8h3.6q.4 0 .7.35L7.6 4.3h6.3q.8 0 .8.8v8.5z\" fill=\"url(#cxl-folderb)\" stroke=\"#946609\" stroke-width=\".75\" stroke-linejoin=\"round\"/><rect x=\"2.6\" y=\"4.9\" width=\"10.8\" height=\"3\" rx=\".2\" fill=\"#fff\" stroke=\"#b9bfc6\" stroke-width=\".35\"/><g class=\"i-flap\"><path d=\"M1.3 6.9q0-.7.7-.7h12q.7 0 .7.7v6.4q0 .8-.8.8H2.1q-.8 0-.8-.8z\" fill=\"url(#cxl-folder)\" stroke=\"#946609\" stroke-width=\".75\" stroke-linejoin=\"round\"/><path d=\"M2.3 7.2h11.4\" stroke=\"#fffbe0\" stroke-width=\".6\" stroke-linecap=\"round\"/><path d=\"M2.2 13.2h11.6\" stroke=\"#b77d14\" stroke-width=\".45\" stroke-linecap=\"round\" stroke-opacity=\"0.6\"/></g><g class=\"i-right\"><path d=\"M12.8 10.1 8.9 6.5v2.1H3.7v3h5.2v2.1z\" fill=\"url(#cxl-blue)\" stroke=\"#174886\" stroke-width=\".75\" stroke-linejoin=\"round\"/><path d=\"M4.3 9.3h4.4M9.5 8l1.9 1.8\" stroke=\"#fff\" stroke-width=\".5\" stroke-linecap=\"round\" stroke-opacity=\"0.75\"/></g></svg>",
  "host": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><path d=\"M3.1 2.6h9.8l1.8 2.7H1.3z\" fill=\"#fbfcfd\" stroke=\"#69717a\" stroke-width=\".7\" stroke-linejoin=\"round\"/><rect x=\"1.1\" y=\"5.2\" width=\"13.8\" height=\"4.5\" rx=\".8\" fill=\"url(#cxl-steel)\" stroke=\"#565e66\" stroke-width=\".75\"/><path d=\"M2.1 6.1h11.8\" stroke=\"#fff\" stroke-width=\".5\" stroke-linecap=\"round\"/><path d=\"M2.9 7.5h4.6M2.9 8.6h4.6\" stroke=\"#4b535a\" stroke-width=\".55\" stroke-linecap=\"round\"/><rect x=\"9\" y=\"7.1\" width=\"1.9\" height=\"1.4\" rx=\".2\" fill=\"#3a4148\"/><circle cx=\"12.9\" cy=\"7.8\" r=\".75\" fill=\"url(#cxl-bgreen)\" stroke=\"#1f6a1e\" stroke-width=\".3\" class=\"i-led\"/><path d=\"M8 9.7v2.2\" stroke=\"#1d4f91\" stroke-width=\"1.3\"/><path d=\"M8 9.9v1.8\" stroke=\"#8cc4f7\" stroke-width=\".45\"/><circle cx=\"8\" cy=\"10\" r=\".6\" fill=\"#ffd23c\" stroke=\"#a06a05\" stroke-width=\".25\" class=\"i-drop\" opacity=\"0\"/><rect x=\"5.1\" y=\"11.7\" width=\"5.8\" height=\"3.3\" rx=\".6\" fill=\"url(#cxl-blue)\" stroke=\"#174886\" stroke-width=\".75\"/><path d=\"M6 12.5h4\" stroke=\"#e4f2ff\" stroke-width=\".5\" stroke-linecap=\"round\"/><path d=\"M6.6 13.8h1M8.4 13.8h1\" stroke=\"#0f3263\" stroke-width=\".7\"/></svg>",
  "platform": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><path d=\"M2.2 1.1h9l1 1.2H1.2z\" fill=\"#8b949c\" stroke=\"#1b2024\" stroke-width=\".6\" stroke-linejoin=\"round\"/><rect x=\"1.2\" y=\"2.2\" width=\"11\" height=\"12.2\" rx=\".7\" fill=\"url(#cxl-char)\" stroke=\"#3b434a\" stroke-width=\".75\"/><rect x=\"2\" y=\"2.9\" width=\"9.4\" height=\"3\" rx=\".35\" fill=\"#343b41\" stroke=\"#0e1113\" stroke-width=\".4\"/><path d=\"M2.5 3.35h8.4\" stroke=\"#8d979f\" stroke-width=\".35\"/><path d=\"M3 4.2h3.4M3 5h3.4\" stroke=\"#98a3ac\" stroke-width=\".45\" stroke-linecap=\"round\"/><circle cx=\"10.2\" cy=\"4.55\" r=\".62\" fill=\"#6bf05f\" stroke=\"#17651a\" stroke-width=\".25\" class=\"i-led1\"/><circle cx=\"8.5\" cy=\"4.55\" r=\".45\" fill=\"#ffc940\"/><rect x=\"2\" y=\"6.6\" width=\"9.4\" height=\"3\" rx=\".35\" fill=\"#343b41\" stroke=\"#0e1113\" stroke-width=\".4\"/><path d=\"M2.5 7.05h8.4\" stroke=\"#8d979f\" stroke-width=\".35\"/><path d=\"M3 7.9h3.4M3 8.7h3.4\" stroke=\"#98a3ac\" stroke-width=\".45\" stroke-linecap=\"round\"/><circle cx=\"10.2\" cy=\"8.25\" r=\".62\" fill=\"#6bf05f\" stroke=\"#17651a\" stroke-width=\".25\" class=\"i-led2\"/><circle cx=\"8.5\" cy=\"8.25\" r=\".45\" fill=\"#ffc940\"/><rect x=\"2\" y=\"10.3\" width=\"9.4\" height=\"3\" rx=\".35\" fill=\"#343b41\" stroke=\"#0e1113\" stroke-width=\".4\"/><path d=\"M2.5 10.75h8.4\" stroke=\"#8d979f\" stroke-width=\".35\"/><path d=\"M3 11.6h3.4M3 12.4h3.4\" stroke=\"#98a3ac\" stroke-width=\".45\" stroke-linecap=\"round\"/><circle cx=\"10.2\" cy=\"11.95\" r=\".62\" fill=\"#6bf05f\" stroke=\"#17651a\" stroke-width=\".25\" class=\"i-led3\"/><circle cx=\"8.5\" cy=\"11.95\" r=\".45\" fill=\"#ffc940\"/><g class=\"i-shackle\"><path d=\"M10.65 10.5V8.7a1.55 1.55 0 0 1 3.1 0V10.5\" stroke=\"#5f676e\" stroke-width=\"1.35\"/><path d=\"M10.65 10.3V8.7a1.55 1.55 0 0 1 3.1 0\" stroke=\"#e9edf0\" stroke-width=\".5\"/></g><rect x=\"9.2\" y=\"10.1\" width=\"6\" height=\"4.8\" rx=\".9\" fill=\"url(#cxl-goldh)\" stroke=\"#8a5a08\" stroke-width=\".75\"/><path d=\"M10.1 10.85h4.2\" stroke=\"#fffbe2\" stroke-width=\".5\" stroke-linecap=\"round\"/><circle cx=\"12.2\" cy=\"12.31\" r=\".7\" fill=\"#6a4305\"/><path d=\"M12.2 12.31v1.3\" stroke=\"#6a4305\" stroke-width=\".75\" stroke-linecap=\"round\"/></svg>",
  "station": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><g class=\"i-fox\"><path d=\"M1.2 1.2q2.2.8 3.7 3.1 2.1-.6 4.2 0Q10.6 2 12.8 1.2q.9 3.3.2 6.5l-1.5 3.3-4.5 3.6-4.5-3.6L1 7.7Q.3 4.5 1.2 1.2z\" fill=\"url(#cxl-fox)\" stroke=\"#6e390b\" stroke-width=\".75\" stroke-linejoin=\"round\"/><path d=\"M2.1 3q1.2.8 2 2.2L2.6 6.5Q2 4.7 2.1 3zM11.9 3q-1.2.8-2 2.2l1.5 1.3q.6-1.8.5-3.5z\" fill=\"#4a2407\"/><path d=\"M7 5v3.2\" stroke=\"#ffe2a8\" stroke-width=\".7\" stroke-linecap=\"round\" stroke-opacity=\"0.7\"/><path d=\"M1.6 8.4q2.7.1 4.4 2.4l1 1.2 1-1.2q1.7-2.3 4.4-2.4l-1.1 2.4L7 14.2l-4.3-3.4z\" fill=\"#fff7e6\"/><g class=\"i-eyes\"><path d=\"M3.9 7.3 5.5 7.9M10.1 7.3 8.5 7.9\" stroke=\"#2b1603\" stroke-width=\"1.1\" stroke-linecap=\"round\"/></g><path d=\"M6.1 11.6h1.8L7 12.7z\" fill=\"#1f1002\" stroke=\"#1f1002\" stroke-width=\".4\" stroke-linejoin=\"round\"/></g><g class=\"i-shackle\"><path d=\"M10.8 10.6V8.8a1.55 1.55 0 0 1 3.1 0V10.6\" stroke=\"#5f676e\" stroke-width=\"1.35\"/><path d=\"M10.8 10.4V8.8a1.55 1.55 0 0 1 3.1 0\" stroke=\"#e9edf0\" stroke-width=\".5\"/></g><rect x=\"9.4\" y=\"10.2\" width=\"5.9\" height=\"4.7\" rx=\".9\" fill=\"url(#cxl-goldh)\" stroke=\"#8a5a08\" stroke-width=\".75\"/><path d=\"M10.3 10.95h4.1\" stroke=\"#fffbe2\" stroke-width=\".5\" stroke-linecap=\"round\"/><circle cx=\"12.35\" cy=\"12.36\" r=\".7\" fill=\"#6a4305\"/><path d=\"M12.35 12.36v1.3\" stroke=\"#6a4305\" stroke-width=\".75\" stroke-linecap=\"round\"/></svg>",
  "config": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><path d=\"M3.6 1h8.8l1 1.3H2.6z\" fill=\"#fdfefe\" stroke=\"#69717a\" stroke-width=\".65\" stroke-linejoin=\"round\"/><rect x=\"2.6\" y=\"2.2\" width=\"10.8\" height=\"12.5\" rx=\".6\" fill=\"url(#cxl-steel)\" stroke=\"#565e66\" stroke-width=\".75\"/><rect x=\"3.4\" y=\"3.1\" width=\"9.2\" height=\"3.3\" rx=\".35\" fill=\"url(#cxl-metal)\" stroke=\"#7a828a\" stroke-width=\".5\"/><path d=\"M3.9 3.6h8.2\" stroke=\"#fff\" stroke-width=\".4\" stroke-linecap=\"round\"/><rect x=\"6.2\" y=\"3.9\" width=\"3.6\" height=\".9\" rx=\".15\" fill=\"#fff\" stroke=\"#848c94\" stroke-width=\".3\"/><path d=\"M6.4 5.5h3.2\" stroke=\"#4d555c\" stroke-width=\".8\" stroke-linecap=\"round\"/><rect x=\"3.4\" y=\"6.9\" width=\"9.2\" height=\"3.3\" rx=\".3\" fill=\"#2d3338\"/><g class=\"i-drawer\"><rect x=\"3.4\" y=\"6.9\" width=\"9.2\" height=\"3.3\" rx=\".35\" fill=\"url(#cxl-metal)\" stroke=\"#7a828a\" stroke-width=\".5\"/><path d=\"M3.9 7.4h8.2\" stroke=\"#fff\" stroke-width=\".4\" stroke-linecap=\"round\"/><rect x=\"6.2\" y=\"7.7\" width=\"3.6\" height=\".9\" rx=\".15\" fill=\"#fff\" stroke=\"#848c94\" stroke-width=\".3\"/><path d=\"M6.4 9.3h3.2\" stroke=\"#4d555c\" stroke-width=\".8\" stroke-linecap=\"round\"/></g><rect x=\"3.4\" y=\"10.7\" width=\"9.2\" height=\"3.3\" rx=\".35\" fill=\"url(#cxl-metal)\" stroke=\"#7a828a\" stroke-width=\".5\"/><path d=\"M3.9 11.2h8.2\" stroke=\"#fff\" stroke-width=\".4\" stroke-linecap=\"round\"/><rect x=\"6.2\" y=\"11.5\" width=\"3.6\" height=\".9\" rx=\".15\" fill=\"#fff\" stroke=\"#848c94\" stroke-width=\".3\"/><path d=\"M6.4 13.1h3.2\" stroke=\"#4d555c\" stroke-width=\".8\" stroke-linecap=\"round\"/></svg>",
  "services": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><g class=\"i-gear1\"><path d=\"M9.66 8.38L10.42 9.46L9.46 10.42L8.38 9.66L7.19 10.21L7.08 11.53L5.72 11.65L5.38 10.37L4.11 10.03L3.18 10.97L2.07 10.19L2.63 8.99L1.88 7.91L.56 8.04L.21 6.72L1.41 6.17L1.52 4.86L.44 4.1L1.01 2.87L2.29 3.22L3.22 2.29L2.87 1.01L4.1 .44L4.86 1.52L6.17 1.41L6.72 .21L8.04 .56L7.91 1.88L8.99 2.63L10.19 2.07L10.97 3.18L10.03 4.11L10.37 5.38L11.65 5.72L11.53 7.08L10.21 7.19z\" fill=\"url(#cxl-steel)\" stroke=\"#434b52\" stroke-width=\".65\" stroke-linejoin=\"round\"/><circle cx=\"5.9\" cy=\"5.9\" r=\"3.2\" fill=\"url(#cxl-metal)\" stroke=\"#6d757d\" stroke-width=\".5\"/><circle cx=\"5.9\" cy=\"5.9\" r=\"1.5\" fill=\"#fff\" stroke=\"#434b52\" stroke-width=\".65\"/><path d=\"M3.7 4.2a2.9 2.9 0 0 1 2.2-1\" stroke=\"#fff\" stroke-width=\".6\" stroke-linecap=\"round\"/></g><g class=\"i-gear2\"><path d=\"M10.47 9.59L10.3 8.38L11.67 8.01L12.12 9.15L13.32 9.47L14.28 8.72L15.28 9.72L14.53 10.68L14.85 11.88L15.99 12.33L15.62 13.7L14.41 13.53L13.53 14.41L13.7 15.62L12.33 15.99L11.88 14.85L10.68 14.53L9.72 15.28L8.72 14.28L9.47 13.32L9.15 12.12L8.01 11.67L8.38 10.3L9.59 10.47z\" fill=\"url(#cxl-gold)\" stroke=\"#80540a\" stroke-width=\".6\" stroke-linejoin=\"round\"/><circle cx=\"12\" cy=\"12\" r=\"1.05\" fill=\"#fff\" stroke=\"#80540a\" stroke-width=\".6\"/><path d=\"M10.4 11.2a1.9 1.9 0 0 1 1.2-1.1\" stroke=\"#fffbe2\" stroke-width=\".5\" stroke-linecap=\"round\"/></g></svg>",
  "drivers": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><g class=\"i-cloud\"><path d=\"M3.7 9.9A2.9 2.9 0 0 1 3.1 4.2 4 4 0 0 1 10.8 3.3a3.1 3.1 0 0 1 3 3.3q0 3.3-3 3.3z\" fill=\"url(#cxl-glass)\" stroke=\"#7288a0\" stroke-width=\".75\" stroke-linejoin=\"round\"/><path d=\"M3 5.2q.6-.7 1.5-.6.3-1.9 2.3-2.4\" stroke=\"#fff\" stroke-width=\".8\" stroke-linecap=\"round\"/><path d=\"M4 9.1h6.5\" stroke=\"#a9bed2\" stroke-width=\".55\" stroke-linecap=\"round\"/></g><circle cx=\"5.3\" cy=\"9.6\" r=\".55\" fill=\"#3f8ddc\" stroke=\"#174886\" stroke-width=\".25\" class=\"i-drop\" opacity=\"0\"/><rect x=\"6.3\" y=\"8.2\" width=\"8.9\" height=\"6.7\" rx=\".6\" fill=\"url(#cxl-char)\" stroke=\"#3b434a\" stroke-width=\".7\"/><path d=\"M7.3 8.9h6.9\" stroke=\"#9aa4ac\" stroke-width=\".4\" stroke-linecap=\"round\"/><rect x=\"7.3\" y=\"9.7\" width=\"4.6\" height=\"2.8\" rx=\".25\" fill=\"#bff5a4\" stroke=\"#1d5a1b\" stroke-width=\".45\"/><path d=\"M8 11.8V11M9 11.8v-1.4M10 11.8v-.6M11 11.8v-1.8\" stroke=\"#1d6a1b\" stroke-width=\".6\"/><circle cx=\"13.5\" cy=\"10.3\" r=\".55\" fill=\"#6bf05f\" stroke=\"#17651a\" stroke-width=\".25\" class=\"i-led\"/><circle cx=\"13.5\" cy=\"11.9\" r=\".55\" fill=\"#ffc940\" stroke=\"#7d5405\" stroke-width=\".25\"/><rect x=\"7.15\" y=\"13.2\" width=\".9\" height=\"1.1\" rx=\".1\" fill=\"#f59a32\"/><rect x=\"8.65\" y=\"13.2\" width=\".9\" height=\"1.1\" rx=\".1\" fill=\"#f59a32\"/><rect x=\"10.15\" y=\"13.2\" width=\".9\" height=\"1.1\" rx=\".1\" fill=\"#f59a32\"/><rect x=\"11.65\" y=\"13.2\" width=\".9\" height=\"1.1\" rx=\".1\" fill=\"#f59a32\"/><rect x=\"13.15\" y=\"13.2\" width=\".9\" height=\"1.1\" rx=\".1\" fill=\"#f59a32\"/></svg>",
  "files": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><path d=\"M3.1 3.5h9.8l1.8 3H1.3z\" fill=\"#fbfcfd\" stroke=\"#69717a\" stroke-width=\".7\" stroke-linejoin=\"round\"/><rect x=\"1.1\" y=\"6.4\" width=\"13.8\" height=\"5.8\" rx=\".9\" fill=\"url(#cxl-steel)\" stroke=\"#565e66\" stroke-width=\".75\"/><path d=\"M2.2 7.3h11.6\" stroke=\"#fff\" stroke-width=\".55\" stroke-linecap=\"round\"/><rect x=\"2.6\" y=\"8.6\" width=\"7.2\" height=\"1.2\" rx=\".4\" fill=\"#2d3338\" stroke=\"#1b2024\" stroke-width=\".3\"/><path d=\"M3.4 9.2h5.6\" stroke=\"#7d868e\" stroke-width=\".3\"/><circle cx=\"12.6\" cy=\"9.2\" r=\".8\" fill=\"url(#cxl-bgreen)\" stroke=\"#1f6a1e\" stroke-width=\".3\" class=\"i-flick\"/><path d=\"M2.8 11.1h4\" stroke=\"#747d85\" stroke-width=\".5\" stroke-linecap=\"round\"/><path d=\"M2.6 12.6h2M11.4 12.6h2\" stroke=\"#3a4148\" stroke-width=\"1\" stroke-linecap=\"round\"/></svg>",
  "backup": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><path d=\"M2.2 6.8h8.4l1.6 2.3H.9z\" fill=\"#fbfcfd\" stroke=\"#69717a\" stroke-width=\".65\" stroke-linejoin=\"round\"/><rect x=\".8\" y=\"9\" width=\"11.6\" height=\"5\" rx=\".8\" fill=\"url(#cxl-steel)\" stroke=\"#565e66\" stroke-width=\".75\"/><path d=\"M1.8 9.9h9.6\" stroke=\"#fff\" stroke-width=\".5\" stroke-linecap=\"round\"/><rect x=\"2.1\" y=\"11.1\" width=\"5.4\" height=\"1.1\" rx=\".35\" fill=\"#2d3338\"/><circle cx=\"10.3\" cy=\"11.7\" r=\".75\" fill=\"url(#cxl-bgreen)\" stroke=\"#1f6a1e\" stroke-width=\".3\" class=\"i-flick\"/><g class=\"i-swoop\"><path d=\"M5.8 4.7C6.7 1.7 10.9.7 13.1 3.2L14.7 1.7 15 7 9.9 6.4l1.5-1.5C10.2 3.6 8.1 3.7 7.4 5.2z\" fill=\"url(#cxl-blue)\" stroke=\"#174886\" stroke-width=\".7\" stroke-linejoin=\"round\"/><path d=\"M6.9 4.3C8 2.3 10.9 1.7 12.7 3.7\" stroke=\"#e4f2ff\" stroke-width=\".55\" stroke-linecap=\"round\"/></g></svg>",
  "document": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><path d=\"M2.7 1.1h7.3l3.3 3.3v10.5h-10.6z\" fill=\"url(#cxl-paper)\" stroke=\"#7f868e\" stroke-width=\".75\" stroke-linejoin=\"round\"/><path d=\"M10 1.1v3.3h3.3z\" fill=\"#cfd5db\" stroke=\"#7f868e\" stroke-width=\".6\" stroke-linejoin=\"round\"/><path d=\"M4.5 4.3h3.4\" stroke=\"#2f7bd0\" stroke-width=\"1.2\" stroke-linecap=\"round\"/><g class=\"i-write\"><path d=\"M4.5 7h7\" stroke=\"#8d959d\" stroke-width=\".75\" stroke-linecap=\"round\"/><path d=\"M4.5 8.9h7\" stroke=\"#8d959d\" stroke-width=\".75\" stroke-linecap=\"round\"/><path d=\"M4.5 10.8h7\" stroke=\"#8d959d\" stroke-width=\".75\" stroke-linecap=\"round\"/><path d=\"M4.5 12.7h4.2\" stroke=\"#8d959d\" stroke-width=\".75\" stroke-linecap=\"round\"/></g></svg>",
  "history": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><path d=\"M1.5 1.5v12h7\" stroke=\"#565e66\" stroke-width=\".8\" stroke-linecap=\"round\"/><path d=\"M1.5 4.5h11M1.5 7.5h11M1.5 10.5h7\" stroke=\"#d3d8dd\" stroke-width=\".45\"/><g class=\"i-trend\"><path d=\"M2 13.1V9.3L4.6 5.8 7.1 8.7 10.3 3.3 13.5 6v7.1z\" fill=\"url(#cxl-chart)\" fill-opacity=\".75\"/><path d=\"M2 9.3 4.6 5.8 7.1 8.7 10.3 3.3 13.7 6.1\" stroke=\"#b36a08\" stroke-width=\"1\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></g><path d=\"M7.8 9.7v3.8c0 .8 1.6 1.4 3.6 1.4s3.6-.6 3.6-1.4V9.7z\" fill=\"url(#cxl-steelh)\" stroke=\"#434b52\" stroke-width=\".7\"/><path d=\"M7.8 11.6c0 .8 1.6 1.4 3.6 1.4s3.6-.6 3.6-1.4\" stroke=\"#5d656d\" stroke-width=\".55\"/><ellipse cx=\"11.4\" cy=\"9.7\" rx=\"3.6\" ry=\"1.4\" fill=\"#fdfefe\" stroke=\"#434b52\" stroke-width=\".7\"/></svg>",
  "alarm": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><g class=\"i-bell\"><g class=\"i-clapper\"><circle cx=\"8\" cy=\"13.5\" r=\"1.35\" fill=\"url(#cxl-goldh)\" stroke=\"#80540a\" stroke-width=\".6\"/></g><path d=\"M8 2.3C5.2 2.3 3.9 4.5 3.9 7c0 2.9-.8 4-1.9 4.9-.5.4-.3 1.1.4 1.1h11.2c.7 0 .9-.7.4-1.1C12.9 11 12.1 9.9 12.1 7c0-2.5-1.3-4.7-4.1-4.7z\" fill=\"url(#cxl-goldh)\" stroke=\"#80540a\" stroke-width=\".75\" stroke-linejoin=\"round\"/><path d=\"M3 11.7h10\" stroke=\"#a96d0c\" stroke-width=\".5\" stroke-opacity=\"0.8\"/><path d=\"M5.5 8.7C5.6 6 5.7 4.5 7.1 3.5\" stroke=\"#fffbe2\" stroke-width=\".8\" stroke-linecap=\"round\"/><circle cx=\"8\" cy=\"1.9\" r=\".95\" fill=\"url(#cxl-gold)\" stroke=\"#80540a\" stroke-width=\".6\"/></g></svg>",
  "schedule": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><rect x=\"1.2\" y=\"2.1\" width=\"12\" height=\"11\" rx=\".9\" fill=\"url(#cxl-paper)\" stroke=\"#69717a\" stroke-width=\".75\"/><path d=\"M1.2 3q0-.9.9-.9h10.2q.9 0 .9.9v1.8H1.2z\" fill=\"url(#cxl-blue)\" stroke=\"#174886\" stroke-width=\".6\"/><path d=\"M2.3 3h9.8\" stroke=\"#e4f2ff\" stroke-width=\".45\" stroke-linecap=\"round\"/><path d=\"M3.6 5v7.9\" stroke=\"#d3d8dd\" stroke-width=\".4\"/><path d=\"M6 5v7.9\" stroke=\"#d3d8dd\" stroke-width=\".4\"/><path d=\"M8.4 5v7.9\" stroke=\"#d3d8dd\" stroke-width=\".4\"/><path d=\"M10.8 5v7.9\" stroke=\"#d3d8dd\" stroke-width=\".4\"/><rect x=\"1.7\" y=\"7\" width=\"1.5\" height=\"3.5\" rx=\".2\" fill=\"#5cc44f\"/><rect x=\"4.05\" y=\"6.2\" width=\"1.5\" height=\"5.2\" rx=\".2\" fill=\"#5cc44f\"/><rect x=\"6.45\" y=\"7\" width=\"1.5\" height=\"3.5\" rx=\".2\" fill=\"#f59a32\"/><rect x=\"8.85\" y=\"6.2\" width=\"1.5\" height=\"3\" rx=\".2\" fill=\"#5cc44f\"/><circle cx=\"11.6\" cy=\"11.5\" r=\"3.6\" fill=\"url(#cxl-paper)\" stroke=\"#434b52\" stroke-width=\".9\"/><circle cx=\"11.6\" cy=\"11.5\" r=\".45\" fill=\"#d52e24\"/><path d=\"M11.6 9v.4M11.6 13.6v.4M9.1 11.5h.4M13.7 11.5h.4\" stroke=\"#69717a\" stroke-width=\".45\"/><g class=\"i-spin\"><path d=\"M11.6 11.5V9.5\" stroke=\"#22272b\" stroke-width=\".8\" stroke-linecap=\"round\"/></g><path d=\"M11.6 11.5h1.3\" stroke=\"#22272b\" stroke-width=\".8\" stroke-linecap=\"round\"/></svg>",
  "security": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><g class=\"i-shackle\"><path d=\"M4.7 7.6V5.1a3.3 3.3 0 0 1 6.6 0v2.5\" stroke=\"#565e66\" stroke-width=\"2.2\"/><path d=\"M4.7 7.4V5.1a3.3 3.3 0 0 1 6.6 0v2.3\" stroke=\"#cfd5da\" stroke-width=\"1.2\"/><path d=\"M4.3 7V5.1a3.7 3.7 0 0 1 2.3-3.4\" stroke=\"#fff\" stroke-width=\".5\" stroke-linecap=\"round\"/></g><rect x=\"2.3\" y=\"6.9\" width=\"11.4\" height=\"8\" rx=\"1.2\" fill=\"url(#cxl-goldh)\" stroke=\"#80540a\" stroke-width=\".8\"/><path d=\"M3.5 7.9h9\" stroke=\"#fffbe2\" stroke-width=\".6\" stroke-linecap=\"round\"/><path d=\"M2.9 13.3h10.2\" stroke=\"#a96d0c\" stroke-width=\".5\" stroke-opacity=\"0.7\"/><circle cx=\"8\" cy=\"10.2\" r=\"1.25\" fill=\"#5a3804\" stroke=\"#ffeeb0\" stroke-width=\".3\"/><path d=\"M8 10.5v2.2\" stroke=\"#5a3804\" stroke-width=\"1.2\" stroke-linecap=\"round\"/></svg>",
  "query": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><g class=\"i-glass\"><path d=\"M10.2 10.2l3.7 3.7\" stroke=\"#5d666e\" stroke-width=\"3.1\" stroke-linecap=\"round\"/><path d=\"M10.3 10.3l3.5 3.5\" stroke=\"#30363b\" stroke-width=\"2\" stroke-linecap=\"round\"/><path d=\"M10.7 10.3l3.1 3.1\" stroke=\"#97a0a8\" stroke-width=\".7\" stroke-linecap=\"round\"/><path d=\"M9.7 9.7l1.3 1.3\" stroke=\"#d8dde1\" stroke-width=\"2\"/><circle cx=\"6.5\" cy=\"6.5\" r=\"4.9\" fill=\"url(#cxl-sky)\" stroke=\"#434b52\" stroke-width=\".6\"/><circle cx=\"6.5\" cy=\"6.5\" r=\"4.3\" fill=\"url(#cxl-glass)\" stroke=\"#cfd5da\" stroke-width=\"1.2\"/><circle cx=\"6.5\" cy=\"6.5\" r=\"3.7\" fill=\"none\" stroke=\"#69717a\" stroke-width=\".4\"/><path d=\"M4 5.8a2.7 2.7 0 0 1 2.3-2.2\" stroke=\"#fff\" stroke-width=\"1.1\" stroke-linecap=\"round\"/></g></svg>",
  "qx-sim": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><rect x=\".6\" y=\"1.3\" width=\"14.8\" height=\"13.4\" rx=\".9\" fill=\"#fff\" stroke=\"#3d4c66\" stroke-width=\".8\"/><path d=\"M1 2.2q0-.5.5-.5h13q.5 0 .5.5v2.3H1z\" fill=\"#6f8fbd\"/><path d=\"M1.9 2.3h12.2\" stroke=\"#fff\" stroke-width=\".4\" stroke-linecap=\"round\" stroke-opacity=\"0.6\"/><path d=\"M2 3.1h3.6\" stroke=\"#fff\" stroke-width=\".8\" stroke-linecap=\"round\"/><path d=\"M2.3 5.3v8.4\" stroke=\"#1f6f73\" stroke-width=\"1.1\"/><path d=\"M2.3 7.1H5M6.7 7.1h2.8M12.3 7.1h1.9\" stroke=\"#1238d8\" stroke-width=\".9\"/><path d=\"M5 5.7v2.8M6.7 5.7v2.8\" stroke=\"#1238d8\" stroke-width=\"1.1\"/><path d=\"M5.05 7.1h1.6\" stroke=\"#2bb84a\" stroke-width=\"1.5\" class=\"i-close\" opacity=\"0\"/><circle cx=\"10.9\" cy=\"7.1\" r=\"1.35\" fill=\"#22c55e\" class=\"i-coil\" opacity=\"0\"/><path d=\"M10.1 5.7q-1.1 1.4 0 2.8M11.7 5.7q1.1 1.4 0 2.8\" stroke=\"#d3202a\" stroke-width=\"1.1\"/><rect x=\"5.6\" y=\"9.7\" width=\"5.3\" height=\"4\" rx=\".2\" fill=\"#dbe7f8\" stroke=\"#22447b\" stroke-width=\".75\"/><path d=\"M6.3 10.5h3.9\" stroke=\"#6f8fbd\" stroke-width=\".6\"/><path d=\"M2.3 11.1h3.3M4.2 12.7h1.4M10.9 11.1h3.3\" stroke=\"#2b3238\" stroke-width=\".8\"/></svg>",
  "ppcl-sim": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><rect x=\".6\" y=\"1.3\" width=\"14.8\" height=\"13.4\" rx=\".9\" fill=\"#fff\" stroke=\"#3d464d\" stroke-width=\".8\"/><path d=\"M1 2.2q0-.5.5-.5h13q.5 0 .5.5v2.3H1z\" fill=\"#23282c\"/><path d=\"M1.9 2.3h12.2\" stroke=\"#fff\" stroke-width=\".4\" stroke-linecap=\"round\" stroke-opacity=\"0.6\"/><path d=\"M2 3.1h4\" stroke=\"#fff\" stroke-width=\".8\" stroke-linecap=\"round\"/><path d=\"M1 4.5h2.9v9.8H1.5q-.5 0-.5-.5z\" fill=\"#cfe5f3\"/><path d=\"M1.8 6.3h1.2M1.8 8.5h1.2M1.8 10.7h1.2M1.8 12.8h1.2\" stroke=\"#4d5a63\" stroke-width=\".9\"/><g class=\"i-line1\"><path d=\"M5 6.3h7.5\" stroke=\"#1d8a2a\" stroke-width=\"1.15\"/></g><g class=\"i-line2\"><path d=\"M5 8.5h2.7\" stroke=\"#1238d8\" stroke-width=\"1.15\"/><path d=\"M8.5 8.5h2.5\" stroke=\"#2a76bb\" stroke-width=\"1.15\"/><path d=\"M11.8 8.5h1.9\" stroke=\"#e2661a\" stroke-width=\"1.15\"/></g><g class=\"i-line3\"><path d=\"M5 10.7h3.4\" stroke=\"#1238d8\" stroke-width=\"1.15\"/><path d=\"M9.2 10.7h2\" stroke=\"#2a76bb\" stroke-width=\"1.15\"/></g><g class=\"i-line4\"><path d=\"M5 12.8h2.9\" stroke=\"#1238d8\" stroke-width=\"1.15\"/><path d=\"M8.7 12.8h2\" stroke=\"#e2661a\" stroke-width=\"1.15\"/></g></svg>",
  "gfx-sim": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><rect x=\".6\" y=\"1.3\" width=\"14.8\" height=\"13.4\" rx=\".9\" fill=\"#fff\" stroke=\"#354252\" stroke-width=\".8\"/><path d=\"M1 2.2q0-.5.5-.5h13q.5 0 .5.5v2.3H1z\" fill=\"#354252\"/><path d=\"M1.9 2.3h12.2\" stroke=\"#fff\" stroke-width=\".4\" stroke-linecap=\"round\" stroke-opacity=\"0.6\"/><path d=\"M1 2.2q0-.5.5-.5h3.7v2.8H1z\" fill=\"#6ca52b\"/><path d=\"M6.2 8h1.5v2h1.2\" stroke=\"#5d656d\" stroke-width=\".85\"/><rect x=\"1.9\" y=\"6\" width=\"4.5\" height=\"4\" rx=\".2\" fill=\"#fff\" stroke=\"#a86206\" stroke-width=\".6\"/><path d=\"M2.2 6.3h3.9v1.4H2.2z\" fill=\"#ffa93f\"/><rect x=\"8.8\" y=\"6.3\" width=\"5.3\" height=\"6.9\" rx=\".2\" fill=\"#fff\" stroke=\"#43439a\" stroke-width=\".6\"/><path d=\"M9.1 6.6h4.7v1.7H9.1z\" fill=\"#7f7fd6\"/><path d=\"M10 9.8h2.9M10 11.5h2\" stroke=\"#8d959d\" stroke-width=\".6\" stroke-linecap=\"round\"/><path d=\"M1.9 11.7h3.3l1 1-1 1H1.9l.9-1z\" fill=\"#4fa3ee\" stroke=\"#1c5aa7\" stroke-width=\".4\" stroke-linejoin=\"round\"/><circle cx=\"6.3\" cy=\"8\" r=\".75\" fill=\"#ffd23c\" stroke=\"#a06a05\" stroke-width=\".25\" class=\"i-hopd\" opacity=\"0\"/></svg>",
  "cct-sim": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><rect x=\".6\" y=\"1.3\" width=\"14.8\" height=\"13.4\" rx=\".9\" fill=\"#f4f6f8\" stroke=\"#42566b\" stroke-width=\".8\"/><path d=\"M1 2.2q0-.5.5-.5h13q.5 0 .5.5v2.3H1z\" fill=\"url(#cxl-steel)\"/><path d=\"M1.9 2.3h12.2\" stroke=\"#fff\" stroke-width=\".4\" stroke-linecap=\"round\" stroke-opacity=\"0.6\"/><path d=\"M2 3.3h3.6\" stroke=\"#42566b\" stroke-width=\".8\" stroke-linecap=\"round\"/><rect x=\"1.8\" y=\"5.4\" width=\"3.4\" height=\"8.2\" rx=\".2\" fill=\"#e3eaf1\" stroke=\"#8597a8\" stroke-width=\".5\"/><rect x=\"5.9\" y=\"5.4\" width=\"4.2\" height=\"8.2\" rx=\".2\" fill=\"#ffe2a3\" stroke=\"#b97f1f\" stroke-width=\".5\"/><rect x=\"10.8\" y=\"5.4\" width=\"3.4\" height=\"8.2\" rx=\".2\" fill=\"#e3eaf1\" stroke=\"#8597a8\" stroke-width=\".5\"/><path d=\"M2.7 7h1.6\" stroke=\"#1f9d4d\" stroke-width=\"1.1\" class=\"i-in1b\"/><path d=\"M2.7 9.2h1.6\" stroke=\"#1f9d4d\" stroke-width=\"1.1\" class=\"i-in2b\"/><path d=\"M2.7 11.4h1.6\" stroke=\"#1f9d4d\" stroke-width=\"1.1\" class=\"i-in3b\"/><path d=\"M11.7 7h1.6M11.7 9.2h1.6\" stroke=\"#d3322a\" stroke-width=\"1.1\"/><path d=\"M8 7.7v3.5\" stroke=\"#174886\" stroke-width=\".8\"/><circle cx=\"8\" cy=\"7.3\" r=\"1.25\" fill=\"url(#cxl-bblue)\" stroke=\"#174886\" stroke-width=\".4\" class=\"i-lamp1\"/><circle cx=\"8\" cy=\"11.5\" r=\"1.25\" fill=\"url(#cxl-bblue)\" stroke=\"#174886\" stroke-width=\".4\" class=\"i-lamp2\"/></svg>",
  "snap": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><rect x=\".5\" y=\"1.3\" width=\"15\" height=\"13.4\" rx=\"1.5\" fill=\"#15171a\" stroke=\"#69717a\" stroke-width=\".8\"/><path d=\"M2 2.2h12\" stroke=\"#4b535a\" stroke-width=\".4\" stroke-linecap=\"round\"/><circle cx=\"3.5\" cy=\"4.5\" r=\".16\" fill=\"#4b535a\"/><circle cx=\"3.5\" cy=\"8\" r=\".16\" fill=\"#4b535a\"/><circle cx=\"3.5\" cy=\"11.5\" r=\".16\" fill=\"#4b535a\"/><circle cx=\"6.5\" cy=\"4.5\" r=\".16\" fill=\"#4b535a\"/><circle cx=\"6.5\" cy=\"8\" r=\".16\" fill=\"#4b535a\"/><circle cx=\"6.5\" cy=\"11.5\" r=\".16\" fill=\"#4b535a\"/><circle cx=\"9.5\" cy=\"4.5\" r=\".16\" fill=\"#4b535a\"/><circle cx=\"9.5\" cy=\"8\" r=\".16\" fill=\"#4b535a\"/><circle cx=\"9.5\" cy=\"11.5\" r=\".16\" fill=\"#4b535a\"/><circle cx=\"12.5\" cy=\"4.5\" r=\".16\" fill=\"#4b535a\"/><circle cx=\"12.5\" cy=\"8\" r=\".16\" fill=\"#4b535a\"/><circle cx=\"12.5\" cy=\"11.5\" r=\".16\" fill=\"#4b535a\"/><path d=\"M7.6 5.2h2.5q.9 0 .9.9v2.3\" stroke=\"#f4f6f8\" stroke-width=\"1\"/><rect x=\"1.9\" y=\"3.3\" width=\"5.7\" height=\"3.9\" rx=\".8\" fill=\"url(#cxl-green)\" stroke=\"#a6f0c4\" stroke-width=\".6\"/><path d=\"M3.1 5.3h2.5\" stroke=\"#0f3d22\" stroke-width=\".8\" stroke-linecap=\"round\"/><rect x=\"8.3\" y=\"8.5\" width=\"5.7\" height=\"3.9\" rx=\".8\" fill=\"url(#cxl-orange)\" stroke=\"#ffd9ae\" stroke-width=\".6\"/><path d=\"M9.7 10.5h2.7\" stroke=\"#5a2c05\" stroke-width=\".8\" stroke-linecap=\"round\"/><path d=\"M2.6 11.7h2.8\" stroke=\"#ffe066\" stroke-width=\"1.2\" stroke-linecap=\"round\"/><circle cx=\"7.6\" cy=\"5.2\" r=\".8\" fill=\"#ffe066\" stroke=\"#7d5405\" stroke-width=\".25\" class=\"i-hopc\" opacity=\"0\"/></svg>",
  "kitcontrol": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><path d=\"M7.3 5.3h1.8q1.1 0 1.1 1.1v2M3.9 7.4v3.8q0 1.1 1.1 1.1h3.4\" stroke=\"#6b757e\" stroke-width=\"1.1\"/><path d=\"M9 7.7h2.4l-1.2 1.5z\" fill=\"#6b757e\"/><rect x=\".5\" y=\"1.3\" width=\"6.9\" height=\"6.1\" rx=\".9\" fill=\"url(#cxl-paper)\" stroke=\"#1f6a1e\" stroke-width=\".8\"/><path d=\"M.5 2.2q0-.9.9-.9h5.1q.9 0 .9.9v1.5H.5z\" fill=\"url(#cxl-green)\" stroke=\"#1f6a1e\" stroke-width=\".5\"/><path d=\"M1.4 2h5.1\" stroke=\"#f0ffe8\" stroke-width=\".45\" stroke-linecap=\"round\"/><path d=\"M1.9 5.3h2.8\" stroke=\"#8d959d\" stroke-width=\".8\" stroke-linecap=\"round\"/><circle cx=\"6.2\" cy=\"5.3\" r=\".55\" fill=\"url(#cxl-bgreen)\" stroke=\"#1f6a1e\" stroke-width=\".3\"/><rect x=\"8.5\" y=\"8.9\" width=\"7\" height=\"6.1\" rx=\".9\" fill=\"url(#cxl-paper)\" stroke=\"#4c2a88\" stroke-width=\".8\"/><path d=\"M8.5 9.8q0-.9.9-.9h5.2q.9 0 .9.9v1.5h-7z\" fill=\"url(#cxl-purple)\" stroke=\"#4c2a88\" stroke-width=\".5\"/><path d=\"M9.4 9.6h5.2\" stroke=\"#f6ecff\" stroke-width=\".45\" stroke-linecap=\"round\"/><path d=\"M10 13h3.6\" stroke=\"#8d959d\" stroke-width=\".8\" stroke-linecap=\"round\"/><circle cx=\"7.3\" cy=\"5.3\" r=\".8\" fill=\"#ffd23c\" stroke=\"#a06a05\" stroke-width=\".3\" class=\"i-hopa\" opacity=\"0\"/><circle cx=\"3.9\" cy=\"7.6\" r=\".8\" fill=\"#ffd23c\" stroke=\"#a06a05\" stroke-width=\".3\" class=\"i-hopb\" opacity=\"0\"/></svg>",
  "ebo": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><path d=\"M.5 4.6h3.6M.5 7.9h3.6M11 6.2h2.2v4.6\" stroke=\"#6b757e\" stroke-width=\"1\"/><path d=\"M3 3.3l2 1.3-2 1.3zM3 6.6l2 1.3-2 1.3z\" fill=\"#6b757e\"/><rect x=\"4.6\" y=\"1.2\" width=\"6.7\" height=\"9.8\" rx=\".3\" fill=\"#ffe52e\" stroke=\"#7d6a00\" stroke-width=\".85\"/><path d=\"M5.2 1.9h5.5\" stroke=\"#fffbd0\" stroke-width=\".5\" stroke-linecap=\"round\"/><path d=\"M6 3.7h3.9\" stroke=\"#cc1f16\" stroke-width=\"1.4\"/><rect x=\"5.9\" y=\"5.7\" width=\"4.1\" height=\"3.5\" rx=\".15\" fill=\"#fff\" stroke=\"#3a55b5\" stroke-width=\".6\"/><path d=\"M6.7 8.3V7.5M7.95 8.3V6.6M9.2 8.3V7\" stroke=\"#3a55b5\" stroke-width=\".75\"/><rect x=\"9.2\" y=\"10.7\" width=\"6.2\" height=\"4.4\" rx=\".5\" fill=\"url(#cxl-green)\" stroke=\"#1c5f1b\" stroke-width=\".8\"/><path d=\"M10 11.5h4.6\" stroke=\"#f0ffe8\" stroke-width=\".45\" stroke-linecap=\"round\"/><path d=\"M10.8 13.3h3\" stroke=\"#fff\" stroke-width=\".9\" stroke-linecap=\"round\"/><circle cx=\"1.2\" cy=\"4.6\" r=\".75\" fill=\"#e8412e\" stroke=\"#86190e\" stroke-width=\".25\" class=\"i-in1\" opacity=\"0\"/><circle cx=\"1.2\" cy=\"7.9\" r=\".75\" fill=\"#e8412e\" stroke=\"#86190e\" stroke-width=\".25\" class=\"i-in2\" opacity=\"0\"/></svg>",
  "simulator": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><path d=\"M.7 5h2.6M.7 8h2.6\" stroke=\"#1d5fae\" stroke-width=\"1\"/><circle cx=\"1\" cy=\"5\" r=\".9\" fill=\"url(#cxl-bblue)\" stroke=\"#174886\" stroke-width=\".35\"/><circle cx=\"1\" cy=\"8\" r=\".9\" fill=\"url(#cxl-bblue)\" stroke=\"#174886\" stroke-width=\".35\"/><rect x=\"3\" y=\"1.1\" width=\"9.3\" height=\"11.3\" rx=\".9\" fill=\"url(#cxl-paper)\" stroke=\"#434b52\" stroke-width=\".8\"/><path d=\"M3 2q0-.9.9-.9h7.5q.9 0 .9.9v2H3z\" fill=\"url(#cxl-blue)\" stroke=\"#174886\" stroke-width=\".55\"/><path d=\"M4 2h7.3\" stroke=\"#e4f2ff\" stroke-width=\".5\" stroke-linecap=\"round\"/><path d=\"M4.5 5.9h2.3M4.5 7.9h2.3M4.5 9.9h1.9\" stroke=\"#8d959d\" stroke-width=\".75\" stroke-linecap=\"round\"/><circle cx=\"1.8\" cy=\"5\" r=\".6\" fill=\"#ffd23c\" stroke=\"#a06a05\" stroke-width=\".25\" class=\"i-in1\" opacity=\"0\"/><circle cx=\"1.8\" cy=\"8\" r=\".6\" fill=\"#ffd23c\" stroke=\"#a06a05\" stroke-width=\".25\" class=\"i-in2\" opacity=\"0\"/><g class=\"i-play\"><circle cx=\"11.2\" cy=\"11.2\" r=\"4.2\" fill=\"url(#cxl-green)\" stroke=\"#1c5f1b\" stroke-width=\".8\"/><path d=\"M8.3 9.9a3.3 3.3 0 0 1 5.8 0\" stroke=\"#fff\" stroke-width=\".7\" stroke-linecap=\"round\" stroke-opacity=\"0.75\"/><path d=\"M9.9 8.8v4.8l4.1-2.4z\" fill=\"#fff\" stroke=\"#fff\" stroke-width=\".4\" stroke-linejoin=\"round\"/></g></svg>",
  "program": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><path d=\"M1 5.5h3.2M1 8.3h3.2M1 11.1h3.2\" stroke=\"#1d5fae\" stroke-width=\"1\"/><path d=\"M11.8 8.3H15\" stroke=\"#1f7a1f\" stroke-width=\"1\"/><circle cx=\"1.3\" cy=\"5.5\" r=\".95\" fill=\"url(#cxl-bblue)\" stroke=\"#174886\" stroke-width=\".35\"/><circle cx=\"1.3\" cy=\"8.3\" r=\".95\" fill=\"url(#cxl-bblue)\" stroke=\"#174886\" stroke-width=\".35\"/><circle cx=\"1.3\" cy=\"11.1\" r=\".95\" fill=\"url(#cxl-bblue)\" stroke=\"#174886\" stroke-width=\".35\"/><circle cx=\"14.7\" cy=\"8.3\" r=\".95\" fill=\"url(#cxl-bgreen)\" stroke=\"#1f6a1e\" stroke-width=\".35\"/><rect x=\"3.9\" y=\"1.5\" width=\"8.2\" height=\"13\" rx=\".9\" fill=\"url(#cxl-paper)\" stroke=\"#434b52\" stroke-width=\".8\"/><path d=\"M3.9 2.4q0-.9.9-.9h6.4q.9 0 .9.9v2H3.9z\" fill=\"url(#cxl-blue)\" stroke=\"#174886\" stroke-width=\".55\"/><path d=\"M4.9 2.4h6.2\" stroke=\"#e4f2ff\" stroke-width=\".5\" stroke-linecap=\"round\"/><path d=\"M5.2 5.5h1.7M5.2 8.3h1.7M5.2 11.1h1.7M9.1 8.3h1.7\" stroke=\"#8d959d\" stroke-width=\".75\" stroke-linecap=\"round\"/><path d=\"M7.9 6.6v3.4\" stroke=\"#c9ced4\" stroke-width=\".5\"/><circle cx=\"2\" cy=\"5.5\" r=\".65\" fill=\"#ffd23c\" stroke=\"#a06a05\" stroke-width=\".25\" class=\"i-in1\" opacity=\"0\"/><circle cx=\"2\" cy=\"8.3\" r=\".65\" fill=\"#ffd23c\" stroke=\"#a06a05\" stroke-width=\".25\" class=\"i-in2\" opacity=\"0\"/><circle cx=\"2\" cy=\"11.1\" r=\".65\" fill=\"#ffd23c\" stroke=\"#a06a05\" stroke-width=\".25\" class=\"i-in3\" opacity=\"0\"/><circle cx=\"11.9\" cy=\"8.3\" r=\".65\" fill=\"#ffd23c\" stroke=\"#a06a05\" stroke-width=\".25\" class=\"i-out\" opacity=\"0\"/></svg>",
  "route": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><path d=\"M4.5 14.8q3.5-1.3 7 0z\" fill=\"url(#cxl-green)\" stroke=\"#1f6a1e\" stroke-width=\".5\"/><rect x=\"7.1\" y=\"1\" width=\"1.8\" height=\"13.6\" rx=\".4\" fill=\"url(#cxl-goldh)\" stroke=\"#5b3a18\" stroke-width=\".6\"/><g class=\"i-sign1\"><path d=\"M2.2 2.1h8.6l2.9 2-2.9 2H2.2z\" fill=\"url(#cxl-blue)\" stroke=\"#174886\" stroke-width=\".75\" stroke-linejoin=\"round\"/><path d=\"M3 2.9h7.5\" stroke=\"#e4f2ff\" stroke-width=\".5\" stroke-linecap=\"round\"/><path d=\"M4 4.3h5\" stroke=\"#fff\" stroke-width=\".8\" stroke-linecap=\"round\"/></g><g class=\"i-sign2\"><path d=\"M13.8 7.2H5.2L2.3 9.2l2.9 2h8.6z\" fill=\"url(#cxl-green)\" stroke=\"#1f6a1e\" stroke-width=\".75\" stroke-linejoin=\"round\"/><path d=\"M5.5 8h7.6\" stroke=\"#f0ffe8\" stroke-width=\".5\" stroke-linecap=\"round\"/><path d=\"M7 9.4h5\" stroke=\"#fff\" stroke-width=\".8\" stroke-linecap=\"round\"/></g></svg>",
  "news": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><path d=\"M3.7 1.6h11q.5 0 .5.5v10.4q0 1.3-1.2 1.3H12z\" fill=\"#c4cad1\" stroke=\"#69717a\" stroke-width=\".65\" stroke-linejoin=\"round\"/><g class=\"i-sheet\"><rect x=\".9\" y=\"2.8\" width=\"12\" height=\"11.2\" rx=\".5\" fill=\"url(#cxl-paper)\" stroke=\"#69717a\" stroke-width=\".75\"/><path d=\"M2.3 4.8h9.2\" stroke=\"#22272b\" stroke-width=\"1.5\"/><rect x=\"2.3\" y=\"6.9\" width=\"4.3\" height=\"3.7\" rx=\".2\" fill=\"url(#cxl-sky)\" stroke=\"#4a6a88\" stroke-width=\".45\"/><path d=\"M2.5 10.4l1.5-1.7 1 .9.7-.6.8 1.4z\" fill=\"#3f9a38\"/><circle cx=\"5.5\" cy=\"7.9\" r=\".45\" fill=\"#ffe066\"/></g><g class=\"i-write\"><path d=\"M7.9 7.2h3.6\" stroke=\"#7f878f\" stroke-width=\".75\" stroke-linecap=\"round\"/><path d=\"M7.9 8.9h3.6\" stroke=\"#7f878f\" stroke-width=\".75\" stroke-linecap=\"round\"/><path d=\"M7.9 10.6h3.6\" stroke=\"#7f878f\" stroke-width=\".75\" stroke-linecap=\"round\"/><path d=\"M2.4 12.4h9.1\" stroke=\"#7f878f\" stroke-width=\".75\" stroke-linecap=\"round\"/></g></svg>",
  "release": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><circle cx=\"8\" cy=\"8\" r=\"7\" fill=\"url(#cxl-blue)\" stroke=\"#123c72\" stroke-width=\".6\"/><circle cx=\"8\" cy=\"8\" r=\"5.5\" fill=\"url(#cxl-paper)\" stroke=\"#174886\" stroke-width=\".5\"/><path d=\"M3 4.9a6.1 6.1 0 0 1 4.3-3\" stroke=\"#fff\" stroke-width=\".7\" stroke-linecap=\"round\" stroke-opacity=\"0.75\"/><path d=\"M8 3.2v1M8 11.8v1M3.2 8h1M11.8 8h1\" stroke=\"#434b52\" stroke-width=\".8\"/><path d=\"M10.4 3.85l-.35.6M12.15 5.6l-.6.35M12.15 10.4l-.6-.35M10.4 12.15l-.35-.6M5.6 12.15l.35-.6M3.85 10.4l.6-.35M3.85 5.6l.6.35M5.6 3.85l.35.6\" stroke=\"#9aa2aa\" stroke-width=\".5\"/><g class=\"i-hour\"><path d=\"M8 8.7V5.6\" stroke=\"#22272b\" stroke-width=\"1.25\" stroke-linecap=\"round\"/></g><g class=\"i-minute\"><path d=\"M8 8.9V4.3\" stroke=\"#22272b\" stroke-width=\".8\" stroke-linecap=\"round\"/></g><circle cx=\"8\" cy=\"8\" r=\".75\" fill=\"#d52e24\" stroke=\"#86190e\" stroke-width=\".3\"/></svg>",
  "info": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><circle cx=\"8\" cy=\"8\" r=\"7\" fill=\"url(#cxl-bblue)\" stroke=\"#123c72\" stroke-width=\".7\"/><circle cx=\"8\" cy=\"8\" r=\"6.1\" fill=\"url(#cxl-blue)\" stroke=\"#fff\" stroke-width=\".5\"/><path d=\"M3.7 6.2a4.9 4.9 0 0 1 8.6 0c-2.6.9-6 .9-8.6 0z\" fill=\"#fff\" fill-opacity=\".28\"/><g class=\"i-hop\"><circle cx=\"8\" cy=\"4.7\" r=\"1.2\" fill=\"#fff\"/></g><path d=\"M6.5 7h2.4v4.4h.9v1H6.3v-1h.9V8h-.7z\" fill=\"#fff\"/></svg>",
  "bookmark": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><g class=\"i-star\"><path d=\"M8 1.1L9.73 6.01L14.94 6.14L10.81 9.31L12.29 14.31L8 11.35L3.71 14.31L5.19 9.31L1.06 6.14L6.27 6.01z\" fill=\"url(#cxl-gold)\" stroke=\"#80540a\" stroke-width=\".8\" stroke-linejoin=\"round\"/><path d=\"M8 8.4L6.27 6.01L8 1.1zM8 8.4L9.73 6.01L14.94 6.14zM8 8.4L10.81 9.31L12.29 14.31zM8 8.4L8 11.35L3.71 14.31zM8 8.4L5.19 9.31L1.06 6.14z\" fill=\"#fff6c9\" fill-opacity=\".6\"/><path d=\"M8 8.4L8 1.1L9.73 6.01zM8 8.4L14.94 6.14L10.81 9.31zM8 8.4L12.29 14.31L8 11.35zM8 8.4L3.71 14.31L5.19 9.31zM8 8.4L1.06 6.14L6.27 6.01z\" fill=\"#b36f08\" fill-opacity=\".28\"/><path d=\"M8 1.1L9.73 6.01L14.94 6.14L10.81 9.31L12.29 14.31L8 11.35L3.71 14.31L5.19 9.31L1.06 6.14L6.27 6.01z\" fill=\"none\" stroke=\"#80540a\" stroke-width=\".8\" stroke-linejoin=\"round\"/></g></svg>",
  "notes": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><rect x=\"1.5\" y=\"2\" width=\"10.3\" height=\"12.9\" rx=\".7\" fill=\"url(#cxl-paper)\" stroke=\"#69717a\" stroke-width=\".75\"/><path d=\"M1.5 2.7q0-.7.7-.7h8.9q.7 0 .7.7v1.9H1.5z\" fill=\"url(#cxl-gold)\" stroke=\"#80540a\" stroke-width=\".5\"/><path d=\"M3.2 1v2\" stroke=\"#3a4148\" stroke-width=\".8\" stroke-linecap=\"round\"/><path d=\"M5.5 1v2\" stroke=\"#3a4148\" stroke-width=\".8\" stroke-linecap=\"round\"/><path d=\"M7.8 1v2\" stroke=\"#3a4148\" stroke-width=\".8\" stroke-linecap=\"round\"/><path d=\"M10.1 1v2\" stroke=\"#3a4148\" stroke-width=\".8\" stroke-linecap=\"round\"/><g class=\"i-write\"><path d=\"M3.2 6.7h6.9\" stroke=\"#8d959d\" stroke-width=\".7\" stroke-linecap=\"round\"/><path d=\"M3.2 8.7h5\" stroke=\"#8d959d\" stroke-width=\".7\" stroke-linecap=\"round\"/><path d=\"M3.2 10.7h3.6\" stroke=\"#8d959d\" stroke-width=\".7\" stroke-linecap=\"round\"/></g><g class=\"i-pencil\"><path d=\"M13.3 4.1l2 2-6 6-2.7.8.7-2.8z\" fill=\"url(#cxl-orange)\" stroke=\"#7a4207\" stroke-width=\".65\" stroke-linejoin=\"round\"/><path d=\"M12 5.4l2 2\" stroke=\"#69717a\" stroke-width=\".9\"/><path d=\"M13.3 4.1l.9-.8q.5-.4 1 0l.9.9q.4.5 0 1l-.8.9z\" fill=\"#ef8f86\" stroke=\"#96382c\" stroke-width=\".55\" stroke-linejoin=\"round\"/><path d=\"M8 10.5l4.4-4.4\" stroke=\"#ffe9c4\" stroke-width=\".6\" stroke-linecap=\"round\"/><path d=\"M7.3 10.1l2 2-2.7.8z\" fill=\"#fbe3bd\" stroke=\"#7a4207\" stroke-width=\".45\" stroke-linejoin=\"round\"/><path d=\"M6.9 11.7l.9.9-1.2.35z\" fill=\"#22272b\"/></g></svg>",
  "software": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><path d=\"M4.5 4.5h7q1.9 1.2 1.9 3v5.4q0 2-2 2H4.6q-2 0-2-2V7.5q0-1.8 1.9-3z\" fill=\"url(#cxl-glass)\" stroke=\"#5f7690\" stroke-width=\".8\" stroke-linejoin=\"round\"/><g class=\"i-beans\"><rect x=\"4\" y=\"11.3\" width=\"2.6\" height=\"2.6\" rx=\".4\" fill=\"url(#cxl-blue)\" stroke=\"#174886\" stroke-width=\".4\"/><rect x=\"7\" y=\"11.3\" width=\"2.6\" height=\"2.6\" rx=\".4\" fill=\"url(#cxl-orange)\" stroke=\"#8a470a\" stroke-width=\".4\"/><rect x=\"9.9\" y=\"11.3\" width=\"2.3\" height=\"2.6\" rx=\".4\" fill=\"url(#cxl-green)\" stroke=\"#1f6a1e\" stroke-width=\".4\"/><rect x=\"5.2\" y=\"8.5\" width=\"2.6\" height=\"2.6\" rx=\".4\" fill=\"url(#cxl-red)\" stroke=\"#86190e\" stroke-width=\".4\"/><rect x=\"8.4\" y=\"8.5\" width=\"2.6\" height=\"2.6\" rx=\".4\" fill=\"url(#cxl-purple)\" stroke=\"#4c2a88\" stroke-width=\".4\"/></g><path d=\"M4.1 7.3v4.9\" stroke=\"#fff\" stroke-width=\"1\" stroke-linecap=\"round\" stroke-opacity=\"0.9\"/><g class=\"i-lid\"><rect x=\"3.7\" y=\"1.2\" width=\"8.6\" height=\"3.3\" rx=\".8\" fill=\"url(#cxl-goldh)\" stroke=\"#80540a\" stroke-width=\".75\"/><path d=\"M4.5 2.2h7M4.5 3.5h7\" stroke=\"#a96d0c\" stroke-width=\".4\"/></g></svg>",
  "home": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><rect x=\"10.9\" y=\"1.7\" width=\"2\" height=\"4.5\" rx=\".2\" fill=\"url(#cxl-red)\" stroke=\"#86190e\" stroke-width=\".6\"/><path d=\"M10.6 1.7h2.6\" stroke=\"#86190e\" stroke-width=\".9\"/><g class=\"i-smoke\" opacity=\"0\"><circle cx=\"12\" cy=\".7\" r=\".55\" fill=\"#b9c1c8\"/><circle cx=\"12.7\" cy=\".2\" r=\".4\" fill=\"#ccd2d8\"/></g><path d=\"M2.5 7.3 8 2.4l5.5 4.9v7.4h-11z\" fill=\"url(#cxl-cream)\" stroke=\"#94712a\" stroke-width=\".75\"/><path d=\"M2.5 13.3h11v1.4h-11z\" fill=\"#b9a16a\"/><path d=\"M.6 8.3 8 1.5l7.4 6.8-1.2 1L8 3.7 1.8 9.3z\" fill=\"url(#cxl-red)\" stroke=\"#86190e\" stroke-width=\".7\" stroke-linejoin=\"round\"/><path d=\"M2 7.8 8 2.3\" stroke=\"#ffd9d1\" stroke-width=\".5\" stroke-linecap=\"round\"/><rect x=\"6.5\" y=\"8.9\" width=\"3\" height=\"5.8\" rx=\".2\" fill=\"#ffd978\" stroke=\"#5b3a18\" stroke-width=\".6\"/><g class=\"i-door\"><rect x=\"6.5\" y=\"8.9\" width=\"3\" height=\"5.8\" rx=\".2\" fill=\"url(#cxl-wood)\" stroke=\"#5b3a18\" stroke-width=\".6\"/><circle cx=\"8.8\" cy=\"12\" r=\".3\" fill=\"#ffe066\"/></g><rect x=\"3.5\" y=\"9.2\" width=\"2.3\" height=\"2.3\" rx=\".15\" fill=\"url(#cxl-sky)\" stroke=\"#5b7187\" stroke-width=\".5\" class=\"i-pane\"/><path d=\"M4.65 9.2v2.3M3.5 10.35h2.3\" stroke=\"#fff\" stroke-width=\".4\"/><rect x=\"10.3\" y=\"9.2\" width=\"2.3\" height=\"2.3\" rx=\".15\" fill=\"url(#cxl-sky)\" stroke=\"#5b7187\" stroke-width=\".5\" class=\"i-pane\"/><path d=\"M11.45 9.2v2.3M10.3 10.35h2.3\" stroke=\"#fff\" stroke-width=\".4\"/></svg>",
  "video": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><rect x=\".8\" y=\"2\" width=\"14.4\" height=\"12\" rx=\"1.3\" fill=\"url(#cxl-char)\" stroke=\"#3b434a\" stroke-width=\".7\"/><path d=\"M2 2.7h12\" stroke=\"#a5aeb5\" stroke-width=\".4\" stroke-linecap=\"round\"/><rect x=\"2\" y=\"3.3\" width=\"12\" height=\"7.7\" rx=\".4\" fill=\"url(#cxl-screen)\" stroke=\"#0e2f60\" stroke-width=\".5\"/><path d=\"M2.2 3.6h11.6v2.2Q8 7.9 2.2 6.9z\" fill=\"#fff\" fill-opacity=\".22\"/><g class=\"i-tri\"><path d=\"M6.5 4.9v4.6l4-2.3z\" fill=\"#fff\" stroke=\"#fff\" stroke-width=\".5\" stroke-linejoin=\"round\"/></g><path d=\"M2.3 12.5h11.4\" stroke=\"#69717a\" stroke-width=\".9\" stroke-linecap=\"round\"/><path d=\"M2.3 12.5h4.6\" stroke=\"#ef3b2d\" stroke-width=\".9\" stroke-linecap=\"round\" class=\"i-bar\"/><circle cx=\"6.9\" cy=\"12.5\" r=\".75\" fill=\"#fff\" stroke=\"#86190e\" stroke-width=\".3\" class=\"i-knob\"/></svg>",
  "collection": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><g class=\"i-fan2\"><path d=\"M5.4 0.9h6.4l2.6 2.6v8.8h-9z\" fill=\"url(#cxl-paper)\" stroke=\"#7f868e\" stroke-width=\".75\" stroke-linejoin=\"round\"/><path d=\"M11.8 0.9v2.6h2.6z\" fill=\"#cfd5db\" stroke=\"#7f868e\" stroke-width=\".6\" stroke-linejoin=\"round\"/></g><g class=\"i-fan1\"><path d=\"M3.5 2.4h6.4l2.6 2.6v8.8h-9z\" fill=\"url(#cxl-paper)\" stroke=\"#7f868e\" stroke-width=\".75\" stroke-linejoin=\"round\"/><path d=\"M9.9 2.4v2.6h2.6z\" fill=\"#cfd5db\" stroke=\"#7f868e\" stroke-width=\".6\" stroke-linejoin=\"round\"/></g><path d=\"M1.5 3.9h6.4l2.6 2.6v8.8h-9z\" fill=\"url(#cxl-paper)\" stroke=\"#7f868e\" stroke-width=\".75\" stroke-linejoin=\"round\"/><path d=\"M7.9 3.9v2.6h2.6z\" fill=\"#cfd5db\" stroke=\"#7f868e\" stroke-width=\".6\" stroke-linejoin=\"round\"/><path d=\"M3 6.4h2.8\" stroke=\"#2f7bd0\" stroke-width=\"1.1\" stroke-linecap=\"round\"/><path d=\"M3 8.9h6M3 10.7h6M3 12.5h3.8\" stroke=\"#8d959d\" stroke-width=\".7\" stroke-linecap=\"round\"/></svg>",
  "graphics": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><rect x=\".9\" y=\"1.9\" width=\"14.2\" height=\"12.2\" rx=\".8\" fill=\"url(#cxl-steel)\" stroke=\"#434b52\" stroke-width=\".75\"/><rect x=\"2.2\" y=\"3.2\" width=\"11.6\" height=\"9.6\" rx=\".2\" fill=\"url(#cxl-sky)\" stroke=\"#434b52\" stroke-width=\".5\"/><g class=\"i-sun\"><circle cx=\"5.2\" cy=\"6\" r=\"1.7\" fill=\"url(#cxl-gold)\" stroke=\"#b36f08\" stroke-width=\".4\"/></g><path d=\"M2.5 12.6 6.7 7.3l2.6 3.2L11 8.5l2.6 3.2v.9z\" fill=\"url(#cxl-green)\" stroke=\"#1f6a1e\" stroke-width=\".5\" stroke-linejoin=\"round\"/><path d=\"M5.6 8.7l1.1-1.4 1.1 1.35-.7-.1-.5.5-.5-.5z\" fill=\"#fff\"/><path d=\"M1.7 2.7h12.6\" stroke=\"#fff\" stroke-width=\".5\" stroke-linecap=\"round\"/></svg>",
  "controller": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><rect x=\"2.7\" y=\".9\" width=\"2.4\" height=\"2.6\" rx=\".25\" fill=\"url(#cxl-orange)\" stroke=\"#8a470a\" stroke-width=\".45\"/><circle cx=\"3.4\" cy=\"2.1\" r=\".35\" fill=\"#2b1a05\"/><circle cx=\"4.4\" cy=\"2.1\" r=\".35\" fill=\"#2b1a05\"/><rect x=\"5.3\" y=\".9\" width=\"2.4\" height=\"2.6\" rx=\".25\" fill=\"url(#cxl-orange)\" stroke=\"#8a470a\" stroke-width=\".45\"/><circle cx=\"6\" cy=\"2.1\" r=\".35\" fill=\"#2b1a05\"/><circle cx=\"7\" cy=\"2.1\" r=\".35\" fill=\"#2b1a05\"/><rect x=\"7.9\" y=\".9\" width=\"2.4\" height=\"2.6\" rx=\".25\" fill=\"url(#cxl-purple)\" stroke=\"#4c2a88\" stroke-width=\".45\"/><circle cx=\"8.6\" cy=\"2.1\" r=\".35\" fill=\"#2b1a05\"/><circle cx=\"9.6\" cy=\"2.1\" r=\".35\" fill=\"#2b1a05\"/><rect x=\"10.5\" y=\".9\" width=\"2.4\" height=\"2.6\" rx=\".25\" fill=\"url(#cxl-blue)\" stroke=\"#174886\" stroke-width=\".45\"/><circle cx=\"11.2\" cy=\"2.1\" r=\".35\" fill=\"#2b1a05\"/><circle cx=\"12.2\" cy=\"2.1\" r=\".35\" fill=\"#2b1a05\"/><rect x=\"2.7\" y=\"12.5\" width=\"2.4\" height=\"2.6\" rx=\".25\" fill=\"url(#cxl-metal)\" stroke=\"#565e66\" stroke-width=\".45\"/><circle cx=\"3.4\" cy=\"13.8\" r=\".35\" fill=\"#2b1a05\"/><circle cx=\"4.4\" cy=\"13.8\" r=\".35\" fill=\"#2b1a05\"/><rect x=\"5.3\" y=\"12.5\" width=\"2.4\" height=\"2.6\" rx=\".25\" fill=\"url(#cxl-purple)\" stroke=\"#4c2a88\" stroke-width=\".45\"/><circle cx=\"6\" cy=\"13.8\" r=\".35\" fill=\"#2b1a05\"/><circle cx=\"7\" cy=\"13.8\" r=\".35\" fill=\"#2b1a05\"/><rect x=\"7.9\" y=\"12.5\" width=\"2.4\" height=\"2.6\" rx=\".25\" fill=\"url(#cxl-purple)\" stroke=\"#4c2a88\" stroke-width=\".45\"/><circle cx=\"8.6\" cy=\"13.8\" r=\".35\" fill=\"#2b1a05\"/><circle cx=\"9.6\" cy=\"13.8\" r=\".35\" fill=\"#2b1a05\"/><rect x=\"10.5\" y=\"12.5\" width=\"2.4\" height=\"2.6\" rx=\".25\" fill=\"url(#cxl-orange)\" stroke=\"#8a470a\" stroke-width=\".45\"/><circle cx=\"11.2\" cy=\"13.8\" r=\".35\" fill=\"#2b1a05\"/><circle cx=\"12.2\" cy=\"13.8\" r=\".35\" fill=\"#2b1a05\"/><rect x=\"1.3\" y=\"3.1\" width=\"13.4\" height=\"9.8\" rx=\".7\" fill=\"url(#cxl-case)\" stroke=\"#565e66\" stroke-width=\".8\"/><path d=\"M2.3 4h11.4\" stroke=\"#fff\" stroke-width=\".5\" stroke-linecap=\"round\"/><rect x=\"2.7\" y=\"5.3\" width=\"5.6\" height=\"4.2\" rx=\".3\" fill=\"url(#cxl-lcd)\" stroke=\"#3b434a\" stroke-width=\".5\"/><path d=\"M3.6 6.7h2.6M3.6 8.1h3.7\" stroke=\"#8ff08a\" stroke-width=\".7\" stroke-linecap=\"round\"/><circle cx=\"10.2\" cy=\"5.9\" r=\".7\" fill=\"url(#cxl-bgreen)\" stroke=\"#1f6a1e\" stroke-width=\".3\" class=\"i-led1\"/><circle cx=\"12.5\" cy=\"5.9\" r=\".7\" fill=\"url(#cxl-borange)\" stroke=\"#8a470a\" stroke-width=\".3\" class=\"i-led2\"/><path d=\"M9.6 8h3.5M9.6 9.3h2.4\" stroke=\"#7f878f\" stroke-width=\".6\" stroke-linecap=\"round\"/><path d=\"M2.8 11.3h10.4\" stroke=\"#a9afb6\" stroke-width=\".5\" stroke-linecap=\"round\"/></svg>",
  "bas": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><path d=\"M10 5.6l4.6 1.1v7.9H10z\" fill=\"#8ea0b1\" stroke=\"#465a6d\" stroke-width=\".65\" stroke-linejoin=\"round\"/><path d=\"M1.7 14.6V2.8h8.3v11.8z\" fill=\"url(#cxl-metal)\" stroke=\"#465a6d\" stroke-width=\".75\" stroke-linejoin=\"round\"/><path d=\"M1.3 2.9h9.1\" stroke=\"#465a6d\" stroke-width=\"1.1\" stroke-linecap=\"round\"/><rect x=\"3.2\" y=\"1.2\" width=\"3.5\" height=\"1.5\" rx=\".2\" fill=\"url(#cxl-steel)\" stroke=\"#465a6d\" stroke-width=\".5\"/><path d=\"M4.95 1.2V.5\" stroke=\"#465a6d\" stroke-width=\".5\"/><rect x=\"2.7\" y=\"4.3\" width=\"1.5\" height=\"1.5\" rx=\".1\" fill=\"url(#cxl-sky)\" stroke=\"#3f5f7c\" stroke-width=\".4\"/><rect x=\"2.7\" y=\"4.3\" width=\"1.5\" height=\"1.5\" rx=\".1\" fill=\"#ffd04a\" stroke=\"#b36f08\" stroke-width=\".4\" class=\"i-win1\" opacity=\"0\"/><rect x=\"5.05\" y=\"4.3\" width=\"1.5\" height=\"1.5\" rx=\".1\" fill=\"url(#cxl-sky)\" stroke=\"#3f5f7c\" stroke-width=\".4\"/><rect x=\"5.05\" y=\"4.3\" width=\"1.5\" height=\"1.5\" rx=\".1\" fill=\"#ffd04a\" stroke=\"#b36f08\" stroke-width=\".4\" class=\"i-win6\"/><rect x=\"7.4\" y=\"4.3\" width=\"1.5\" height=\"1.5\" rx=\".1\" fill=\"url(#cxl-sky)\" stroke=\"#3f5f7c\" stroke-width=\".4\"/><rect x=\"7.4\" y=\"4.3\" width=\"1.5\" height=\"1.5\" rx=\".1\" fill=\"#ffd04a\" stroke=\"#b36f08\" stroke-width=\".4\" class=\"i-win2\" opacity=\"0\"/><rect x=\"2.7\" y=\"6.8\" width=\"1.5\" height=\"1.5\" rx=\".1\" fill=\"url(#cxl-sky)\" stroke=\"#3f5f7c\" stroke-width=\".4\"/><rect x=\"2.7\" y=\"6.8\" width=\"1.5\" height=\"1.5\" rx=\".1\" fill=\"#ffd04a\" stroke=\"#b36f08\" stroke-width=\".4\" class=\"i-win7\"/><rect x=\"5.05\" y=\"6.8\" width=\"1.5\" height=\"1.5\" rx=\".1\" fill=\"url(#cxl-sky)\" stroke=\"#3f5f7c\" stroke-width=\".4\"/><rect x=\"5.05\" y=\"6.8\" width=\"1.5\" height=\"1.5\" rx=\".1\" fill=\"#ffd04a\" stroke=\"#b36f08\" stroke-width=\".4\" class=\"i-win3\" opacity=\"0\"/><rect x=\"7.4\" y=\"6.8\" width=\"1.5\" height=\"1.5\" rx=\".1\" fill=\"url(#cxl-sky)\" stroke=\"#3f5f7c\" stroke-width=\".4\"/><rect x=\"7.4\" y=\"6.8\" width=\"1.5\" height=\"1.5\" rx=\".1\" fill=\"#ffd04a\" stroke=\"#b36f08\" stroke-width=\".4\" class=\"i-win8\" opacity=\"0\"/><rect x=\"2.7\" y=\"9.3\" width=\"1.5\" height=\"1.5\" rx=\".1\" fill=\"url(#cxl-sky)\" stroke=\"#3f5f7c\" stroke-width=\".4\"/><rect x=\"2.7\" y=\"9.3\" width=\"1.5\" height=\"1.5\" rx=\".1\" fill=\"#ffd04a\" stroke=\"#b36f08\" stroke-width=\".4\" class=\"i-win4\" opacity=\"0\"/><rect x=\"5.05\" y=\"9.3\" width=\"1.5\" height=\"1.5\" rx=\".1\" fill=\"url(#cxl-sky)\" stroke=\"#3f5f7c\" stroke-width=\".4\"/><rect x=\"5.05\" y=\"9.3\" width=\"1.5\" height=\"1.5\" rx=\".1\" fill=\"#ffd04a\" stroke=\"#b36f08\" stroke-width=\".4\" class=\"i-win9\" opacity=\"0\"/><rect x=\"7.4\" y=\"9.3\" width=\"1.5\" height=\"1.5\" rx=\".1\" fill=\"url(#cxl-sky)\" stroke=\"#3f5f7c\" stroke-width=\".4\"/><rect x=\"7.4\" y=\"9.3\" width=\"1.5\" height=\"1.5\" rx=\".1\" fill=\"#ffd04a\" stroke=\"#b36f08\" stroke-width=\".4\" class=\"i-win5\"/><path d=\"M11.2 8.5l2.2.4M11.2 10.3l2.2.25M11.2 12.1l2.2.15\" stroke=\"#dbe6ef\" stroke-width=\".8\"/><rect x=\"4.9\" y=\"11.9\" width=\"1.9\" height=\"2.7\" rx=\".1\" fill=\"url(#cxl-wood)\" stroke=\"#3f2a12\" stroke-width=\".45\"/><path d=\"M.6 14.7h14.8\" stroke=\"#465a6d\" stroke-width=\".9\" stroke-linecap=\"round\"/></svg>",
  "lineup": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><rect x=\".3\" y=\"9.1\" width=\"15.4\" height=\"1.9\" rx=\".2\" fill=\"url(#cxl-steel)\" stroke=\"#565e66\" stroke-width=\".5\"/><rect x=\"1.4\" y=\"4.2\" width=\"3.3\" height=\"1.5\" rx=\".2\" fill=\"#2f7bd0\" stroke=\"#565e66\" stroke-width=\".4\"/><rect x=\"1.4\" y=\"13.5\" width=\"3.3\" height=\"1.5\" rx=\".2\" fill=\"#2f7bd0\" stroke=\"#565e66\" stroke-width=\".4\"/><rect x=\".9\" y=\"5.3\" width=\"4.3\" height=\"8.6\" rx=\".5\" fill=\"url(#cxl-case)\" stroke=\"#565e66\" stroke-width=\".65\"/><path d=\"M1.6 6h2.9\" stroke=\"#fff\" stroke-width=\".4\" stroke-linecap=\"round\" stroke-opacity=\"0.8\"/><rect x=\"1.8\" y=\"7\" width=\"2.5\" height=\"1.9\" rx=\".2\" fill=\"url(#cxl-lcd)\" stroke=\"#565e66\" stroke-width=\".3\"/><circle cx=\"2.15\" cy=\"12.1\" r=\".5\" fill=\"#6bf05f\" stroke=\"#17651a\" stroke-width=\".25\" class=\"i-led1\"/><path d=\"M3.2 12.1h1.1\" stroke=\"#69717a\" stroke-width=\".5\" stroke-linecap=\"round\"/><rect x=\"6.4\" y=\"1.2\" width=\"3.3\" height=\"1.5\" rx=\".2\" fill=\"#e33f2c\" stroke=\"#3b434a\" stroke-width=\".4\"/><rect x=\"6.4\" y=\"13.5\" width=\"3.3\" height=\"1.5\" rx=\".2\" fill=\"#e33f2c\" stroke=\"#3b434a\" stroke-width=\".4\"/><rect x=\"5.9\" y=\"2.3\" width=\"4.3\" height=\"11.6\" rx=\".5\" fill=\"url(#cxl-char)\" stroke=\"#3b434a\" stroke-width=\".65\"/><path d=\"M6.6 3h2.9\" stroke=\"#fff\" stroke-width=\".4\" stroke-linecap=\"round\" stroke-opacity=\"0.8\"/><rect x=\"6.8\" y=\"4\" width=\"2.5\" height=\"1.9\" rx=\".2\" fill=\"#bfe6ff\" stroke=\"#3b434a\" stroke-width=\".3\"/><circle cx=\"7.15\" cy=\"12.1\" r=\".5\" fill=\"#6bf05f\" stroke=\"#17651a\" stroke-width=\".25\" class=\"i-led2\"/><path d=\"M8.2 12.1h1.1\" stroke=\"#e6eaee\" stroke-width=\".5\" stroke-linecap=\"round\"/><rect x=\"11.4\" y=\"2.9\" width=\"3.3\" height=\"1.5\" rx=\".2\" fill=\"#f59a32\" stroke=\"#123c72\" stroke-width=\".4\"/><rect x=\"11.4\" y=\"13.5\" width=\"3.3\" height=\"1.5\" rx=\".2\" fill=\"#f59a32\" stroke=\"#123c72\" stroke-width=\".4\"/><rect x=\"10.9\" y=\"4\" width=\"4.3\" height=\"9.9\" rx=\".5\" fill=\"url(#cxl-blue)\" stroke=\"#123c72\" stroke-width=\".65\"/><path d=\"M11.6 4.7h2.9\" stroke=\"#fff\" stroke-width=\".4\" stroke-linecap=\"round\" stroke-opacity=\"0.8\"/><rect x=\"11.8\" y=\"5.7\" width=\"2.5\" height=\"1.9\" rx=\".2\" fill=\"#bfe6ff\" stroke=\"#123c72\" stroke-width=\".3\"/><circle cx=\"12.15\" cy=\"12.1\" r=\".5\" fill=\"#6bf05f\" stroke=\"#17651a\" stroke-width=\".25\" class=\"i-led3\"/><path d=\"M13.2 12.1h1.1\" stroke=\"#e6eaee\" stroke-width=\".5\" stroke-linecap=\"round\"/></svg>",
  "optimizer": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><rect x=\"2.8\" y=\".9\" width=\"2\" height=\"2.5\" rx=\".2\" fill=\"url(#cxl-blue)\" stroke=\"#123c72\" stroke-width=\".4\"/><rect x=\"2.8\" y=\"13\" width=\"2\" height=\"2.3\" rx=\".2\" fill=\"url(#cxl-orange)\" stroke=\"#8a470a\" stroke-width=\".4\"/><circle cx=\"3.8\" cy=\"2\" r=\".35\" fill=\"#0d2a50\"/><circle cx=\"3.8\" cy=\"14.2\" r=\".35\" fill=\"#4a2604\"/><rect x=\"5.6\" y=\".9\" width=\"2\" height=\"2.5\" rx=\".2\" fill=\"url(#cxl-blue)\" stroke=\"#123c72\" stroke-width=\".4\"/><rect x=\"5.6\" y=\"13\" width=\"2\" height=\"2.3\" rx=\".2\" fill=\"url(#cxl-orange)\" stroke=\"#8a470a\" stroke-width=\".4\"/><circle cx=\"6.6\" cy=\"2\" r=\".35\" fill=\"#0d2a50\"/><circle cx=\"6.6\" cy=\"14.2\" r=\".35\" fill=\"#4a2604\"/><rect x=\"8.4\" y=\"13\" width=\"2\" height=\"2.3\" rx=\".2\" fill=\"url(#cxl-blue)\" stroke=\"#123c72\" stroke-width=\".4\"/><circle cx=\"9.4\" cy=\"14.2\" r=\".35\" fill=\"#0d2a50\"/><rect x=\"11.2\" y=\"13\" width=\"2\" height=\"2.3\" rx=\".2\" fill=\"url(#cxl-blue)\" stroke=\"#123c72\" stroke-width=\".4\"/><circle cx=\"12.2\" cy=\"14.2\" r=\".35\" fill=\"#0d2a50\"/><rect x=\".9\" y=\"3.1\" width=\"14.2\" height=\"10.2\" rx=\".8\" fill=\"url(#cxl-case)\" stroke=\"#434b52\" stroke-width=\".8\"/><path d=\"M2.2 4h7.2\" stroke=\"#fff\" stroke-width=\".5\" stroke-linecap=\"round\"/><rect x=\"1.7\" y=\"4.7\" width=\"1.5\" height=\"7\" rx=\".3\" fill=\"url(#cxl-red)\" stroke=\"#86190e\" stroke-width=\".4\"/><rect x=\"4.3\" y=\"5.4\" width=\"5\" height=\"3.3\" rx=\".3\" fill=\"url(#cxl-lcd)\" stroke=\"#3b434a\" stroke-width=\".5\"/><path d=\"M5.1 6.5h2M5.1 7.6h3.3\" stroke=\"#8fd0ff\" stroke-width=\".6\" stroke-linecap=\"round\"/><circle cx=\"5\" cy=\"10.9\" r=\".6\" fill=\"url(#cxl-bgreen)\" stroke=\"#1c5f1b\" stroke-width=\".3\" class=\"i-led1\"/><circle cx=\"6.9\" cy=\"10.9\" r=\".6\" fill=\"url(#cxl-borange)\" stroke=\"#8a470a\" stroke-width=\".3\" class=\"i-led2\"/><path d=\"M8.7 10.9h4.6\" stroke=\"#8d959d\" stroke-width=\".6\" stroke-linecap=\"round\"/><path d=\"M10 .7h2v2.1h1.2V.7h2v6.3h-2V4.8H12v2.2h-2z\" fill=\"#fff\" stroke=\"#fff\" stroke-width=\".9\" stroke-linejoin=\"round\"/><path d=\"M10 .7h2v2.1h1.2V.7h2v6.3h-2V4.8H12v2.2h-2z\" fill=\"#e20100\"/></svg>",
  "ciper-30": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><rect x=\"2.8\" y=\".9\" width=\"2\" height=\"2.5\" rx=\".2\" fill=\"url(#cxl-metal)\" stroke=\"#565e66\" stroke-width=\".4\"/><circle cx=\"3.8\" cy=\"2\" r=\".35\" fill=\"#22272b\"/><rect x=\"5.6\" y=\".9\" width=\"2\" height=\"2.5\" rx=\".2\" fill=\"url(#cxl-metal)\" stroke=\"#565e66\" stroke-width=\".4\"/><circle cx=\"6.6\" cy=\"2\" r=\".35\" fill=\"#22272b\"/><rect x=\"2.8\" y=\"13\" width=\"2\" height=\"2.3\" rx=\".2\" fill=\"url(#cxl-metal)\" stroke=\"#565e66\" stroke-width=\".4\"/><circle cx=\"3.8\" cy=\"14.2\" r=\".35\" fill=\"#22272b\"/><rect x=\"5.6\" y=\"13\" width=\"2\" height=\"2.3\" rx=\".2\" fill=\"url(#cxl-metal)\" stroke=\"#565e66\" stroke-width=\".4\"/><circle cx=\"6.6\" cy=\"14.2\" r=\".35\" fill=\"#22272b\"/><rect x=\"8.4\" y=\"13\" width=\"2\" height=\"2.3\" rx=\".2\" fill=\"url(#cxl-metal)\" stroke=\"#565e66\" stroke-width=\".4\"/><circle cx=\"9.4\" cy=\"14.2\" r=\".35\" fill=\"#22272b\"/><rect x=\"11.2\" y=\"13\" width=\"2\" height=\"2.3\" rx=\".2\" fill=\"url(#cxl-metal)\" stroke=\"#565e66\" stroke-width=\".4\"/><circle cx=\"12.2\" cy=\"14.2\" r=\".35\" fill=\"#22272b\"/><rect x=\".9\" y=\"3.1\" width=\"14.2\" height=\"10.2\" rx=\".8\" fill=\"url(#cxl-case)\" stroke=\"#434b52\" stroke-width=\".8\"/><path d=\"M2.2 4h7.2\" stroke=\"#fff\" stroke-width=\".5\" stroke-linecap=\"round\"/><rect x=\"1.7\" y=\"4.7\" width=\"1.2\" height=\"7\" rx=\".3\" fill=\"url(#cxl-red)\" stroke=\"#86190e\" stroke-width=\".4\"/><path transform=\"translate(4.3 7.6) scale(0.82)\" d=\"M.2.9C.5.3 1 0 1.7 0 2.6 0 3.2.5 3.2 1.3S2.6 2.5 1.6 2.5C2.7 2.5 3.4 3 3.4 3.9S2.7 5.4 1.7 5.4C.9 5.4.3 5 0 4.4\" stroke=\"#2f4657\" stroke-width=\"1.52\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path transform=\"translate(8.4 7.6) scale(0.82)\" d=\"M1.7 0C.5 0 0 1.2 0 2.7S.5 5.4 1.7 5.4 3.4 4.2 3.4 2.7 2.9 0 1.7 0z\" stroke=\"#2f4657\" stroke-width=\"1.52\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"13.5\" cy=\"8.6\" r=\".6\" fill=\"#4fdc48\" stroke=\"#17651a\" stroke-width=\".25\" class=\"i-led1\"/><circle cx=\"13.5\" cy=\"11.2\" r=\".6\" fill=\"#ffc533\" stroke=\"#8a6005\" stroke-width=\".25\" class=\"i-led2\"/><path d=\"M10 .7h2v2.1h1.2V.7h2v6.3h-2V4.8H12v2.2h-2z\" fill=\"#fff\" stroke=\"#fff\" stroke-width=\".9\" stroke-linejoin=\"round\"/><path d=\"M10 .7h2v2.1h1.2V.7h2v6.3h-2V4.8H12v2.2h-2z\" fill=\"#e20100\"/></svg>",
  "ciper-50": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><rect x=\"2.8\" y=\".9\" width=\"2\" height=\"2.5\" rx=\".2\" fill=\"url(#cxl-metal)\" stroke=\"#565e66\" stroke-width=\".4\"/><circle cx=\"3.8\" cy=\"2\" r=\".35\" fill=\"#22272b\"/><rect x=\"5.6\" y=\".9\" width=\"2\" height=\"2.5\" rx=\".2\" fill=\"url(#cxl-metal)\" stroke=\"#565e66\" stroke-width=\".4\"/><circle cx=\"6.6\" cy=\"2\" r=\".35\" fill=\"#22272b\"/><rect x=\"2.8\" y=\"13\" width=\"2\" height=\"2.3\" rx=\".2\" fill=\"url(#cxl-metal)\" stroke=\"#565e66\" stroke-width=\".4\"/><circle cx=\"3.8\" cy=\"14.2\" r=\".35\" fill=\"#22272b\"/><rect x=\"5.6\" y=\"13\" width=\"2\" height=\"2.3\" rx=\".2\" fill=\"url(#cxl-metal)\" stroke=\"#565e66\" stroke-width=\".4\"/><circle cx=\"6.6\" cy=\"14.2\" r=\".35\" fill=\"#22272b\"/><rect x=\"8.4\" y=\"13\" width=\"2\" height=\"2.3\" rx=\".2\" fill=\"url(#cxl-metal)\" stroke=\"#565e66\" stroke-width=\".4\"/><circle cx=\"9.4\" cy=\"14.2\" r=\".35\" fill=\"#22272b\"/><rect x=\"11.2\" y=\"13\" width=\"2\" height=\"2.3\" rx=\".2\" fill=\"url(#cxl-metal)\" stroke=\"#565e66\" stroke-width=\".4\"/><circle cx=\"12.2\" cy=\"14.2\" r=\".35\" fill=\"#22272b\"/><rect x=\".9\" y=\"3.1\" width=\"14.2\" height=\"10.2\" rx=\".8\" fill=\"url(#cxl-steel)\" stroke=\"#343b41\" stroke-width=\".8\"/><path d=\"M2.2 4h7.2\" stroke=\"#fff\" stroke-width=\".5\" stroke-linecap=\"round\"/><rect x=\"1.7\" y=\"4.7\" width=\"1.2\" height=\"7\" rx=\".3\" fill=\"url(#cxl-red)\" stroke=\"#86190e\" stroke-width=\".4\"/><path transform=\"translate(4.3 7.6) scale(0.82)\" d=\"M3.1 0H.6L.3 2.5C.7 2.2 1.2 2 1.7 2 2.7 2 3.4 2.7 3.4 3.7S2.7 5.4 1.7 5.4C.9 5.4.3 5 0 4.4\" stroke=\"#182b39\" stroke-width=\"1.52\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path transform=\"translate(8.4 7.6) scale(0.82)\" d=\"M1.7 0C.5 0 0 1.2 0 2.7S.5 5.4 1.7 5.4 3.4 4.2 3.4 2.7 2.9 0 1.7 0z\" stroke=\"#182b39\" stroke-width=\"1.52\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"13.5\" cy=\"8.6\" r=\".6\" fill=\"#4fdc48\" stroke=\"#17651a\" stroke-width=\".25\" class=\"i-led1\"/><circle cx=\"13.5\" cy=\"11.2\" r=\".6\" fill=\"#ffc533\" stroke=\"#8a6005\" stroke-width=\".25\" class=\"i-led2\"/><path d=\"M10 .7h2v2.1h1.2V.7h2v6.3h-2V4.8H12v2.2h-2z\" fill=\"#fff\" stroke=\"#fff\" stroke-width=\".9\" stroke-linejoin=\"round\"/><path d=\"M10 .7h2v2.1h1.2V.7h2v6.3h-2V4.8H12v2.2h-2z\" fill=\"#e20100\"/></svg>",
  "cct": "<img class=\"logo-image\" src=\"icons/creator-johnson-controls.png\" alt=\"\" width=\"128\" height=\"128\" decoding=\"async\">",
  "engineering": "<img class=\"logo-image\" src=\"icons/creator-distech-controls.png\" alt=\"\" width=\"128\" height=\"128\" decoding=\"async\">",
  "eclypse": "<img class=\"logo-image\" src=\"icons/creator-distech-controls.png\" alt=\"\" width=\"128\" height=\"128\" decoding=\"async\">",
  "points": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><rect x=\"6.5\" y=\"1.8\" width=\"8.6\" height=\"3\" rx=\".5\" fill=\"url(#cxl-paper)\" stroke=\"#8d959d\" stroke-width=\".55\"/><path d=\"M7.6 3.3h5.3\" stroke=\"#69717a\" stroke-width=\".8\" stroke-linecap=\"round\"/><path d=\"M5 3.3h1.5\" stroke=\"#69717a\" stroke-width=\".7\"/><circle cx=\"3.2\" cy=\"3.3\" r=\"2.15\" fill=\"url(#cxl-bgreen)\" stroke=\"#1f6a1e\" stroke-width=\".6\" class=\"i-lamp1\"/><ellipse cx=\"2.6\" cy=\"2.4\" rx=\".8\" ry=\".5\" fill=\"#fff\" fill-opacity=\".85\"/><rect x=\"6.5\" y=\"6.5\" width=\"8.6\" height=\"3\" rx=\".5\" fill=\"url(#cxl-paper)\" stroke=\"#8d959d\" stroke-width=\".55\"/><path d=\"M7.6 8h6.2\" stroke=\"#69717a\" stroke-width=\".8\" stroke-linecap=\"round\"/><path d=\"M5 8h1.5\" stroke=\"#69717a\" stroke-width=\".7\"/><circle cx=\"3.2\" cy=\"8\" r=\"2.15\" fill=\"url(#cxl-borange)\" stroke=\"#8a470a\" stroke-width=\".6\" class=\"i-lamp2\"/><ellipse cx=\"2.6\" cy=\"7.1\" rx=\".8\" ry=\".5\" fill=\"#fff\" fill-opacity=\".85\"/><rect x=\"6.5\" y=\"11.2\" width=\"8.6\" height=\"3\" rx=\".5\" fill=\"url(#cxl-paper)\" stroke=\"#8d959d\" stroke-width=\".55\"/><path d=\"M7.6 12.7h4\" stroke=\"#69717a\" stroke-width=\".8\" stroke-linecap=\"round\"/><path d=\"M5 12.7h1.5\" stroke=\"#69717a\" stroke-width=\".7\"/><circle cx=\"3.2\" cy=\"12.7\" r=\"2.15\" fill=\"url(#cxl-bpurple)\" stroke=\"#4c2a88\" stroke-width=\".6\" class=\"i-lamp3\"/><ellipse cx=\"2.6\" cy=\"11.8\" rx=\".8\" ry=\".5\" fill=\"#fff\" fill-opacity=\".85\"/></svg>",
  "honeywell": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><g transform=\"translate(-43.25 -.7) scale(.48)\"><path d=\"M92.249 35.144V4H101.911V17.0565H111.494V4H121.156V35.144H111.494V21.0489H101.911V35.144H92.249Z\" fill=\"#E20100\"/></g></svg>",
  "irm-sim": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><path d=\"M4.7 .7v2M4.7 13.3v2M.7 4.7h2M13.3 4.7h2\" stroke=\"#4d555c\" stroke-width=\"1.5\"/><path d=\"M4.7 .9v1.5M4.7 13.5v1.5M.9 4.7h1.5M13.5 4.7h1.5\" stroke=\"#dfe4e8\" stroke-width=\".6\"/><path d=\"M8 .7v2M8 13.3v2M.7 8h2M13.3 8h2\" stroke=\"#4d555c\" stroke-width=\"1.5\"/><path d=\"M8 .9v1.5M8 13.5v1.5M.9 8h1.5M13.5 8h1.5\" stroke=\"#dfe4e8\" stroke-width=\".6\"/><path d=\"M11.3 .7v2M11.3 13.3v2M.7 11.3h2M13.3 11.3h2\" stroke=\"#4d555c\" stroke-width=\"1.5\"/><path d=\"M11.3 .9v1.5M11.3 13.5v1.5M.9 11.3h1.5M13.5 11.3h1.5\" stroke=\"#dfe4e8\" stroke-width=\".6\"/><rect x=\"2.6\" y=\"2.6\" width=\"10.8\" height=\"10.8\" rx=\"1\" fill=\"url(#cxl-case)\" stroke=\"#434b52\" stroke-width=\".8\"/><path d=\"M3.5 3.4h9\" stroke=\"#fff\" stroke-width=\".5\" stroke-linecap=\"round\" stroke-opacity=\"0.85\"/><rect x=\"4.7\" y=\"4.7\" width=\"6.6\" height=\"6.6\" rx=\".5\" fill=\"url(#cxl-purple)\" stroke=\"#4c2a88\" stroke-width=\".6\"/><path d=\"M5.4 5.5h5.2v1.7q-2.6.9-5.2.2z\" fill=\"#fff\" fill-opacity=\".35\"/><path d=\"M6 9.7h1.4l.6-1.5.8 2.4.5-.9H10\" stroke=\"#fff\" stroke-width=\".6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"i-pulse\"/><circle cx=\"4\" cy=\"12\" r=\".45\" fill=\"#d52e24\"/></svg>",
  "prog-wires": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><path class=\"i-wire1\" d=\"M5.6 3.7h1.3q.9 0 .9.9v1.5q0 .9.9.9h1.2\" stroke=\"#6b757e\" stroke-width=\"1.15\"/><path class=\"i-wire2\" d=\"M5.6 12.3h1.3q.9 0 .9-.9V9.9q0-.9.9-.9h1.2\" stroke=\"#6b757e\" stroke-width=\"1.15\"/><rect x=\"0.6\" y=\"1.2\" width=\"5.2\" height=\"4.9\" rx=\".8\" fill=\"url(#cxl-paper)\" stroke=\"#174886\" stroke-width=\".8\"/><path d=\"M0.6 2q0-.8.8-.8h3.6q.8 0 .8.8v1.1h-5.2z\" fill=\"url(#cxl-blue)\" stroke=\"#174886\" stroke-width=\".45\"/><path d=\"M1.5 1.95h3.4\" stroke=\"#e4f2ff\" stroke-width=\".4\" stroke-linecap=\"round\"/><path d=\"M1.7 4.6h2.6\" stroke=\"#8d959d\" stroke-width=\".8\" stroke-linecap=\"round\"/><rect x=\"0.6\" y=\"9.9\" width=\"5.2\" height=\"4.9\" rx=\".8\" fill=\"url(#cxl-paper)\" stroke=\"#4c2a88\" stroke-width=\".8\"/><path d=\"M0.6 10.7q0-.8.8-.8h3.6q.8 0 .8.8v1.1h-5.2z\" fill=\"url(#cxl-purple)\" stroke=\"#4c2a88\" stroke-width=\".45\"/><path d=\"M1.5 10.65h3.4\" stroke=\"#f6ecff\" stroke-width=\".4\" stroke-linecap=\"round\"/><path d=\"M1.7 13.3h2.6\" stroke=\"#8d959d\" stroke-width=\".8\" stroke-linecap=\"round\"/><rect x=\"9.6\" y=\"3.6\" width=\"5.8\" height=\"8.8\" rx=\".8\" fill=\"url(#cxl-paper)\" stroke=\"#8a470a\" stroke-width=\".8\"/><path d=\"M9.6 4.4q0-.8.8-.8h4.2q.8 0 .8.8v1.1h-5.8z\" fill=\"url(#cxl-orange)\" stroke=\"#8a470a\" stroke-width=\".45\"/><path d=\"M10.5 4.35h4\" stroke=\"#fff3df\" stroke-width=\".4\" stroke-linecap=\"round\"/><circle cx=\"12.5\" cy=\"8.9\" r=\"1.75\" fill=\"#26452a\" stroke=\"#1f6a1e\" stroke-width=\".5\"/><circle class=\"i-lit2\" cx=\"12.5\" cy=\"8.9\" r=\"1.45\" fill=\"url(#cxl-bgreen)\"/><circle cx=\"5.7\" cy=\"3.7\" r=\"0.85\" fill=\"#ffd23c\" stroke=\"#a06a05\" stroke-width=\".3\" class=\"i-runa\" opacity=\"0\"/><circle cx=\"5.7\" cy=\"12.3\" r=\"0.85\" fill=\"#ffd23c\" stroke=\"#a06a05\" stroke-width=\".3\" class=\"i-runb\" opacity=\"0\"/></svg>",
  "prog-braces": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><rect x=\".6\" y=\"1.4\" width=\"14.8\" height=\"13.2\" rx=\"1.8\" fill=\"url(#cxl-char)\" stroke=\"#69717a\" stroke-width=\".8\"/><path d=\"M2.4 2.3h11.2\" stroke=\"#fff\" stroke-width=\".4\" stroke-linecap=\"round\" stroke-opacity=\".5\"/><path class=\"i-bracel\" d=\"M5.7 4h-.5q-1.2 0-1.2 1.2v1.4Q4 8 2.6 8 4 8 4 9.4v1.4q0 1.2 1.2 1.2h.5\" stroke=\"#ffb545\" stroke-width=\"1.35\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path class=\"i-bracer\" d=\"M10.3 4h.5q1.2 0 1.2 1.2v1.4Q12 8 13.4 8 12 8 12 9.4v1.4q0 1.2-1.2 1.2h-.5\" stroke=\"#ffb545\" stroke-width=\"1.35\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><g class=\"i-pop1\"><circle cx=\"6\" cy=\"8\" r=\".85\" fill=\"#6cc4ff\"/></g><g class=\"i-pop2\"><circle cx=\"8\" cy=\"8\" r=\".85\" fill=\"#7fe07a\"/></g><g class=\"i-pop3\"><circle cx=\"10\" cy=\"8\" r=\".85\" fill=\"#ff8fb1\"/></g></svg>",
  "prog-blocks": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><g class=\"i-snap3\"><path d=\"M1 11.1q0-.8.8-.8h1.3l.7.85h1.8l.7-.85h2.7q.8 0 .8.8v2.7q0 .8-.8.8h-2.7l-.7.85h-1.8l-.7-.85h-1.3q-.8 0-.8-.8z\" fill=\"url(#cxl-green)\" stroke=\"#1f6a1e\" stroke-width=\".7\" stroke-linejoin=\"round\"/><path d=\"M2.6 12.75h4.2\" stroke=\"#fff\" stroke-width=\".95\" stroke-linecap=\"round\"/><path d=\"M7 10.85h2.4\" stroke=\"#f0ffe8\" stroke-width=\".4\" stroke-linecap=\"round\"/></g><g class=\"i-snap2\"><path d=\"M1 6.7q0-.8.8-.8h1.3l.7.85h1.8l.7-.85h6.5q.8 0 .8.8v2.7q0 .8-.8.8h-6.5l-.7.85h-1.8l-.7-.85h-1.3q-.8 0-.8-.8z\" fill=\"url(#cxl-orange)\" stroke=\"#8a470a\" stroke-width=\".7\" stroke-linejoin=\"round\"/><path d=\"M2.6 8.35h8\" stroke=\"#fff\" stroke-width=\".95\" stroke-linecap=\"round\"/><path d=\"M7 6.45h6.2\" stroke=\"#fff3df\" stroke-width=\".4\" stroke-linecap=\"round\"/></g><g class=\"i-snap1\"><path d=\"M1 2.3q0-.8.8-.8h1.3l.7.85h1.8l.7-.85h4.1q.8 0 .8.8v2.7q0 .8-.8.8h-4.1l-.7.85h-1.8l-.7-.85h-1.3q-.8 0-.8-.8z\" fill=\"url(#cxl-blue)\" stroke=\"#174886\" stroke-width=\".7\" stroke-linejoin=\"round\"/><path d=\"M2.6 3.95h5.6\" stroke=\"#fff\" stroke-width=\".95\" stroke-linecap=\"round\"/><path d=\"M7 2.05h3.8\" stroke=\"#e4f2ff\" stroke-width=\".4\" stroke-linecap=\"round\"/></g></svg>",
  "prog-gate": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><path d=\"M.9 5h4M.9 11h4M11 8h2\" stroke=\"#6b757e\" stroke-width=\"1.15\"/><circle cx=\"1.2\" cy=\"5\" r=\"1\" fill=\"url(#cxl-bblue)\" stroke=\"#174886\" stroke-width=\".35\"/><circle cx=\"1.2\" cy=\"11\" r=\"1\" fill=\"url(#cxl-bblue)\" stroke=\"#174886\" stroke-width=\".35\"/><path d=\"M4.1 2.4h2.6Q11.6 2.4 11.6 8T6.7 13.6H4.1z\" fill=\"url(#cxl-purple)\" stroke=\"#4c2a88\" stroke-width=\".8\" stroke-linejoin=\"round\"/><path d=\"M4.9 3.2h1.8q3.2 0 3.9 3.2\" stroke=\"#f6ecff\" stroke-width=\".5\" stroke-linecap=\"round\"/><path d=\"M8.9 10.4 6.4 7.2q-.7-.9 0-1.5.8-.6 1.4.1.5.8-.6 1.5-1.4.9-.9 2.2.5 1 1.6.7 1.1-.4 1.4-2\" stroke=\"#fff\" stroke-width=\".8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"13.6\" cy=\"8\" r=\"2\" fill=\"#8c6a1c\" stroke=\"#80540a\" stroke-width=\".5\"/><circle class=\"i-lit\" cx=\"13.6\" cy=\"8\" r=\"1.7\" fill=\"#ffd23c\"/><circle cx=\"13\" cy=\"7.4\" r=\".5\" fill=\"#fff\" fill-opacity=\".8\"/><circle cx=\"1.4\" cy=\"5\" r=\"0.85\" fill=\"#ffd23c\" stroke=\"#a06a05\" stroke-width=\".3\" class=\"i-in1\" opacity=\"0\"/><circle cx=\"1.4\" cy=\"11\" r=\"0.85\" fill=\"#ffd23c\" stroke=\"#a06a05\" stroke-width=\".3\" class=\"i-in2\" opacity=\"0\"/></svg>",
  "prog-states": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><path d=\"M10.6 4.2q2.5 1.2 2.7 4.3M9.9 13.3q-1.9.9-3.8 0M2.7 8.5Q2.9 5.4 5.4 4.2\" stroke=\"#6b757e\" stroke-width=\"1.15\"/><path d=\"M14.6 7.7l-1.3 1.9-1.5-1.8zM6.9 14.5l-1.9-1.3 1.9-1.1zM3.9 5.1l2.1-1.4-2.3-.7z\" fill=\"#6b757e\"/><g class=\"i-state1\"><circle cx=\"8\" cy=\"3.4\" r=\"2.5\" fill=\"url(#cxl-bblue)\" stroke=\"#174886\" stroke-width=\".8\"/><path d=\"M6.5 2.8q.5-1.1 1.6-1.2\" stroke=\"#fff\" stroke-width=\".5\" stroke-linecap=\"round\" stroke-opacity=\".8\"/></g><g class=\"i-state2\"><circle cx=\"13\" cy=\"12.1\" r=\"2.5\" fill=\"url(#cxl-bgreen)\" stroke=\"#1f6a1e\" stroke-width=\".8\"/><path d=\"M11.5 11.5q.5-1.1 1.6-1.2\" stroke=\"#fff\" stroke-width=\".5\" stroke-linecap=\"round\" stroke-opacity=\".8\"/></g><g class=\"i-state3\"><circle cx=\"3\" cy=\"12.1\" r=\"2.5\" fill=\"url(#cxl-borange)\" stroke=\"#8a470a\" stroke-width=\".8\"/><path d=\"M1.5 11.5q.5-1.1 1.6-1.2\" stroke=\"#fff\" stroke-width=\".5\" stroke-linecap=\"round\" stroke-opacity=\".8\"/></g><circle class=\"i-visit\" cx=\"8\" cy=\"3.5\" r=\"1.15\" fill=\"#ffd23c\" stroke=\"#a06a05\" stroke-width=\".35\"/></svg>",
  "prog-loop": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><g class=\"i-loop\"><path d=\"M2.3 6.2A6 6 0 0 1 12.6 4.1M13.7 9.8A6 6 0 0 1 3.4 11.9\" stroke=\"#8a470a\" stroke-width=\"2.7\"/><path d=\"M14.9 1.9v5.2H9.8zM1.1 14.1V8.9h5.1z\" fill=\"#f59324\" stroke=\"#8a470a\" stroke-width=\".7\" stroke-linejoin=\"round\"/><path d=\"M2.4 6.1A6 6 0 0 1 12.7 4.2M13.6 9.9A6 6 0 0 1 3.3 11.8\" stroke=\"#f59324\" stroke-width=\"1.5\"/></g><g class=\"i-beat\"><rect x=\"5.3\" y=\"5\" width=\"5.4\" height=\"6\" rx=\".8\" fill=\"url(#cxl-paper)\" stroke=\"#174886\" stroke-width=\".8\"/><path d=\"M5.3 5.8q0-.8.8-.8h3.8q.8 0 .8.8v1.1h-5.4z\" fill=\"url(#cxl-blue)\" stroke=\"#174886\" stroke-width=\".45\"/><path d=\"M6.2 5.75h3.6\" stroke=\"#e4f2ff\" stroke-width=\".4\" stroke-linecap=\"round\"/><path d=\"M6.4 8.3h3.2M6.4 9.8h2\" stroke=\"#8d959d\" stroke-width=\".7\" stroke-linecap=\"round\"/></g></svg>",
  "prog-terminal": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><rect x=\".6\" y=\"1.6\" width=\"14.8\" height=\"12.8\" rx=\"1\" fill=\"#1b2126\" stroke=\"#69717a\" stroke-width=\".8\"/><path d=\"M1 2.6q0-.6.6-.6h12.8q.6 0 .6.6v1.7H1z\" fill=\"url(#cxl-steel)\"/><circle cx=\"2.3\" cy=\"3.2\" r=\".55\" fill=\"#e8412e\"/><circle cx=\"4\" cy=\"3.2\" r=\".55\" fill=\"#ffc22e\"/><circle cx=\"5.7\" cy=\"3.2\" r=\".55\" fill=\"#4fb84a\"/><path d=\"M2.5 5.9l1.5 1.3-1.5 1.3M2.5 10.2 4 11.5l-1.5 1.3\" stroke=\"#59e06b\" stroke-width=\"1.1\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><g class=\"i-key1\"><path d=\"M5.7 7.2h2.6\" stroke=\"#6cc4ff\" stroke-width=\"1.2\" stroke-linecap=\"round\"/></g><g class=\"i-key2\"><path d=\"M10 7.2h3.2\" stroke=\"#ffb545\" stroke-width=\"1.2\" stroke-linecap=\"round\"/></g><path class=\"i-cursor\" d=\"M5.6 9.9h2v3.1h-2z\" fill=\"#e9f0f3\"/></svg>",
  "wiring": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><rect x=\".3\" y=\"11.8\" width=\"15.4\" height=\"2.7\" rx=\".3\" fill=\"url(#cxl-steel)\" stroke=\"#565e66\" stroke-width=\".55\"/><path d=\"M1.2 13.2h1M13.8 13.2h1\" stroke=\"#565e66\" stroke-width=\".7\" stroke-linecap=\"round\"/><g class=\"i-plug1\"><path d=\"M3.4 .3v5.4\" stroke=\"#86190e\" stroke-width=\"1.7\" stroke-linecap=\"butt\"/><path d=\"M3.4 .3v5.4\" stroke=\"#e8412e\" stroke-width=\"1.1\"/></g><rect x=\"1.3\" y=\"4.6\" width=\"4.2\" height=\"8.4\" rx=\".5\" fill=\"url(#cxl-metal)\" stroke=\"#69717a\" stroke-width=\".7\"/><path d=\"M2 5.4h2.8\" stroke=\"#fff\" stroke-width=\".4\" stroke-linecap=\"round\" stroke-opacity=\".8\"/><circle cx=\"3.4\" cy=\"8\" r=\"1.25\" fill=\"url(#cxl-metal)\" stroke=\"#565e66\" stroke-width=\".45\"/><path class=\"i-screw1\" d=\"M2.7 8.7l1.4-1.4\" stroke=\"#434b52\" stroke-width=\".5\" stroke-linecap=\"round\"/><rect x=\"2.2\" y=\"10.6\" width=\"2.4\" height=\"1.3\" rx=\".2\" fill=\"#fff\" stroke=\"#69717a\" stroke-width=\".3\"/><g class=\"i-plug2\"><path d=\"M8 .3v5.4\" stroke=\"#174886\" stroke-width=\"1.7\" stroke-linecap=\"butt\"/><path d=\"M8 .3v5.4\" stroke=\"#3f8ddc\" stroke-width=\"1.1\"/></g><rect x=\"5.9\" y=\"4.6\" width=\"4.2\" height=\"8.4\" rx=\".5\" fill=\"url(#cxl-bblue)\" stroke=\"#174886\" stroke-width=\".7\"/><path d=\"M6.6 5.4h2.8\" stroke=\"#fff\" stroke-width=\".4\" stroke-linecap=\"round\" stroke-opacity=\".8\"/><circle cx=\"8\" cy=\"8\" r=\"1.25\" fill=\"url(#cxl-metal)\" stroke=\"#565e66\" stroke-width=\".45\"/><path class=\"i-screw2\" d=\"M7.3 8.7l1.4-1.4\" stroke=\"#434b52\" stroke-width=\".5\" stroke-linecap=\"round\"/><rect x=\"6.8\" y=\"10.6\" width=\"2.4\" height=\"1.3\" rx=\".2\" fill=\"#fff\" stroke=\"#174886\" stroke-width=\".3\"/><g class=\"i-plug3\"><path d=\"M12.6 .3v5.4\" stroke=\"#80700a\" stroke-width=\"1.7\" stroke-linecap=\"butt\"/><path d=\"M12.6 .3v5.4\" stroke=\"#ffd23c\" stroke-width=\"1.1\"/></g><rect x=\"10.5\" y=\"4.6\" width=\"4.2\" height=\"8.4\" rx=\".5\" fill=\"url(#cxl-bgreen)\" stroke=\"#1f6a1e\" stroke-width=\".7\"/><path d=\"M11.2 5.4h2.8\" stroke=\"#fff\" stroke-width=\".4\" stroke-linecap=\"round\" stroke-opacity=\".8\"/><circle cx=\"12.6\" cy=\"8\" r=\"1.25\" fill=\"url(#cxl-metal)\" stroke=\"#565e66\" stroke-width=\".45\"/><path class=\"i-screw3\" d=\"M11.9 8.7l1.4-1.4\" stroke=\"#434b52\" stroke-width=\".5\" stroke-linecap=\"round\"/><rect x=\"11.4\" y=\"10.6\" width=\"2.4\" height=\"1.3\" rx=\".2\" fill=\"#fff\" stroke=\"#1f6a1e\" stroke-width=\".3\"/></svg>",
  "wire-drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><rect x=\".8\" y=\"1.2\" width=\"14.4\" height=\"13.6\" rx=\".7\" fill=\"url(#cxl-paper)\" stroke=\"#7f868e\" stroke-width=\".75\"/><path d=\"M3 3v10M13 3v10\" stroke=\"#2f7bd0\" stroke-width=\"1.1\" stroke-linecap=\"round\"/><path d=\"M3 5.4h2.9M7.7 5.4h1.6M12.3 5.4H13M3 10.7h2.9M7.7 10.7H13\" stroke=\"#434b52\" stroke-width=\".8\"/><path d=\"M5.9 3.9v3M7.7 3.9v3M5.9 9.2v3M7.7 9.2v3\" stroke=\"#434b52\" stroke-width=\".9\" stroke-linecap=\"round\"/><circle cx=\"10.8\" cy=\"5.4\" r=\"1.5\" fill=\"#fff\" stroke=\"#434b52\" stroke-width=\".8\"/><circle class=\"i-lit2\" cx=\"10.8\" cy=\"5.4\" r=\"1.05\" fill=\"url(#cxl-bgreen)\"/><path d=\"M5.6 12.1 8 9.3\" stroke=\"#e8412e\" stroke-width=\".8\" stroke-linecap=\"round\"/><circle class=\"i-cross\" cx=\"3\" cy=\"5.4\" r=\".9\" fill=\"#ffd23c\" stroke=\"#a06a05\" stroke-width=\".3\" opacity=\"0\"/></svg>",
  "wire-power": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><path d=\"M2.2.6v3M4.6.6v3\" stroke=\"#98a2aa\" stroke-width=\"1.35\" stroke-linecap=\"butt\"/><path d=\"M2.2.6v3M4.6.6v3\" stroke=\"#4c545b\" stroke-width=\"0.75\"/><path d=\"M11.4.6v3\" stroke=\"#e8412e\" stroke-width=\"1.1\"/><path d=\"M13.8.6v3\" stroke=\"#3f8ddc\" stroke-width=\"1.1\"/><rect x=\".7\" y=\"3\" width=\"14.6\" height=\"10\" rx=\".6\" fill=\"url(#cxl-steel)\" stroke=\"#565e66\" stroke-width=\".8\"/><path d=\"M1.6 3.8h12.8\" stroke=\"#fff\" stroke-width=\".5\" stroke-linecap=\"round\"/><path d=\"M.7 11.2h14.6\" stroke=\"#8d959d\" stroke-width=\".4\"/><rect x=\"2\" y=\"5\" width=\"4.8\" height=\"5.4\" rx=\".7\" fill=\"url(#cxl-orange)\" stroke=\"#8a470a\" stroke-width=\".6\"/><path d=\"M2.3 6.4h4.2M2.3 7.7h4.2M2.3 9h4.2\" stroke=\"#8a470a\" stroke-width=\".5\"/><rect x=\"9.2\" y=\"5\" width=\"4.8\" height=\"5.4\" rx=\".7\" fill=\"url(#cxl-orange)\" stroke=\"#8a470a\" stroke-width=\".6\"/><path d=\"M9.5 6.8h4.2M9.5 8.7h4.2\" stroke=\"#8a470a\" stroke-width=\".6\"/><path class=\"i-spark\" d=\"M8.7 4.4 6.9 8h1.3l-.8 3.1 2.2-3.9H8.2z\" fill=\"#ffd23c\" stroke=\"#80540a\" stroke-width=\".45\" stroke-linejoin=\"round\"/><path d=\"M.7 13h14.6l-.5 1.7H1.2z\" fill=\"url(#cxl-char)\" stroke=\"#3b434a\" stroke-width=\".5\" stroke-linejoin=\"round\"/></svg>",
  "wire-relay": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><rect x=\"2.1\" y=\"1\" width=\"11.8\" height=\"10.6\" rx=\".9\" fill=\"url(#cxl-glass)\" stroke=\"#565e66\" stroke-width=\".8\"/><path d=\"M3.2 1.9h9.6\" stroke=\"#fff\" stroke-width=\".55\" stroke-linecap=\"round\"/><rect x=\"3.6\" y=\"5\" width=\"4\" height=\"5.2\" rx=\".5\" fill=\"url(#cxl-orange)\" stroke=\"#8a470a\" stroke-width=\".55\"/><path d=\"M3.8 6.3h3.6M3.8 7.6h3.6M3.8 8.9h3.6\" stroke=\"#8a470a\" stroke-width=\".45\"/><path d=\"M4.4 4.3h2.4\" stroke=\"#69717a\" stroke-width=\"1.1\"/><path d=\"M12 9.6V6.4\" stroke=\"#69717a\" stroke-width=\".8\"/><circle cx=\"12\" cy=\"6\" r=\".75\" fill=\"#ffd23c\" stroke=\"#80540a\" stroke-width=\".35\"/><g class=\"i-arm\"><path d=\"M4 2.9 12.1 4.3\" stroke=\"#434b52\" stroke-width=\".95\" stroke-linecap=\"round\"/><circle cx=\"11.9\" cy=\"4.35\" r=\".65\" fill=\"#ffd23c\" stroke=\"#80540a\" stroke-width=\".35\"/></g><circle cx=\"9.8\" cy=\"9\" r=\".95\" fill=\"#26452a\" stroke=\"#1f6a1e\" stroke-width=\".3\"/><circle class=\"i-lit2\" cx=\"9.8\" cy=\"9\" r=\".8\" fill=\"#6bf05f\"/><path d=\"M1.5 11.4h13v1.9h-13z\" fill=\"url(#cxl-char)\" stroke=\"#3b434a\" stroke-width=\".6\" stroke-linejoin=\"round\"/><path d=\"M3.6 13.3v2M6.5 13.3v2M9.5 13.3v2M12.4 13.3v2\" stroke=\"#8d959d\" stroke-width=\"1.1\"/></svg>",
  "wire-sensor": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><rect x=\"4.1\" y=\"7\" width=\"1.7\" height=\"8.2\" rx=\".85\" fill=\"url(#cxl-steelh)\" stroke=\"#565e66\" stroke-width=\".55\"/><path class=\"i-warm\" d=\"M4.95 12.6v1.9\" stroke=\"#e8412e\" stroke-width=\"1.1\" stroke-linecap=\"round\"/><rect x=\"1.3\" y=\"1.4\" width=\"7.3\" height=\"5.9\" rx=\".8\" fill=\"url(#cxl-case)\" stroke=\"#565e66\" stroke-width=\".75\"/><path d=\"M2.3 2.2h5.3\" stroke=\"#fff\" stroke-width=\".5\" stroke-linecap=\"round\"/><circle cx=\"2.7\" cy=\"6\" r=\".45\" fill=\"#8d959d\"/><circle cx=\"7.2\" cy=\"6\" r=\".45\" fill=\"#8d959d\"/><rect x=\"2.7\" y=\"3.1\" width=\"4.5\" height=\"1.9\" rx=\".3\" fill=\"url(#cxl-lcd)\" stroke=\"#3b434a\" stroke-width=\".4\"/><path d=\"M3.5 4.05h1.1M5.2 4.05h1.1\" stroke=\"#8ff08a\" stroke-width=\".6\" stroke-linecap=\"round\"/><path d=\"M8.6 3.4h2.5q1.9 0 1.9 1.9v1.4\" stroke=\"#86190e\" stroke-width=\"1.3\" stroke-linecap=\"butt\"/><path d=\"M8.6 3.4h2.5q1.9 0 1.9 1.9v1.4\" stroke=\"#e8412e\" stroke-width=\"0.7\"/><path d=\"M8.6 5.4h1.2q.9 0 .9.9v.5\" stroke=\"#98a2aa\" stroke-width=\"1.3\" stroke-linecap=\"butt\"/><path d=\"M8.6 5.4h1.2q.9 0 .9.9v.5\" stroke=\"#4c545b\" stroke-width=\"0.7\"/><rect x=\"9.4\" y=\"6.6\" width=\"5.2\" height=\"3.4\" rx=\".5\" fill=\"url(#cxl-bblue)\" stroke=\"#174886\" stroke-width=\".6\"/><circle cx=\"10.8\" cy=\"8.3\" r=\".7\" fill=\"url(#cxl-metal)\" stroke=\"#434b52\" stroke-width=\".35\"/><circle cx=\"13.1\" cy=\"8.3\" r=\".7\" fill=\"url(#cxl-metal)\" stroke=\"#434b52\" stroke-width=\".35\"/><path class=\"i-heat\" d=\"M8 15q-1-1 0-2M10.2 15q-1-1 0-2M12.4 15q-1-1 0-2\" stroke=\"#f59324\" stroke-width=\".9\" stroke-linecap=\"round\"/></svg>",
  "wire-actuator": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><path d=\"M.8 9.2h14.4M.8 15h14.4\" stroke=\"#69717a\" stroke-width=\"1.3\" stroke-linecap=\"round\"/><path d=\"M1 8.9h14M1 14.7h14\" stroke=\"#cfd5db\" stroke-width=\".45\" stroke-linecap=\"round\"/><g class=\"i-blade\"><path d=\"M5.7 14.1l4.6-4q.5-.2.3.3l-4.6 4q-.5.2-.3-.3z\" fill=\"url(#cxl-blue)\" stroke=\"#174886\" stroke-width=\".55\"/></g><rect x=\"7.3\" y=\"6.6\" width=\"1.4\" height=\"6\" rx=\".3\" fill=\"url(#cxl-steelh)\" stroke=\"#565e66\" stroke-width=\".45\"/><rect x=\"3.1\" y=\"1\" width=\"9.8\" height=\"6.2\" rx=\"1\" fill=\"url(#cxl-red)\" stroke=\"#86190e\" stroke-width=\".75\"/><path d=\"M4.2 1.8h7.6\" stroke=\"#ffd8d2\" stroke-width=\".5\" stroke-linecap=\"round\"/><circle cx=\"8\" cy=\"4.4\" r=\"1.9\" fill=\"url(#cxl-metal)\" stroke=\"#565e66\" stroke-width=\".5\"/><path class=\"i-knob\" d=\"M8 4.4 9.2 3.3\" stroke=\"#2b3238\" stroke-width=\".9\" stroke-linecap=\"round\"/><path d=\"M3.1 3.2H.6M3.1 5H.6\" stroke=\"#98a2aa\" stroke-width=\"1.2\" stroke-linecap=\"butt\"/><path d=\"M3.1 3.2H.6M3.1 5H.6\" stroke=\"#4c545b\" stroke-width=\"0.6\"/><circle cx=\"11.7\" cy=\"5.9\" r=\".45\" fill=\"#ffd23c\"/></svg>",
  "wire-ground": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><rect x=\".5\" y=\"1.2\" width=\"9.6\" height=\"4.4\" rx=\"1.1\" fill=\"url(#cxl-char)\" stroke=\"#3b434a\" stroke-width=\".7\"/><path d=\"M1.6 2h7\" stroke=\"#9aa4ac\" stroke-width=\".45\" stroke-linecap=\"round\"/><path d=\"M10 1.7h2.6v3.4H10z\" fill=\"url(#cxl-steelh)\" stroke=\"#565e66\" stroke-width=\".5\"/><path d=\"M10.7 1.9l1.5 3M12.2 1.9l-1.5 3\" stroke=\"#69717a\" stroke-width=\".4\"/><path d=\"M12.6 2.5h2.9\" stroke=\"#e8412e\" stroke-width=\"1\"/><path d=\"M12.6 4.3h2.9\" stroke=\"#98a2aa\" stroke-width=\"1.3\" stroke-linecap=\"butt\"/><path d=\"M12.6 4.3h2.9\" stroke=\"#4c545b\" stroke-width=\"0.7\"/><path d=\"M11.3 5.1v1.6q0 1.2-1.2 1.2H9.2q-1.2 0-1.2 1.2v.9\" stroke=\"#1f6a1e\" stroke-width=\"1.5\"/><path d=\"M11.3 5.1v1.6q0 1.2-1.2 1.2H9.2q-1.2 0-1.2 1.2v.9\" stroke=\"#5cc853\" stroke-width=\".85\"/><path d=\"M3.4 10.3h9.2M5 12.6h6M6.6 14.9h2.8\" stroke=\"#1f6a1e\" stroke-width=\"1.6\" stroke-linecap=\"round\"/><path d=\"M3.4 10.2h9.2M5 12.5h6M6.6 14.8h2.8\" stroke=\"#4fb84a\" stroke-width=\".9\" stroke-linecap=\"round\"/><circle class=\"i-drain\" cx=\"11.3\" cy=\"5.4\" r=\".95\" fill=\"#ffd23c\" stroke=\"#a06a05\" stroke-width=\".3\" opacity=\"0\"/></svg>",
  "wire-bus": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><path d=\"M2.6 8Q4 3.4 5.4 8t2.7 0 2.7 0T13.4 8\" stroke=\"#174886\" stroke-width=\"1.9\"/><path d=\"M2.6 8Q4 3.4 5.4 8t2.7 0 2.7 0T13.4 8\" stroke=\"#3f8ddc\" stroke-width=\"1.15\"/><path d=\"M2.6 8Q4 12.6 5.4 8t2.7 0 2.7 0T13.4 8\" stroke=\"#8a470a\" stroke-width=\"1.9\"/><path d=\"M2.6 8Q4 12.6 5.4 8t2.7 0 2.7 0T13.4 8\" stroke=\"#f59324\" stroke-width=\"1.15\"/><path d=\"M7.55 9.7 8.65 6.3\" stroke=\"#174886\" stroke-width=\"1.9\"/><path d=\"M7.4 10.1 8.8 5.9\" stroke=\"#3f8ddc\" stroke-width=\"1.15\"/><rect x=\"0.4\" y=\"3.9\" width=\"3\" height=\"8.2\" rx=\".6\" fill=\"url(#cxl-char)\" stroke=\"#3b434a\" stroke-width=\".65\"/><path d=\"M1.05 4.6h1.7\" stroke=\"#9aa4ac\" stroke-width=\".4\" stroke-linecap=\"round\"/><rect x=\"1.2\" y=\"6\" width=\"1.4\" height=\"4\" rx=\".45\" fill=\"url(#cxl-cream)\" stroke=\"#80700a\" stroke-width=\".35\"/><path d=\"M1.2 7.1h1.4\" stroke=\"#8a470a\" stroke-width=\".5\"/><path d=\"M1.2 8h1.4\" stroke=\"#e8412e\" stroke-width=\".5\"/><path d=\"M1.2 8.9h1.4\" stroke=\"#8a470a\" stroke-width=\".5\"/><rect x=\"12.6\" y=\"3.9\" width=\"3\" height=\"8.2\" rx=\".6\" fill=\"url(#cxl-char)\" stroke=\"#3b434a\" stroke-width=\".65\"/><path d=\"M13.25 4.6h1.7\" stroke=\"#9aa4ac\" stroke-width=\".4\" stroke-linecap=\"round\"/><rect x=\"13.4\" y=\"6\" width=\"1.4\" height=\"4\" rx=\".45\" fill=\"url(#cxl-cream)\" stroke=\"#80700a\" stroke-width=\".35\"/><path d=\"M13.4 7.1h1.4\" stroke=\"#8a470a\" stroke-width=\".5\"/><path d=\"M13.4 8h1.4\" stroke=\"#e8412e\" stroke-width=\".5\"/><path d=\"M13.4 8.9h1.4\" stroke=\"#8a470a\" stroke-width=\".5\"/><circle class=\"i-send\" cx=\"3.6\" cy=\"8\" r=\"1\" fill=\"#ffd23c\" stroke=\"#a06a05\" stroke-width=\".35\" opacity=\"0\"/></svg>",
  "wire-meter": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><path d=\"M5 13.6q0 1.9-1.7 1.7Q1 15 1.2 11.5L1.5 6\" stroke=\"#86190e\" stroke-width=\"1.15\"/><path d=\"M5 13.6q0 1.9-1.7 1.7Q1 15 1.2 11.5L1.5 6\" stroke=\"#e8412e\" stroke-width=\".65\"/><path d=\"M11 13.6q0 1.9 1.7 1.7 2.3-.3 2.1-3.8L14.5 6\" stroke=\"#98a2aa\" stroke-width=\"1.2\" stroke-linecap=\"butt\"/><path d=\"M11 13.6q0 1.9 1.7 1.7 2.3-.3 2.1-3.8L14.5 6\" stroke=\"#4c545b\" stroke-width=\"0.6\"/><path d=\"M1.5 6.4V2.6\" stroke=\"#e8412e\" stroke-width=\"1.5\" stroke-linecap=\"round\"/><path d=\"M1.5 2V.5M14.5 2V.5\" stroke=\"#69717a\" stroke-width=\".7\" stroke-linecap=\"round\"/><path d=\"M14.5 6.4V2.6\" stroke=\"#98a2aa\" stroke-width=\"1.7\" stroke-linecap=\"round\"/><path d=\"M14.5 6.4V2.6\" stroke=\"#3b434a\" stroke-width=\"1.1\" stroke-linecap=\"round\"/><rect x=\"3.2\" y=\"1\" width=\"9.6\" height=\"13.4\" rx=\"1.3\" fill=\"url(#cxl-purple)\" stroke=\"#4c2a88\" stroke-width=\".75\"/><path d=\"M4.4 1.8h7.2\" stroke=\"#f6ecff\" stroke-width=\".5\" stroke-linecap=\"round\"/><rect x=\"4.4\" y=\"2.7\" width=\"7.2\" height=\"3.7\" rx=\".4\" fill=\"#c9e8c0\" stroke=\"#33413a\" stroke-width=\".55\"/><g class=\"i-read\"><path d=\"M5.7 3.6h1.3v.95H5.7v.95H7M8 3.6v1h1.2M9.2 3.6v1.9\" stroke=\"#1d2b20\" stroke-width=\".55\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/></g><path d=\"M10.3 5.5V4.6\" stroke=\"#1d2b20\" stroke-width=\".5\"/><circle cx=\"8\" cy=\"9.6\" r=\"2.35\" fill=\"url(#cxl-char)\" stroke=\"#2b3238\" stroke-width=\".5\"/><path class=\"i-dial\" d=\"M8 9.6V7.8\" stroke=\"#fff\" stroke-width=\".85\" stroke-linecap=\"round\"/><circle cx=\"5\" cy=\"13.3\" r=\".6\" fill=\"#e8412e\" stroke=\"#fff\" stroke-width=\".25\"/><circle cx=\"11\" cy=\"13.3\" r=\".6\" fill=\"#1d2226\" stroke=\"#fff\" stroke-width=\".25\"/></svg>",
  "cloud-suite": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><path d=\"M4.4 11V8.6M8 11V8.6M11.6 11V8.6\" stroke=\"#69717a\" stroke-width=\".7\" stroke-dasharray=\".9 .7\"/><circle class=\"i-rise1\" cx=\"4.4\" cy=\"9.6\" r=\"0.8\" fill=\"#ffd23c\" stroke=\"#a06a05\" stroke-width=\".3\"/><circle class=\"i-rise2\" cx=\"8\" cy=\"9.6\" r=\"0.8\" fill=\"#6bf05f\" stroke=\"#1f6a1e\" stroke-width=\".3\"/><circle class=\"i-rise3\" cx=\"11.6\" cy=\"9.6\" r=\"0.8\" fill=\"#ff8a76\" stroke=\"#86190e\" stroke-width=\".3\"/><path d=\"M4.50 9.64 C0.52 9.64 0.13 4.59 3.63 4.10 C3.63 0.89 8.87 -0.47 10.24 3.03 C13.35 2.06 16.26 5.17 14.51 7.70 C13.93 9.06 13.15 9.64 11.79 9.64 C9.85 9.64 6.93 9.64 4.50 9.64z\" fill=\"url(#cxl-bblue)\" stroke=\"#174886\" stroke-width=\"0.8\" stroke-linejoin=\"round\"/><path d=\"M4.89 3.62 C5.18 2.25 6.93 1.48 8.29 2.16\" stroke=\"#fff\" stroke-width=\".6\" stroke-linecap=\"round\" stroke-opacity=\".85\"/><rect x=\"1.6\" y=\"11\" width=\"12.8\" height=\"4.3\" rx=\".7\" fill=\"url(#cxl-char)\" stroke=\"#565e66\" stroke-width=\".7\"/><path d=\"M2.6 11.8h10.8\" stroke=\"#9aa4ac\" stroke-width=\".45\" stroke-linecap=\"round\"/><rect x=\"2.9\" y=\"12.7\" width=\"4.4\" height=\"1.5\" rx=\".3\" fill=\"url(#cxl-lcd)\" stroke=\"#111518\" stroke-width=\".3\"/><path d=\"M3.6 13.45h2.6\" stroke=\"#8ff08a\" stroke-width=\".5\" stroke-linecap=\"round\"/><circle class=\"i-flick\" cx=\"9.4\" cy=\"13.4\" r=\".6\" fill=\"#6bf05f\"/><circle cx=\"11\" cy=\"13.4\" r=\".6\" fill=\"#ffd23c\"/><circle cx=\"12.6\" cy=\"13.4\" r=\".6\" fill=\"#ff8a76\"/></svg>",
  "cloud-portal": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><rect x=\".7\" y=\"1.6\" width=\"14.6\" height=\"12.8\" rx=\"1\" fill=\"url(#cxl-paper)\" stroke=\"#565e66\" stroke-width=\".8\"/><path d=\"M.9 4.7V2.7q0-.9.9-.9h12.4q.9 0 .9.9v2z\" fill=\"url(#cxl-blue)\" stroke=\"#174886\" stroke-width=\".5\"/><circle cx=\"2.4\" cy=\"3.2\" r=\".5\" fill=\"#ff8a76\"/><circle cx=\"3.9\" cy=\"3.2\" r=\".5\" fill=\"#ffd23c\"/><circle cx=\"5.4\" cy=\"3.2\" r=\".5\" fill=\"#6bf05f\"/><rect x=\"7\" y=\"2.5\" width=\"7.1\" height=\"1.4\" rx=\".5\" fill=\"#fff\" fill-opacity=\".9\"/><g class=\"i-drop\"><path d=\"M3.63 10.18 C1.72 10.18 1.54 7.76 3.21 7.53 C3.21 5.99 5.72 5.34 6.37 7.02 C7.86 6.55 9.25 8.04 8.41 9.25 C8.14 9.90 7.76 10.18 7.11 10.18 C6.18 10.18 4.79 10.18 3.63 10.18z\" fill=\"url(#cxl-bblue)\" stroke=\"#174886\" stroke-width=\"0.6\" stroke-linejoin=\"round\"/><path d=\"M3.81 7.29 C3.95 6.64 4.79 6.27 5.44 6.60\" stroke=\"#fff\" stroke-width=\".6\" stroke-linecap=\"round\" stroke-opacity=\".85\"/></g><path class=\"i-line1\" d=\"M10 6.6h3.8\" stroke=\"#69717a\" stroke-width=\".8\" stroke-linecap=\"round\"/><path class=\"i-line2\" d=\"M10 8.5h3\" stroke=\"#9aa2aa\" stroke-width=\".8\" stroke-linecap=\"round\"/><path d=\"M2 11.6h12\" stroke=\"#cfd5da\" stroke-width=\".5\"/><rect x=\"2.4\" y=\"12.2\" width=\"3.4\" height=\"1.3\" rx=\".4\" fill=\"url(#cxl-bgreen)\" stroke=\"#1f6a1e\" stroke-width=\".35\"/><rect x=\"6.6\" y=\"12.2\" width=\"3.4\" height=\"1.3\" rx=\".4\" fill=\"url(#cxl-metal)\" stroke=\"#69717a\" stroke-width=\".35\"/></svg>",
  "cloud-data": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><path d=\"M5.11 7.89 C1.82 7.89 1.50 3.71 4.39 3.31 C4.39 0.66 8.72 -0.46 9.85 2.43 C12.42 1.62 14.82 4.19 13.38 6.28 C12.90 7.40 12.25 7.89 11.13 7.89 C9.53 7.89 7.12 7.89 5.11 7.89z\" fill=\"url(#cxl-bblue)\" stroke=\"#174886\" stroke-width=\"0.8\" stroke-linejoin=\"round\"/><path d=\"M5.43 2.91 C5.67 1.78 7.12 1.14 8.24 1.70\" stroke=\"#fff\" stroke-width=\".6\" stroke-linecap=\"round\" stroke-opacity=\".85\"/><path d=\"M8 8v3\" stroke=\"#69717a\" stroke-width=\".7\" stroke-dasharray=\".9 .7\"/><circle class=\"i-fall\" cx=\"8\" cy=\"8.9\" r=\"0.8\" fill=\"#ffd23c\" stroke=\"#a06a05\" stroke-width=\".3\"/><path d=\"M3.2 11v2.9c0 .9 2.2 1.5 4.8 1.5s4.8-.6 4.8-1.5v-2.9\" fill=\"url(#cxl-steelh)\" stroke=\"#434b52\" stroke-width=\".65\"/><ellipse cx=\"8\" cy=\"11\" rx=\"4.8\" ry=\"1.25\" fill=\"#fdfefe\" stroke=\"#434b52\" stroke-width=\".65\"/><path d=\"M3.2 12.5c0 .9 2.2 1.4 4.8 1.4s4.8-.5 4.8-1.4\" stroke=\"#5d656d\" stroke-width=\".5\"/><circle class=\"i-flick\" cx=\"11.4\" cy=\"13.9\" r=\".55\" fill=\"#6bf05f\" stroke=\"#1f6a1e\" stroke-width=\".25\"/></svg>",
  "cloud-recover": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><path d=\"M4.50 9.94 C0.52 9.94 0.13 4.89 3.63 4.40 C3.63 1.19 8.87 -0.17 10.24 3.33 C13.35 2.36 16.26 5.47 14.51 8.00 C13.93 9.36 13.15 9.94 11.79 9.94 C9.85 9.94 6.93 9.94 4.50 9.94z\" fill=\"url(#cxl-bblue)\" stroke=\"#174886\" stroke-width=\"0.8\" stroke-linejoin=\"round\"/><path d=\"M4.89 3.92 C5.18 2.55 6.93 1.78 8.29 2.46\" stroke=\"#fff\" stroke-width=\".6\" stroke-linecap=\"round\" stroke-opacity=\".85\"/><g class=\"i-back\"><circle cx=\"8\" cy=\"10\" r=\"4.9\" fill=\"#fff\" stroke=\"#1f6a1e\" stroke-width=\".7\"/><path d=\"M5.2 11.6A3.2 3.2 0 1 0 5.4 8.1\" stroke=\"#1f6a1e\" stroke-width=\"1.9\"/><path d=\"M5.2 11.6A3.2 3.2 0 1 0 5.4 8.1\" stroke=\"#4fb84a\" stroke-width=\"1.1\"/><path d=\"M3.9 6.6 4.6 9.9 7.5 8.3z\" fill=\"url(#cxl-bgreen)\" stroke=\"#1f6a1e\" stroke-width=\".5\" stroke-linejoin=\"round\"/></g><path class=\"i-hand\" d=\"M8 8.4v1.9l1.2.7\" stroke=\"#434b52\" stroke-width=\".75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>",
  "cloud-remote": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><path d=\"M4.81 8.46 C1.17 8.46 0.81 3.85 4.01 3.41 C4.01 0.48 8.80 -0.76 10.04 2.43 C12.88 1.54 15.54 4.38 13.95 6.69 C13.41 7.93 12.70 8.46 11.46 8.46 C9.69 8.46 7.02 8.46 4.81 8.46z\" fill=\"url(#cxl-bblue)\" stroke=\"#174886\" stroke-width=\"0.8\" stroke-linejoin=\"round\"/><path d=\"M5.16 2.96 C5.43 1.72 7.02 1.01 8.27 1.63\" stroke=\"#fff\" stroke-width=\".6\" stroke-linecap=\"round\" stroke-opacity=\".85\"/><path d=\"M3 13V8.6q0-.8.8-.8h8.4q.8 0 .8.8V13z\" fill=\"url(#cxl-char)\" stroke=\"#565e66\" stroke-width=\".7\"/><rect x=\"4\" y=\"8.7\" width=\"8\" height=\"3.7\" rx=\".2\" fill=\"url(#cxl-screen)\" stroke=\"#111518\" stroke-width=\".3\"/><path d=\"M1.2 13.2h13.6l-.8 1.6q-.1.3-.5.3H2.5q-.4 0-.5-.3z\" fill=\"url(#cxl-steelh)\" stroke=\"#565e66\" stroke-width=\".6\" stroke-linejoin=\"round\"/><path d=\"M6.6 14h2.8\" stroke=\"#565e66\" stroke-width=\".5\" stroke-linecap=\"round\"/><path class=\"i-point\" d=\"M7.2 9.2l3 1.3-1.3.4-.6 1.2z\" fill=\"#fff\" stroke=\"#1d2226\" stroke-width=\".35\" stroke-linejoin=\"round\"/><g class=\"i-hop\"><path d=\"M6.9 4.6V3.7a1.1 1.1 0 0 1 2.2 0v.9\" stroke=\"#fbfcfd\" stroke-width=\".8\"/><rect x=\"6\" y=\"4.4\" width=\"4\" height=\"2.8\" rx=\".45\" fill=\"url(#cxl-goldh)\" stroke=\"#80540a\" stroke-width=\".5\"/><path d=\"M8 5.4v.8\" stroke=\"#5a3804\" stroke-width=\".7\" stroke-linecap=\"round\"/></g></svg>",
  "analytics": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><rect x=\".7\" y=\"1\" width=\"13\" height=\"11.6\" rx=\".7\" fill=\"url(#cxl-paper)\" stroke=\"#7f868e\" stroke-width=\".75\"/><path d=\"M1.8 4h10.8M1.8 6.6h10.8M1.8 9.2h10.8\" stroke=\"#dfe3e7\" stroke-width=\".4\"/><path d=\"M1.8 11.3h10.8\" stroke=\"#69717a\" stroke-width=\".6\"/><rect x=\"2.2\" y=\"7.7\" width=\"2\" height=\"3.4\" rx=\".25\" fill=\"url(#cxl-blue)\" stroke=\"#174886\" stroke-width=\".45\"/><rect x=\"4.9\" y=\"6.7\" width=\"2\" height=\"4.4\" rx=\".25\" fill=\"url(#cxl-blue)\" stroke=\"#174886\" stroke-width=\".45\"/><rect x=\"7.6\" y=\"3.1\" width=\"2\" height=\"8\" rx=\".25\" fill=\"url(#cxl-red)\" stroke=\"#86190e\" stroke-width=\".45\" class=\"i-odd\"/><rect x=\"10.3\" y=\"7.3\" width=\"2\" height=\"3.8\" rx=\".25\" fill=\"url(#cxl-blue)\" stroke=\"#174886\" stroke-width=\".45\"/><g class=\"i-scan\"><path d=\"M11 11l3.2 3.4\" stroke=\"#5a3804\" stroke-width=\"2.3\" stroke-linecap=\"round\"/><path d=\"M11 11l3.2 3.4\" stroke=\"#c98a2b\" stroke-width=\"1.3\" stroke-linecap=\"round\"/><circle cx=\"8.6\" cy=\"8\" r=\"3.4\" fill=\"#d8efff\" fill-opacity=\".45\" stroke=\"#434b52\" stroke-width=\"1.3\"/><circle cx=\"8.6\" cy=\"8\" r=\"3.4\" stroke=\"#cfd5da\" stroke-width=\".55\"/><path d=\"M6.6 7.3q.4-1.3 1.7-1.6\" stroke=\"#fff\" stroke-width=\".7\" stroke-linecap=\"round\"/></g></svg>",
  "badge": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><rect x=\"9.3\" y=\"1\" width=\"5.6\" height=\"12.4\" rx=\"1.1\" fill=\"url(#cxl-char)\" stroke=\"#565e66\" stroke-width=\".75\"/><path d=\"M10.4 1.9h3.4\" stroke=\"#9aa4ac\" stroke-width=\".45\" stroke-linecap=\"round\"/><circle cx=\"12.1\" cy=\"3.7\" r=\".95\" fill=\"#4b1710\" stroke=\"#111518\" stroke-width=\".3\"/><circle cx=\"12.1\" cy=\"3.7\" r=\".7\" fill=\"#ff6a54\"/><circle class=\"i-lit2\" cx=\"12.1\" cy=\"3.7\" r=\".8\" fill=\"#6bf05f\"/><path d=\"M10.8 11.2h2.6M11.2 9.6h1.8M11.6 8h1\" stroke=\"#9aa4ac\" stroke-width=\".6\" stroke-linecap=\"round\"/><g class=\"i-badge\"><path d=\"M3.6 3.2 4.7.5h1.2L4.9 3.2z\" fill=\"url(#cxl-bblue)\" stroke=\"#174886\" stroke-width=\".4\" stroke-linejoin=\"round\"/><rect x=\"1\" y=\"3\" width=\"6.9\" height=\"10.4\" rx=\".9\" fill=\"url(#cxl-paper)\" stroke=\"#565e66\" stroke-width=\".75\"/><rect x=\"3.4\" y=\"3.7\" width=\"2.1\" height=\".7\" rx=\".35\" fill=\"#69717a\"/><rect x=\"2.1\" y=\"5.2\" width=\"4.7\" height=\"4.3\" rx=\".4\" fill=\"url(#cxl-sky)\" stroke=\"#174886\" stroke-width=\".4\"/><circle cx=\"4.45\" cy=\"6.8\" r=\".95\" fill=\"#e9b48a\" stroke=\"#8a470a\" stroke-width=\".25\"/><path d=\"M2.7 9.3q.2-1.4 1.75-1.4T6.2 9.3z\" fill=\"#e8412e\" stroke=\"#86190e\" stroke-width=\".25\"/><path d=\"M2.2 10.8h4.5M2.2 12.1h3\" stroke=\"#8d959d\" stroke-width=\".65\" stroke-linecap=\"round\"/></g></svg>",
  "container": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><rect x=\".7\" y=\"8.7\" width=\"7.1\" height=\"5.9\" rx=\".4\" fill=\"url(#cxl-bblue)\" stroke=\"#174886\" stroke-width=\".7\"/><path d=\"M2.3 9.8v3.8M3.7 9.8v3.8M5 9.8v3.8M6.3 9.8v3.8\" stroke=\"#174886\" stroke-width=\".5\" stroke-linecap=\"round\"/><rect x=\"8.3\" y=\"8.7\" width=\"7\" height=\"5.9\" rx=\".4\" fill=\"url(#cxl-bgreen)\" stroke=\"#1f6a1e\" stroke-width=\".7\"/><path d=\"M9.8 9.8v3.8M11.1 9.8v3.8M12.5 9.8v3.8M13.8 9.8v3.8\" stroke=\"#1f6a1e\" stroke-width=\".5\" stroke-linecap=\"round\"/><g class=\"i-crane\"><path d=\"M8 .2v1.2M8 1.2 5.2 2.9M8 1.2l2.8 1.7\" stroke=\"#434b52\" stroke-width=\".7\" stroke-linecap=\"round\"/><rect x=\"4.4\" y=\"2.7\" width=\"7.2\" height=\"5.9\" rx=\".4\" fill=\"url(#cxl-orange)\" stroke=\"#8a470a\" stroke-width=\".7\"/><path d=\"M5.3 3.5h5.4\" stroke=\"#fff\" stroke-width=\".45\" stroke-linecap=\"round\" stroke-opacity=\".8\"/><path d=\"M5.8 4.4v3.3M10.2 4.4v3.3\" stroke=\"#8a470a\" stroke-width=\".5\" stroke-linecap=\"round\"/><rect x=\"6.6\" y=\"4.5\" width=\"2.8\" height=\"2.5\" rx=\".3\" fill=\"url(#cxl-char)\" stroke=\"#2b3238\" stroke-width=\".35\"/><path d=\"M7.2 5.3h1.6\" stroke=\"#8ff08a\" stroke-width=\".45\" stroke-linecap=\"round\"/><circle cx=\"7.4\" cy=\"6.3\" r=\".3\" fill=\"#6bf05f\"/></g></svg>",
  "fan-coil": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><g class=\"i-heat\"><path d=\"M4.6 2.9q-.8-.7 0-1.3t0-1.2M8 2.9q-.8-.7 0-1.3t0-1.2M11.4 2.9q-.8-.7 0-1.3t0-1.2\" stroke=\"#e8662a\" stroke-width=\".85\" stroke-linecap=\"round\"/></g><rect x=\".9\" y=\"3.6\" width=\"14.2\" height=\"11.7\" rx=\".9\" fill=\"url(#cxl-steelh)\" stroke=\"#565e66\" stroke-width=\".75\"/><path d=\"M2.3 4.7h11.4\" stroke=\"#2b3238\" stroke-width=\".9\" stroke-dasharray=\"1.3 .7\"/><rect x=\"1.9\" y=\"5.8\" width=\"12.2\" height=\"8.6\" rx=\".4\" fill=\"url(#cxl-char)\" stroke=\"#2b3238\" stroke-width=\".4\"/><path d=\"M.3 6.7h12q.8 0 .8.8t-.8.8H.3\" stroke=\"#7c3a0c\" stroke-width=\"1.25\" stroke-linecap=\"round\"/><path d=\"M.3 6.7h12q.8 0 .8.8\" stroke=\"#ff8a5c\" stroke-width=\".7\" stroke-linecap=\"round\"/><path d=\"M13.1 7.5q0 .8-.8.8H.3\" stroke=\"#7fc0f2\" stroke-width=\".7\" stroke-linecap=\"round\"/><path d=\"M3.1 5.9v2.9M4.5 5.9v2.9M5.9 5.9v2.9M7.3 5.9v2.9M8.7 5.9v2.9M10.1 5.9v2.9M11.5 5.9v2.9\" stroke=\"#eef1f3\" stroke-width=\".4\" stroke-opacity=\".8\"/><g transform=\"translate(8 11.55)\"><circle r=\"2.65\" fill=\"#14181b\" stroke=\"#9aa4ac\" stroke-width=\".5\"/><g class=\"i-fan\"><path d=\"M-.35-.2C-1.1-1-.9-2.1.1-2.4 1-2.6 1.7-2.1 1.9-1.5 1-1.6.5-1.1.35-.2z\" fill=\"#9fd0f5\" stroke=\"#2a5f8f\" stroke-width=\".2\" transform=\"scale(.95) rotate(0)\"/><path d=\"M-.35-.2C-1.1-1-.9-2.1.1-2.4 1-2.6 1.7-2.1 1.9-1.5 1-1.6.5-1.1.35-.2z\" fill=\"#9fd0f5\" stroke=\"#2a5f8f\" stroke-width=\".2\" transform=\"scale(.95) rotate(90)\"/><path d=\"M-.35-.2C-1.1-1-.9-2.1.1-2.4 1-2.6 1.7-2.1 1.9-1.5 1-1.6.5-1.1.35-.2z\" fill=\"#9fd0f5\" stroke=\"#2a5f8f\" stroke-width=\".2\" transform=\"scale(.95) rotate(180)\"/><path d=\"M-.35-.2C-1.1-1-.9-2.1.1-2.4 1-2.6 1.7-2.1 1.9-1.5 1-1.6.5-1.1.35-.2z\" fill=\"#9fd0f5\" stroke=\"#2a5f8f\" stroke-width=\".2\" transform=\"scale(.95) rotate(270)\"/></g><circle r=\".55\" fill=\"url(#cxl-goldh)\" stroke=\"#5a3804\" stroke-width=\".25\"/></g><circle class=\"i-flick\" cx=\"3.4\" cy=\"12.9\" r=\".55\" fill=\"#6bf05f\"/><rect x=\"11.6\" y=\"11.2\" width=\"1.7\" height=\"2.4\" rx=\".3\" fill=\"url(#cxl-lcd)\" stroke=\"#9aa4ac\" stroke-width=\".3\"/></svg>",
  "sequence": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><rect x=\"1.1\" y=\"1.6\" width=\"10.9\" height=\"13.7\" rx=\"1\" fill=\"url(#cxl-wood)\" stroke=\"#4e3315\" stroke-width=\".75\"/><rect x=\"2.3\" y=\"3\" width=\"8.5\" height=\"11.2\" rx=\".3\" fill=\"url(#cxl-paper)\" stroke=\"#7f868e\" stroke-width=\".45\"/><path d=\"M4.3 2.6V1.7q0-.5.5-.5h.7q.1-.8 1.05-.8t1.05.8h.7q.5 0 .5.5v.9q0 .4-.4.4H4.7q-.4 0-.4-.4z\" fill=\"url(#cxl-steel)\" stroke=\"#565e66\" stroke-width=\".55\"/><path class=\"i-pop1\" d=\"M3.6 5.2l.85.9L6.1 4.1\" stroke=\"#1f8a2a\" stroke-width=\"1.15\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path class=\"i-pop2\" d=\"M3.6 8.1l.85.9L6.1 7\" stroke=\"#1f8a2a\" stroke-width=\"1.15\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path class=\"i-pop3\" d=\"M3.6 11l.85.9L6.1 9.9\" stroke=\"#1f8a2a\" stroke-width=\"1.15\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M7.1 5.1h2.7M7.1 8h1.9\" stroke=\"#69717a\" stroke-width=\".85\" stroke-linecap=\"round\"/><g transform=\"translate(11.7 11.6) scale(1.33)\"><circle r=\"2.75\" fill=\"#14181b\" stroke=\"#9aa4ac\" stroke-width=\".55\"/><g class=\"i-fan\"><path d=\"M-.35-.2C-1.1-1-.9-2.1.1-2.4 1-2.6 1.7-2.1 1.9-1.5 1-1.6.5-1.1.35-.2z\" fill=\"#9fd0f5\" stroke=\"#2a5f8f\" stroke-width=\".2\" transform=\"rotate(0)\"/><path d=\"M-.35-.2C-1.1-1-.9-2.1.1-2.4 1-2.6 1.7-2.1 1.9-1.5 1-1.6.5-1.1.35-.2z\" fill=\"#9fd0f5\" stroke=\"#2a5f8f\" stroke-width=\".2\" transform=\"rotate(90)\"/><path d=\"M-.35-.2C-1.1-1-.9-2.1.1-2.4 1-2.6 1.7-2.1 1.9-1.5 1-1.6.5-1.1.35-.2z\" fill=\"#9fd0f5\" stroke=\"#2a5f8f\" stroke-width=\".2\" transform=\"rotate(180)\"/><path d=\"M-.35-.2C-1.1-1-.9-2.1.1-2.4 1-2.6 1.7-2.1 1.9-1.5 1-1.6.5-1.1.35-.2z\" fill=\"#9fd0f5\" stroke=\"#2a5f8f\" stroke-width=\".2\" transform=\"rotate(270)\"/></g><circle r=\".6\" fill=\"url(#cxl-goldh)\" stroke=\"#5a3804\" stroke-width=\".25\"/></g></svg>",
  "seq-zone": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><path d=\"M.4 5.1h4v5.8h-4\" fill=\"url(#cxl-steel)\" stroke=\"#565e66\" stroke-width=\".7\" stroke-linejoin=\"round\"/><path d=\"M1.3 5.2v5.6\" stroke=\"#8d959d\" stroke-width=\".45\"/><rect x=\"4\" y=\"2.7\" width=\"8.3\" height=\"10.6\" rx=\".6\" fill=\"url(#cxl-steel)\" stroke=\"#565e66\" stroke-width=\".8\"/><path d=\"M4.9 3.5h6.5\" stroke=\"#fff\" stroke-width=\".55\" stroke-linecap=\"round\"/><rect x=\"4.9\" y=\"4.7\" width=\"4.1\" height=\"6.6\" rx=\".4\" fill=\"url(#cxl-char)\" stroke=\"#2b3238\" stroke-width=\".4\"/><g class=\"i-vane\"><path d=\"M5.4 10.7 8.5 5.3\" stroke=\"#174886\" stroke-width=\"1.5\" stroke-linecap=\"round\"/><path d=\"M5.4 10.7 8.5 5.3\" stroke=\"#8fc6f7\" stroke-width=\".8\" stroke-linecap=\"round\"/></g><circle cx=\"6.95\" cy=\"8\" r=\".75\" fill=\"url(#cxl-goldh)\" stroke=\"#5a3804\" stroke-width=\".3\"/><path class=\"i-coilon\" d=\"M10 4.8h1.4q.5 0 .5.55t-.5.55h-1.1q-.5 0-.5.55t.5.55h1.1q.5 0 .5.55t-.5.55h-1.1q-.5 0-.5.55t.5.55h1.1q.5 0 .5.55t-.5.55h-1.4\" stroke=\"#e8412e\" stroke-width=\".7\" stroke-linecap=\"round\"/><path d=\"M12.3 5.4h2.9v5.2h-2.9\" fill=\"url(#cxl-steel)\" stroke=\"#565e66\" stroke-width=\".7\" stroke-linejoin=\"round\"/><path class=\"i-gust\" d=\"M12.9 8h1.9M13.9 7l1 1-1 1\" stroke=\"#f0762a\" stroke-width=\".9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>",
  "seq-ahu": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><path d=\"M1.5 13h2.2v1.8H1.5zM12.3 13h2.2v1.8h-2.2z\" fill=\"url(#cxl-char)\" stroke=\"#2b3238\" stroke-width=\".4\"/><rect x=\".5\" y=\"2.6\" width=\"15\" height=\"10.7\" rx=\".7\" fill=\"url(#cxl-steelh)\" stroke=\"#565e66\" stroke-width=\".8\"/><path d=\"M1.5 3.5h13\" stroke=\"#fff\" stroke-width=\".5\" stroke-linecap=\"round\"/><rect x=\"1.4\" y=\"4.5\" width=\"13.2\" height=\"7.8\" rx=\".35\" fill=\"url(#cxl-char)\" stroke=\"#2b3238\" stroke-width=\".4\"/><path d=\"M2.3 5l1.2 1.15-1.2 1.15 1.2 1.15-1.2 1.15 1.2 1.15-1.2 1.1\" stroke=\"#f8e7b2\" stroke-width=\".75\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><rect x=\"4.7\" y=\"5\" width=\"1.7\" height=\"6.8\" rx=\".3\" fill=\"url(#cxl-blue)\" stroke=\"#a8d6ff\" stroke-width=\".3\"/><path d=\"M4.8 6.4h1.5M4.8 7.7h1.5M4.8 9h1.5M4.8 10.3h1.5\" stroke=\"#dff0ff\" stroke-width=\".35\"/><rect class=\"i-coilon\" x=\"7.1\" y=\"5\" width=\"1.7\" height=\"6.8\" rx=\".3\" fill=\"url(#cxl-red)\" stroke=\"#ffb3a5\" stroke-width=\".3\"/><path d=\"M7.2 6.4h1.5M7.2 7.7h1.5M7.2 9h1.5M7.2 10.3h1.5\" stroke=\"#ffe0d8\" stroke-width=\".35\"/><g transform=\"translate(11.9 8.4) scale(0.98)\"><circle r=\"2.75\" fill=\"#14181b\" stroke=\"#9aa4ac\" stroke-width=\".55\"/><g class=\"i-fan\"><path d=\"M-.35-.2C-1.1-1-.9-2.1.1-2.4 1-2.6 1.7-2.1 1.9-1.5 1-1.6.5-1.1.35-.2z\" fill=\"#9fd0f5\" stroke=\"#2a5f8f\" stroke-width=\".2\" transform=\"rotate(0)\"/><path d=\"M-.35-.2C-1.1-1-.9-2.1.1-2.4 1-2.6 1.7-2.1 1.9-1.5 1-1.6.5-1.1.35-.2z\" fill=\"#9fd0f5\" stroke=\"#2a5f8f\" stroke-width=\".2\" transform=\"rotate(90)\"/><path d=\"M-.35-.2C-1.1-1-.9-2.1.1-2.4 1-2.6 1.7-2.1 1.9-1.5 1-1.6.5-1.1.35-.2z\" fill=\"#9fd0f5\" stroke=\"#2a5f8f\" stroke-width=\".2\" transform=\"rotate(180)\"/><path d=\"M-.35-.2C-1.1-1-.9-2.1.1-2.4 1-2.6 1.7-2.1 1.9-1.5 1-1.6.5-1.1.35-.2z\" fill=\"#9fd0f5\" stroke=\"#2a5f8f\" stroke-width=\".2\" transform=\"rotate(270)\"/></g><circle r=\".6\" fill=\"url(#cxl-goldh)\" stroke=\"#5a3804\" stroke-width=\".25\"/></g></svg>",
  "seq-econ": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><rect x=\".9\" y=\".9\" width=\"14.2\" height=\"14.2\" rx=\".9\" fill=\"url(#cxl-steelh)\" stroke=\"#565e66\" stroke-width=\".8\"/><rect x=\"2.5\" y=\"2.5\" width=\"11\" height=\"11\" rx=\".35\" fill=\"url(#cxl-sky)\" stroke=\"#2b3238\" stroke-width=\".5\"/><circle cx=\"10.1\" cy=\"5.3\" r=\"1.55\" fill=\"url(#cxl-moon)\" stroke=\"#bd7d10\" stroke-width=\".4\"/><path d=\"M7.700 5.9h-.5M8.100 4.5l-.4-.2M12.500 5h.5M12.100 6.5l.4.2M8.300 7l-.3.3\" stroke=\"#e79a12\" stroke-width=\".65\" stroke-linecap=\"round\"/><g class=\"i-slat\"><path d=\"M2.7 4l10.6-1.300v1L2.7 5z\" fill=\"url(#cxl-steel)\" stroke=\"#4c545b\" stroke-width=\".5\" stroke-linejoin=\"round\"/></g><g class=\"i-slat\"><path d=\"M2.7 8.3l10.6-1.300v1L2.7 9.3z\" fill=\"url(#cxl-steel)\" stroke=\"#4c545b\" stroke-width=\".5\" stroke-linejoin=\"round\"/></g><g class=\"i-slat\"><path d=\"M2.7 12.2l10.6-1.300v1L2.7 13.2z\" fill=\"url(#cxl-steel)\" stroke=\"#4c545b\" stroke-width=\".5\" stroke-linejoin=\"round\"/></g><path class=\"i-gust\" d=\"M4 12.5h5M7.4 10.9l1.7 1.6-1.700 1.6\" stroke=\"#0f5fae\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path class=\"i-gust\" d=\"M4 12.5h5M7.4 10.9l1.7 1.6-1.700 1.6\" stroke=\"#7fd0ff\" stroke-width=\"1\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>",
  "seq-reset": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><rect x=\".8\" y=\"1\" width=\"14.4\" height=\"14\" rx=\".8\" fill=\"url(#cxl-paper)\" stroke=\"#7f868e\" stroke-width=\".75\"/><path d=\"M5.8 2.6v10M8.6 2.6v10M11.4 2.6v10M3.200 5.4h10.6M3.200 8h10.6M3.200 10.6h10.6\" stroke=\"#cfd6dd\" stroke-width=\".4\"/><path d=\"M3 2.3v10.500h11\" stroke=\"#434b52\" stroke-width=\".9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M3.500 4.4h2.300l5.600 6h2.300\" stroke=\"#174886\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M3.500 4.4h2.300l5.600 6h2.300\" stroke=\"#4a97e6\" stroke-width=\".9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle class=\"i-walk\" cx=\"8.6\" cy=\"7.4\" r=\"1.55\" fill=\"url(#cxl-bred)\" stroke=\"#86190e\" stroke-width=\".5\"/></svg>",
  "seq-chiller": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><path d=\"M2.600 12.8v2M13.400 12.8v2\" stroke=\"#3b434a\" stroke-width=\"1.7\"/><path d=\"M1.500 15h13\" stroke=\"#3b434a\" stroke-width=\".9\" stroke-linecap=\"round\"/><path d=\"M4.300 5.9V3.600q0-.8.8-.8h1.100M12.200 5.9V4.100q0-.8-.8-.8h-1\" stroke=\"#565e66\" stroke-width=\"1.7\"/><path d=\"M4.300 5.9V3.600q0-.8.8-.8h1.100M12.200 5.9V4.100q0-.8-.8-.8h-1\" stroke=\"#cfd5db\" stroke-width=\".85\"/><rect x=\"5.9\" y=\"1\" width=\"4.7\" height=\"3.7\" rx=\".8\" fill=\"url(#cxl-char)\" stroke=\"#4c545b\" stroke-width=\".6\"/><path d=\"M6.800 1.9h2.900M6.800 2.9h2.900M6.800 3.9h2.900\" stroke=\"#8d959d\" stroke-width=\".4\" stroke-linecap=\"round\"/><rect x=\"1.8\" y=\"5.4\" width=\"12.4\" height=\"7.7\" rx=\"1.7\" fill=\"url(#cxl-blue)\" stroke=\"#174886\" stroke-width=\".8\"/><path d=\"M3.200 6.5h9.600\" stroke=\"#fff\" stroke-width=\".6\" stroke-linecap=\"round\" stroke-opacity=\".75\"/><rect x=\".5\" y=\"5.9\" width=\"2.1\" height=\"6.7\" rx=\".5\" fill=\"url(#cxl-steel)\" stroke=\"#565e66\" stroke-width=\".55\"/><rect x=\"13.4\" y=\"5.9\" width=\"2.1\" height=\"6.7\" rx=\".5\" fill=\"url(#cxl-steel)\" stroke=\"#565e66\" stroke-width=\".55\"/><path d=\"M1.550 7.4v.01M1.550 9.25v.01M1.550 11.1v.01M14.450 7.4v.01M14.450 9.25v.01M14.450 11.1v.01\" stroke=\"#434b52\" stroke-width=\".7\" stroke-linecap=\"round\"/><g transform=\"translate(8 9.5)\"><g class=\"i-fan\"><path transform=\"rotate(0)\" d=\"M0 0v-2.750M-.75-2.300 0-1.550.75-2.300\" stroke=\"#fff\" stroke-width=\".7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path transform=\"rotate(60)\" d=\"M0 0v-2.750M-.75-2.300 0-1.550.75-2.300\" stroke=\"#fff\" stroke-width=\".7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path transform=\"rotate(120)\" d=\"M0 0v-2.750M-.75-2.300 0-1.550.75-2.300\" stroke=\"#fff\" stroke-width=\".7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path transform=\"rotate(180)\" d=\"M0 0v-2.750M-.75-2.300 0-1.550.75-2.300\" stroke=\"#fff\" stroke-width=\".7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path transform=\"rotate(240)\" d=\"M0 0v-2.750M-.75-2.300 0-1.550.75-2.300\" stroke=\"#fff\" stroke-width=\".7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path transform=\"rotate(300)\" d=\"M0 0v-2.750M-.75-2.300 0-1.550.75-2.300\" stroke=\"#fff\" stroke-width=\".7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></g></g></svg>",
  "seq-boiler": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><path d=\"M3 14h2.400v1.300H3zM10 14h2.400v1.300H10z\" fill=\"#3b434a\"/><path d=\"M11.900 5.1h1.200q1 0 1-1V.7\" stroke=\"#7c3a0c\" stroke-width=\"2.1\"/><path d=\"M11.900 5.1h1.200q1 0 1-1V.7\" stroke=\"#ff8a5c\" stroke-width=\"1.1\"/><path d=\"M11.900 12h3.300\" stroke=\"#174886\" stroke-width=\"2.1\"/><path d=\"M11.900 12h3.300\" stroke=\"#7fc0f2\" stroke-width=\"1.1\"/><path d=\"M5 2.5V.6h2.300v1.900\" fill=\"url(#cxl-steelh)\" stroke=\"#565e66\" stroke-width=\".6\"/><rect x=\"1.2\" y=\"2.3\" width=\"11.4\" height=\"12\" rx=\"1.1\" fill=\"url(#cxl-red)\" stroke=\"#86190e\" stroke-width=\".8\"/><path d=\"M2.400 3.2h9\" stroke=\"#ffd8d2\" stroke-width=\".55\" stroke-linecap=\"round\"/><rect x=\"2.8\" y=\"5.1\" width=\"8.2\" height=\"7.8\" rx=\".9\" fill=\"url(#cxl-char)\" stroke=\"#2b3238\" stroke-width=\".55\"/><g transform=\"translate(-.75 .2)\"><path class=\"i-flame\" d=\"M7.6 5.9c.3 1.4 2 2 2 3.9A2 2 0 0 1 7.6 12a2 2 0 0 1-2-2.1c0-1 .6-1.5.9-2.2.3.5.5.7.7.8.3-.9.1-1.700.4-2.6z\" fill=\"url(#cxl-orange)\" stroke=\"#8a2f0a\" stroke-width=\".4\" stroke-linejoin=\"round\"/><path class=\"i-flame\" d=\"M7.650 9c.1.7.9 1 .9 1.9a.95.95 0 0 1-1.900 0c0-.6.4-.8.55-1.200.2.200.3.200.45-.7z\" fill=\"#fff3a8\"/></g></svg>",
  "seq-schedule": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><circle cx=\"7.3\" cy=\"7.3\" r=\"6.6\" fill=\"url(#cxl-steelh)\" stroke=\"#565e66\" stroke-width=\".75\"/><path d=\"M7.300 2a5.300 5.3 0 0 1 0 10.6z\" fill=\"#ffe08a\"/><path d=\"M7.300 2a5.300 5.3 0 0 0 0 10.6z\" fill=\"#27497f\"/><circle cx=\"7.3\" cy=\"7.3\" r=\"5.3\" stroke=\"#434b52\" stroke-width=\".5\"/><path d=\"M5 4.9a2 2 0 1 0 .7 3 1.7 1.7 0 0 1-.7-3z\" fill=\"#fff6cf\"/><circle cx=\"10.2\" cy=\"5.6\" r=\"1.05\" fill=\"#f59a14\"/><path d=\"M10.200 3.9v-.1M12 5.6h.1M11.500 4.3l.1-.1M8.900 4.3l-.1-.1M11.500 6.9l.1.1\" stroke=\"#f59a14\" stroke-width=\".6\" stroke-linecap=\"round\"/><path d=\"M4 9.9v.01M5.800 11v.01\" stroke=\"#fff6cf\" stroke-width=\".55\" stroke-linecap=\"round\"/><g class=\"i-night\"><path d=\"M7.300 7.3V3.300\" stroke=\"#fff\" stroke-width=\"1.7\" stroke-linecap=\"round\"/><path d=\"M7.300 7.3V3.300\" stroke=\"#d52e24\" stroke-width=\".95\" stroke-linecap=\"round\"/></g><circle cx=\"7.3\" cy=\"7.3\" r=\".8\" fill=\"url(#cxl-metal)\" stroke=\"#434b52\" stroke-width=\".4\"/><g class=\"i-leaf\"><path d=\"M8.500 15.2c-.7-3.700 2-6 6.9-5.600.3 4.4-2.300 7-5.500 5.7z\" fill=\"url(#cxl-green)\" stroke=\"#1f6a1e\" stroke-width=\".65\" stroke-linejoin=\"round\"/><path d=\"M8.300 15.6q2-3.200 5.2-4.300\" stroke=\"#1f6a1e\" stroke-width=\".6\" stroke-linecap=\"round\"/></g></svg>",
  "seq-library": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><path d=\"M2.100 1.6h12.200v10.800H2.100z\" fill=\"url(#cxl-screen)\" stroke=\"#143a73\" stroke-width=\".75\"/><path d=\"M3 2.5h10.400v9.200\" stroke=\"#cfe5ff\" stroke-width=\".4\"/><g stroke=\"#fff\" stroke-width=\".7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path class=\"i-line1\" pathLength=\"1\" d=\"M3.600 4.7h3.200M3.600 8.7h3.200\"/><circle cx=\"8.4\" cy=\"6.7\" r=\"1.7\"/><path class=\"i-line2\" pathLength=\"1\" d=\"M8.400 5h4.400M9.900 7.7h2.900\"/><path d=\"M4.500 5.9v1.700M5.700 5.9v1.700\"/></g><path d=\"M8.400 6.7V5.700M8.400 6.7l.9.55M8.400 6.7l-.9.55\" stroke=\"#fff\" stroke-width=\".6\" stroke-linecap=\"round\"/><path d=\"M9.700 10h3.100\" stroke=\"#cfe5ff\" stroke-width=\".6\" stroke-linecap=\"round\"/><g class=\"i-roll\"><rect x=\".8\" y=\"11.3\" width=\"14.4\" height=\"3.4\" rx=\"1.7\" fill=\"url(#cxl-blue)\" stroke=\"#143a73\" stroke-width=\".7\"/><path d=\"M2.500 12.2h11\" stroke=\"#fff\" stroke-width=\".5\" stroke-linecap=\"round\" stroke-opacity=\".8\"/><ellipse cx=\"2\" cy=\"13\" rx=\".75\" ry=\"1.1\" fill=\"#e2f2ff\" stroke=\"#143a73\" stroke-width=\".4\"/><circle cx=\"2\" cy=\"13\" r=\".3\" fill=\"#143a73\"/></g></svg>",
  "seq-trend": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><rect x=\".7\" y=\"1.3\" width=\"13.6\" height=\"10.6\" rx=\".9\" fill=\"url(#cxl-char)\" stroke=\"#4c545b\" stroke-width=\".7\"/><rect x=\"1.7\" y=\"2.3\" width=\"11.6\" height=\"8.6\" rx=\".35\" fill=\"url(#cxl-lcd)\"/><path d=\"M1.900 6.6h11.200\" stroke=\"#ffd23c\" stroke-width=\".55\" stroke-dasharray=\"1 .7\"/><path class=\"i-trend\" pathLength=\"1\" d=\"M2.100 9.9C3.100 9.9 3.2 3.4 4.5 3.4S5.700 8.9 6.9 8.9 8 5.1 9 5.1s1 2.2 1.9 2.2.8-.7 2.1-.7\" stroke=\"#6bf05f\" stroke-width=\".95\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M5.500 12v1.600M9.500 12v1.600M4 14.3h7\" stroke=\"#565e66\" stroke-width=\"1.1\" stroke-linecap=\"round\"/><g class=\"i-visit\"><path d=\"M12.900 13l2.100 2.1\" stroke=\"#5a3804\" stroke-width=\"2\" stroke-linecap=\"round\"/><path d=\"M12.900 13l2.100 2.1\" stroke=\"#efba42\" stroke-width=\"1\" stroke-linecap=\"round\"/><circle cx=\"11.3\" cy=\"11.2\" r=\"2.7\" fill=\"#dff0ff\" fill-opacity=\".92\" stroke=\"#434b52\" stroke-width=\".85\"/><path d=\"M10.100 11.3l.9.95 1.6-2\" stroke=\"#1f8a2a\" stroke-width=\"1\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></g></svg>",
  "network": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><path d=\"M2.900 12.7v1.500q0 .9-.9.9H.7\" stroke=\"#174886\" stroke-width=\"1.5\" stroke-linecap=\"round\"/><path d=\"M2.900 12.7v1.500q0 .9-.9.9H.7\" stroke=\"#7fc0f2\" stroke-width=\".75\" stroke-linecap=\"round\"/><path d=\"M6 12.7v2.500\" stroke=\"#7a4b05\" stroke-width=\"1.5\" stroke-linecap=\"round\"/><path d=\"M6 12.7v2.500\" stroke=\"#ffd04a\" stroke-width=\".75\" stroke-linecap=\"round\"/><path d=\"M9.100 12.7v1.500q0 .9.9.9h2.500\" stroke=\"#7c1d12\" stroke-width=\"1.5\" stroke-linecap=\"round\"/><path d=\"M9.100 12.7v1.500q0 .9.9.9h2.500\" stroke=\"#ff7f6d\" stroke-width=\".75\" stroke-linecap=\"round\"/><rect x=\".6\" y=\"7.3\" width=\"11.9\" height=\"5.7\" rx=\".8\" fill=\"url(#cxl-steelh)\" stroke=\"#4c545b\" stroke-width=\".8\"/><path d=\"M1.500 8.2h10\" stroke=\"#fff\" stroke-width=\".5\" stroke-linecap=\"round\"/><path d=\"M1.75 10h2.3v2h-.55v.5h-1.2v-.5H1.75z\" fill=\"#14181b\" stroke=\"#8d959d\" stroke-width=\".3\" stroke-linejoin=\"round\"/><path d=\"M4.85 10h2.3v2h-.55v.5h-1.2v-.5H4.85z\" fill=\"#14181b\" stroke=\"#8d959d\" stroke-width=\".3\" stroke-linejoin=\"round\"/><path d=\"M7.95 10h2.3v2h-.55v.5h-1.2v-.5H7.95z\" fill=\"#14181b\" stroke=\"#8d959d\" stroke-width=\".3\" stroke-linejoin=\"round\"/><circle class=\"i-led1\" cx=\"2.9\" cy=\"9.2\" r=\".5\" fill=\"#23a02c\"/><circle class=\"i-led2\" cx=\"6\" cy=\"9.2\" r=\".5\" fill=\"#23a02c\"/><circle class=\"i-led3\" cx=\"9.1\" cy=\"9.2\" r=\".5\" fill=\"#e79a12\"/><g transform=\"translate(11.3 5) scale(1.13)\"><path d=\"M0-3.900c1.200.9 2.2 1.2 3.4 1.3 0 3.2-.8 5.3-3.400 6.7-2.600-1.400-3.400-3.500-3.400-6.700C-2.200-2.700-1.200-3 0-3.900z\" fill=\"url(#cxl-blue)\" stroke=\"#143a73\" stroke-width=\".75\" stroke-linejoin=\"round\"/><path d=\"M0-3v6.100c-1.900-1.200-2.600-2.700-2.650-5C-1.700-2.100-.9-2.400 0-3z\" fill=\"#fff\" fill-opacity=\".28\"/><path class=\"i-write2\" pathLength=\"1\" d=\"M-1.600.1l1.200 1.3L1.700-1.300\" stroke=\"#fff\" stroke-width=\"1.1\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></g></svg>",
  "net-ip": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><rect x=\"9.2\" y=\"2.3\" width=\"6\" height=\"11.4\" rx=\".8\" fill=\"url(#cxl-steel)\" stroke=\"#565e66\" stroke-width=\".8\"/><path d=\"M9.200 4.9h3.600v1.200h1.100v3.800h-1.100v1.200H9.200z\" fill=\"#14181b\" stroke=\"#434b52\" stroke-width=\".5\" stroke-linejoin=\"round\"/><circle class=\"i-led1\" cx=\"13.7\" cy=\"3.8\" r=\".5\" fill=\"#23a02c\"/><circle class=\"i-led2\" cx=\"13.7\" cy=\"12.2\" r=\".5\" fill=\"#e79a12\"/><g class=\"i-plugin\"><path d=\"M.8 8h2.500\" stroke=\"#174886\" stroke-width=\"2.9\" stroke-linecap=\"round\"/><path d=\"M.8 8h2.500\" stroke=\"#7fc0f2\" stroke-width=\"1.9\" stroke-linecap=\"round\"/><path d=\"M3 6h1.600v4H3z\" fill=\"url(#cxl-blue)\" stroke=\"#174886\" stroke-width=\".6\" stroke-linejoin=\"round\"/><rect x=\"4.4\" y=\"5\" width=\"6.2\" height=\"6\" rx=\".6\" fill=\"#eaf4fb\" stroke=\"#565e66\" stroke-width=\".75\"/><path d=\"M5.200 5.9h4.500\" stroke=\"#fff\" stroke-width=\".6\" stroke-linecap=\"round\"/><path d=\"M7.600 6.5h2.300M7.600 7.5h2.300M7.600 8.5h2.300M7.600 9.5h2.300\" stroke=\"#c98a14\" stroke-width=\".6\" stroke-linecap=\"round\"/><path d=\"M5 8h1.600\" stroke=\"#9aa4ac\" stroke-width=\"1.7\" stroke-linecap=\"round\"/></g></svg>",
  "net-hub": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><path d=\"M8 8.3V3.500M8 8.3l-4.900 4M8 8.3l4.900 4\" stroke=\"#434b52\" stroke-width=\"1.5\" stroke-linecap=\"round\"/><path d=\"M8 8.3V3.500M8 8.3l-4.900 4M8 8.3l4.900 4\" stroke=\"#aeb7bf\" stroke-width=\".65\" stroke-linecap=\"round\"/><rect x=\"5.9\" y=\"0.7\" width=\"4.2\" height=\"3.4\" rx=\".5\" fill=\"url(#cxl-green)\" stroke=\"#1f5a1e\" stroke-width=\".6\"/><path d=\"M6.65 1.7h1.700\" stroke=\"#dcf7d4\" stroke-width=\".55\" stroke-linecap=\"round\"/><path d=\"M6.8 3.2v.01M8 3.2v.01M9.2 3.2v.01\" stroke=\"#0f3b10\" stroke-width=\".7\" stroke-linecap=\"round\"/><rect x=\"0.6\" y=\"11.6\" width=\"4.2\" height=\"3.4\" rx=\".5\" fill=\"url(#cxl-green)\" stroke=\"#1f5a1e\" stroke-width=\".6\"/><path d=\"M1.35 12.6h1.700\" stroke=\"#dcf7d4\" stroke-width=\".55\" stroke-linecap=\"round\"/><path d=\"M1.5 14.1v.01M2.7 14.1v.01M3.9 14.1v.01\" stroke=\"#0f3b10\" stroke-width=\".7\" stroke-linecap=\"round\"/><rect x=\"11.2\" y=\"11.6\" width=\"4.2\" height=\"3.4\" rx=\".5\" fill=\"url(#cxl-green)\" stroke=\"#1f5a1e\" stroke-width=\".6\"/><path d=\"M11.95 12.6h1.700\" stroke=\"#dcf7d4\" stroke-width=\".55\" stroke-linecap=\"round\"/><path d=\"M12.1 14.1v.01M13.3 14.1v.01M14.5 14.1v.01\" stroke=\"#0f3b10\" stroke-width=\".7\" stroke-linecap=\"round\"/><path d=\"M8 5.2 11 6.9v3.400L8 12 5 10.3V6.900z\" fill=\"url(#cxl-blue)\" stroke=\"#143a73\" stroke-width=\".75\" stroke-linejoin=\"round\"/><path d=\"M5.900 7.2 8 6l2.100 1.2\" stroke=\"#fff\" stroke-opacity=\".75\" stroke-width=\".5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"8\" cy=\"8.7\" r=\"1.15\" fill=\"#fff\"/><g class=\"i-only\"><circle class=\"i-msg1\" cx=\"8\" cy=\"8.7\" r=\".85\" fill=\"#ff9d2e\" stroke=\"#fff\" stroke-width=\".3\"/><circle class=\"i-msg2\" cx=\"8\" cy=\"8.7\" r=\".85\" fill=\"#ff9d2e\" stroke=\"#fff\" stroke-width=\".3\"/><circle class=\"i-msg3\" cx=\"8\" cy=\"8.7\" r=\".85\" fill=\"#ff9d2e\" stroke=\"#fff\" stroke-width=\".3\"/></g></svg>",
  "net-wall": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><path d=\"M.6 4h2.700v2.700h2v2.700h5.400V6.700h2V4h2.700v11H.6z\" fill=\"#7c2a12\"/><rect x=\"0.9\" y=\"12.4\" width=\"4.3\" height=\"2.3\" rx=\".3\" fill=\"url(#cxl-red)\" stroke=\"#7c2a12\" stroke-width=\".45\"/><rect x=\"5.6\" y=\"12.4\" width=\"4.4\" height=\"2.3\" rx=\".3\" fill=\"url(#cxl-orange)\" stroke=\"#7c2a12\" stroke-width=\".45\"/><rect x=\"10.4\" y=\"12.4\" width=\"4.7\" height=\"2.3\" rx=\".3\" fill=\"url(#cxl-red)\" stroke=\"#7c2a12\" stroke-width=\".45\"/><rect x=\"0.9\" y=\"9.7\" width=\"2.1\" height=\"2.3\" rx=\".3\" fill=\"url(#cxl-orange)\" stroke=\"#7c2a12\" stroke-width=\".45\"/><rect x=\"3.4\" y=\"9.7\" width=\"4.4\" height=\"2.3\" rx=\".3\" fill=\"url(#cxl-red)\" stroke=\"#7c2a12\" stroke-width=\".45\"/><rect x=\"8.2\" y=\"9.7\" width=\"4.4\" height=\"2.3\" rx=\".3\" fill=\"url(#cxl-red)\" stroke=\"#7c2a12\" stroke-width=\".45\"/><rect x=\"13\" y=\"9.7\" width=\"2.1\" height=\"2.3\" rx=\".3\" fill=\"url(#cxl-orange)\" stroke=\"#7c2a12\" stroke-width=\".45\"/><rect x=\"0.9\" y=\"7\" width=\"4.3\" height=\"2.3\" rx=\".3\" fill=\"url(#cxl-red)\" stroke=\"#7c2a12\" stroke-width=\".45\"/><rect x=\"10.8\" y=\"7\" width=\"4.3\" height=\"2.3\" rx=\".3\" fill=\"url(#cxl-red)\" stroke=\"#7c2a12\" stroke-width=\".45\"/><rect x=\"0.9\" y=\"4.3\" width=\"2.1\" height=\"2.3\" rx=\".3\" fill=\"url(#cxl-red)\" stroke=\"#7c2a12\" stroke-width=\".45\"/><rect x=\"13\" y=\"4.3\" width=\"2.1\" height=\"2.3\" rx=\".3\" fill=\"url(#cxl-orange)\" stroke=\"#7c2a12\" stroke-width=\".45\"/><path class=\"i-flame2\" d=\"M8.100 1.2c.5 2.2 3.5 3.4 3.5 6.9a3.600 3.6 0 0 1-7.200.1c0-1.900 1-2.900 1.6-4.100.6.8.8 1.2 1.1 1.5.7-1.400.6-2.900 1-4.400z\" fill=\"url(#cxl-orange)\" stroke=\"#8a2f0a\" stroke-width=\".6\" stroke-linejoin=\"round\"/><path class=\"i-flame2\" d=\"M8.100 6c.2 1.2 1.6 1.7 1.6 3.3a1.700 1.7 0 0 1-3.400 0c0-1 .7-1.500 1-2.100.3.300.5.400.8-1.200z\" fill=\"#fff3a8\"/></svg>",
  "net-cert": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><path d=\"M.9 1.8q0-.8.8-.8h12.600q.8 0 .8.8v8.900q0 .8-.8.8H1.700q-.8 0-.8-.8z\" fill=\"url(#cxl-paper)\" stroke=\"#7f868e\" stroke-width=\".75\"/><rect x=\"2\" y=\"2.1\" width=\"12\" height=\"8.3\" rx=\".3\" stroke=\"#5b9ddb\" stroke-width=\".55\"/><path d=\"M5 4.1h6\" stroke=\"#174886\" stroke-width=\"1.1\" stroke-linecap=\"round\"/><path class=\"i-line1\" d=\"M3.500 6.2h5\" stroke=\"#69717a\" stroke-width=\".75\" stroke-linecap=\"round\"/><path class=\"i-line2\" d=\"M3.500 8.1h3.600\" stroke=\"#69717a\" stroke-width=\".75\" stroke-linecap=\"round\"/><g class=\"i-stamp\"><path d=\"M9.600 11.2 8.9 15.3l1.900-1 1.2 1.4.4-4zM13 11.2l.7 4.1-1.900-1-1.200 1.4-.2-4z\" fill=\"url(#cxl-red)\" stroke=\"#86190e\" stroke-width=\".5\" stroke-linejoin=\"round\"/><circle cx=\"11.3\" cy=\"9.9\" r=\"2.9\" fill=\"url(#cxl-gold)\" stroke=\"#7a4b05\" stroke-width=\".7\" stroke-dasharray=\"1.1 .18\"/><circle cx=\"11.3\" cy=\"9.9\" r=\"1.75\" fill=\"url(#cxl-goldh)\" stroke=\"#a8700c\" stroke-width=\".4\"/><path d=\"M10.400 9.95l.7.75 1.2-1.500\" stroke=\"#5a3804\" stroke-width=\".75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></g></svg>",
  "net-login": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><rect x=\".8\" y=\"1.3\" width=\"14.4\" height=\"13.4\" rx=\".9\" fill=\"url(#cxl-steelh)\" stroke=\"#565e66\" stroke-width=\".8\"/><path d=\"M1.200 2.5q0-.8.8-.8h12q.8 0 .8.8v1.700H1.200z\" fill=\"url(#cxl-blue)\"/><path d=\"M12.900 2.9v.01M11.300 2.9v.01\" stroke=\"#fff\" stroke-width=\".95\" stroke-linecap=\"round\"/><path d=\"M2.200 2.9h4\" stroke=\"#fff\" stroke-width=\".7\" stroke-linecap=\"round\"/><rect x=\"1.9\" y=\"5\" width=\"12.2\" height=\"8.8\" rx=\".3\" fill=\"url(#cxl-paper)\" stroke=\"#8d959d\" stroke-width=\".4\"/><path d=\"M3 10.4c0-1.500.9-2.200 2.2-2.200s2.200.7 2.2 2.2z\" fill=\"url(#cxl-blue)\" stroke=\"#143a73\" stroke-width=\".5\" stroke-linejoin=\"round\"/><circle cx=\"5.2\" cy=\"7\" r=\"1.35\" fill=\"#f6c99a\" stroke=\"#8a5424\" stroke-width=\".45\"/><path d=\"M8.700 6.6h4.200M8.700 8.3h2.900\" stroke=\"#69717a\" stroke-width=\".75\" stroke-linecap=\"round\"/><rect x=\"3\" y=\"11.1\" width=\"7.6\" height=\"2\" rx=\".35\" fill=\"#fff\" stroke=\"#4a97e6\" stroke-width=\".55\"/><circle class=\"i-pop1\" cx=\"4.3\" cy=\"12.1\" r=\".55\" fill=\"#2b3238\"/><circle class=\"i-pop2\" cx=\"6\" cy=\"12.1\" r=\".55\" fill=\"#2b3238\"/><circle class=\"i-pop3\" cx=\"7.7\" cy=\"12.1\" r=\".55\" fill=\"#2b3238\"/><rect class=\"i-beat\" x=\"11.3\" y=\"11.1\" width=\"2\" height=\"2\" rx=\".35\" fill=\"url(#cxl-green)\" stroke=\"#1f6a1e\" stroke-width=\".5\"/></svg>",
  "net-remote": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><circle cx=\"5.9\" cy=\"5.9\" r=\"5.2\" fill=\"url(#cxl-blue)\" stroke=\"#143a73\" stroke-width=\".8\"/><path d=\"M1 5.9h9.800M5.900.9v10M2 3.2q3.900 1.5 7.8 0M2 8.6q3.900-1.500 7.8 0\" stroke=\"#cfe5ff\" stroke-width=\".55\" stroke-linecap=\"round\"/><g class=\"i-globe\"><ellipse cx=\"5.9\" cy=\"5.9\" rx=\"2.4\" ry=\"5\" stroke=\"#cfe5ff\" stroke-width=\".55\"/></g><rect x=\"5.3\" y=\"6.7\" width=\"8.9\" height=\"6.3\" rx=\".7\" fill=\"url(#cxl-char)\" stroke=\"#2b3238\" stroke-width=\".7\"/><rect x=\"6.2\" y=\"7.5\" width=\"7.1\" height=\"4.6\" rx=\".25\" fill=\"url(#cxl-screen)\"/><path d=\"M3.700 13.2h12.100l-.6 1.5q-.2.4-.6.4H4.900q-.4 0-.6-.4z\" fill=\"url(#cxl-steelh)\" stroke=\"#565e66\" stroke-width=\".6\" stroke-linejoin=\"round\"/><path class=\"i-shackle\" d=\"M8.700 9.7V9a1.050 1.05 0 0 1 2.1 0v.7\" stroke=\"#e9eef2\" stroke-width=\".7\"/><rect x=\"8\" y=\"9.5\" width=\"3.5\" height=\"2.2\" rx=\".35\" fill=\"url(#cxl-goldh)\" stroke=\"#5a3804\" stroke-width=\".4\"/><path d=\"M9.750 10.3v.6\" stroke=\"#5a3804\" stroke-width=\".6\" stroke-linecap=\"round\"/></svg>",
  "net-server": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><rect x=\"1.2\" y=\"1\" width=\"9.6\" height=\"3.7\" rx=\".6\" fill=\"url(#cxl-steelh)\" stroke=\"#4c545b\" stroke-width=\".7\"/><rect x=\"1.9\" y=\"1.7\" width=\"8.2\" height=\"2.3\" rx=\".35\" fill=\"url(#cxl-char)\"/><path d=\"M5.400 2.4h3.900M5.400 3.3h3.900\" stroke=\"#aeb7bf\" stroke-width=\".5\" stroke-linecap=\"round\"/><circle class=\"i-led1\" cx=\"2.9\" cy=\"2.85\" r=\".5\" fill=\"#6bf05f\"/><circle class=\"i-led3\" cx=\"4.2\" cy=\"2.85\" r=\".5\" fill=\"#ffd23c\"/><rect x=\"1.2\" y=\"5.3\" width=\"9.6\" height=\"3.7\" rx=\".6\" fill=\"url(#cxl-steelh)\" stroke=\"#4c545b\" stroke-width=\".7\"/><rect x=\"1.9\" y=\"6\" width=\"8.2\" height=\"2.3\" rx=\".35\" fill=\"url(#cxl-char)\"/><path d=\"M5.400 6.7h3.900M5.400 7.6h3.900\" stroke=\"#aeb7bf\" stroke-width=\".5\" stroke-linecap=\"round\"/><circle class=\"i-led2\" cx=\"2.9\" cy=\"7.15\" r=\".5\" fill=\"#6bf05f\"/><circle class=\"i-led4\" cx=\"4.2\" cy=\"7.15\" r=\".5\" fill=\"#ffd23c\"/><rect x=\"1.2\" y=\"9.6\" width=\"9.6\" height=\"3.7\" rx=\".6\" fill=\"url(#cxl-steelh)\" stroke=\"#4c545b\" stroke-width=\".7\"/><rect x=\"1.9\" y=\"10.3\" width=\"8.2\" height=\"2.3\" rx=\".35\" fill=\"url(#cxl-char)\"/><path d=\"M5.400 11h3.900M5.400 11.9h3.900\" stroke=\"#aeb7bf\" stroke-width=\".5\" stroke-linecap=\"round\"/><circle class=\"i-led3\" cx=\"2.9\" cy=\"11.45\" r=\".5\" fill=\"#6bf05f\"/><circle class=\"i-led1\" cx=\"4.2\" cy=\"11.45\" r=\".5\" fill=\"#ffd23c\"/><path d=\"M2.200 13.5h1.700v1.300H2.200zM8.100 13.5h1.700v1.300H8.100z\" fill=\"#3b434a\"/><circle cx=\"11.7\" cy=\"11.3\" r=\"3.8\" fill=\"url(#cxl-green)\" stroke=\"#1f5a1e\" stroke-width=\".75\"/><g transform=\"translate(11.7 11.3)\"><g class=\"i-loop\"><path d=\"M1.900-.7A2.050 2.05 0 1 0 1.7 1.15\" stroke=\"#fff\" stroke-width=\".95\" stroke-linecap=\"round\"/><path d=\"M2.700-2.100 2.25.1.25-.7z\" fill=\"#fff\"/></g></g></svg>",
  "net-tester": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><path d=\"M7.900 2.4v-1q0-.5.5-.5h4.800q1 0 1 1V15.200\" stroke=\"#174886\" stroke-width=\"1.5\" stroke-linecap=\"round\"/><path d=\"M7.900 2.4v-1q0-.5.5-.5h4.800q1 0 1 1V15.200\" stroke=\"#7fc0f2\" stroke-width=\".75\" stroke-linecap=\"round\"/><rect x=\"2.1\" y=\"1.9\" width=\"9.2\" height=\"13.5\" rx=\"1.3\" fill=\"url(#cxl-gold)\" stroke=\"#7a4b05\" stroke-width=\".85\"/><path d=\"M3.400 2.9h6.500\" stroke=\"#fff6cf\" stroke-width=\".6\" stroke-linecap=\"round\"/><rect x=\"3.5\" y=\"4\" width=\"6.4\" height=\"8.3\" rx=\".5\" fill=\"url(#cxl-char)\" stroke=\"#2b3238\" stroke-width=\".5\"/><path d=\"M6.200 5.3h2.700\" stroke=\"#9aa4ac\" stroke-width=\".6\" stroke-linecap=\"round\"/><circle class=\"i-led1\" cx=\"4.9\" cy=\"5.3\" r=\".68\" fill=\"#6bf05f\"/><path d=\"M6.200 7.2h2.700\" stroke=\"#9aa4ac\" stroke-width=\".6\" stroke-linecap=\"round\"/><circle class=\"i-led2\" cx=\"4.9\" cy=\"7.2\" r=\".68\" fill=\"#6bf05f\"/><path d=\"M6.200 9.1h2.700\" stroke=\"#9aa4ac\" stroke-width=\".6\" stroke-linecap=\"round\"/><circle class=\"i-led3\" cx=\"4.9\" cy=\"9.1\" r=\".68\" fill=\"#ff5a45\"/><path d=\"M6.200 11h2.700\" stroke=\"#9aa4ac\" stroke-width=\".6\" stroke-linecap=\"round\"/><circle class=\"i-led4\" cx=\"4.9\" cy=\"11\" r=\".68\" fill=\"#6bf05f\"/><circle cx=\"5\" cy=\"13.8\" r=\".7\" fill=\"url(#cxl-red)\" stroke=\"#86190e\" stroke-width=\".35\"/><path d=\"M7 13.8h2.400\" stroke=\"#7a4b05\" stroke-width=\".9\" stroke-linecap=\"round\"/></svg>",
  "project": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><path d=\"M.9 4.3h11.900v9.600H.9z\" fill=\"url(#cxl-blue)\" stroke=\"#143a73\" stroke-width=\"0.75\" stroke-linejoin=\"round\"/><path d=\"M2.300 5.7h9.100v6.800H2.300zM6.300 5.7v2.700M6.300 10v2.500M6.300 8.4h2.300M10.200 8.4h1.200\" stroke=\"#eaf5ff\" stroke-width=\"0.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"i-write2\" pathLength=\"1\"/><g class=\"i-hat\"><path d=\"M4.900 13.2c-.2-4.300 1.9-6.900 5.1-6.900s5.200 2.6 5 6.9z\" fill=\"url(#cxl-gold)\" stroke=\"#7a4b05\" stroke-width=\"0.75\" stroke-linejoin=\"round\"/><path d=\"M8.900 6.45c0-.5.4-.8 1.1-.8s1.100.3 1.1.8l.35 6.7H8.550z\" fill=\"url(#cxl-goldh)\" stroke=\"#a8700c\" stroke-width=\"0.4\" stroke-linejoin=\"round\"/><path d=\"M6.300 11.3c.1-1.700.7-2.900 1.6-3.600\" stroke=\"#fff9dc\" stroke-width=\"0.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M3.900 13.1q0-.8.8-.8h10.600q.6 0 .6.7v.8q0 .6-.6.6H4.700q-.8 0-.8-.7z\" fill=\"url(#cxl-gold)\" stroke=\"#7a4b05\" stroke-width=\"0.7\" stroke-linejoin=\"round\"/><path d=\"M4.900 13.05h9.800\" stroke=\"#fff6cf\" stroke-width=\"0.45\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></g></svg>",
  "prj-plans": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><path d=\"M2.700 2.2h11.100v10.900H2.700z\" fill=\"url(#cxl-blue)\" stroke=\"#143a73\" stroke-width=\"0.75\" stroke-linejoin=\"round\"/><path d=\"M4.400 3.9h7.700v7.200H4.400zM8.100 3.9v2.500M8.100 8v3.100M4.400 7.3h2.200M10.100 7.3h2\" stroke=\"#eaf5ff\" stroke-width=\"0.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"i-write2\" pathLength=\"1\"/><path d=\"M8.100 6.4a1.600 1.6 0 0 1 1.5 1.6\" stroke=\"#ffe08a\" stroke-width=\"0.55\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M1.300 1.3q1.400-1 1.5.7v11.800q0 1.5-1.400 1.2-.8-.2-.8-1.200V2.300q0-.7.7-1z\" fill=\"url(#cxl-bblue)\" stroke=\"#143a73\" stroke-width=\"0.65\" stroke-linejoin=\"round\"/><path d=\"M1.300 13.2h12.400q1.700 0 1.7 1t-1.700 1H1.500q-.9 0-.9-1t.7-1z\" fill=\"url(#cxl-sky)\" stroke=\"#143a73\" stroke-width=\"0.65\" stroke-linejoin=\"round\"/><circle cx=\"13.9\" cy=\"14.2\" r=\"0.5\" fill=\"#143a73\"/></svg>",
  "prj-tag": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><g class=\"i-tagswing\"><path d=\"M8 1c-2.300.6-2.700 1.7-.5 3.5\" stroke=\"#7a4b05\" stroke-width=\"0.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M7.900 3.2 14.7 7.1q.5.3.5.9v5.900q0 .9-.9.9H1.700q-.9 0-.9-.9V8q0-.6.5-.9z\" fill=\"url(#cxl-cream)\" stroke=\"#8a6a1c\" stroke-width=\"0.8\" stroke-linejoin=\"round\"/><circle cx=\"7.95\" cy=\"5.3\" r=\"0.85\" fill=\"#fff\" stroke=\"#8a6a1c\" stroke-width=\"0.55\"/><path d=\"M2.200 7.8 7.2 4.9\" stroke=\"#fff\" stroke-width=\"0.55\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M3.100 8.5h3.100M4.650 8.5v3.700M7.300 9.3l1-.8v3.700\" stroke=\"#174886\" stroke-width=\"1\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M10 9.1h3.200M10 10.7h3.200M10 12.3h2\" stroke=\"#b5862a\" stroke-width=\"0.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></g></svg>",
  "prj-calc": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><rect x=\"1.1\" y=\"0.9\" width=\"10.2\" height=\"14.2\" rx=\"1.1\" fill=\"url(#cxl-steel)\" stroke=\"#4c545b\" stroke-width=\"0.8\"/><path d=\"M2 1.7h8.300\" stroke=\"#fff\" stroke-width=\"0.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><rect x=\"2.4\" y=\"2.4\" width=\"7.6\" height=\"3.1\" rx=\"0.4\" fill=\"url(#cxl-screen)\" stroke=\"#143a73\" stroke-width=\"0.5\"/><path d=\"M6 4h.01M7.400 4h1.500\" stroke=\"#fff\" stroke-width=\"0.95\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"i-line1\"/><path d=\"M3.600 4h1\" stroke=\"#cfe5ff\" stroke-width=\"0.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><rect x=\"2.4\" y=\"6.7\" width=\"1.9\" height=\"1.5\" rx=\"0.35\" fill=\"#fff\" stroke=\"#3b434a\" stroke-width=\"0.35\" class=\"i-calc1\"/><rect x=\"5.25\" y=\"6.7\" width=\"1.9\" height=\"1.5\" rx=\"0.35\" fill=\"#fff\" stroke=\"#3b434a\" stroke-width=\"0.35\"/><rect x=\"8.1\" y=\"6.7\" width=\"1.9\" height=\"1.5\" rx=\"0.35\" fill=\"#ffb35c\" stroke=\"#3b434a\" stroke-width=\"0.35\"/><rect x=\"2.4\" y=\"9.1\" width=\"1.9\" height=\"1.5\" rx=\"0.35\" fill=\"#fff\" stroke=\"#3b434a\" stroke-width=\"0.35\"/><rect x=\"5.25\" y=\"9.1\" width=\"1.9\" height=\"1.5\" rx=\"0.35\" fill=\"#fff\" stroke=\"#3b434a\" stroke-width=\"0.35\" class=\"i-calc2\"/><rect x=\"8.1\" y=\"9.1\" width=\"1.9\" height=\"1.5\" rx=\"0.35\" fill=\"#ffb35c\" stroke=\"#3b434a\" stroke-width=\"0.35\"/><rect x=\"2.4\" y=\"11.5\" width=\"1.9\" height=\"1.5\" rx=\"0.35\" fill=\"#fff\" stroke=\"#3b434a\" stroke-width=\"0.35\" class=\"i-calc3\"/><rect x=\"5.25\" y=\"11.5\" width=\"1.9\" height=\"1.5\" rx=\"0.35\" fill=\"#fff\" stroke=\"#3b434a\" stroke-width=\"0.35\"/><g class=\"i-coin\"><circle cx=\"11.8\" cy=\"11.4\" r=\"3.55\" fill=\"url(#cxl-gold)\" stroke=\"#7a4b05\" stroke-width=\"0.75\"/><circle cx=\"11.8\" cy=\"11.4\" r=\"2.55\" fill=\"url(#cxl-goldh)\" stroke=\"#a8700c\" stroke-width=\"0.4\"/><path d=\"M12.900 10.2c-.4-.55-2.150-.6-2.200.3 0 1 2.3.6 2.3 1.75 0 1-1.900.95-2.350.2M11.800 9.2v4.500\" stroke=\"#5a3804\" stroke-width=\"0.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></g></svg>",
  "prj-gantt": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><rect x=\"0.8\" y=\"1.4\" width=\"14.4\" height=\"13.2\" rx=\"0.8\" fill=\"url(#cxl-paper)\" stroke=\"#565e66\" stroke-width=\"0.8\"/><path d=\"M1.200 2.5q0-.7.7-.7h12.200q.7 0 .7.7v1.700H1.200z\" fill=\"url(#cxl-blue)\"/><path d=\"M2.500 3h2.300M6.700 3h2.300M10.900 3h2.300\" stroke=\"#fff\" stroke-width=\"0.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M5.300 4.5v9.700M9.400 4.5v9.700\" stroke=\"#cfd4d9\" stroke-width=\"0.45\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><g class=\"i-bar1\"><rect x=\"2\" y=\"5.4\" width=\"5\" height=\"1.8\" rx=\"0.45\" fill=\"url(#cxl-green)\" stroke=\"#1f5a1e\" stroke-width=\"0.45\"/></g><g class=\"i-bar2\"><rect x=\"5.2\" y=\"8.1\" width=\"5.6\" height=\"1.8\" rx=\"0.45\" fill=\"url(#cxl-orange)\" stroke=\"#8a4a08\" stroke-width=\"0.45\"/></g><g class=\"i-bar3\"><rect x=\"8.4\" y=\"10.8\" width=\"3.9\" height=\"1.8\" rx=\"0.45\" fill=\"url(#cxl-red)\" stroke=\"#86190e\" stroke-width=\"0.45\"/></g><path d=\"M7.100 6.3h.9v1.300M10.900 9h.8v1.400\" stroke=\"#69717a\" stroke-width=\"0.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><g class=\"i-pop3\"><path d=\"M13.700 10.3l1.050 1.4-1.050 1.4-1.050-1.400z\" fill=\"url(#cxl-goldh)\" stroke=\"#7a4b05\" stroke-width=\"0.45\" stroke-linejoin=\"round\"/></g></svg>",
  "prj-check": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><rect x=\"1.9\" y=\"1.7\" width=\"12.2\" height=\"13.5\" rx=\"0.9\" fill=\"url(#cxl-wood)\" stroke=\"#4d3114\" stroke-width=\"0.75\"/><rect x=\"3\" y=\"3.1\" width=\"10\" height=\"11.1\" rx=\"0.35\" fill=\"url(#cxl-paper)\" stroke=\"#8d959d\" stroke-width=\"0.4\"/><path d=\"M5.500 1.5h1.200q.2-.9 1.3-.9t1.300.9h1.200v2H5.500z\" fill=\"url(#cxl-steelh)\" stroke=\"#4c545b\" stroke-width=\"0.6\" stroke-linejoin=\"round\"/><rect x=\"3.7\" y=\"4.8\" width=\"2\" height=\"2\" rx=\"0.3\" fill=\"#fff\" stroke=\"#7f868e\" stroke-width=\"0.45\"/><path d=\"M4.100 5.85l.55.65 1.25-1.550\" stroke=\"#1c7a1d\" stroke-width=\"0.85\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"i-tick1\" pathLength=\"1\"/><path d=\"M7.300 5.8h4\" stroke=\"#8d959d\" stroke-width=\"0.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><rect x=\"3.7\" y=\"7.9\" width=\"2\" height=\"2\" rx=\"0.3\" fill=\"#fff\" stroke=\"#7f868e\" stroke-width=\"0.45\"/><path d=\"M4.100 8.95l.55.65 1.25-1.550\" stroke=\"#1c7a1d\" stroke-width=\"0.85\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"i-tick2\" pathLength=\"1\"/><path d=\"M7.300 8.9h4\" stroke=\"#8d959d\" stroke-width=\"0.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><rect x=\"3.7\" y=\"11\" width=\"2\" height=\"2\" rx=\"0.3\" fill=\"#fff\" stroke=\"#7f868e\" stroke-width=\"0.45\"/><path d=\"M4.100 12.05l.55.65 1.25-1.550\" stroke=\"#1c7a1d\" stroke-width=\"0.85\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"i-tick3\" pathLength=\"1\"/><path d=\"M7.300 12h4\" stroke=\"#8d959d\" stroke-width=\"0.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>",
  "prj-tools": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><g class=\"i-wrench\"><path d=\"M10.700 8.5 7.2 4.6C7.500 3.4 7 2.3 6 1.7 5.5 1.4 4.9 1.3 4.4 1.4l1.300 1.4-.4 1.3-1.300.3L2.700 3c-.3 1.2.2 2.3 1.2 2.9.6.4 1.3.4 1.9.2l2.300 2.6z\" fill=\"url(#cxl-steel)\" stroke=\"#4c545b\" stroke-width=\"0.6\" stroke-linejoin=\"round\"/></g><path d=\"M11.300 8.6V3.700l-.6-1 .6-1.700h1.200l.6 1.7-.6 1v4.900z\" fill=\"url(#cxl-steelh)\" stroke=\"#4c545b\" stroke-width=\"0.45\" stroke-linejoin=\"round\"/><rect x=\"10.9\" y=\"5\" width=\"2\" height=\"4\" rx=\"0.5\" fill=\"url(#cxl-gold)\" stroke=\"#7a4b05\" stroke-width=\"0.5\"/><path d=\"M5.500 8.2V7.100q0-.7.7-.7h3.600q.7 0 .7.700v1.100\" stroke=\"#3b434a\" stroke-width=\"0.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M.9 8.7q0-.8.8-.8h12.600q.8 0 .8.8v1.600H.9z\" fill=\"url(#cxl-bred)\" stroke=\"#7c1d12\" stroke-width=\"0.75\" stroke-linejoin=\"round\"/><path d=\"M.9 10.3h14.200v3.900q0 .8-.8.8H1.700q-.8 0-.8-.8z\" fill=\"url(#cxl-red)\" stroke=\"#7c1d12\" stroke-width=\"0.75\" stroke-linejoin=\"round\"/><path d=\"M1.900 8.7h12.200\" stroke=\"#ffd2c8\" stroke-width=\"0.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><rect x=\"3.1\" y=\"9.5\" width=\"1.7\" height=\"1.9\" rx=\"0.3\" fill=\"url(#cxl-steelh)\" stroke=\"#4c545b\" stroke-width=\"0.45\"/><rect x=\"11.2\" y=\"9.5\" width=\"1.7\" height=\"1.9\" rx=\"0.3\" fill=\"url(#cxl-steelh)\" stroke=\"#4c545b\" stroke-width=\"0.45\"/><path d=\"M2.300 13.3h11.400\" stroke=\"#ff9a86\" stroke-width=\"0.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>",
  "prj-beacon": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><g class=\"i-only\"><path d=\"M2.900 4.3.9 3.5M3.600 1.9 2.2.6M13.100 4.3l2-.8M12.400 1.9 13.8.6\" stroke=\"#ff7a4d\" stroke-width=\"0.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"i-flash\"/></g><path d=\"M4.700 6.9V4.700C4.700 2.7 6.1 1.2 8 1.2s3.300 1.5 3.3 3.5v2.200z\" fill=\"url(#cxl-red)\" stroke=\"#7c1d12\" stroke-width=\"0.75\" stroke-linejoin=\"round\"/><g class=\"i-turnlight\"><path d=\"M8 2.3c1.200.6 1.5 2.5.9 4.3H7.100c-.6-1.800-.3-3.700.9-4.300z\" fill=\"#fff3a8\" fill-opacity=\".92\"/></g><path d=\"M5.800 3.9c.3-.8.7-1.300 1.3-1.600\" stroke=\"#ffe2da\" stroke-width=\"0.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><rect x=\"3.7\" y=\"6.7\" width=\"8.6\" height=\"1.7\" rx=\"0.4\" fill=\"url(#cxl-steelh)\" stroke=\"#4c545b\" stroke-width=\"0.6\"/><rect x=\"1.1\" y=\"8.4\" width=\"13.8\" height=\"6.8\" rx=\"0.8\" fill=\"url(#cxl-char)\" stroke=\"#22272b\" stroke-width=\"0.75\"/><rect x=\"2.1\" y=\"9.3\" width=\"11.8\" height=\"5\" rx=\"0.3\" fill=\"#fff\" stroke=\"#8d959d\" stroke-width=\"0.3\"/><rect x=\"2.7\" y=\"9.9\" width=\"1.2\" height=\"1\" rx=\"0.2\" fill=\"#e33f2c\" class=\"i-beat\"/><rect x=\"2.7\" y=\"11.35\" width=\"1.2\" height=\"1\" rx=\"0.2\" fill=\"#f59a32\"/><rect x=\"2.7\" y=\"12.8\" width=\"1.2\" height=\"1\" rx=\"0.2\" fill=\"#5cc44f\"/><path d=\"M4.900 10.4h7.900M4.900 11.85h5.700M4.900 13.3h6.900\" stroke=\"#69717a\" stroke-width=\"0.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>",
  "prj-meter": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><path d=\"M5.300 11.7h5.400v2.700q0 .8-.8.8H6.100q-.8 0-.8-.8z\" fill=\"url(#cxl-steelh)\" stroke=\"#4c545b\" stroke-width=\"0.7\" stroke-linejoin=\"round\"/><path d=\"M6.800 12.9v1.200M8 12.9v1.200M9.200 12.9v1.200\" stroke=\"#4c545b\" stroke-width=\"0.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"8\" cy=\"6.7\" r=\"5.9\" fill=\"url(#cxl-steel)\" stroke=\"#4c545b\" stroke-width=\"0.8\"/><circle cx=\"8\" cy=\"6.7\" r=\"4.8\" fill=\"url(#cxl-paper)\" stroke=\"#8d959d\" stroke-width=\"0.4\"/><path d=\"M4.600 6.9a3.450 3.45 0 0 1 1-2.500\" stroke=\"#23a02c\" stroke-width=\"1.1\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M6.400 3.75a3.450 3.45 0 0 1 3.2 0\" stroke=\"#f2b72c\" stroke-width=\"1.1\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M10.400 4.4a3.450 3.45 0 0 1 1 2.5\" stroke=\"#e33f2c\" stroke-width=\"1.1\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><rect x=\"5.2\" y=\"8.1\" width=\"5.6\" height=\"1.9\" rx=\"0.3\" fill=\"url(#cxl-char)\"/><path d=\"M6.300 8.7v.7M7.400 8.7v.7M8.500 8.7v.7\" stroke=\"#eef4fa\" stroke-width=\"0.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M9.700 8.7v.7\" stroke=\"#ff8d6b\" stroke-width=\"0.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><g class=\"i-sweep\"><path d=\"M8 6.9 6.2 4.8\" stroke=\"#a91e12\" stroke-width=\"0.85\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></g><circle cx=\"8\" cy=\"6.9\" r=\"0.75\" fill=\"url(#cxl-dark)\"/><path d=\"M4.600 3.7c.8-1 2-1.600 3.3-1.600\" stroke=\"#fff\" stroke-width=\"0.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>",
  "prj-cap": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><path d=\"M4 7.6v3.700c0 1.3 1.8 2.2 4 2.2s4-.9 4-2.200V7.600z\" fill=\"url(#cxl-blue)\" stroke=\"#143a73\" stroke-width=\"0.75\" stroke-linejoin=\"round\"/><path d=\"M5 10.7c.3.9 1.5 1.4 3 1.4\" stroke=\"#d7ebff\" stroke-width=\"0.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M8 2.3 15.5 6 8 9.7.5 6z\" fill=\"url(#cxl-screen)\" stroke=\"#143a73\" stroke-width=\"0.75\" stroke-linejoin=\"round\"/><path d=\"M1.900 5.9 8 2.95l3 1.45\" stroke=\"#e2f2ff\" stroke-width=\"0.55\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><g class=\"i-tassel\"><path d=\"M8 5.9 13.4 7v3\" stroke=\"#c8891a\" stroke-width=\"0.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M12.500 9.8h1.800l.3 3.3q-1.200.7-2.400 0z\" fill=\"url(#cxl-gold)\" stroke=\"#7a4b05\" stroke-width=\"0.5\" stroke-linejoin=\"round\"/><path d=\"M13.400 10.8v2\" stroke=\"#a8700c\" stroke-width=\"0.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></g><circle cx=\"8\" cy=\"5.95\" r=\"0.7\" fill=\"url(#cxl-goldh)\" stroke=\"#7a4b05\" stroke-width=\"0.35\"/></svg>",
  "lab": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><path d=\"M5.700 1.6h3.800v4.200l4 7q.9 2-1.200 2.2H2.900Q.8 14.8 1.7 12.8l4-7z\" fill=\"#eef7fd\" stroke=\"#4c6478\" stroke-width=\"0.8\" stroke-linejoin=\"round\"/><path d=\"M4.200 9.3h6.800l1.800 3.3q.7 1.5-.8 1.6H3.200q-1.500-.1-.8-1.600z\" fill=\"url(#cxl-green)\"/><path d=\"M4.200 9.3h6.800\" stroke=\"#eaffdf\" stroke-width=\"0.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M6.700 3v3.100L4.400 9.9\" stroke=\"#fff\" stroke-width=\"0.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"6\" cy=\"11.9\" r=\"0.75\" fill=\"#fff\" fill-opacity=\".85\" class=\"i-bub1\"/><circle cx=\"8.3\" cy=\"12.7\" r=\"0.55\" fill=\"#fff\" fill-opacity=\".85\" class=\"i-bub2\"/><circle cx=\"7.5\" cy=\"10.6\" r=\"0.45\" fill=\"#fff\" fill-opacity=\".85\" class=\"i-bub3\"/><rect x=\"4.9\" y=\"0.8\" width=\"5.4\" height=\"1.4\" rx=\"0.5\" fill=\"url(#cxl-steelh)\" stroke=\"#4c545b\" stroke-width=\"0.5\"/><rect x=\"9.6\" y=\"9.2\" width=\"5.8\" height=\"5.9\" rx=\"0.6\" fill=\"url(#cxl-blue)\" stroke=\"#143a73\" stroke-width=\"0.7\"/><path d=\"M10.900 9.2V8M12.500 9.2V8M14.100 9.2V8\" stroke=\"#c98a14\" stroke-width=\"0.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><rect x=\"10.7\" y=\"10.4\" width=\"3.6\" height=\"1.7\" rx=\"0.25\" fill=\"url(#cxl-screen)\" stroke=\"#eaf5ff\" stroke-width=\"0.35\"/><circle class=\"i-led1\" cx=\"11.2\" cy=\"13.6\" r=\".55\" fill=\"#6bf05f\"/><circle class=\"i-led2\" cx=\"12.5\" cy=\"13.6\" r=\".55\" fill=\"#ffd23c\"/><circle class=\"i-led3\" cx=\"13.8\" cy=\"13.6\" r=\".55\" fill=\"#ff7a60\"/></svg>",
  "lab-board": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><path d=\"M3.900 13.2 2.7 15.2M12.100 13.2l1.200 2\" stroke=\"#4d3114\" stroke-width=\"1.3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><rect x=\"0.9\" y=\"1.4\" width=\"14.2\" height=\"12\" rx=\"0.8\" fill=\"url(#cxl-wood)\" stroke=\"#4d3114\" stroke-width=\"0.8\"/><rect x=\"1.9\" y=\"2.4\" width=\"12.2\" height=\"10\" rx=\"0.4\" fill=\"url(#cxl-case)\" stroke=\"#8d959d\" stroke-width=\"0.4\"/><rect x=\"2.8\" y=\"3.4\" width=\"4.8\" height=\"3.9\" rx=\"0.4\" fill=\"url(#cxl-green)\" stroke=\"#1f5a1e\" stroke-width=\"0.55\"/><path d=\"M3.700 4.6h1.900\" stroke=\"#eaffdf\" stroke-width=\"0.55\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle class=\"i-led1\" cx=\"3.8\" cy=\"6.2\" r=\".45\" fill=\"#eaffdf\"/><circle class=\"i-led2\" cx=\"5.2\" cy=\"6.2\" r=\".45\" fill=\"#ffd23c\"/><circle cx=\"4.3\" cy=\"10.1\" r=\"1.5\" fill=\"url(#cxl-paper)\" stroke=\"#565e66\" stroke-width=\"0.6\"/><path d=\"M4.300 10.1l.7-.8\" stroke=\"#c22a1a\" stroke-width=\"0.55\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M7.600 5.4h1.300v4.700H5.800\" stroke=\"#e33f2c\" stroke-width=\"0.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><g class=\"i-drive\"><path d=\"M8.900 10.9 13 6.8l.9.9-4.100 4.1-1.300.4z\" fill=\"url(#cxl-steelh)\" stroke=\"#4c545b\" stroke-width=\"0.45\" stroke-linejoin=\"round\"/><path d=\"M12.200 6.5l2-3.900q.5-.8 1.2-.1.8.8 0 1.3l-1.900 4z\" fill=\"url(#cxl-orange)\" stroke=\"#8a4a08\" stroke-width=\"0.55\" stroke-linejoin=\"round\"/></g></svg>",
  "lab-switch": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><rect x=\"0.8\" y=\"3.2\" width=\"14.4\" height=\"11.4\" rx=\"0.9\" fill=\"url(#cxl-steel)\" stroke=\"#4c545b\" stroke-width=\"0.8\"/><path d=\"M1.700 4h12.500\" stroke=\"#fff\" stroke-width=\"0.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"4.7\" cy=\"10.2\" r=\"2.4\" fill=\"url(#cxl-dark)\" stroke=\"#22272b\" stroke-width=\"0.5\"/><circle cx=\"4.7\" cy=\"10.2\" r=\"1.3\" fill=\"url(#cxl-steelh)\" stroke=\"#4c545b\" stroke-width=\"0.4\"/><g class=\"i-toggle\"><path d=\"M4.700 10.2V5.300\" stroke=\"#565e66\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M4.700 10V5.300\" stroke=\"#eef0f2\" stroke-width=\"1.05\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></g><path d=\"M7.400 10.2h1.200\" stroke=\"#69717a\" stroke-width=\"0.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><g class=\"i-only\"><circle class=\"i-glow\" cx=\"11.2\" cy=\"8.2\" r=\"4.3\" fill=\"#ffe36b\" fill-opacity=\".55\"/></g><rect x=\"9.4\" y=\"10.1\" width=\"3.6\" height=\"1.7\" rx=\"0.3\" fill=\"url(#cxl-steelh)\" stroke=\"#4c545b\" stroke-width=\"0.5\"/><path d=\"M8.900 10.2V7.900a2.300 2.3 0 0 1 4.6 0v2.300z\" fill=\"url(#cxl-bgreen)\" stroke=\"#1c5a1d\" stroke-width=\"0.7\" stroke-linejoin=\"round\"/><path d=\"M10.100 8.2c0-.7.4-1.100.9-1.200\" stroke=\"#fff\" stroke-width=\"0.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M10 13.2h2.500M3.500 13.5h2.400\" stroke=\"#565e66\" stroke-width=\"0.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>",
  "lab-crimp": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><path d=\"M.8 4.5h3.700\" stroke=\"#174886\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M.8 4.5h3.700\" stroke=\"#7fc0f2\" stroke-width=\"1.3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><rect x=\"4.2\" y=\"2.9\" width=\"3.6\" height=\"3.2\" rx=\"0.4\" fill=\"#eaf4fb\" stroke=\"#565e66\" stroke-width=\"0.6\"/><path d=\"M6.200 3.7h1.300M6.200 4.5h1.300M6.200 5.3h1.300\" stroke=\"#c98a14\" stroke-width=\"0.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><g class=\"i-jawb\"><path d=\"M7.400 7.5 5.2 6.7V5.600l5.300.3 1 1.7-1.700 1.6z\" fill=\"url(#cxl-steelh)\" stroke=\"#4c545b\" stroke-width=\"0.6\" stroke-linejoin=\"round\"/><path d=\"M10 8.6 12.5 14.6\" stroke=\"#7c1d12\" stroke-width=\"2.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M10.200 9.1 12.5 14.6\" stroke=\"#e8412e\" stroke-width=\"1.55\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></g><g class=\"i-jawa\"><path d=\"M7.200 1.3 5.2 2.2v1.100l5.200.8 3-.2.3-1.700z\" fill=\"url(#cxl-steelh)\" stroke=\"#4c545b\" stroke-width=\"0.6\" stroke-linejoin=\"round\"/><path d=\"M11.600 4.9 6.7 13.9\" stroke=\"#7c1d12\" stroke-width=\"2.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M11.400 5.4 6.7 13.9\" stroke=\"#e8412e\" stroke-width=\"1.55\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></g><circle cx=\"11\" cy=\"5.6\" r=\"1.6\" fill=\"url(#cxl-steel)\" stroke=\"#4c545b\" stroke-width=\"0.6\"/><circle cx=\"11\" cy=\"5.6\" r=\"0.6\" fill=\"url(#cxl-char)\"/></svg>",
  "lab-gate": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><path d=\"M.9 5.5h4M.9 10.5h4M11.300 8h3\" stroke=\"#434b52\" stroke-width=\"1.3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M.9 5.5h4M.9 10.5h4M11.300 8h3\" stroke=\"#aeb7bf\" stroke-width=\"0.55\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><g class=\"i-only\"><path d=\"M.9 5.5h4M.9 10.5h4\" stroke=\"#4fd64a\" stroke-width=\"0.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"i-line1\"/><path d=\"M11.300 8h3\" stroke=\"#4fd64a\" stroke-width=\"0.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"i-pop3\"/></g><path d=\"M4.200 2.5h3.700a5.500 5.5 0 0 1 0 11H4.200z\" fill=\"url(#cxl-blue)\" stroke=\"#143a73\" stroke-width=\"0.85\" stroke-linejoin=\"round\"/><path d=\"M5.300 3.6h2.600a4.400 4.4 0 0 1 3.3 1.5\" stroke=\"#e2f2ff\" stroke-width=\"0.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M8.700 9.9 6.3 7.6a.85.85 0 1 1 1.25-.2L6 8.9a.95.95 0 0 0 1.3 1.3l1.400-1.700\" stroke=\"#fff\" stroke-width=\"0.85\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle class=\"i-led1\" cx=\"1.3\" cy=\"5.5\" r=\".95\" fill=\"#6bf05f\" stroke=\"#1f5a1e\" stroke-width=\".4\"/><circle class=\"i-led2\" cx=\"1.3\" cy=\"10.5\" r=\".95\" fill=\"#6bf05f\" stroke=\"#1f5a1e\" stroke-width=\".4\"/><circle class=\"i-pop3\" cx=\"14.3\" cy=\"8\" r=\"1.2\" fill=\"url(#cxl-goldh)\" stroke=\"#7a4b05\" stroke-width=\".5\"/></svg>",
  "scene3d": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><ellipse cx=\"8\" cy=\"12.6\" rx=\"6.9\" ry=\"2.6\" fill=\"url(#cxl-steel)\" stroke=\"#4c545b\" stroke-width=\"0.75\"/><path d=\"M2.200 12.200c.9-1.300 3-1.900 5.800-1.900\" stroke=\"#fff\" stroke-width=\"0.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><ellipse cx=\"8\" cy=\"12.3\" rx=\"4.6\" ry=\"1.5\" fill=\"#2b3238\" fill-opacity=\".32\"/><g class=\"i-cube\"><path d=\"M8 .8 13 3.300 8 5.900 3 3.300z\" fill=\"url(#cxl-gold)\" stroke=\"#7a4b05\" stroke-width=\"0.7\" stroke-linejoin=\"round\"/><path d=\"M3 3.300 8 5.900v6.300L3 9.500z\" fill=\"url(#cxl-blue)\" stroke=\"#143a73\" stroke-width=\"0.7\" stroke-linejoin=\"round\"/><path d=\"M13 3.300 8 5.900v6.300l5-2.700z\" fill=\"url(#cxl-red)\" stroke=\"#86190e\" stroke-width=\"0.7\" stroke-linejoin=\"round\"/><path d=\"M8 1.700 11.200 3.300\" stroke=\"#fff9dc\" stroke-width=\"0.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M3.750 4.550v4.500\" stroke=\"#d9ecff\" stroke-width=\"0.55\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M8.700 6.350v4.700\" stroke=\"#ffd2ca\" stroke-width=\"0.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></g><path d=\"M1.300 13.300c1.200 1.700 4 2.200 6.900 2.200 2.400 0 4.500-.4 5.900-1.300\" stroke=\"#2f8f2c\" stroke-width=\"0.95\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"i-write2\" pathLength=\"1\"/><path d=\"M15.300 12.500l-.25 2.350-2.050-1.150z\" fill=\"#2f8f2c\"/></svg>",
  "irm": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><path d=\"M4.7 .7v2M4.7 13.3v2M.7 4.7h2M13.3 4.7h2\" stroke=\"#4d555c\" stroke-width=\"1.5\"/><path d=\"M4.7 .9v1.5M4.7 13.5v1.5M.9 4.7h1.5M13.5 4.7h1.5\" stroke=\"#dfe4e8\" stroke-width=\".6\"/><path d=\"M8 .7v2M8 13.3v2M.7 8h2M13.3 8h2\" stroke=\"#4d555c\" stroke-width=\"1.5\"/><path d=\"M8 .9v1.5M8 13.5v1.5M.9 8h1.5M13.5 8h1.5\" stroke=\"#dfe4e8\" stroke-width=\".6\"/><path d=\"M11.3 .7v2M11.3 13.3v2M.7 11.3h2M13.3 11.3h2\" stroke=\"#4d555c\" stroke-width=\"1.5\"/><path d=\"M11.3 .9v1.5M11.3 13.5v1.5M.9 11.3h1.5M13.5 11.3h1.5\" stroke=\"#dfe4e8\" stroke-width=\".6\"/><rect x=\"2.6\" y=\"2.6\" width=\"10.8\" height=\"10.8\" rx=\"1\" fill=\"url(#cxl-case)\" stroke=\"#434b52\" stroke-width=\".8\"/><path d=\"M3.5 3.4h9\" stroke=\"#fff\" stroke-width=\".5\" stroke-linecap=\"round\" stroke-opacity=\"0.85\"/><rect x=\"4.7\" y=\"4.7\" width=\"6.6\" height=\"6.6\" rx=\".5\" fill=\"url(#cxl-purple)\" stroke=\"#4c2a88\" stroke-width=\".6\"/><path d=\"M5.4 5.5h5.2v1.7q-2.6.9-5.2.2z\" fill=\"#fff\" fill-opacity=\".35\"/><path d=\"M6 9.7h1.4l.6-1.5.8 2.4.5-.9H10\" stroke=\"#fff\" stroke-width=\".6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"i-pulse\"/><circle cx=\"4\" cy=\"12\" r=\".45\" fill=\"#d52e24\"/><path d=\"M10 .7h2v2.1h1.2V.7h2v6.3h-2V4.8H12v2.2h-2z\" fill=\"#fff\" stroke=\"#fff\" stroke-width=\".9\" stroke-linejoin=\"round\"/><path d=\"M10 .7h2v2.1h1.2V.7h2v6.3h-2V4.8H12v2.2h-2z\" fill=\"#e20100\"/></svg>",
  "spyder": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><path d=\"M5.6 6 3.3 4.9 1.5 1.6M5.3 9.6 3 10.3 1.3 14\" stroke=\"#6d4a3b\" stroke-width=\"1.3\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"i-legs1\"/><path d=\"M5.3 7.7 2.7 7.2.9 5M5.6 11 4.1 12.5 3.5 15.2\" stroke=\"#6d4a3b\" stroke-width=\"1.3\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"i-legs2\"/><path d=\"M10.4 6l2.3-1.1 1.8-3.3M10.7 9.6l2.3.7 1.7 3.7\" stroke=\"#6d4a3b\" stroke-width=\"1.3\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"i-legs2\"/><path d=\"M10.7 7.7l2.6-.5 1.8-2.2M10.4 11l1.5 1.5.6 2.7\" stroke=\"#6d4a3b\" stroke-width=\"1.3\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"i-legs1\"/><ellipse cx=\"8\" cy=\"10\" rx=\"3.7\" ry=\"4.7\" fill=\"url(#cxl-bred)\" stroke=\"#571409\" stroke-width=\".75\"/><circle cx=\"8\" cy=\"4.7\" r=\"2.35\" fill=\"url(#cxl-bred)\" stroke=\"#571409\" stroke-width=\".75\"/><path d=\"M8 7.3l1.2 1.7L8 10.7 6.8 9zM8 11.1l.9 1.1-.9 1.2-.9-1.2z\" fill=\"#ffd9a0\" stroke=\"#8a3c14\" stroke-width=\".35\"/><circle cx=\"7.1\" cy=\"4\" r=\".5\" fill=\"#fff\"/><circle cx=\"8.9\" cy=\"4\" r=\".5\" fill=\"#fff\"/><circle cx=\"7.2\" cy=\"3.9\" r=\".25\" fill=\"#1f1002\"/><circle cx=\"9\" cy=\"3.9\" r=\".25\" fill=\"#1f1002\"/><path d=\"M7.2 2.5 6.5 1.3M8.8 2.5l.7-1.2\" stroke=\"#6d4a3b\" stroke-width=\".8\" stroke-linecap=\"round\"/></svg>",
  "niagara": "<span class=\"niagara-crop ng-core\"><img src=\"icons/niagara-generations.webp\" alt=\"\" width=\"763\" height=\"576\" decoding=\"async\"></span>",
  "niagara-ax": "<span class=\"niagara-crop ng-ax\"><img src=\"icons/niagara-generations.webp\" alt=\"\" width=\"763\" height=\"576\" decoding=\"async\"></span>",
  "niagara-n4": "<span class=\"niagara-crop ng-n4\"><img src=\"icons/niagara-generations.webp\" alt=\"\" width=\"763\" height=\"576\" decoding=\"async\"></span>",
  "niagara-n5": "<span class=\"niagara-crop ng-n5\"><img src=\"icons/niagara-generations.webp\" alt=\"\" width=\"763\" height=\"576\" decoding=\"async\"></span>",
  "fx": "<span class=\"vendor-crop fx-crop\"><img src=\"icons/facility-explorer.png\" alt=\"\" width=\"720\" height=\"320\" decoding=\"async\"></span>",
  "distech": "<span class=\"vendor-crop gfx-crop\"><img src=\"icons/ec-gfxprogram.png\" alt=\"\" width=\"600\" height=\"375\" decoding=\"async\"></span>",
  "creator-broudy-precision": "<img class=\"logo-image\" src=\"icons/creator-broudy-precision.png\" alt=\"\" width=\"128\" height=\"128\" decoding=\"async\">",
  "creator-smart-buildings-academy": "<img class=\"logo-image\" src=\"icons/creator-smart-buildings-academy.png\" alt=\"\" width=\"128\" height=\"128\" decoding=\"async\">",
  "creator-system-control-tech": "<img class=\"logo-image\" src=\"icons/creator-system-control-tech.png\" alt=\"\" width=\"128\" height=\"128\" decoding=\"async\">",
  "creator-fx-training-group": "<img class=\"logo-image\" src=\"icons/creator-fx-training-group.png\" alt=\"\" width=\"128\" height=\"128\" decoding=\"async\">",
  "creator-onesighttv": "<img class=\"logo-image\" src=\"icons/creator-onesighttv.png\" alt=\"\" width=\"128\" height=\"128\" decoding=\"async\">",
  "creator-tyrrell-products": "<img class=\"logo-image\" src=\"icons/creator-tyrrell-products.png\" alt=\"\" width=\"128\" height=\"128\" decoding=\"async\">",
  "creator-nordicity-training": "<img class=\"logo-image\" src=\"icons/creator-nordicity-training.png\" alt=\"\" width=\"128\" height=\"128\" decoding=\"async\">",
  "creator-tony-kelly": "<img class=\"logo-image\" src=\"icons/creator-tony-kelly.png\" alt=\"\" width=\"128\" height=\"128\" decoding=\"async\">",
  "creator-fms-integration": "<img class=\"logo-image\" src=\"icons/creator-fms-integration.png\" alt=\"\" width=\"128\" height=\"128\" decoding=\"async\">",
  "creator-insight-control-system": "<img class=\"logo-image\" src=\"icons/creator-insight-control-system.png\" alt=\"\" width=\"128\" height=\"128\" decoding=\"async\">",
  "creator-building-controls-solutions": "<img class=\"logo-image\" src=\"icons/creator-building-controls-solutions.png\" alt=\"\" width=\"128\" height=\"128\" decoding=\"async\">",
  "creator-temperature-control-systems": "<img class=\"logo-image\" src=\"icons/creator-temperature-control-systems.png\" alt=\"\" width=\"128\" height=\"128\" decoding=\"async\">",
  "creator-cochrane-tech-services": "<img class=\"logo-image\" src=\"icons/creator-cochrane-tech-services.png\" alt=\"\" width=\"128\" height=\"128\" decoding=\"async\">",
  "creator-cochrane-supply": "<img class=\"logo-image\" src=\"icons/creator-cochrane-supply.png\" alt=\"\" width=\"128\" height=\"128\" decoding=\"async\">",
  "creator-tridium": "<img class=\"logo-image\" src=\"icons/creator-tridium.png\" alt=\"\" width=\"128\" height=\"128\" decoding=\"async\">",
  "creator-johnson-controls": "<img class=\"logo-image\" src=\"icons/creator-johnson-controls.png\" alt=\"\" width=\"128\" height=\"128\" decoding=\"async\">",
  "creator-distech-controls": "<img class=\"logo-image\" src=\"icons/creator-distech-controls.png\" alt=\"\" width=\"128\" height=\"128\" decoding=\"async\">",
  "creator-isma-controlli": "<img class=\"logo-image\" src=\"icons/creator-isma-controlli.png\" alt=\"\" width=\"128\" height=\"128\" decoding=\"async\">",
  "creator-ashrae": "<img class=\"logo-image\" src=\"icons/creator-ashrae.png\" alt=\"\" width=\"128\" height=\"128\" decoding=\"async\">",
  "creator-carrier": "<img class=\"logo-image\" src=\"icons/creator-carrier.png\" alt=\"\" width=\"128\" height=\"128\" decoding=\"async\">",
  "creator-automated-logic": "<img class=\"logo-image\" src=\"icons/creator-automated-logic.png\" alt=\"\" width=\"128\" height=\"128\" decoding=\"async\">",
  "creator-schneider-electric": "<img class=\"logo-image\" src=\"icons/creator-schneider-electric.png\" alt=\"\" width=\"128\" height=\"128\" decoding=\"async\">",
  "creator-siemens": "<img class=\"logo-image\" src=\"icons/creator-siemens.png\" alt=\"\" width=\"128\" height=\"128\" decoding=\"async\">",
  "creator-trane": "<img class=\"logo-image\" src=\"icons/creator-trane.png\" alt=\"\" width=\"128\" height=\"128\" decoding=\"async\">",
  "creator-delta-controls": "<img class=\"logo-image\" src=\"icons/creator-delta-controls.png\" alt=\"\" width=\"128\" height=\"128\" decoding=\"async\">",
  "creator-kmc-controls": "<img class=\"logo-image\" src=\"icons/creator-kmc-controls.png\" alt=\"\" width=\"128\" height=\"128\" decoding=\"async\">",
  "creator-stromquist-control-room": "<img class=\"logo-image\" src=\"icons/creator-stromquist-control-room.png\" alt=\"\" width=\"128\" height=\"128\" decoding=\"async\">",
  "creator-teddy-kenworthy": "<img class=\"logo-image\" src=\"icons/creator-teddy-kenworthy.png\" alt=\"\" width=\"128\" height=\"128\" decoding=\"async\">",
  "creator-honeywell": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><g transform=\"translate(-43.25 -.7) scale(.48)\"><path d=\"M92.249 35.144V4H101.911V17.0565H111.494V4H121.156V35.144H111.494V21.0489H101.911V35.144H92.249Z\" fill=\"#E20100\"/></g></svg>",
  "creator-alvasys-automation": "<img class=\"logo-image\" src=\"icons/creator-alvasys-automation.png\" alt=\"\" width=\"128\" height=\"128\" decoding=\"async\">",
  "creator-ohm-building-automation": "<img class=\"logo-image\" src=\"icons/creator-ohm-building-automation.png\" alt=\"\" width=\"128\" height=\"128\" decoding=\"async\">",
  "protocol-wireless": "<img class=\"logo-image\" src=\"icons/protocol-wireless.png\" alt=\"\" width=\"128\" height=\"128\" decoding=\"async\">",
  "protocol-bacnet": "<img class=\"logo-image\" src=\"icons/protocol-bacnet.png\" alt=\"\" width=\"128\" height=\"128\" decoding=\"async\">",
  "protocol-modbus": "<img class=\"logo-image\" src=\"icons/protocol-modbus.png\" alt=\"\" width=\"192\" height=\"72\" decoding=\"async\">",
  "protocol-lon": "<img class=\"logo-image\" src=\"icons/protocol-lon.png\" alt=\"\" width=\"64\" height=\"64\" decoding=\"async\">",
  "creator-the-things-industries": "<img class=\"logo-image\" src=\"icons/creator-the-things-industries.png\" alt=\"\" width=\"128\" height=\"128\" decoding=\"async\">",
  "creator-milesight-iot": "<img class=\"logo-image\" src=\"icons/creator-milesight-iot.png\" alt=\"\" width=\"128\" height=\"128\" decoding=\"async\">",
  "creator-enless-wireless": "<img class=\"logo-image\" src=\"icons/creator-enless-wireless.png\" alt=\"\" width=\"128\" height=\"128\" decoding=\"async\">",
  "creator-contemporary-controls": "<img class=\"logo-image\" src=\"icons/creator-contemporary-controls.png\" alt=\"\" width=\"128\" height=\"128\" decoding=\"async\">",
  "creator-realpars": "<img class=\"logo-image\" src=\"icons/creator-realpars.png\" alt=\"\" width=\"128\" height=\"128\" decoding=\"async\">",
  "creator-loytec": "<img class=\"logo-image\" src=\"icons/creator-loytec.png\" alt=\"\" width=\"192\" height=\"64\" decoding=\"async\">",
  "creator-lonmark": "<img class=\"logo-image\" src=\"icons/protocol-lon.png\" alt=\"\" width=\"64\" height=\"64\" decoding=\"async\">"
});
export const CREATOR_ICON_KEYS=Object.freeze({
  "OPC Foundation": "protocol-opcua",
  "Saia Burgess Controls": "creator-saia-burgess-controls",
  "ConnectionTimeout": "creator-connectiontimeout",
  "LumenRadio": "creator-lumenradio",
  "Broudy Precision": "creator-broudy-precision",
  "Broudy / Johnson Controls": "creator-broudy-precision",
  "Smart Buildings Academy": "creator-smart-buildings-academy",
  "System Control Tech": "creator-system-control-tech",
  "FX Training Group": "creator-fx-training-group",
  "FX Training Group · Steven Hurst": "creator-fx-training-group",
  "OneSightTV": "creator-onesighttv",
  "Tyrrell Products": "creator-tyrrell-products",
  "Nordicity Training": "creator-nordicity-training",
  "Tony Kelly": "creator-tony-kelly",
  "FMS Integration LLC": "creator-fms-integration",
  "Insight Control System": "creator-insight-control-system",
  "Building Controls & Solutions": "creator-building-controls-solutions",
  "Temperature Control Systems": "creator-temperature-control-systems",
  "Cochrane Tech Services": "creator-cochrane-tech-services",
  "Cochrane Supply & Engineering": "creator-cochrane-supply",
  "Tridium": "creator-tridium",
  "Johnson Controls": "creator-johnson-controls",
  "Distech Controls": "creator-distech-controls",
  "iSMA CONTROLLI": "creator-isma-controlli",
  "ASHRAE RAL": "creator-ashrae",
  "Carrier Commercial HVAC": "creator-carrier",
  "Carrier": "creator-carrier",
  "Schneider Electric": "creator-schneider-electric",
  "Siemens Buildings Product Academy": "creator-siemens",
  "Siemens Knowledge Hub": "creator-siemens",
  "Siemens": "creator-siemens",
  "Trane Commercial Education and Training": "creator-trane",
  "Trane Commercial HVAC North America": "creator-trane",
  "Trane": "creator-trane",
  "Delta Intelligent Building Technologies": "creator-delta-controls",
  "KMC Controls": "creator-kmc-controls",
  "The Control Room · Stromquist & Company": "creator-stromquist-control-room",
  "Stromquist": "creator-stromquist-control-room",
  "Teddy Kenworthy": "creator-teddy-kenworthy",
  "Honeywell": "creator-honeywell",
  "alvasys automation ag": "creator-alvasys-automation",
  "OHM - Building Automation System": "creator-ohm-building-automation",
  "The Things Industries": "creator-the-things-industries",
  "Milesight IoT": "creator-milesight-iot",
  "Enless Wireless": "creator-enless-wireless",
  "Contemporary Controls": "creator-contemporary-controls",
  "RealPars": "creator-realpars",
  "LOYTEC": "creator-loytec",
  "LonMarkVideos": "creator-lonmark"
});
export function resourceIconKey(resource={},creatorIcons={}){if(resource.format==='Reference'||resource.type==='Supporting documentation'||/\.pdf(?:$|[?#])/i.test(String(resource.url||'')))return 'document';return Object.hasOwn(creatorIcons,String(resource.provider||''))?creatorIcons[resource.provider]:'video';}
export function iconMarkup(name){const key=Object.hasOwn(ICON_ART,name)?name:'folder';return `<span class="wb-icon wb-icon-${key}" data-icon="${key}" aria-hidden="true">${ICON_ART[key]}</span>`;}
export const ICON_ASSETS=Object.freeze(Object.fromEntries(Object.entries({
  "icons/creator-saia-burgess-controls.png": {
    "width": 128,
    "height": 128,
    "sha256": "d3bbee13df1bd68131c77c38d877a29f14f6258f60e72e060c8ec9aec8828efd"
  },
  "icons/creator-connectiontimeout.png": {
    "width": 128,
    "height": 128,
    "sha256": "a56564d601075a42e7352b9bffc12bbdbdc070bddc1c238edebecf02e9b55eb9"
  },
  "icons/protocol-lorawan.png": {
    "width": 192,
    "height": 72,
    "sha256": "b1ec315ad39d55c3ccafb5f2827474197e29d3e5289fc9faf54c075d1590f3ab"
  },
  "icons/protocol-opcua.png": {
    "width": 128,
    "height": 128,
    "sha256": "6942af492db4a394578157379681724c0fb28a8a5277bfb652165aac0fdf9c12"
  },
  "icons/protocol-lora.png": {
    "width": 192,
    "height": 72,
    "sha256": "b684f9cc466fd8b26855f84b7d03a3f82feb12bb55414ddd4353e7fae0281535"
  },
  "icons/creator-lumenradio.png": {
    "width": 128,
    "height": 128,
    "sha256": "ba770849b594ef2e24a9f41e3a5a7c9af8abcdfc4690be4e628f83abf5cdb3f5"
  },
  "icons/facility-explorer.png": {
    "width": 720,
    "height": 320,
    "sha256": "08ac021beda41bca9b1a278a260a6debf7a14d34266a8b01434d5cbd53587709"
  },
  "icons/air-handler-1000.webp": {
    "width": 1000,
    "height": 452,
    "sha256": "e932e787cf9cf22ae915c3e888d1771559a3045609afd8c5589d852d8eb0735f",
    "type": "webp",
    "alpha": true
  },
  "icons/air-handler-2000.webp": {
    "width": 2000,
    "height": 905,
    "sha256": "223c78c8d9e9e189fc78824f4599b38ee1f308e44c578c002726c2bdef9d0146",
    "type": "webp",
    "alpha": true
  },
  "icons/air-handler-belt.webp": {
    "width": 328,
    "height": 342,
    "sha256": "0530c2858bbaf9e4af057fbd83206a927080b992d81189c22c0552e5bacb5558",
    "type": "webp"
  },
  "icons/air-handler-dampers-outside.webp": {
    "width": 238,
    "height": 6726,
    "sha256": "1afcae9382d85882aa7201b1e7e145a47743a8eccbd5e5f068c64901e15cabbe",
    "type": "webp",
    "alpha": true
  },
  "icons/air-handler-dampers-relief.webp": {
    "width": 175,
    "height": 3306,
    "sha256": "ce6db91cb7a810968a21a1d1109a1f3d4598ac5c961d2f8e0632b98f465ae038",
    "type": "webp",
    "alpha": true
  },
  "icons/air-handler-dampers-return.webp": {
    "width": 244,
    "height": 2793,
    "sha256": "b3dd5f0e2a89e0217edcbc6b4913a9b2c34d2a9260d2c34e377597ac9355a35b",
    "type": "webp",
    "alpha": true
  },
  "icons/air-handler-filter.webp": {
    "width": 200,
    "height": 443,
    "sha256": "7abbacdd820b9a6308b2f897943d727e1a7cf447b67931581f0f2f701b8ddc72",
    "type": "webp"
  },
  "icons/air-handler-hub-motor.webp": {
    "width": 180,
    "height": 180,
    "sha256": "d53a873f64ea4e1140272ccf61a663f9dd52f5afad2f0a09c70b616f27c2c15c",
    "type": "webp",
    "alpha": true
  },
  "icons/air-handler-hub.webp": {
    "width": 180,
    "height": 180,
    "sha256": "fce2bd30d900cb4f3ed9f9b09919bf8fb91f95cf5bb7609d4889f58160973ea0",
    "type": "webp",
    "alpha": true
  },
  "icons/air-handler-wheel.webp": {
    "width": 209,
    "height": 2025,
    "sha256": "a78a68e56a8cdfdb5328c08eee39070e23be06810b9a28b07d242ab2026baef8",
    "type": "webp"
  },
  "icons/scene-air-handler-a.webp": {
    "width": 640,
    "height": 400,
    "sha256": "addd2d4fa2a7ee5f79d1b703104c7d4ad0d9e4bf379bc5fe6eee90af05a4ed21",
    "type": "webp",
    "alpha": true
  },
  "icons/scene-air-handler-b.webp": {
    "width": 640,
    "height": 400,
    "sha256": "1c81550e3a2f8b7ea815437498edba80860c4ed053d479cecce9586b1f0be35c",
    "type": "webp",
    "alpha": true
  },
  "icons/scene-chilled-water-plant-a.webp": {
    "width": 640,
    "height": 400,
    "sha256": "16dc206482243946bda470fbc28348264aa9ffecf37997ae607a938ff7b76ce6",
    "type": "webp",
    "alpha": true
  },
  "icons/scene-chilled-water-plant-b.webp": {
    "width": 640,
    "height": 400,
    "sha256": "0d27863c4874ab41c37fb490039809c3972faa164b34d8b114b2fabe698a29d9",
    "type": "webp",
    "alpha": true
  },
  "icons/scene-control-loop-a.webp": {
    "width": 640,
    "height": 400,
    "sha256": "46d5369759c6ff3c80e6b43d4ba3414c2fd24991b1659827b49c41c927095046",
    "type": "webp",
    "alpha": true
  },
  "icons/scene-control-loop-b.webp": {
    "width": 640,
    "height": 400,
    "sha256": "b08ac4be4777911b7df487a8fc10fd037160f9d4fc4208935fa246708de64077",
    "type": "webp",
    "alpha": true
  },
  "icons/scene-control-panel-a.webp": {
    "width": 640,
    "height": 400,
    "sha256": "6024e011237b2d23bd031203ac75d34a633890da80b96df32b56d131b6818062",
    "type": "webp",
    "alpha": true
  },
  "icons/scene-control-panel-b.webp": {
    "width": 640,
    "height": 400,
    "sha256": "b4ae4a75a7ba90d87fd4020b834582d0ac1f6caf78829804a2d2c0616c19a4ec",
    "type": "webp",
    "alpha": true
  },
  "icons/scene-inputs-and-outputs-a.webp": {
    "width": 640,
    "height": 400,
    "sha256": "ba9a7c2a20bdc1cfab4f288f58131c2edc4bfd4f4221696479138041ee6c4c03",
    "type": "webp",
    "alpha": true
  },
  "icons/scene-inputs-and-outputs-b.webp": {
    "width": 640,
    "height": 400,
    "sha256": "879f14f7df99a257e641599ea56dc8c6906000201fa878be35963a532bedc902",
    "type": "webp",
    "alpha": true
  },
  "icons/scene-mstp-bus-a.webp": {
    "width": 640,
    "height": 400,
    "sha256": "a08519e585f1dd4dad0ad927f83e0f5feeff85fad39a1062c8ddda6dc500441e",
    "type": "webp",
    "alpha": true
  },
  "icons/scene-mstp-bus-b.webp": {
    "width": 640,
    "height": 400,
    "sha256": "303eae1dff3ed09154311dc88bd44f55b84963337abbb7ce3a7ad2eef0f8caee",
    "type": "webp",
    "alpha": true
  },
  "icons/scene-vav-box-a.webp": {
    "width": 640,
    "height": 400,
    "sha256": "7cd99e3640cdf1fab83513f997c167130df8c656936440b2884dcea0bf3713da",
    "type": "webp",
    "alpha": true
  },
  "icons/scene-vav-box-b.webp": {
    "width": 640,
    "height": 400,
    "sha256": "c59fb2f917a22a56083b5d15e2bdc23cf3eedcf2996d35524674fd7f02528581",
    "type": "webp",
    "alpha": true
  },
  "icons/scene-building-network-a.webp": {
    "width": 640,
    "height": 400,
    "sha256": "97d2472cf478f5c7f7ca6854cef04b01063b70add074c1636cf1ca3acee57907",
    "type": "webp",
    "alpha": true
  },
  "icons/scene-building-network-b.webp": {
    "width": 640,
    "height": 400,
    "sha256": "3179e658690d92a19929540eeb1a8379d0fcb1c825ed47fbf2979dcdcbaace10",
    "type": "webp",
    "alpha": true
  },
  "icons/scene-hot-water-plant-a.webp": {
    "width": 640,
    "height": 400,
    "sha256": "66ed4326a549848f0e29dc7fa16446012bd66eb5aed79c87b50479e8c0a73397",
    "type": "webp",
    "alpha": true
  },
  "icons/scene-hot-water-plant-b.webp": {
    "width": 640,
    "height": 400,
    "sha256": "b86362319d0520290d6813f797e58d029cc52f0dea0a7f4daf7d81af9fb0d051",
    "type": "webp",
    "alpha": true
  },
  "icons/vav-box-1000.webp": {
    "width": 1000,
    "height": 570,
    "sha256": "1deea27c08ac7f9ad86e1e59ccbb20a2f966e9f99acaef1c04486b750a48329f",
    "type": "webp",
    "alpha": true
  },
  "icons/vav-box-2000.webp": {
    "width": 2000,
    "height": 1140,
    "sha256": "ba8ff81e27fa36b7849371e8e23096e73b711388f202366832884325120fe59c",
    "type": "webp",
    "alpha": true
  },
  "icons/vav-box-copier.webp": {
    "width": 255,
    "height": 245,
    "sha256": "e1da06149313cfa0e595435d2aff764e98fbd36c3245f4e9264a93a23e3e22db",
    "type": "webp",
    "alpha": true
  },
  "icons/vav-box-damper.webp": {
    "width": 175,
    "height": 4503,
    "sha256": "935bce1be5f7cfbc9c3ab9246e27cd6ef3f53122b1b21596c7c4d7386713bfa2",
    "type": "webp"
  },
  "icons/vav-box-sun.webp": {
    "width": 1077,
    "height": 515,
    "sha256": "9fa1807ec802d2faeeea1191e9802dd05b68ab12e0e245855fff41d3ccbf2042",
    "type": "webp",
    "alpha": true
  },
  "icons/vav-box-tube.webp": {
    "width": 434,
    "height": 265,
    "sha256": "1395379ee50e04473b3117694e344859decd1fa83ca06f719be6f4a8b570c291",
    "type": "webp",
    "alpha": true
  },
  "icons/water-plant-1000.webp": {
    "width": 1000,
    "height": 570,
    "sha256": "3b1b3793631f22b037da51ac09123368e5b8d523826f141fccb536aa23c26d65",
    "type": "webp",
    "alpha": true
  },
  "icons/water-plant-2000.webp": {
    "width": 2000,
    "height": 1140,
    "sha256": "b23514997d5790578e9cd5609ce53eecc835efe5c4bc1c9f7757221e2c54184f",
    "type": "webp",
    "alpha": true
  },
  "icons/water-plant-supply-fan.webp": {
    "width": 121,
    "height": 1755,
    "sha256": "6fd621f64d14368bef802954a8f9e6e82e0e9523f5e6bb8569698305483cce9a",
    "type": "webp"
  },
  "icons/water-plant-tower-fan.webp": {
    "width": 312,
    "height": 747,
    "sha256": "f4bceda5a84f1c8b1cbe99b7cb3cb93a9e9f0221ae8aa17b8b157517d2a141d7",
    "type": "webp",
    "alpha": true
  },
  "icons/mstp-bus-1000.webp": {
    "width": 1000,
    "height": 555,
    "sha256": "810b12a08f9f00e7db8c08a8628ecacb1468ef6f03ab7f19536c945328825616",
    "type": "webp",
    "alpha": true
  },
  "icons/mstp-bus-2000.webp": {
    "width": 2000,
    "height": 1110,
    "sha256": "56bc1d48b8bf06fcb8aa7b95e5d16220898a0c2e193a7f5d761685d1728dd12d",
    "type": "webp",
    "alpha": true
  },
  "icons/mstp-bus-broken-wire.webp": {
    "width": 157,
    "height": 123,
    "sha256": "e8652d9ff14c29c29bd31db815829183329d346953e16855cd5fe9dae9caaf03",
    "type": "webp"
  },
  "icons/mstp-bus-no-terminator.webp": {
    "width": 96,
    "height": 96,
    "sha256": "9376733d849cb5d1f2f8f87353c33490551e309900e2f335e841c123b68698dd",
    "type": "webp"
  },
  "icons/mstp-bus-same-address.webp": {
    "width": 97,
    "height": 51,
    "sha256": "d8459f80abb7f5a270db1d95ef10d0a21daeaaea0914fb65560a4d3aab470516",
    "type": "webp"
  },
  "icons/mstp-bus-swapped-wires.webp": {
    "width": 99,
    "height": 100,
    "sha256": "7d4a800614457430ab9973ab52b55ff837609dfeeb2024394def2f2deb82dd90",
    "type": "webp"
  },
  "icons/mstp-bus-third-terminator.webp": {
    "width": 99,
    "height": 94,
    "sha256": "9f200fc7ad182506d59689d28ff99beb7576ab97101a8750ae988bddaa651de6",
    "type": "webp"
  },
  "icons/control-loop-1000.webp": {
    "width": 1000,
    "height": 550,
    "sha256": "7e4c1334caee06e0cd6297dc4cb9420de00d0b472877c695f79f60f69d53b15f",
    "type": "webp",
    "alpha": true
  },
  "icons/control-loop-2000.webp": {
    "width": 2000,
    "height": 1100,
    "sha256": "b8b4f3baa2c9424bcd4b875760c58ad1b4336af0ddf20a849b59b9892f94c23e",
    "type": "webp",
    "alpha": true
  },
  "icons/control-loop-valve-body.webp": {
    "width": 227,
    "height": 336,
    "sha256": "a65a3798d14af7178b652b40914ff2b1c53b249ad8633f856c2b95b88f2da5ca",
    "type": "webp"
  },
  "icons/control-loop-valve-plug.webp": {
    "width": 99,
    "height": 4624,
    "sha256": "359a87d518b9ba0fe008d2f036fad66644ba93fda76152b7e4ec8c23d2a14f40",
    "type": "webp",
    "alpha": true
  },
  "icons/io-board-1000.webp": {
    "width": 1000,
    "height": 555,
    "sha256": "bdc11f95c033a4e428372b40cfcb2595bf528b1404ec801052e53d2c36ced08d",
    "type": "webp",
    "alpha": true
  },
  "icons/io-board-2000.webp": {
    "width": 2000,
    "height": 1110,
    "sha256": "8cc627f265616a8d00823a356f027d79d45360e8e8bd21640c90fb98ce475f7e",
    "type": "webp",
    "alpha": true
  },
  "icons/io-board-broken-wire.webp": {
    "width": 160,
    "height": 77,
    "sha256": "35380164fd82d9030c2b274c07f1dec1800783d1cce7ccd02fa9f717a3a296df",
    "type": "webp"
  },
  "icons/io-board-damper.webp": {
    "width": 158,
    "height": 5152,
    "sha256": "b57f64660483a7c8d61b73810b13c3effaaaae16e1dbdf9e37f2fb6d1b1f3c67",
    "type": "webp"
  },
  "icons/io-board-fan.webp": {
    "width": 205,
    "height": 1908,
    "sha256": "d00a57ca1b480cac5f14d09a12a6a5aaa2d4d1a270d07692026d8f74fae3fdec",
    "type": "webp"
  },
  "icons/io-board-jumper.webp": {
    "width": 94,
    "height": 54,
    "sha256": "1ea3b8fdd458e0ce1850d0ff892e20716a07bc36e64f4341904c85d3be2a31ae",
    "type": "webp"
  },
  "icons/io-board-loose-strand.webp": {
    "width": 114,
    "height": 90,
    "sha256": "e8cc69859d36ebeebacb9559c6ef52ce87f0c230fa4fc0bee96317a41e903153",
    "type": "webp"
  },
  "icons/io-board-off-24-vac.webp": {
    "width": 112,
    "height": 125,
    "sha256": "255aa7997fa1f87f3a0582f4e69161610a3193899ee9cd083f22975176db658d",
    "type": "webp"
  },
  "icons/io-board-off-in-1.webp": {
    "width": 113,
    "height": 125,
    "sha256": "7326852221022144406bf72fdfd3e481d863ab12fed807144877fbb3e20afdd0",
    "type": "webp"
  },
  "icons/io-board-off-in-2.webp": {
    "width": 112,
    "height": 123,
    "sha256": "6fc15fcb38affe4598e96ad1e19a7d7576b980a54208c0747e502349135db5b0",
    "type": "webp"
  },
  "icons/io-board-off-in-3.webp": {
    "width": 111,
    "height": 126,
    "sha256": "9e40514139aee87f4c9b38d078e62c3282fa3729248d11d398087bb9dc86f7a3",
    "type": "webp"
  },
  "icons/io-board-off-out-1.webp": {
    "width": 112,
    "height": 127,
    "sha256": "f3426e899d373eb0c4cff252ed7621a14c660899ebfb8f6d9ca0a23f4bbe499e",
    "type": "webp"
  },
  "icons/io-board-off-out-2.webp": {
    "width": 111,
    "height": 127,
    "sha256": "1954dbc26b7ab58d14fc901df7c1ff9b5887094daced0f918b016f471dcec226",
    "type": "webp"
  },
  "icons/io-board-swapped-wires.webp": {
    "width": 109,
    "height": 88,
    "sha256": "df48e250536bab18498a0e10a9ada23938956941e40e6370d6afc7f220173dc2",
    "type": "webp"
  },
  "icons/io-board-touching-wires.webp": {
    "width": 160,
    "height": 77,
    "sha256": "b5d892e94cdcdf9201fe863c0a01a64fd714ef165096d4a51e241bc73e0a4f76",
    "type": "webp"
  },
  "icons/building-network-1000.webp": {
    "width": 1000,
    "height": 538,
    "sha256": "79c2f93b1954d6be707eff0a61e24dbb93a3b7a38ba2991e4ba750fe9b90dc3e",
    "type": "webp",
    "alpha": true
  },
  "icons/building-network-2000.webp": {
    "width": 2000,
    "height": 1075,
    "sha256": "339347da7b94ccaf0d66c71fcb57a4d325412b5df8e04493a769a4e157a2a7f1",
    "type": "webp",
    "alpha": true
  },
  "icons/building-network-laptop-floor-1.webp": {
    "width": 520,
    "height": 430,
    "sha256": "b5fa416d04ee6e58c28777bfec1956f4a904ec235974bbf84c6a806889f714c6",
    "type": "webp",
    "alpha": true
  },
  "icons/building-network-laptop-floor-2.webp": {
    "width": 570,
    "height": 380,
    "sha256": "3bd92e356161c2de330647f949aad226faa7bbec925c00f0faebc930d7ac5bd6",
    "type": "webp"
  },
  "icons/building-network-loose-cable.webp": {
    "width": 166,
    "height": 346,
    "sha256": "f7a6d0fc1ece5119aa698510f5f2b8e3673a08713bdcbdfb0a01f55d4ec120c6",
    "type": "webp"
  },
  "icons/building-network-patch-cable-laptop.webp": {
    "width": 163,
    "height": 168,
    "sha256": "87c08ef9b4ffe0b2b0d75f78f4300df9f5752e79e0f32e71c8929f4aa123bea1",
    "type": "webp"
  },
  "icons/building-network-patch-cable.webp": {
    "width": 163,
    "height": 168,
    "sha256": "7f62b94b4143628b8f376d52a688656630a5f279b6c4513625b2da97f7ee78b8",
    "type": "webp"
  },
  "icons/hot-plant-1000.webp": {
    "width": 1000,
    "height": 565,
    "sha256": "932bf69c2ff6be41dbcb100e03b5f46c424e329dcb282b781a6aeb71f913995e",
    "type": "webp",
    "alpha": true
  },
  "icons/hot-plant-2000.webp": {
    "width": 2000,
    "height": 1130,
    "sha256": "1a67f4bbe212401a877209f1f7a0087cc69b1636e672b9287d57cfcf24ad4b6e",
    "type": "webp",
    "alpha": true
  },
  "icons/hot-plant-snow.webp": {
    "width": 1146,
    "height": 324,
    "sha256": "0d183cdbad45a0a69d0d2120ff632a65cfa3ccd0e240d5fd8414a5be531006ae",
    "type": "webp",
    "alpha": true
  },
  "icons/control-panel-720.webp": {
    "width": 720,
    "height": 744,
    "sha256": "69c31de3b2b7e613fe8ad82574e2d1afb5b3ac26f857263af2dd8afefded1b41",
    "type": "webp",
    "alpha": true
  },
  "icons/control-panel-1440.webp": {
    "width": 1440,
    "height": 1488,
    "sha256": "65022e5d25403eddde47e870e8e068eb52e0a4dbbb39cad10240f255b355661d",
    "type": "webp",
    "alpha": true
  },
  "icons/control-panel-door-720.webp": {
    "width": 720,
    "height": 744,
    "sha256": "4ff4aab430ef01e815537c626a08d95daa46926f4c8f28e07c4b210ad0c5c06d",
    "type": "webp",
    "alpha": true
  },
  "icons/control-panel-door-1440.webp": {
    "width": 1440,
    "height": 1488,
    "sha256": "a920fc23185f7ab110fec430400805c1c27cbbac3d882ee62a3d580104c02da5",
    "type": "webp",
    "alpha": true
  },
  "icons/control-panel-front.webp": {
    "width": 992,
    "height": 1171,
    "sha256": "a83f2c75339a6cae4e5e7df01ad6ff875bfbe8733ae26cb111748caa76bcfd68",
    "type": "webp",
    "alpha": true
  },
  "icons/control-panel-inside.webp": {
    "width": 992,
    "height": 1172,
    "sha256": "f15a71ce8cd7344bab6392cc7c666c5ca75019ffe6cd1f1ad9b5bde1abf24345",
    "type": "webp",
    "alpha": true
  },
  "icons/menu-board.webp": {
    "width": 1000,
    "height": 124,
    "sha256": "274821ad4c1a57b9320a08eab53fdcb2582e3dc4a9a69ee10b118c0af4c1c77b",
    "type": "webp",
    "alpha": false
  },
  "icons/menu-board-lit.webp": {
    "width": 240,
    "height": 124,
    "sha256": "0cbb0e1e3bedc95cac3789a4eca5c8a629ce3ae42a22e86c32ca0f617ae0ba4d",
    "type": "webp",
    "alpha": true
  },
  "icons/folder-building.webp": {
    "width": 288,
    "height": 3072,
    "sha256": "6cf675913ce16f089a8cc5d9066ecf2dedc40127c399498a9e79d6a21c132aba",
    "type": "webp",
    "alpha": true
  },
  "icons/folder-config.webp": {
    "width": 288,
    "height": 3072,
    "sha256": "56baff09616cfeb0d89aafa36eaf272eef64bb488bfca21dae9006c9bb1a235d",
    "type": "webp",
    "alpha": true
  },
  "icons/folder-drivers.webp": {
    "width": 288,
    "height": 3072,
    "sha256": "29dd32a09385f3958a45549a85be1635997cab5aa6df4dc585f19a2bcd8760cd",
    "type": "webp",
    "alpha": true
  },
  "icons/folder-files.webp": {
    "width": 288,
    "height": 3072,
    "sha256": "575c8b94b940165a36031a41b38081d35b1d90ac423810456cfc98092f312953",
    "type": "webp",
    "alpha": true
  },
  "icons/folder-host.webp": {
    "width": 288,
    "height": 3072,
    "sha256": "7328fc1615068f658260038027c134ecd3fc84d1151f9552092b006a45990566",
    "type": "webp",
    "alpha": true
  },
  "icons/folder-labs.webp": {
    "width": 288,
    "height": 3072,
    "sha256": "487245ebddb2b4df314f21dd7858381691738623d7ae8bed0cbdb73d193d3913",
    "type": "webp",
    "alpha": true
  },
  "icons/folder-platform.webp": {
    "width": 288,
    "height": 3072,
    "sha256": "3d78641fcf612a2db388ee3248dcb8c526621611dad8c0afaf766094c65b3f68",
    "type": "webp",
    "alpha": true
  },
  "icons/folder-programming.webp": {
    "width": 288,
    "height": 3072,
    "sha256": "20485eba60acbef4f99322b138f6de75706e324f04dac35eb927bede9252e3bc",
    "type": "webp",
    "alpha": true
  },
  "icons/folder-projects.webp": {
    "width": 288,
    "height": 3072,
    "sha256": "20b3322abdd53ccba98364bddcaeb780bd41c19c2e6ce7bdb30e34444833ffb0",
    "type": "webp",
    "alpha": true
  },
  "icons/folder-services.webp": {
    "width": 288,
    "height": 3072,
    "sha256": "4482712b7a064abea8f9cd2772c8c3b1997089d0373478f5728eebbc7df68119",
    "type": "webp",
    "alpha": true
  },
  "icons/folder-simulators.webp": {
    "width": 288,
    "height": 3072,
    "sha256": "1e82c5c2a15d7d70d66a7c10720aa0556dfb122e49c39f3aed2732cb790e2112",
    "type": "webp",
    "alpha": true
  },
  "icons/folder-standard.webp": {
    "width": 288,
    "height": 3072,
    "sha256": "a21f2378bee2afb2570128eb9973453b24bdd387f48b10bd76a525d638973a64",
    "type": "webp",
    "alpha": true
  },
  "icons/folder-station.webp": {
    "width": 288,
    "height": 3072,
    "sha256": "ea5a73aa26b48bfc4587a6f0b54b624a37b3fde06050d62aca62e7f828170bb4",
    "type": "webp",
    "alpha": true
  },
  "icons/empty-lost.webp": {
    "width": 384,
    "height": 4096,
    "sha256": "fd216c70a66c143e279bd6ed6d9ef13b5f68c999023cb2dcc2d53ca0c205fc88",
    "type": "webp",
    "alpha": true
  },
  "icons/empty-nothing.webp": {
    "width": 384,
    "height": 4096,
    "sha256": "da057ed37acf6287a13d3ec47d20e3f5ca893e37d01ebacef881b58dc159523f",
    "type": "webp",
    "alpha": true
  },
  "icons/empty-saved.webp": {
    "width": 384,
    "height": 4096,
    "sha256": "5d07511b1b6b93c90a979cd5bc5aa6a2c0595688ec683f6e495cd4cb4826d484",
    "type": "webp",
    "alpha": true
  },
  "icons/empty-notes.webp": {
    "width": 384,
    "height": 4096,
    "sha256": "d0625a7ad68943088c696652f8c9d7808e633605ed3ec87d1d24f8524b1fff67",
    "type": "webp",
    "alpha": true
  },
  "icons/control-panel-parts.webp": {
    "width": 1440,
    "height": 1488,
    "sha256": "a3a994efd6722c1dbfb31364033f0bc1faef26600c93715aefc2317831716944",
    "type": "webp",
    "alpha": true
  },
  "icons/niagara-generations.webp": {
    "width": 763,
    "height": 576,
    "sha256": "fdfc556cfd0eb36cc7448dc83be69f898553be0b76aec762d20fd179126dbda3",
    "type": "webp"
  },
  "icons/ec-gfxprogram.png": {
    "width": 600,
    "height": 375,
    "sha256": "aa83f4461b3dfbebceb37f34c2f5f4ee69571dff3dd59d86d9eceedcfc59a67f"
  },
  "icons/creator-broudy-precision.png": {
    "width": 128,
    "height": 128,
    "sha256": "7dc1059d5ef81326a48dcc32a31ac1dea35792e6af660ca6be96f45f8b4f43db"
  },
  "icons/creator-smart-buildings-academy.png": {
    "width": 128,
    "height": 128,
    "sha256": "5a13d5bc399a59435896b2521d7b4049570f4ef77e75ee2fc82db39cd75ea0aa"
  },
  "icons/creator-system-control-tech.png": {
    "width": 128,
    "height": 128,
    "sha256": "d115585422c5ca69b503c77057283c233a7957d508a8e59a9cece3c885405ef3"
  },
  "icons/creator-fx-training-group.png": {
    "width": 128,
    "height": 128,
    "sha256": "f4d815dbad8d0999b4addbec89c8cff0b833bf20b00b5a4eb3d7a1d74a75aee3"
  },
  "icons/creator-onesighttv.png": {
    "width": 128,
    "height": 128,
    "sha256": "9ef0fa0f30a47ebb89c841a213e810d0812b18c089fd1ecf7192cb9eb63f716f"
  },
  "icons/creator-tyrrell-products.png": {
    "width": 128,
    "height": 128,
    "sha256": "2ca12f7fd8e0ddc58e579bdce91d9dbb4e83c5d5f3f4e35c071872684dd8b848"
  },
  "icons/creator-nordicity-training.png": {
    "width": 128,
    "height": 128,
    "sha256": "16891c16ee6b9ba2e2a75b5753a0d75bd4ca872d6a1d6c80299270c69affcf2c"
  },
  "icons/creator-tony-kelly.png": {
    "width": 128,
    "height": 128,
    "sha256": "a02394de838c1b16acf9019cb8940edcbf550d9b41fa1775d04ddeab92d131d8"
  },
  "icons/creator-fms-integration.png": {
    "width": 128,
    "height": 128,
    "sha256": "85f1117fff5bb9c679f7704c412d2aa36a620ded98ca3bdf4331e4de36a6c95a"
  },
  "icons/creator-insight-control-system.png": {
    "width": 128,
    "height": 128,
    "sha256": "e264d274e5b8bf598667c101fd8806c0424108af293620f5dae90031635435f2"
  },
  "icons/creator-building-controls-solutions.png": {
    "width": 128,
    "height": 128,
    "sha256": "271b9c82cf9b45991bb69a70ff419d3ce0a5e7c53634fc98ed185ab678f15d40"
  },
  "icons/creator-temperature-control-systems.png": {
    "width": 128,
    "height": 128,
    "sha256": "a23ca96bbc0310e2f5ebdeaa9b95654409e8fb94013658f911a66fc83e20dc18"
  },
  "icons/creator-cochrane-tech-services.png": {
    "width": 128,
    "height": 128,
    "sha256": "c2b4e4fa95da0a34550faab080fd015f4886bc2a6ed7b15557d4b7feec7d4bec"
  },
  "icons/creator-cochrane-supply.png": {
    "width": 128,
    "height": 128,
    "sha256": "2c68103e5009278b4f341155e8375d3efdbc92e5b62b6b346ae2d25a0115acfb"
  },
  "icons/creator-tridium.png": {
    "width": 128,
    "height": 128,
    "sha256": "8c7b901c63f904ce24fbe00e6965aadc153ef0cb3445548cc8f3d17dc88532b5"
  },
  "icons/creator-johnson-controls.png": {
    "width": 128,
    "height": 128,
    "sha256": "9fea4765d3a4d0de2887a62d6f236ad86ece4dad2a1fb7b77345b71d7fc36f6f"
  },
  "icons/creator-distech-controls.png": {
    "width": 128,
    "height": 128,
    "sha256": "134383b0776c5550bfac4df885184d5d9c4c966a5ccb8ca1fc8d27639bd7ce1f"
  },
  "icons/creator-isma-controlli.png": {
    "width": 128,
    "height": 128,
    "sha256": "b6500a2ba96764971bef5d1eb3ac9f4573312e50bc89712fe52bbb3af3f97ced"
  },
  "icons/creator-ashrae.png": {
    "width": 128,
    "height": 128,
    "sha256": "e7a1355e24593870e9058fd7f90b6c8acc59d4ab4455fb325724ef52de0c81c5"
  },
  "icons/creator-carrier.png": {
    "width": 128,
    "height": 128,
    "sha256": "a25eca84e3fde2e6157254972c729c1baacc2c3d7986bbfd56b49d2dae96205c"
  },
  "icons/creator-automated-logic.png": {
    "width": 128,
    "height": 128,
    "sha256": "55b83bc3abea128c2ceae3941630d92b5ef25ce5de8c699bfc6a70bd6bc60112"
  },
  "icons/creator-schneider-electric.png": {
    "width": 128,
    "height": 128,
    "sha256": "b43cb465bc6e5337a0b414dc1079404bfd60681f55c522978e338bc329227c6c"
  },
  "icons/creator-siemens.png": {
    "width": 128,
    "height": 128,
    "sha256": "e89401197687d998b2f4689b036399df32f7118f0c4d794f134a9835652c1fce"
  },
  "icons/creator-trane.png": {
    "width": 128,
    "height": 128,
    "sha256": "872532639de1a45f65b7e869680ae1bbce95f4b196de1c97579e51cc6bc09596"
  },
  "icons/creator-delta-controls.png": {
    "width": 128,
    "height": 128,
    "sha256": "d3d07b8e3a904ae97f3b9ac5662a2b11f2fbf5afb1c7fc1038692ea33dabae2e"
  },
  "icons/creator-kmc-controls.png": {
    "width": 128,
    "height": 128,
    "sha256": "2ebcf46daa5783f951cf5f824e4d28d3afd2af8f8c6b238ff529e00b717152db"
  },
  "icons/creator-stromquist-control-room.png": {
    "width": 128,
    "height": 128,
    "sha256": "780f55784849f6fea3d60fb385289d076bc8a96fd2a56d2a679851f1396f4f83"
  },
  "icons/creator-teddy-kenworthy.png": {
    "width": 128,
    "height": 128,
    "sha256": "64637290a337e8f137bc516493a822badad6d1c6b62c3e2471059ae55d89c077"
  },
  "icons/creator-alvasys-automation.png": {
    "width": 128,
    "height": 128,
    "sha256": "4c65f2f0b8f7dcf66815d5be4891f49c49c894f59884552d23ef57aace675c59"
  },
  "icons/creator-ohm-building-automation.png": {
    "width": 128,
    "height": 128,
    "sha256": "4cfa03e83ca8177ccdfd38ca93705d9095300b7a704e653c479fab114a16d220"
  },
  "icons/brand-vykon.png": {
    "width": 128,
    "height": 128,
    "sha256": "135357ac92a30b81e7b75ce90c7caf1a294ed2cd5e25cc0b6e221c2e10264828"
  },
  "icons/protocol-wireless.png": {
    "width": 128,
    "height": 128,
    "sha256": "5c609f254203521cc1fc65a7b9897688c4cff71141b09d0fd89664f4dd6d528c"
  },
  "icons/protocol-bacnet.png": {
    "width": 128,
    "height": 128,
    "sha256": "9fa6b0f20337f9e5d76a08b9e88773105b095c98d3ce7068d88ba97242921475"
  },
  "icons/protocol-lon.png": {
    "width": 64,
    "height": 64,
    "sha256": "57e52cd2089326ab97ab07f612970c42dfb2d677377848eeb6e0ccb14ad6f93f"
  },
  "icons/protocol-modbus.png": {
    "width": 192,
    "height": 72,
    "sha256": "6ac0a9b65c729d09ac378d86b0741627500954053fd1c5ee8287f43391c2dd05"
  },
  "icons/creator-the-things-industries.png": {
    "width": 128,
    "height": 128,
    "sha256": "07c88aa72b8771aa388edd9a2c598b44a775addcb648a4da37509795ed604a9f"
  },
  "icons/creator-milesight-iot.png": {
    "width": 128,
    "height": 128,
    "sha256": "cf39bbb7d178f703d0e4a1076dd3567fdb4bc880ffd89d620c47bab3becf2158"
  },
  "icons/creator-enless-wireless.png": {
    "width": 128,
    "height": 128,
    "sha256": "3c7b3c3f20881e099079f8097ddbffa584865b1f8be32e831753d6400b1c1e3e"
  },
  "icons/creator-contemporary-controls.png": {
    "width": 128,
    "height": 128,
    "sha256": "0b529dad5e4366188c82f7da4113680c8f14451afcb04b78a2991ef09fb90c7c"
  },
  "icons/creator-realpars.png": {
    "width": 128,
    "height": 128,
    "sha256": "b70b948b789903a8cb28d1bc21e04dc2a011cb2f02af996e5b7f3086952ae70b"
  },
  "icons/creator-loytec.png": {
    "width": 192,
    "height": 64,
    "sha256": "28ee679a9cf4b159792558e4f80a1faa241801d403b966fa108902d9755d165b"
  },
  "icons/brand-nordomatic.png": {
    "width": 432,
    "height": 80,
    "sha256": "45482e24c609d39385473d0f5355cc128dc5db613a2581e83e0c26399b0493d2"
  },
  "icons/brand-nordomatic-white.png": {
    "width": 432,
    "height": 80,
    "sha256": "6b1e5ca0ee2fa7215346615761981be2eccc7be1aa7c9ab2d20b1feb63e77146"
  }
}).map(([file,metadata])=>[file,Object.freeze(metadata)])));
export function validateIconAsset(file,bytes){
 const approved=ICON_ASSETS[file];
 if(!approved||!Buffer.isBuffer(bytes)||bytes.length<33||bytes.length>(approved.alpha?420000:150000))throw Error('Unapproved icon asset: '+file);
 const pinned=createHash('sha256').update(bytes).digest('hex')===approved.sha256;
 // Edition 6.0: our own renders of the control panel have a transparent background (extended WebP).
 if(approved.alpha){
  const width=1+bytes.readUIntLE(24,3),height=1+bytes.readUIntLE(27,3);
  if(!pinned||bytes.toString('ascii',0,4)!=='RIFF'||bytes.readUInt32LE(4)!==bytes.length-8||bytes.toString('ascii',8,16)!=='WEBPVP8X'||width!==approved.width||height!==approved.height)throw Error('Icon asset differs from the inspected original: '+file);
  return bytes;
 }
 if(approved.type==='webp'){
  const width=bytes.readUInt16LE(26)&0x3fff,height=bytes.readUInt16LE(28)&0x3fff;
  if(!pinned||bytes.toString('ascii',0,4)!=='RIFF'||bytes.readUInt32LE(4)!==bytes.length-8||bytes.toString('ascii',8,16)!=='WEBPVP8 '||bytes.subarray(23,26).toString('hex')!=='9d012a'||width!==approved.width||height!==approved.height)throw Error('Icon asset differs from the inspected original: '+file);
  return bytes;
 }
 if(!pinned||bytes.subarray(0,8).toString('hex')!=='89504e470d0a1a0a'||bytes.toString('ascii',12,16)!=='IHDR'||bytes.readUInt32BE(16)!==approved.width||bytes.readUInt32BE(20)!==approved.height)throw Error('Icon asset differs from the inspected original: '+file);
 return bytes;
}
