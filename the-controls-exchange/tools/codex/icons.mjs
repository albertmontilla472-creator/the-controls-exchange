import {createHash} from 'node:crypto';
// Fixed local artwork: original interface symbols and reviewed identifying logos.
// Manufacturer and creator marks identify subjects/publishers, not endorsement.
// Shared Lucid-style gradients; every page that draws icons includes this once.
export const ICON_DEFS="<svg class=\"icon-defs\" aria-hidden=\"true\" focusable=\"false\" width=\"0\" height=\"0\"><defs><linearGradient id=\"cxl-metal\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#ffffff\"/><stop offset=\".5\" stop-color=\"#e4e7ea\"/><stop offset=\"1\" stop-color=\"#b9bfc5\"/></linearGradient><linearGradient id=\"cxl-steel\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#eef0f2\"/><stop offset=\".5\" stop-color=\"#b8bec4\"/><stop offset=\"1\" stop-color=\"#7f878f\"/></linearGradient><linearGradient id=\"cxl-dark\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#7b838b\"/><stop offset=\".5\" stop-color=\"#4a5157\"/><stop offset=\"1\" stop-color=\"#2a2f34\"/></linearGradient><linearGradient id=\"cxl-gold\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#fff4b8\"/><stop offset=\".5\" stop-color=\"#f4c64e\"/><stop offset=\"1\" stop-color=\"#c8891a\"/></linearGradient><linearGradient id=\"cxl-fox\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#ffd27a\"/><stop offset=\".5\" stop-color=\"#f0962a\"/><stop offset=\"1\" stop-color=\"#bd630f\"/></linearGradient><linearGradient id=\"cxl-blue\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#a8d6ff\"/><stop offset=\".5\" stop-color=\"#3f8ddc\"/><stop offset=\"1\" stop-color=\"#1c5aa7\"/></linearGradient><linearGradient id=\"cxl-screen\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#9cc8f4\"/><stop offset=\".5\" stop-color=\"#3a7cd0\"/><stop offset=\"1\" stop-color=\"#1c4c99\"/></linearGradient><linearGradient id=\"cxl-red\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#ff9a86\"/><stop offset=\".5\" stop-color=\"#e33f2c\"/><stop offset=\"1\" stop-color=\"#a91e12\"/></linearGradient><linearGradient id=\"cxl-cream\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#fffdf0\"/><stop offset=\".5\" stop-color=\"#f8e7b2\"/><stop offset=\"1\" stop-color=\"#e9cd7f\"/></linearGradient><linearGradient id=\"cxl-paper\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#ffffff\"/><stop offset=\".5\" stop-color=\"#f3f4f6\"/><stop offset=\"1\" stop-color=\"#dde0e4\"/></linearGradient><linearGradient id=\"cxl-folder\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#fff0b3\"/><stop offset=\".5\" stop-color=\"#f7cf5c\"/><stop offset=\"1\" stop-color=\"#dca22a\"/></linearGradient><linearGradient id=\"cxl-folderb\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#f6d56b\"/><stop offset=\".5\" stop-color=\"#e5ae33\"/><stop offset=\"1\" stop-color=\"#c78c1c\"/></linearGradient><linearGradient id=\"cxl-green\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#d4f7c4\"/><stop offset=\".5\" stop-color=\"#5cc44f\"/><stop offset=\"1\" stop-color=\"#2c8a2b\"/></linearGradient><linearGradient id=\"cxl-purple\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#ead8fb\"/><stop offset=\".5\" stop-color=\"#a274db\"/><stop offset=\"1\" stop-color=\"#6b40a8\"/></linearGradient><linearGradient id=\"cxl-glass\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#ffffff\"/><stop offset=\".5\" stop-color=\"#eef4fa\"/><stop offset=\"1\" stop-color=\"#c9d7e5\"/></linearGradient><linearGradient id=\"cxl-sky\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#d7efff\"/><stop offset=\".5\" stop-color=\"#9fd2f7\"/><stop offset=\"1\" stop-color=\"#6bb2e6\"/></linearGradient><linearGradient id=\"cxl-chart\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#fde9a0\"/><stop offset=\".5\" stop-color=\"#f2c24c\"/><stop offset=\"1\" stop-color=\"#d39421\"/></linearGradient><linearGradient id=\"cxl-wood\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#c99a63\"/><stop offset=\".5\" stop-color=\"#9a6a36\"/><stop offset=\"1\" stop-color=\"#6f4a22\"/></linearGradient><linearGradient id=\"cxl-orange\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#ffd08a\"/><stop offset=\".5\" stop-color=\"#f59a32\"/><stop offset=\"1\" stop-color=\"#c9650e\"/></linearGradient><linearGradient id=\"cxl-steelh\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"0\"><stop offset=\"0\" stop-color=\"#8a929a\"/><stop offset=\"0.3\" stop-color=\"#f7f9fa\"/><stop offset=\"0.65\" stop-color=\"#bcc3c9\"/><stop offset=\"1\" stop-color=\"#6d757d\"/></linearGradient><linearGradient id=\"cxl-goldh\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"0\"><stop offset=\"0\" stop-color=\"#c88d1c\"/><stop offset=\"0.28\" stop-color=\"#ffeeb0\"/><stop offset=\"0.62\" stop-color=\"#efba42\"/><stop offset=\"1\" stop-color=\"#a96d0c\"/></linearGradient><linearGradient id=\"cxl-case\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#fdfdfc\"/><stop offset=\"0.55\" stop-color=\"#e9ebe8\"/><stop offset=\"1\" stop-color=\"#c6cbc9\"/></linearGradient><linearGradient id=\"cxl-char\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#6d757d\"/><stop offset=\"0.12\" stop-color=\"#454c53\"/><stop offset=\"1\" stop-color=\"#22272b\"/></linearGradient><linearGradient id=\"cxl-lcd\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#2b5f8f\"/><stop offset=\"1\" stop-color=\"#0f2f52\"/></linearGradient><radialGradient id=\"cxl-bgreen\" cx=\".36\" cy=\".3\" r=\".75\"><stop offset=\"0\" stop-color=\"#eaffdf\"/><stop offset=\"0.5\" stop-color=\"#55c647\"/><stop offset=\"1\" stop-color=\"#1c7a1d\"/></radialGradient><radialGradient id=\"cxl-bpurple\" cx=\".36\" cy=\".3\" r=\".75\"><stop offset=\"0\" stop-color=\"#f3e6ff\"/><stop offset=\"0.5\" stop-color=\"#a06fe0\"/><stop offset=\"1\" stop-color=\"#56309a\"/></radialGradient><radialGradient id=\"cxl-borange\" cx=\".36\" cy=\".3\" r=\".75\"><stop offset=\"0\" stop-color=\"#fff0cf\"/><stop offset=\"0.5\" stop-color=\"#f59a32\"/><stop offset=\"1\" stop-color=\"#b1560a\"/></radialGradient><radialGradient id=\"cxl-bblue\" cx=\".36\" cy=\".3\" r=\".75\"><stop offset=\"0\" stop-color=\"#e2f2ff\"/><stop offset=\"0.5\" stop-color=\"#4a97e6\"/><stop offset=\"1\" stop-color=\"#1a55a3\"/></radialGradient><radialGradient id=\"cxl-bred\" cx=\".36\" cy=\".3\" r=\".75\"><stop offset=\"0\" stop-color=\"#ffe0d8\"/><stop offset=\"0.5\" stop-color=\"#e8412e\"/><stop offset=\"1\" stop-color=\"#96170c\"/></radialGradient><radialGradient id=\"cxl-moon\" cx=\".36\" cy=\".3\" r=\".75\"><stop offset=\"0\" stop-color=\"#fffbe0\"/><stop offset=\"0.5\" stop-color=\"#f6cb55\"/><stop offset=\"1\" stop-color=\"#bd7d10\"/></radialGradient></defs></svg>";

export const ICON_ART=Object.freeze({
  "protocol-opcua": "<img class=\"logo-image\" src=\"icons/protocol-opcua.png\" alt=\"\" width=\"128\" height=\"128\" decoding=\"async\">",
  "wall-module": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-119.5\" y=\"-34.5\" width=\"187\" height=\"187\"/></svg>",
  "plc": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-0.5\" y=\"-51.5\" width=\"187\" height=\"187\"/></svg>",
  "creator-saia-burgess-controls": "<img class=\"logo-image\" src=\"icons/creator-saia-burgess-controls.png\" alt=\"\" width=\"128\" height=\"128\" decoding=\"async\">",
  "creator-connectiontimeout": "<img class=\"logo-image\" src=\"icons/creator-connectiontimeout.png\" alt=\"\" width=\"128\" height=\"128\" decoding=\"async\">",
  "protocol-lorawan": "<img class=\"logo-image\" src=\"icons/protocol-lorawan.png\" alt=\"\" width=\"192\" height=\"72\" decoding=\"async\">",
  "protocol-lora": "<img class=\"logo-image\" src=\"icons/protocol-lora.png\" alt=\"\" width=\"192\" height=\"72\" decoding=\"async\">",
  "creator-lumenradio": "<img class=\"logo-image\" src=\"icons/creator-lumenradio.png\" alt=\"\" width=\"128\" height=\"128\" decoding=\"async\">",
  "protocol-communications": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-119.5\" y=\"-51.5\" width=\"187\" height=\"187\"/></svg>",
  "vykon-pro": "<img class=\"logo-image\" src=\"icons/brand-vykon.png\" alt=\"\" width=\"128\" height=\"128\" decoding=\"async\">",
  "folder": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-0.5\" y=\"-17.5\" width=\"187\" height=\"187\"/></svg>",
  "folder-up": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-17.5\" y=\"-17.5\" width=\"187\" height=\"187\"/></svg>",
  "folder-back": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-34.5\" y=\"-17.5\" width=\"187\" height=\"187\"/></svg>",
  "folder-forward": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-51.5\" y=\"-17.5\" width=\"187\" height=\"187\"/></svg>",
  "host": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-0.5\" y=\"-0.5\" width=\"187\" height=\"187\"/></svg>",
  "platform": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-17.5\" y=\"-0.5\" width=\"187\" height=\"187\"/></svg>",
  "station": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-34.5\" y=\"-0.5\" width=\"187\" height=\"187\"/></svg>",
  "config": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-68.5\" y=\"-0.5\" width=\"187\" height=\"187\"/></svg>",
  "services": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-85.5\" y=\"-0.5\" width=\"187\" height=\"187\"/></svg>",
  "drivers": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-102.5\" y=\"-0.5\" width=\"187\" height=\"187\"/></svg>",
  "files": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-170.5\" y=\"-0.5\" width=\"187\" height=\"187\"/></svg>",
  "backup": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-102.5\" y=\"-51.5\" width=\"187\" height=\"187\"/></svg>",
  "document": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-68.5\" y=\"-17.5\" width=\"187\" height=\"187\"/></svg>",
  "history": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-34.5\" y=\"-51.5\" width=\"187\" height=\"187\"/></svg>",
  "alarm": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-17.5\" y=\"-51.5\" width=\"187\" height=\"187\"/></svg>",
  "schedule": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-51.5\" y=\"-51.5\" width=\"187\" height=\"187\"/></svg>",
  "security": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-68.5\" y=\"-51.5\" width=\"187\" height=\"187\"/></svg>",
  "query": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-102.5\" y=\"-17.5\" width=\"187\" height=\"187\"/></svg>",
  "qx-sim": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-0.5\" y=\"-85.5\" width=\"187\" height=\"187\"/></svg>",
  "ppcl-sim": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-102.5\" y=\"-85.5\" width=\"187\" height=\"187\"/></svg>",
  "gfx-sim": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-85.5\" y=\"-85.5\" width=\"187\" height=\"187\"/></svg>",
  "cct-sim": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-68.5\" y=\"-85.5\" width=\"187\" height=\"187\"/></svg>",
  "snap": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-51.5\" y=\"-85.5\" width=\"187\" height=\"187\"/></svg>",
  "kitcontrol": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-34.5\" y=\"-85.5\" width=\"187\" height=\"187\"/></svg>",
  "ebo": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-17.5\" y=\"-85.5\" width=\"187\" height=\"187\"/></svg>",
  "simulator": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-153.5\" y=\"-0.5\" width=\"187\" height=\"187\"/></svg>",
  "program": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-119.5\" y=\"-0.5\" width=\"187\" height=\"187\"/></svg>",
  "route": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-136.5\" y=\"-17.5\" width=\"187\" height=\"187\"/></svg>",
  "news": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-153.5\" y=\"-17.5\" width=\"187\" height=\"187\"/></svg>",
  "release": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-170.5\" y=\"-17.5\" width=\"187\" height=\"187\"/><g transform=\"translate(-.43 0)\"><g class=\"i-hour\"><path d=\"M8 8.7V5.7\" stroke=\"#22272b\" stroke-width=\"1.15\" stroke-linecap=\"round\"/></g><g class=\"i-minute\"><path d=\"M8 8.9V4.7\" stroke=\"#22272b\" stroke-width=\".75\" stroke-linecap=\"round\"/></g><circle cx=\"8\" cy=\"8\" r=\".75\" fill=\"#d52e24\"/></g></svg>",
  "info": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-68.5\" y=\"-34.5\" width=\"187\" height=\"187\"/></svg>",
  "bookmark": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-34.5\" y=\"-34.5\" width=\"187\" height=\"187\"/></svg>",
  "notes": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-51.5\" y=\"-34.5\" width=\"187\" height=\"187\"/></svg>",
  "software": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-17.5\" y=\"-34.5\" width=\"187\" height=\"187\"/></svg>",
  "home": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-51.5\" y=\"-0.5\" width=\"187\" height=\"187\"/></svg>",
  "video": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-85.5\" y=\"-17.5\" width=\"187\" height=\"187\"/></svg>",
  "collection": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-119.5\" y=\"-17.5\" width=\"187\" height=\"187\"/></svg>",
  "graphics": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-153.5\" y=\"-34.5\" width=\"187\" height=\"187\"/></svg>",
  "controller": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-85.5\" y=\"-34.5\" width=\"187\" height=\"187\"/></svg>",
  "bas": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-136.5\" y=\"-0.5\" width=\"187\" height=\"187\"/></svg>",
  "lineup": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-136.5\" y=\"-34.5\" width=\"187\" height=\"187\"/></svg>",
  "optimizer": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><rect x=\"2.8\" y=\".9\" width=\"2\" height=\"2.5\" rx=\".2\" fill=\"url(#cxl-blue)\" stroke=\"#123c72\" stroke-width=\".4\"/><rect x=\"2.8\" y=\"13\" width=\"2\" height=\"2.3\" rx=\".2\" fill=\"url(#cxl-orange)\" stroke=\"#8a470a\" stroke-width=\".4\"/><circle cx=\"3.8\" cy=\"2\" r=\".35\" fill=\"#0d2a50\"/><circle cx=\"3.8\" cy=\"14.2\" r=\".35\" fill=\"#4a2604\"/><rect x=\"5.6\" y=\".9\" width=\"2\" height=\"2.5\" rx=\".2\" fill=\"url(#cxl-blue)\" stroke=\"#123c72\" stroke-width=\".4\"/><rect x=\"5.6\" y=\"13\" width=\"2\" height=\"2.3\" rx=\".2\" fill=\"url(#cxl-orange)\" stroke=\"#8a470a\" stroke-width=\".4\"/><circle cx=\"6.6\" cy=\"2\" r=\".35\" fill=\"#0d2a50\"/><circle cx=\"6.6\" cy=\"14.2\" r=\".35\" fill=\"#4a2604\"/><rect x=\"8.4\" y=\"13\" width=\"2\" height=\"2.3\" rx=\".2\" fill=\"url(#cxl-blue)\" stroke=\"#123c72\" stroke-width=\".4\"/><circle cx=\"9.4\" cy=\"14.2\" r=\".35\" fill=\"#0d2a50\"/><rect x=\"11.2\" y=\"13\" width=\"2\" height=\"2.3\" rx=\".2\" fill=\"url(#cxl-blue)\" stroke=\"#123c72\" stroke-width=\".4\"/><circle cx=\"12.2\" cy=\"14.2\" r=\".35\" fill=\"#0d2a50\"/><rect x=\".9\" y=\"3.1\" width=\"14.2\" height=\"10.2\" rx=\".8\" fill=\"url(#cxl-case)\" stroke=\"#434b52\" stroke-width=\".8\"/><path d=\"M2.2 4h7.2\" stroke=\"#fff\" stroke-width=\".5\" stroke-linecap=\"round\"/><rect x=\"1.7\" y=\"4.7\" width=\"1.5\" height=\"7\" rx=\".3\" fill=\"url(#cxl-red)\" stroke=\"#86190e\" stroke-width=\".4\"/><rect x=\"4.3\" y=\"5.4\" width=\"5\" height=\"3.3\" rx=\".3\" fill=\"url(#cxl-lcd)\" stroke=\"#3b434a\" stroke-width=\".5\"/><path d=\"M5.1 6.5h2M5.1 7.6h3.3\" stroke=\"#8fd0ff\" stroke-width=\".6\" stroke-linecap=\"round\"/><circle cx=\"5\" cy=\"10.9\" r=\".6\" fill=\"url(#cxl-bgreen)\" stroke=\"#1c5f1b\" stroke-width=\".3\" class=\"i-led1\"/><circle cx=\"6.9\" cy=\"10.9\" r=\".6\" fill=\"url(#cxl-borange)\" stroke=\"#8a470a\" stroke-width=\".3\" class=\"i-led2\"/><path d=\"M8.7 10.9h4.6\" stroke=\"#8d959d\" stroke-width=\".6\" stroke-linecap=\"round\"/><path d=\"M10 .7h2v2.1h1.2V.7h2v6.3h-2V4.8H12v2.2h-2z\" fill=\"#fff\" stroke=\"#fff\" stroke-width=\".9\" stroke-linejoin=\"round\"/><path d=\"M10 .7h2v2.1h1.2V.7h2v6.3h-2V4.8H12v2.2h-2z\" fill=\"#e20100\"/></svg>",
  "ciper-10": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><rect x=\"2.8\" y=\".9\" width=\"2\" height=\"2.5\" rx=\".2\" fill=\"url(#cxl-metal)\" stroke=\"#565e66\" stroke-width=\".4\"/><circle cx=\"3.8\" cy=\"2\" r=\".35\" fill=\"#22272b\"/><rect x=\"5.6\" y=\".9\" width=\"2\" height=\"2.5\" rx=\".2\" fill=\"url(#cxl-metal)\" stroke=\"#565e66\" stroke-width=\".4\"/><circle cx=\"6.6\" cy=\"2\" r=\".35\" fill=\"#22272b\"/><rect x=\"2.8\" y=\"13\" width=\"2\" height=\"2.3\" rx=\".2\" fill=\"url(#cxl-metal)\" stroke=\"#565e66\" stroke-width=\".4\"/><circle cx=\"3.8\" cy=\"14.2\" r=\".35\" fill=\"#22272b\"/><rect x=\"5.6\" y=\"13\" width=\"2\" height=\"2.3\" rx=\".2\" fill=\"url(#cxl-metal)\" stroke=\"#565e66\" stroke-width=\".4\"/><circle cx=\"6.6\" cy=\"14.2\" r=\".35\" fill=\"#22272b\"/><rect x=\"8.4\" y=\"13\" width=\"2\" height=\"2.3\" rx=\".2\" fill=\"url(#cxl-metal)\" stroke=\"#565e66\" stroke-width=\".4\"/><circle cx=\"9.4\" cy=\"14.2\" r=\".35\" fill=\"#22272b\"/><rect x=\"11.2\" y=\"13\" width=\"2\" height=\"2.3\" rx=\".2\" fill=\"url(#cxl-metal)\" stroke=\"#565e66\" stroke-width=\".4\"/><circle cx=\"12.2\" cy=\"14.2\" r=\".35\" fill=\"#22272b\"/><rect x=\".9\" y=\"3.1\" width=\"14.2\" height=\"10.2\" rx=\".8\" fill=\"url(#cxl-case)\" stroke=\"#434b52\" stroke-width=\".8\"/><path d=\"M2.2 4h7.2\" stroke=\"#fff\" stroke-width=\".5\" stroke-linecap=\"round\"/><rect x=\"1.7\" y=\"4.7\" width=\"1.2\" height=\"7\" rx=\".3\" fill=\"url(#cxl-red)\" stroke=\"#86190e\" stroke-width=\".4\"/><path transform=\"translate(4.4 7.6) scale(0.82)\" d=\"M.6 1.1 1.9 0V5.4\" stroke=\"#2f4657\" stroke-width=\"1.52\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path transform=\"translate(7.9 7.6) scale(0.82)\" d=\"M1.7 0C.5 0 0 1.2 0 2.7S.5 5.4 1.7 5.4 3.4 4.2 3.4 2.7 2.9 0 1.7 0z\" stroke=\"#2f4657\" stroke-width=\"1.52\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"13.5\" cy=\"8.6\" r=\".6\" fill=\"#4fdc48\" stroke=\"#17651a\" stroke-width=\".25\" class=\"i-led1\"/><circle cx=\"13.5\" cy=\"11.2\" r=\".6\" fill=\"#ffc533\" stroke=\"#8a6005\" stroke-width=\".25\" class=\"i-led2\"/><path d=\"M10 .7h2v2.1h1.2V.7h2v6.3h-2V4.8H12v2.2h-2z\" fill=\"#fff\" stroke=\"#fff\" stroke-width=\".9\" stroke-linejoin=\"round\"/><path d=\"M10 .7h2v2.1h1.2V.7h2v6.3h-2V4.8H12v2.2h-2z\" fill=\"#e20100\"/></svg>",
  "ciper-30": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><rect x=\"2.8\" y=\".9\" width=\"2\" height=\"2.5\" rx=\".2\" fill=\"url(#cxl-metal)\" stroke=\"#565e66\" stroke-width=\".4\"/><circle cx=\"3.8\" cy=\"2\" r=\".35\" fill=\"#22272b\"/><rect x=\"5.6\" y=\".9\" width=\"2\" height=\"2.5\" rx=\".2\" fill=\"url(#cxl-metal)\" stroke=\"#565e66\" stroke-width=\".4\"/><circle cx=\"6.6\" cy=\"2\" r=\".35\" fill=\"#22272b\"/><rect x=\"2.8\" y=\"13\" width=\"2\" height=\"2.3\" rx=\".2\" fill=\"url(#cxl-metal)\" stroke=\"#565e66\" stroke-width=\".4\"/><circle cx=\"3.8\" cy=\"14.2\" r=\".35\" fill=\"#22272b\"/><rect x=\"5.6\" y=\"13\" width=\"2\" height=\"2.3\" rx=\".2\" fill=\"url(#cxl-metal)\" stroke=\"#565e66\" stroke-width=\".4\"/><circle cx=\"6.6\" cy=\"14.2\" r=\".35\" fill=\"#22272b\"/><rect x=\"8.4\" y=\"13\" width=\"2\" height=\"2.3\" rx=\".2\" fill=\"url(#cxl-metal)\" stroke=\"#565e66\" stroke-width=\".4\"/><circle cx=\"9.4\" cy=\"14.2\" r=\".35\" fill=\"#22272b\"/><rect x=\"11.2\" y=\"13\" width=\"2\" height=\"2.3\" rx=\".2\" fill=\"url(#cxl-metal)\" stroke=\"#565e66\" stroke-width=\".4\"/><circle cx=\"12.2\" cy=\"14.2\" r=\".35\" fill=\"#22272b\"/><rect x=\".9\" y=\"3.1\" width=\"14.2\" height=\"10.2\" rx=\".8\" fill=\"url(#cxl-case)\" stroke=\"#434b52\" stroke-width=\".8\"/><path d=\"M2.2 4h7.2\" stroke=\"#fff\" stroke-width=\".5\" stroke-linecap=\"round\"/><rect x=\"1.7\" y=\"4.7\" width=\"1.2\" height=\"7\" rx=\".3\" fill=\"url(#cxl-red)\" stroke=\"#86190e\" stroke-width=\".4\"/><path transform=\"translate(4.3 7.6) scale(0.82)\" d=\"M.2.9C.5.3 1 0 1.7 0 2.6 0 3.2.5 3.2 1.3S2.6 2.5 1.6 2.5C2.7 2.5 3.4 3 3.4 3.9S2.7 5.4 1.7 5.4C.9 5.4.3 5 0 4.4\" stroke=\"#2f4657\" stroke-width=\"1.52\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path transform=\"translate(8.4 7.6) scale(0.82)\" d=\"M1.7 0C.5 0 0 1.2 0 2.7S.5 5.4 1.7 5.4 3.4 4.2 3.4 2.7 2.9 0 1.7 0z\" stroke=\"#2f4657\" stroke-width=\"1.52\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"13.5\" cy=\"8.6\" r=\".6\" fill=\"#4fdc48\" stroke=\"#17651a\" stroke-width=\".25\" class=\"i-led1\"/><circle cx=\"13.5\" cy=\"11.2\" r=\".6\" fill=\"#ffc533\" stroke=\"#8a6005\" stroke-width=\".25\" class=\"i-led2\"/><path d=\"M10 .7h2v2.1h1.2V.7h2v6.3h-2V4.8H12v2.2h-2z\" fill=\"#fff\" stroke=\"#fff\" stroke-width=\".9\" stroke-linejoin=\"round\"/><path d=\"M10 .7h2v2.1h1.2V.7h2v6.3h-2V4.8H12v2.2h-2z\" fill=\"#e20100\"/></svg>",
  "ciper-50": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><rect x=\"2.8\" y=\".9\" width=\"2\" height=\"2.5\" rx=\".2\" fill=\"url(#cxl-metal)\" stroke=\"#565e66\" stroke-width=\".4\"/><circle cx=\"3.8\" cy=\"2\" r=\".35\" fill=\"#22272b\"/><rect x=\"5.6\" y=\".9\" width=\"2\" height=\"2.5\" rx=\".2\" fill=\"url(#cxl-metal)\" stroke=\"#565e66\" stroke-width=\".4\"/><circle cx=\"6.6\" cy=\"2\" r=\".35\" fill=\"#22272b\"/><rect x=\"2.8\" y=\"13\" width=\"2\" height=\"2.3\" rx=\".2\" fill=\"url(#cxl-metal)\" stroke=\"#565e66\" stroke-width=\".4\"/><circle cx=\"3.8\" cy=\"14.2\" r=\".35\" fill=\"#22272b\"/><rect x=\"5.6\" y=\"13\" width=\"2\" height=\"2.3\" rx=\".2\" fill=\"url(#cxl-metal)\" stroke=\"#565e66\" stroke-width=\".4\"/><circle cx=\"6.6\" cy=\"14.2\" r=\".35\" fill=\"#22272b\"/><rect x=\"8.4\" y=\"13\" width=\"2\" height=\"2.3\" rx=\".2\" fill=\"url(#cxl-metal)\" stroke=\"#565e66\" stroke-width=\".4\"/><circle cx=\"9.4\" cy=\"14.2\" r=\".35\" fill=\"#22272b\"/><rect x=\"11.2\" y=\"13\" width=\"2\" height=\"2.3\" rx=\".2\" fill=\"url(#cxl-metal)\" stroke=\"#565e66\" stroke-width=\".4\"/><circle cx=\"12.2\" cy=\"14.2\" r=\".35\" fill=\"#22272b\"/><rect x=\".9\" y=\"3.1\" width=\"14.2\" height=\"10.2\" rx=\".8\" fill=\"url(#cxl-steel)\" stroke=\"#343b41\" stroke-width=\".8\"/><path d=\"M2.2 4h7.2\" stroke=\"#fff\" stroke-width=\".5\" stroke-linecap=\"round\"/><rect x=\"1.7\" y=\"4.7\" width=\"1.2\" height=\"7\" rx=\".3\" fill=\"url(#cxl-red)\" stroke=\"#86190e\" stroke-width=\".4\"/><path transform=\"translate(4.3 7.6) scale(0.82)\" d=\"M3.1 0H.6L.3 2.5C.7 2.2 1.2 2 1.7 2 2.7 2 3.4 2.7 3.4 3.7S2.7 5.4 1.7 5.4C.9 5.4.3 5 0 4.4\" stroke=\"#182b39\" stroke-width=\"1.52\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path transform=\"translate(8.4 7.6) scale(0.82)\" d=\"M1.7 0C.5 0 0 1.2 0 2.7S.5 5.4 1.7 5.4 3.4 4.2 3.4 2.7 2.9 0 1.7 0z\" stroke=\"#182b39\" stroke-width=\"1.52\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"13.5\" cy=\"8.6\" r=\".6\" fill=\"#4fdc48\" stroke=\"#17651a\" stroke-width=\".25\" class=\"i-led1\"/><circle cx=\"13.5\" cy=\"11.2\" r=\".6\" fill=\"#ffc533\" stroke=\"#8a6005\" stroke-width=\".25\" class=\"i-led2\"/><path d=\"M10 .7h2v2.1h1.2V.7h2v6.3h-2V4.8H12v2.2h-2z\" fill=\"#fff\" stroke=\"#fff\" stroke-width=\".9\" stroke-linejoin=\"round\"/><path d=\"M10 .7h2v2.1h1.2V.7h2v6.3h-2V4.8H12v2.2h-2z\" fill=\"#e20100\"/></svg>",
  "cct": "<img class=\"logo-image\" src=\"icons/creator-johnson-controls.png\" alt=\"\" width=\"128\" height=\"128\" decoding=\"async\">",
  "engineering": "<img class=\"logo-image\" src=\"icons/creator-distech-controls.png\" alt=\"\" width=\"128\" height=\"128\" decoding=\"async\">",
  "eclypse": "<img class=\"logo-image\" src=\"icons/creator-distech-controls.png\" alt=\"\" width=\"128\" height=\"128\" decoding=\"async\">",
  "points": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-102.5\" y=\"-34.5\" width=\"187\" height=\"187\"/></svg>",
  "honeywell": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><g transform=\"translate(-43.25 -.7) scale(.48)\"><path d=\"M92.249 35.144V4H101.911V17.0565H111.494V4H121.156V35.144H111.494V21.0489H101.911V35.144H92.249Z\" fill=\"#E20100\"/></g></svg>",
  "irm-sim": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-170.5\" y=\"-68.5\" width=\"187\" height=\"187\"/></svg>",
  "prog-wires": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-51.5\" y=\"-68.5\" width=\"187\" height=\"187\"/></svg>",
  "prog-braces": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-68.5\" y=\"-68.5\" width=\"187\" height=\"187\"/></svg>",
  "prog-blocks": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-85.5\" y=\"-68.5\" width=\"187\" height=\"187\"/></svg>",
  "prog-gate": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-102.5\" y=\"-68.5\" width=\"187\" height=\"187\"/></svg>",
  "prog-states": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-119.5\" y=\"-68.5\" width=\"187\" height=\"187\"/></svg>",
  "prog-loop": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-136.5\" y=\"-68.5\" width=\"187\" height=\"187\"/></svg>",
  "prog-terminal": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-153.5\" y=\"-68.5\" width=\"187\" height=\"187\"/></svg>",
  "wiring": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-136.5\" y=\"-51.5\" width=\"187\" height=\"187\"/></svg>",
  "wire-drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-153.5\" y=\"-85.5\" width=\"187\" height=\"187\"/></svg>",
  "wire-power": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-170.5\" y=\"-85.5\" width=\"187\" height=\"187\"/></svg>",
  "wire-relay": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-0.5\" y=\"-102.5\" width=\"187\" height=\"187\"/></svg>",
  "wire-sensor": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-17.5\" y=\"-102.5\" width=\"187\" height=\"187\"/></svg>",
  "wire-actuator": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-34.5\" y=\"-102.5\" width=\"187\" height=\"187\"/></svg>",
  "wire-ground": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-51.5\" y=\"-102.5\" width=\"187\" height=\"187\"/></svg>",
  "wire-bus": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-68.5\" y=\"-102.5\" width=\"187\" height=\"187\"/></svg>",
  "wire-meter": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-85.5\" y=\"-102.5\" width=\"187\" height=\"187\"/></svg>",
  "cloud-suite": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-51.5\" y=\"-153.5\" width=\"187\" height=\"187\"/></svg>",
  "cloud-portal": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-68.5\" y=\"-153.5\" width=\"187\" height=\"187\"/></svg>",
  "cloud-data": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-85.5\" y=\"-153.5\" width=\"187\" height=\"187\"/></svg>",
  "cloud-recover": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-102.5\" y=\"-153.5\" width=\"187\" height=\"187\"/></svg>",
  "cloud-remote": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-119.5\" y=\"-153.5\" width=\"187\" height=\"187\"/></svg>",
  "analytics": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-85.5\" y=\"-51.5\" width=\"187\" height=\"187\"/></svg>",
  "badge": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-136.5\" y=\"-153.5\" width=\"187\" height=\"187\"/></svg>",
  "container": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-153.5\" y=\"-153.5\" width=\"187\" height=\"187\"/></svg>",
  "field-calc": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-170.5\" y=\"-153.5\" width=\"187\" height=\"187\"/></svg>",
  "bas-words": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-0.5\" y=\"-170.5\" width=\"187\" height=\"187\"/></svg>",
  "trend-patterns": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-17.5\" y=\"-170.5\" width=\"187\" height=\"187\"/></svg>",
  "wiring-diagrams": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-34.5\" y=\"-170.5\" width=\"187\" height=\"187\"/></svg>",
  "points-list": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-51.5\" y=\"-170.5\" width=\"187\" height=\"187\"/></svg>",
  "brand-translator": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-85.5\" y=\"-170.5\" width=\"187\" height=\"187\"/></svg>",
  "command-rack": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-102.5\" y=\"-170.5\" width=\"187\" height=\"187\"/></svg>",
  "rooftop-unit": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-136.5\" y=\"-170.5\" width=\"187\" height=\"187\"/></svg>",
  "sequence-reader": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-119.5\" y=\"-170.5\" width=\"187\" height=\"187\"/></svg>",
  "troubleshooting": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-68.5\" y=\"-170.5\" width=\"187\" height=\"187\"/></svg>",
  "fan-coil": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-170.5\" y=\"-34.5\" width=\"187\" height=\"187\"/></svg>",
  "sequence": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-153.5\" y=\"-51.5\" width=\"187\" height=\"187\"/></svg>",
  "seq-zone": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-102.5\" y=\"-102.5\" width=\"187\" height=\"187\"/></svg>",
  "seq-ahu": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-119.5\" y=\"-102.5\" width=\"187\" height=\"187\"/></svg>",
  "seq-econ": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-136.5\" y=\"-102.5\" width=\"187\" height=\"187\"/></svg>",
  "seq-reset": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-153.5\" y=\"-102.5\" width=\"187\" height=\"187\"/></svg>",
  "seq-chiller": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-170.5\" y=\"-102.5\" width=\"187\" height=\"187\"/></svg>",
  "seq-boiler": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-0.5\" y=\"-119.5\" width=\"187\" height=\"187\"/></svg>",
  "seq-schedule": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-17.5\" y=\"-119.5\" width=\"187\" height=\"187\"/></svg>",
  "seq-library": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-34.5\" y=\"-119.5\" width=\"187\" height=\"187\"/></svg>",
  "seq-trend": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-51.5\" y=\"-119.5\" width=\"187\" height=\"187\"/></svg>",
  "network": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-170.5\" y=\"-51.5\" width=\"187\" height=\"187\"/></svg>",
  "net-ip": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-68.5\" y=\"-119.5\" width=\"187\" height=\"187\"/></svg>",
  "net-hub": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-85.5\" y=\"-119.5\" width=\"187\" height=\"187\"/></svg>",
  "net-wall": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-102.5\" y=\"-119.5\" width=\"187\" height=\"187\"/></svg>",
  "net-cert": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-119.5\" y=\"-119.5\" width=\"187\" height=\"187\"/></svg>",
  "net-login": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-136.5\" y=\"-119.5\" width=\"187\" height=\"187\"/></svg>",
  "net-remote": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-153.5\" y=\"-119.5\" width=\"187\" height=\"187\"/></svg>",
  "net-server": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-170.5\" y=\"-119.5\" width=\"187\" height=\"187\"/></svg>",
  "net-tester": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-0.5\" y=\"-136.5\" width=\"187\" height=\"187\"/></svg>",
  "project": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-0.5\" y=\"-68.5\" width=\"187\" height=\"187\"/></svg>",
  "prj-plans": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-17.5\" y=\"-136.5\" width=\"187\" height=\"187\"/></svg>",
  "prj-tag": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-34.5\" y=\"-136.5\" width=\"187\" height=\"187\"/></svg>",
  "prj-calc": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-51.5\" y=\"-136.5\" width=\"187\" height=\"187\"/></svg>",
  "prj-gantt": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-68.5\" y=\"-136.5\" width=\"187\" height=\"187\"/></svg>",
  "prj-check": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-85.5\" y=\"-136.5\" width=\"187\" height=\"187\"/></svg>",
  "prj-tools": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-102.5\" y=\"-136.5\" width=\"187\" height=\"187\"/></svg>",
  "prj-beacon": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-119.5\" y=\"-136.5\" width=\"187\" height=\"187\"/></svg>",
  "prj-meter": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-136.5\" y=\"-136.5\" width=\"187\" height=\"187\"/></svg>",
  "prj-cap": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-153.5\" y=\"-136.5\" width=\"187\" height=\"187\"/></svg>",
  "lab": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-17.5\" y=\"-68.5\" width=\"187\" height=\"187\"/></svg>",
  "lab-board": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-170.5\" y=\"-136.5\" width=\"187\" height=\"187\"/></svg>",
  "lab-switch": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-0.5\" y=\"-153.5\" width=\"187\" height=\"187\"/></svg>",
  "lab-crimp": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-17.5\" y=\"-153.5\" width=\"187\" height=\"187\"/></svg>",
  "lab-gate": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-34.5\" y=\"-153.5\" width=\"187\" height=\"187\"/></svg>",
  "scene3d": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-34.5\" y=\"-68.5\" width=\"187\" height=\"187\"/></svg>",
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
// Edition 6.67: a page with a few of the small 3D icons loads them one by one (about 2 KB each) and not the whole sheet (150 KB).
// data-n is the place in the sheet, which the script for the movement needs. Home has them all and keeps the sheet.
const SHEET=/<image href="icons\/nav-icons\.webp" x="(-[\d.]+)" y="(-[\d.]+)" width="187" height="187"\/>/g,placeOf=(x,y)=>Math.floor(-x/17)+11*Math.floor(-y/17);
export function singleIcons(file,html){
 const names={};for(const [name,art]of Object.entries(ICON_ART))for(const m of art.matchAll(SHEET)){const n=placeOf(m[1],m[2]);if(!names[n]||!ICON_ASSETS['icons/icon-'+names[n]+'.webp'])names[n]=name;}
 const parts=html.split(/(<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>)/);if(parts.some((part,i)=>part.startsWith('<script')&&part.includes('icons/nav-icons.webp')))return html;
 return parts.map((part,i)=>i%2?part:part.replace(SHEET,(all,x,y)=>{const n=placeOf(x,y),one='icons/icon-'+names[n]+'.webp';if(!ICON_ASSETS[one])throw Error(file+' needs '+one+', see site-guide 7aa');return `<image href="${one}" width="16" height="16" data-n="${n}"/>`;})).join('');
}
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
  "icons/scene-control-panel-a.webp": {
    "width": 640,
    "height": 400,
    "sha256": "1059db4b1c64f5f103b565660e07f4657a13fa2e18ccbee22d8cdebc6ee303ea",
    "type": "webp",
    "alpha": true
  },
  "icons/scene-control-panel-b.webp": {
    "width": 640,
    "height": 400,
    "sha256": "6f3512dfe92b44a0a93941f3f0cd707762f0815714a75123e00d9355c0fb549f",
    "type": "webp",
    "alpha": true
  },
  "icons/control-panel-door-720.webp": {
    "width": 720,
    "height": 744,
    "sha256": "717342baecf06b37a652a9bd3d2cb59c6da8ae822f36b8c05b8534107d60d66f",
    "type": "webp",
    "alpha": true
  },
  "icons/control-panel-door-1440.webp": {
    "width": 1440,
    "height": 1488,
    "sha256": "bf405484814454e0c9e7e93a3f9e088195479cf19f8ccc3c924e3545e29ba2b3",
    "type": "webp",
    "alpha": true
  },
  "icons/control-panel-front.webp": {
    "width": 992,
    "height": 1171,
    "sha256": "73b0665b5f715817ec73f75dfe7c64cfb5ac710b9ea187d9af3028a6efe9b3a6",
    "type": "webp",
    "alpha": true
  },
  "icons/control-panel-inside.webp": {
    "width": 992,
    "height": 1172,
    "sha256": "bcbd1839e8a8a605cd736754e04f6cbc265b4f100cc55272ebc5ab0f392ce17f",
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
  "icons/air-handler-belt.webp": {
    "width": 283,
    "height": 324,
    "sha256": "42943101b630f1c71eeadbb16c901cdd8ba926eed66d70b3cf733d29583e4893",
    "type": "webp",
    "alpha": false
  },
  "icons/air-handler-hub-motor.webp": {
    "width": 200,
    "height": 200,
    "sha256": "b98a2dc91e0a955c6c38aa025d0506c83b20be8a344ab41ae89608fe69b16301",
    "type": "webp",
    "alpha": true
  },
  "icons/air-handler-hub.webp": {
    "width": 200,
    "height": 200,
    "sha256": "c7b2139d2362139374f2afc1aacd2ab1123f2da2cf9255848fca5aa1504dcfe0",
    "type": "webp",
    "alpha": true
  },
  "icons/air-handler-wheel.webp": {
    "width": 143,
    "height": 1395,
    "sha256": "36a8a43362322b82fe718a6e5d28b6df67124a6ba46d96d5c9caad0f6e236a4c",
    "type": "webp",
    "alpha": false
  },
  "icons/water-plant-tower-fan.webp": {
    "width": 413,
    "height": 765,
    "sha256": "e9fb0753b0347b38cf70a5dc6a5849c1bff70f88dd99fdf5a520e81e7ec92e44",
    "type": "webp",
    "alpha": true
  },
  "icons/vav-box-damper.webp": {
    "width": 170,
    "height": 3154,
    "sha256": "ee430e524676d899400d841f42e7d13ebeb80690b344229167c48c9d90abaaf3",
    "type": "webp",
    "alpha": false
  },
  "icons/vav-box-tube.webp": {
    "width": 437,
    "height": 171,
    "sha256": "b35aa9dd6b23667ef23c12e8416633cf6ed42b446cecd98e9a9b099b8d75bfa1",
    "type": "webp",
    "alpha": true
  },
  "icons/control-loop-plug-large.webp": {
    "width": 198,
    "height": 8048,
    "sha256": "da6d58940e33ff1a9909da3415c615dd02875040344fede3d5222bedc004285e",
    "type": "webp",
    "alpha": true
  },
  "icons/control-loop-plug.webp": {
    "width": 149,
    "height": 6528,
    "sha256": "f534a4ecf0cabadf4141cdae5f7a71f058819e90a5d5cb2188d56362e5acf302",
    "type": "webp",
    "alpha": true
  },
  "icons/control-loop-valve-large-cut.webp": {
    "width": 500,
    "height": 665,
    "sha256": "f21260df70eefd60857a1f03e727a325c282780141c99030a285eaaef1ba920a",
    "type": "webp",
    "alpha": true
  },
  "icons/control-loop-valve-large.webp": {
    "width": 500,
    "height": 665,
    "sha256": "511064763c360a2787bc716e82f8aadd8bf8baaba6357e47668c025e83434af9",
    "type": "webp",
    "alpha": true
  },
  "icons/mstp-bus-close.webp": {
    "width": 512,
    "height": 3280,
    "sha256": "b29d2190b5377f10958265552eb36210c08c506bad5776b9f525544d3f9f8582",
    "type": "webp",
    "alpha": false
  },
  "icons/io-board-broken-wire.webp": {
    "width": 132,
    "height": 59,
    "sha256": "cea826d1f1dbfbfef320bf11d964fb113883aae30b1d0a7a12e9d5c7b4ac05f3",
    "type": "webp",
    "alpha": true
  },
  "icons/io-board-close.webp": {
    "width": 512,
    "height": 6232,
    "sha256": "1d32a3454b87dac9e21eb37d76faa168a8bb2421e29b8fc36964e1a1130939ff",
    "type": "webp",
    "alpha": false
  },
  "icons/io-board-damper.webp": {
    "width": 280,
    "height": 3648,
    "sha256": "767ce8e0c0e25f7cad8ec9ae27249831743b8ad40eaa1b5f547b37c155cbf599",
    "type": "webp",
    "alpha": true
  },
  "icons/io-board-fan.webp": {
    "width": 200,
    "height": 1818,
    "sha256": "0aa75f702c1a3f41ee97321f62e996b8bcb3c8e1e0b74ced58eeaaaa2db0c53d",
    "type": "webp",
    "alpha": true
  },
  "icons/io-board-jumper.webp": {
    "width": 50,
    "height": 29,
    "sha256": "775bacbb963fe73db48f6625b0fe6a44b0ad6289ec72931dd214ff5281344f38",
    "type": "webp",
    "alpha": true
  },
  "icons/io-board-loose-strand.webp": {
    "width": 45,
    "height": 45,
    "sha256": "f0f21f77327771e296c41b3205a980a3f1180c1151cc8317b1801c1c414e5e07",
    "type": "webp",
    "alpha": true
  },
  "icons/io-board-off-24-vac.webp": {
    "width": 31,
    "height": 57,
    "sha256": "fca155d773152f13cfc446b407b7fa60ec13374a30ae2b1a5cdf78646c05a2f8",
    "type": "webp",
    "alpha": true
  },
  "icons/io-board-off-in-1.webp": {
    "width": 49,
    "height": 73,
    "sha256": "190634cf56f1faca5246add418ec4131f0d7c67f156a19f233f298bcff1bd17d",
    "type": "webp",
    "alpha": true
  },
  "icons/io-board-off-in-2.webp": {
    "width": 37,
    "height": 56,
    "sha256": "13cf9316fd9294a22697d5447d2ae2fb34331e023ed596db2840ccde33c7130c",
    "type": "webp",
    "alpha": true
  },
  "icons/io-board-off-in-3.webp": {
    "width": 47,
    "height": 73,
    "sha256": "527e30fd59dbc0ddd492842d643e85baa3463e416d1bafa577861be51a4ad71b",
    "type": "webp",
    "alpha": true
  },
  "icons/io-board-off-out-1.webp": {
    "width": 79,
    "height": 83,
    "sha256": "7011b9c1a4d1b2724f62d2ed638d45a2ae0ded5d6a55eaf46ffc39d874068f13",
    "type": "webp",
    "alpha": true
  },
  "icons/io-board-off-out-2.webp": {
    "width": 68,
    "height": 60,
    "sha256": "eec1d2ee3ff7630c89b4872091b991f81484cbc66804df47df478ad3bd51e1f8",
    "type": "webp",
    "alpha": true
  },
  "icons/io-board-swapped-wires.webp": {
    "width": 66,
    "height": 87,
    "sha256": "f1c0137607a10e522fc907821926e78158bc6a2b2406a6050d543efd92aea2e1",
    "type": "webp",
    "alpha": true
  },
  "icons/io-board-touching-wires.webp": {
    "width": 132,
    "height": 58,
    "sha256": "daa46c8516993d2116bffb3b8f2dac97cc63e9c4abc08c506b120e6e9d975bb3",
    "type": "webp",
    "alpha": true
  },
  "icons/calendar-pad.webp": {
    "width": 624,
    "height": 174,
    "sha256": "fc3ab340afe8fc766c07223e0d03c169ce5450fd397ce47ce84c23875417ab99",
    "type": "webp",
    "alpha": true
  },
  "icons/air-handler-1000.webp": {
    "width": 1000,
    "height": 452,
    "sha256": "598d7c061cc0e7d0c26a628097e3640597e777d2863ea848b7c5681b83d8c43c",
    "type": "webp",
    "alpha": true
  },
  "icons/air-handler-2000.webp": {
    "width": 2000,
    "height": 905,
    "sha256": "82d716fd4ce55998fcf0759fb5d6515afd1b8f83425c13ae13d701e4539c0507",
    "type": "webp",
    "alpha": true
  },
  "icons/air-handler-dampers-outside.webp": {
    "width": 228,
    "height": 6631,
    "sha256": "723e9ed20dea466330653ca810ffd0bda8c753d8f4b3056e9e7709f72a8902f8",
    "type": "webp",
    "alpha": true
  },
  "icons/air-handler-dampers-relief.webp": {
    "width": 187,
    "height": 3211,
    "sha256": "810ac2b0055c0ee6db1d7e9aa0bfb6533d07615f47f32b73a02c2d2aad9dee94",
    "type": "webp",
    "alpha": true
  },
  "icons/air-handler-dampers-return.webp": {
    "width": 242,
    "height": 2774,
    "sha256": "8de7c56567f4428434d9d44977b7adf9730be07ee24de2299ff83f9197defce1",
    "type": "webp",
    "alpha": true
  },
  "icons/air-handler-filter.webp": {
    "width": 182,
    "height": 426,
    "sha256": "d41e6c559557897a3ae3c4bd7544b6b5ebfa8700333e9949f44da37dd4bb8896",
    "type": "webp",
    "alpha": false
  },
  "icons/air-handler-panels-1000.webp": {
    "width": 1000,
    "height": 452,
    "sha256": "9c5a849b40556e16ca543068411d056807f3047875c16aad344e60f6a658e389",
    "type": "webp",
    "alpha": true
  },
  "icons/air-handler-panels-2000.webp": {
    "width": 2000,
    "height": 905,
    "sha256": "76c5a14f1cfc392d92df2aa0a917f246dfd8a8e64924deea694acf6e51bfa8c2",
    "type": "webp",
    "alpha": true
  },
  "icons/control-panel-1440.webp": {
    "width": 1440,
    "height": 1488,
    "sha256": "eb2ba914e13dbd61340812351547d6c39cade96c1c0508fdff20054e4618a5df",
    "type": "webp",
    "alpha": true
  },
  "icons/control-panel-720.webp": {
    "width": 720,
    "height": 744,
    "sha256": "60941bde3ca77d389e6b88cad09bdb08e59fc6db3dd2237b5c065b955103eb87",
    "type": "webp",
    "alpha": true
  },
  "icons/hot-plant-1000.webp": {
    "width": 1000,
    "height": 575,
    "sha256": "6e0f1b1d3f73a74798138a3a69f1e5433e0203ba3bca7dde657e90a49c971ad5",
    "type": "webp",
    "alpha": true
  },
  "icons/hot-plant-2000.webp": {
    "width": 2000,
    "height": 1150,
    "sha256": "dcbb14d949ddc9af0ca14920b0d0508e4fbd33f401f0b6742f63024ccab45c6c",
    "type": "webp",
    "alpha": true
  },
  "icons/hot-plant-covers-1000.webp": {
    "width": 1000,
    "height": 575,
    "sha256": "fc8f29f3a5fa18f770d5935c1fcd758e0942183e3186d61b8f6ada8d24e50026",
    "type": "webp",
    "alpha": true
  },
  "icons/hot-plant-covers-2000.webp": {
    "width": 2000,
    "height": 1150,
    "sha256": "8eb880245f56d1e0e2aee9d7312018fd01f172e381fc5e9183b0ee7f6e1ede6c",
    "type": "webp",
    "alpha": true
  },
  "icons/hot-plant-snow.webp": {
    "width": 985,
    "height": 286,
    "sha256": "f16b1c6d9bbd0297c819b2c281c22f107b0b48e5211a35e44acce2ba887a5868",
    "type": "webp",
    "alpha": true
  },
  "icons/io-board-1000.webp": {
    "width": 1000,
    "height": 575,
    "sha256": "4d580e48c14b8ced8d5e21c7e9e9057da299549356d09e145a917143c50cee53",
    "type": "webp",
    "alpha": true
  },
  "icons/io-board-2000.webp": {
    "width": 2000,
    "height": 1150,
    "sha256": "578c24048ddc2ac2e13651fe10bc4d11c7312b625c9bb2e1d3da556541b321c6",
    "type": "webp",
    "alpha": true
  },
  "icons/mstp-bus-1000.webp": {
    "width": 1000,
    "height": 575,
    "sha256": "e8dadfe724599575847cc55636a59a8d6b694a1db9b96dfc8089a5e05e36ac01",
    "type": "webp",
    "alpha": true
  },
  "icons/mstp-bus-2000.webp": {
    "width": 2000,
    "height": 1150,
    "sha256": "7894118239500d5c5429814fee611a44f11eb6269c79f0988cf3c7a3dcb5627d",
    "type": "webp",
    "alpha": true
  },
  "icons/mstp-bus-broken.webp": {
    "width": 119,
    "height": 90,
    "sha256": "af964f4d230dfc4dd49ad00d3f3c82e74beb0e9c62360e26010709526d9115e6",
    "type": "webp",
    "alpha": true
  },
  "icons/mstp-bus-lower.webp": {
    "width": 1860,
    "height": 253,
    "sha256": "71d4a8a70ca41b9e68a2aa24dde2c2cad41ebfada4238e29e9b4b977f0084be0",
    "type": "webp",
    "alpha": true
  },
  "icons/mstp-bus-noend.webp": {
    "width": 52,
    "height": 52,
    "sha256": "2bceebc20c5e14e5608eecea5a2ae3395ebe550a366151807959e1b5a4c9f366",
    "type": "webp",
    "alpha": true
  },
  "icons/mstp-bus-third.webp": {
    "width": 49,
    "height": 51,
    "sha256": "2a947c74f7e09e3c4ee2d434a58ad76fe3175999e069e89e204f60460fac92ec",
    "type": "webp",
    "alpha": true
  },
  "icons/mstp-bus-upper.webp": {
    "width": 1925,
    "height": 211,
    "sha256": "a0c9b97230b22b77d23287bb5ff11409e203fa53f12bc7ddc7be6220fb8ff499",
    "type": "webp",
    "alpha": true
  },
  "icons/scene-chilled-water-plant-a.webp": {
    "width": 640,
    "height": 400,
    "sha256": "2585c9f5116a1c33222917bec6ef05abec31c89e706aff5b92725a5c5ab5ff70",
    "type": "webp",
    "alpha": true
  },
  "icons/scene-chilled-water-plant-b.webp": {
    "width": 640,
    "height": 400,
    "sha256": "9c2a7a908be4aeb8bdabe2900843e06123502e01b983a958a839f1f6af5249b8",
    "type": "webp",
    "alpha": true
  },
  "icons/scene-hot-water-plant-a.webp": {
    "width": 640,
    "height": 400,
    "sha256": "4955edf6c3ed8a01ff723d2e47996cbe1c82695758483837178fb17aa2777be6",
    "type": "webp",
    "alpha": true
  },
  "icons/scene-hot-water-plant-b.webp": {
    "width": 640,
    "height": 400,
    "sha256": "a9008525a2904509261b6160a4c067f583f06a8c0c163996c72647eaf15b396c",
    "type": "webp",
    "alpha": true
  },
  "icons/vav-box-1000.webp": {
    "width": 1000,
    "height": 570,
    "sha256": "0012ebe185ab6326e848a1d3a1950e3a3eed89df4aa2bf96a883313948bab8d1",
    "type": "webp",
    "alpha": true
  },
  "icons/vav-box-2000.webp": {
    "width": 2000,
    "height": 1140,
    "sha256": "08c3548aa45ab74a3138016687ee42f45e03d1e069b5e00f787616afacf8e482",
    "type": "webp",
    "alpha": true
  },
  "icons/vav-box-covers-1000.webp": {
    "width": 1000,
    "height": 570,
    "sha256": "cd87eede196d3b9b467d11dd6d111a43934aec58754118652aab245cc3ccdb17",
    "type": "webp",
    "alpha": true
  },
  "icons/vav-box-covers-2000.webp": {
    "width": 2000,
    "height": 1140,
    "sha256": "c5f614f73ea4d0b8a1ae247185c0a0469432492d47f77966e45ca63431820285",
    "type": "webp",
    "alpha": true
  },
  "icons/vav-box-lamp.webp": {
    "width": 552,
    "height": 345,
    "sha256": "6d5fc866acd17b7dba5a5b3b565b567467a534152b4ed4ed416955be6d42bda1",
    "type": "webp",
    "alpha": true
  },
  "icons/vav-box-sun.webp": {
    "width": 710,
    "height": 646,
    "sha256": "0099a6492e5f2378f2e6411d23ed36941e4704f386f887e0085d5b74b64b64c1",
    "type": "webp",
    "alpha": true
  },
  "icons/water-plant-1000.webp": {
    "width": 1000,
    "height": 570,
    "sha256": "197329e530f5a4cb7e177dc78593040d535ee0869b03fc7f24d7dc9c4f3ea951",
    "type": "webp",
    "alpha": true
  },
  "icons/water-plant-2000.webp": {
    "width": 2000,
    "height": 1140,
    "sha256": "af5b755214721cc47786f9017cb27432876607e983e8a5674b699304d00418e9",
    "type": "webp",
    "alpha": true
  },
  "icons/water-plant-covers-1000.webp": {
    "width": 1000,
    "height": 570,
    "sha256": "3f312806e827c832ef638e1a609d80f264fcfe0e3fcaec0bf8d01c1079e93932",
    "type": "webp",
    "alpha": true
  },
  "icons/water-plant-covers-2000.webp": {
    "width": 2000,
    "height": 1140,
    "sha256": "de28775b5f87c8703734a8d5e7f78be750a715ee7cc96e7c59cea02548bb467a",
    "type": "webp",
    "alpha": true
  },
  "icons/water-plant-supply-fan.webp": {
    "width": 123,
    "height": 1467,
    "sha256": "f4bf48a5be6e2fda9bba2fed7bb5a282084ece8891d4b199376d6d2beaf40025",
    "type": "webp",
    "alpha": false
  },
  "icons/control-loop-1000.webp": {
    "width": 1000,
    "height": 575,
    "sha256": "9df9c8e08f7a5cd04912274bf5cf8333ae559fac9e592ac81e20e2304d69ae7e",
    "type": "webp",
    "alpha": true
  },
  "icons/control-loop-2000.webp": {
    "width": 2000,
    "height": 1150,
    "sha256": "019ff307ec898808b6b27ff66f51dbe24d2bf4482c5e0023aac1c36b7edc10a5",
    "type": "webp",
    "alpha": true
  },
  "icons/control-loop-covers-1000.webp": {
    "width": 1000,
    "height": 575,
    "sha256": "ea52766e6162120a9f8298164b7d72636347a9c97553ee5f9be266ac113304d3",
    "type": "webp",
    "alpha": true
  },
  "icons/control-loop-covers-2000.webp": {
    "width": 2000,
    "height": 1150,
    "sha256": "8723dfd7cad3b3f6de72bd0611f07b58eb88cab27d88206713169f73268bab13",
    "type": "webp",
    "alpha": true
  },
  "icons/control-loop-valve.webp": {
    "width": 500,
    "height": 665,
    "sha256": "71c4e360ba67e35fe13d882b7b6c53389dc6ab68b31e51e2ac160ab5e3eb5688",
    "type": "webp",
    "alpha": true
  },
  "icons/building-network-1000.webp": {
    "width": 1000,
    "height": 600,
    "sha256": "024261c30b787669beffc589c44743e871895f0fc0c1d46b8361bf9d25d1178b",
    "type": "webp",
    "alpha": true
  },
  "icons/building-network-2000.webp": {
    "width": 2000,
    "height": 1200,
    "sha256": "2847a74c91041fc365a928bf37e0eb912f5b8084c73f406f5d02dd4fd920e4d0",
    "type": "webp",
    "alpha": true
  },
  "icons/building-network-laptop-floor-1.webp": {
    "width": 436,
    "height": 271,
    "sha256": "1613725974adbba755ffd8caee4e61e19bdc7d8906dfdddd7cd024065167b44d",
    "type": "webp",
    "alpha": true
  },
  "icons/building-network-laptop-floor-2.webp": {
    "width": 444,
    "height": 426,
    "sha256": "633034f9f7d9502c92b7c45996b1bbf406c02049ac0b672f05e89bc6763622fb",
    "type": "webp",
    "alpha": true
  },
  "icons/building-network-loose-cable.webp": {
    "width": 230,
    "height": 244,
    "sha256": "92750859f44d4b2eaf93f818fec9403a7185a7b412e5feb06e0aae8fa0d05178",
    "type": "webp",
    "alpha": true
  },
  "icons/building-network-patch-cable-laptop.webp": {
    "width": 97,
    "height": 144,
    "sha256": "8c348876a1359fa60573527bbfa2d12476f30a7de25c916cc4bde42c50500cf0",
    "type": "webp",
    "alpha": true
  },
  "icons/building-network-patch-cable.webp": {
    "width": 97,
    "height": 144,
    "sha256": "c05fa83e5235e4da15d56e8b150b558f10a83ae2ed6134a1c94a126fe028de8a",
    "type": "webp",
    "alpha": true
  },
  "icons/collection-alc-webctrl.webp": {
    "width": 720,
    "height": 450,
    "sha256": "3c789297e307023bac30540b0b4f0bc93d694ca8c8e2f9c5a88629adc61b1c1c",
    "type": "webp",
    "alpha": true
  },
  "icons/collection-bas-fundamentals.webp": {
    "width": 720,
    "height": 450,
    "sha256": "442921b5cf597303381b072caff834f2356ad2aee43c9ec9883577405d63350b",
    "type": "webp",
    "alpha": true
  },
  "icons/collection-carrier-ivu.webp": {
    "width": 720,
    "height": 450,
    "sha256": "85851510e290dc6f04aa01b8b0ed400114e87c1f0a0795de3e390ee082739b7e",
    "type": "webp",
    "alpha": true
  },
  "icons/collection-communication-protocols.webp": {
    "width": 720,
    "height": 450,
    "sha256": "a85965584ac3db2d83d3dcb002798eeb9c7119c9b792b8a6b9dc508d31b72d7d",
    "type": "webp",
    "alpha": false
  },
  "icons/collection-delta-controls.webp": {
    "width": 720,
    "height": 450,
    "sha256": "0eeaea878be1017d3478db9ad4a546536c4cf0f460811d9b8b9ff1009b382389",
    "type": "webp",
    "alpha": false
  },
  "icons/collection-distech-gfx.webp": {
    "width": 720,
    "height": 450,
    "sha256": "0e88306cbb5caf646b9768e4dc24edee9fd93ad19875d0a5a5d0224ecd33d176",
    "type": "webp",
    "alpha": true
  },
  "icons/collection-honeywell-ciper.webp": {
    "width": 720,
    "height": 450,
    "sha256": "1a452c0f0c335638ba4d2720debc9074112b8853027bbd07bca13ab8b1c761eb",
    "type": "webp",
    "alpha": true
  },
  "icons/collection-honeywell-classic-spyder.webp": {
    "width": 720,
    "height": 450,
    "sha256": "9e54c3356663083428694dec991ebcc96f7010e71941f8639019940ae639fec4",
    "type": "webp",
    "alpha": false
  },
  "icons/collection-honeywell-optimizer-irm.webp": {
    "width": 720,
    "height": 450,
    "sha256": "41b33d13ff4338dd8184a1e2769a41b8e0df149c4a21491c9eaaa883f594a494",
    "type": "webp",
    "alpha": false
  },
  "icons/collection-honeywell-spyder-model-5-7.webp": {
    "width": 720,
    "height": 450,
    "sha256": "84c7ab350f32d274dbb0bd6ffc63aee3846a2d553f39686688e3c27d099f5a27",
    "type": "webp",
    "alpha": false
  },
  "icons/collection-isma-controlli.webp": {
    "width": 720,
    "height": 450,
    "sha256": "a8b3fcd197b46590bcf3fa9a784cce1dc8d8195f2a56076d26654a3bd15d2a5c",
    "type": "webp",
    "alpha": false
  },
  "icons/collection-jci-fx-cct.webp": {
    "width": 720,
    "height": 450,
    "sha256": "8512336e3edc27dccc99484b617686ae1a06ca7f0f062ebd7faae2c7ccfd9d2c",
    "type": "webp",
    "alpha": true
  },
  "icons/collection-kmc-controls.webp": {
    "width": 720,
    "height": 450,
    "sha256": "b9b8bf800a382d3a8196cfd184d128657e1e5218dd6679725465abe41599a788",
    "type": "webp",
    "alpha": false
  },
  "icons/collection-niagara-4.webp": {
    "width": 720,
    "height": 450,
    "sha256": "baae93615c39e6b7b4df0b4d463dd45c921dd6f8b161c169335df3cbd5bb7066",
    "type": "webp",
    "alpha": true
  },
  "icons/collection-niagara-5.webp": {
    "width": 720,
    "height": 450,
    "sha256": "b5428118ae7224b96635db6e44c166b97fcdc84bd7ccf556c36898e718d28876",
    "type": "webp",
    "alpha": true
  },
  "icons/collection-niagara-ax.webp": {
    "width": 720,
    "height": 450,
    "sha256": "62796933324366a35503274b759e5837ac68d33095d8f077ae1ddfacdcce79fa",
    "type": "webp",
    "alpha": false
  },
  "icons/collection-schneider-ecostruxure.webp": {
    "width": 720,
    "height": 450,
    "sha256": "f0d1545d11cb045dd388c8f56d52d671693df817144b62700187975f1c905b25",
    "type": "webp",
    "alpha": true
  },
  "icons/collection-siemens-desigo-apogee.webp": {
    "width": 720,
    "height": 450,
    "sha256": "95465ff9547bf5b8d9654e7564fa1d69af9a3d2925061b6f1ecf7fed9c3bf3bb",
    "type": "webp",
    "alpha": true
  },
  "icons/collection-trane-tracer.webp": {
    "width": 720,
    "height": 450,
    "sha256": "5628d2268c7cb76a3b54d28630c3e2ecd2e3abe3a8edf345a15c19aad56adda8",
    "type": "webp",
    "alpha": true
  },
  "icons/scene-air-handler-a.webp": {
    "width": 640,
    "height": 400,
    "sha256": "34999a006593358486d77c716b2dec4a854c2647294903448cd2f5208e5bdcd5",
    "type": "webp",
    "alpha": true
  },
  "icons/scene-air-handler-b.webp": {
    "width": 640,
    "height": 400,
    "sha256": "0a1dc193ab2c211d8f66482206bd6e154449743d6608c0247778b979d3ca0776",
    "type": "webp",
    "alpha": true
  },
  "icons/scene-mstp-bus-a.webp": {
    "width": 640,
    "height": 400,
    "sha256": "e5511a57f6d6369d4512c8e2b70cd0437b22b9f3cb5f8311532602fe27e44c42",
    "type": "webp",
    "alpha": true
  },
  "icons/scene-mstp-bus-b.webp": {
    "width": 640,
    "height": 400,
    "sha256": "fd1ea0db23e05142ff0bba29d188c3b0ebdf04ec235ae7523753085f808bd320",
    "type": "webp",
    "alpha": true
  },
  "icons/scene-vav-box-a.webp": {
    "width": 640,
    "height": 400,
    "sha256": "cc2c43add6582b648df7bff099652be9be4e69e8589c9751c10d914e5e4d9f75",
    "type": "webp",
    "alpha": true
  },
  "icons/scene-vav-box-b.webp": {
    "width": 640,
    "height": 400,
    "sha256": "c150018aa3717d4a308302e0f3c9d6bb2576294bf1d5f9b458c92888792d3a7a",
    "type": "webp",
    "alpha": true
  },
  "icons/scene-control-loop-a.webp": {
    "width": 640,
    "height": 400,
    "sha256": "dc73dde1c89502bcb2d3f9b17ba68ae50c8448e0281e66778e359caa02171de4",
    "type": "webp",
    "alpha": true
  },
  "icons/scene-control-loop-b.webp": {
    "width": 640,
    "height": 400,
    "sha256": "e1f40b235d67f61d7beb1279dc69fb9815f4489185ed10fafbdf33807664f01a",
    "type": "webp",
    "alpha": true
  },
  "icons/scene-building-network-a.webp": {
    "width": 640,
    "height": 400,
    "sha256": "22fad113b1097abc516fd5dff8d18faf1570f328be1238631a5ca9b1bdd4d647",
    "type": "webp",
    "alpha": true
  },
  "icons/scene-building-network-b.webp": {
    "width": 640,
    "height": 400,
    "sha256": "73967a54ae21470e1a16959124c56a0afd7129760d6a3accdd1a34a208067a54",
    "type": "webp",
    "alpha": true
  },
  "icons/scene-inputs-and-outputs-a.webp": {
    "width": 640,
    "height": 400,
    "sha256": "6203d165f8318701fd2fbaf068936d8ea7a9ae495a2eb77ea3081c5cbb00f969",
    "type": "webp",
    "alpha": true
  },
  "icons/scene-inputs-and-outputs-b.webp": {
    "width": 640,
    "height": 400,
    "sha256": "e2199fda3edfa994bb72bbb502ee3f2e8228596b0365c0bee642009fcde89eef",
    "type": "webp",
    "alpha": true
  },
  "icons/wire-act.webp": {
    "width": 328,
    "height": 418,
    "sha256": "e18f34aff80162fc6e6a3e76fd0acd57b9e30b29baf1a464cb52881ee4882508",
    "type": "webp",
    "alpha": true
  },
  "icons/wire-blades.webp": {
    "width": 211,
    "height": 211,
    "sha256": "cb99ee5983fea1e9af41951e79789765bb860e0b5fcd637248c42883daa8a6d3",
    "type": "webp",
    "alpha": true
  },
  "icons/wire-ctl.webp": {
    "width": 848,
    "height": 331,
    "sha256": "3446c3670b245d72a5dd69a431310a977c4a1105e065f011b769d9739c14afdd",
    "type": "webp",
    "alpha": true
  },
  "icons/wire-dial.webp": {
    "width": 124,
    "height": 123,
    "sha256": "7002fc4f1bdaa96940ec8754c9dfe0cbbef3e25899a8a4a92675788f38caa2db",
    "type": "webp",
    "alpha": true
  },
  "icons/wire-dp.webp": {
    "width": 364,
    "height": 389,
    "sha256": "24e157e0cfcedc7e380ecb122685742a330f6a5c72b722b76e1ec4bd6b11d26b",
    "type": "webp",
    "alpha": true
  },
  "icons/wire-duct.webp": {
    "width": 364,
    "height": 429,
    "sha256": "8d31f1d0345cc6ea96d70a8a7a339edd1faf9d92d4f3f7a0021dcded6381554d",
    "type": "webp",
    "alpha": true
  },
  "icons/wire-fan.webp": {
    "width": 296,
    "height": 414,
    "sha256": "70868a064e1a867d7ddc0b6017d0324db3a57415d1a08adb6d7f62b34c291daa",
    "type": "webp",
    "alpha": true
  },
  "icons/wire-feed.webp": {
    "width": 256,
    "height": 350,
    "sha256": "41e9badb819d5b8e6257af499bda8815c6a28d11434b5be58e36c917e78d2313",
    "type": "webp",
    "alpha": true
  },
  "icons/wire-fst.webp": {
    "width": 288,
    "height": 404,
    "sha256": "138b71df14a7c351586ce8b1f28131262a837fca823cec26793f91860e549b19",
    "type": "webp",
    "alpha": true
  },
  "icons/wire-hub.webp": {
    "width": 104,
    "height": 133,
    "sha256": "4b62989b6552f1d244eb916e327e8b1a1e1d18dc549295249f5d833b01a471d1",
    "type": "webp",
    "alpha": true
  },
  "icons/wire-meter.webp": {
    "width": 416,
    "height": 704,
    "sha256": "4482b78c84f0765c3ca0c609e59f2896bcaaa82715111d4add30d96199db5286",
    "type": "webp",
    "alpha": true
  },
  "icons/wire-plug2.webp": {
    "width": 240,
    "height": 166,
    "sha256": "20528c7dc8d863ee8d478a06ca3336fcb1246559d6150d5a85702d53bf8ad000",
    "type": "webp",
    "alpha": true
  },
  "icons/wire-plug3.webp": {
    "width": 328,
    "height": 166,
    "sha256": "4e66d99994b7370a40e8b2b2ad38a0019500bd17bfd51179bb100a5d14bfd442",
    "type": "webp",
    "alpha": true
  },
  "icons/wire-plug4.webp": {
    "width": 416,
    "height": 166,
    "sha256": "a8115a1892beb023def63a1ea74ad065d2d26e158d35f8aca6d27e7f6007f85f",
    "type": "webp",
    "alpha": true
  },
  "icons/wire-plugb.webp": {
    "width": 49,
    "height": 87,
    "sha256": "ebaf1028fbb335b918dc98e10d747b7ba4c26d3b281395b7c33206f1c0035a07",
    "type": "webp",
    "alpha": true
  },
  "icons/wire-plugr.webp": {
    "width": 49,
    "height": 87,
    "sha256": "1597bb663d5f2474e93bcb36cd568ff2c26905ed6aed58ceb0a5bab7c7e5953f",
    "type": "webp",
    "alpha": true
  },
  "icons/wire-probeb.webp": {
    "width": 50,
    "height": 303,
    "sha256": "75ecf9bccb237d2d1d10165fb8ea6b7020b8f365fae3167e3579a2b2f7553211",
    "type": "webp",
    "alpha": true
  },
  "icons/wire-prober.webp": {
    "width": 50,
    "height": 303,
    "sha256": "cd96a48496573775cd3fe485fcf32c6d91c81ca22bc126bfb56f47feabe5ec2e",
    "type": "webp",
    "alpha": true
  },
  "icons/wire-r120.webp": {
    "width": 104,
    "height": 51,
    "sha256": "d8a308909e7bcd9da3dd569c190e1b011ea7e15a14b6f1f4964bd03534e63522",
    "type": "webp",
    "alpha": true
  },
  "icons/wire-r250.webp": {
    "width": 104,
    "height": 51,
    "sha256": "4b2fe614721da6c4794b9887acac5d46967b45eddfc9680cfc6b91db79cb1718",
    "type": "webp",
    "alpha": true
  },
  "icons/wire-r500.webp": {
    "width": 104,
    "height": 51,
    "sha256": "d3f93b1f056a290af3177997b4bc5609697d8b736bca91530e85abe9b152f43f",
    "type": "webp",
    "alpha": true
  },
  "icons/wire-relay.webp": {
    "width": 344,
    "height": 385,
    "sha256": "9337e71097eac394a6ed227195259bd1bd1fcec9e9c6d94c5051cdbcc36cb4a8",
    "type": "webp",
    "alpha": true
  },
  "icons/wire-rh.webp": {
    "width": 328,
    "height": 399,
    "sha256": "8a980ff3b18f3083b36671f18ef033227f83f5b4a3d2e5d985eba321ca050ec4",
    "type": "webp",
    "alpha": true
  },
  "icons/wire-ring.webp": {
    "width": 588,
    "height": 389,
    "sha256": "8f2575f4da8c7a1e95fb9f01be0e3855b82c439af1e107aa96fc9431e3068126",
    "type": "webp",
    "alpha": true
  },
  "icons/wire-ring2.webp": {
    "width": 588,
    "height": 389,
    "sha256": "289a4bc347e0c0e5a29abe5d30250cc11e4364388e0d7dd1cee1a9b58d362da2",
    "type": "webp",
    "alpha": true
  },
  "icons/wire-sc.webp": {
    "width": 304,
    "height": 326,
    "sha256": "64ad2a3994c6afd576578940201e92b4ff24e2d40b85b80a53ba62ff6424a1b4",
    "type": "webp",
    "alpha": true
  },
  "icons/wire-smk.webp": {
    "width": 288,
    "height": 385,
    "sha256": "2599c749c8fd97092f7c4fb536e580d24d263629d45d7cb16e3374502eb4a111",
    "type": "webp",
    "alpha": true
  },
  "icons/wire-trn.webp": {
    "width": 348,
    "height": 402,
    "sha256": "662b27b5b8013afbd8651b79e0816981009228fdad710bf727b980982d9a5da5",
    "type": "webp",
    "alpha": true
  },
  "icons/wire-vfd.webp": {
    "width": 544,
    "height": 460,
    "sha256": "9bbaee10d62173484b4de6315403d46be0e4e49787f9a2bf2612dfadd9a07d0a",
    "type": "webp",
    "alpha": true
  },
  "icons/wire-xf.webp": {
    "width": 312,
    "height": 434,
    "sha256": "5dc4e047840918a3f3832ec78f7f35becc212e2bfe5d753224e4781e452f9bc5",
    "type": "webp",
    "alpha": true
  },
  "icons/nav-icons-1.webp": {
    "width": 1360,
    "height": 816,
    "sha256": "f48ef14ca6e8fe95c69a174b0144302ed646849bf7d7c16537ce34667ac39bc7",
    "type": "webp",
    "alpha": true
  },
  "icons/nav-icons-2.webp": {
    "width": 1360,
    "height": 816,
    "sha256": "b48e3a0c92657af70d3ef199d1dd4aa15a053f873eef7a5359b1b95d878c53d9",
    "type": "webp",
    "alpha": true
  },
  "icons/nav-icons-3.webp": {
    "width": 1360,
    "height": 816,
    "sha256": "a38662411f1ab8beeca319a3b1fb56999fd9f75c19f9a7106c832c1143597a6e",
    "type": "webp",
    "alpha": true
  },
  "icons/nav-icons-4.webp": {
    "width": 1360,
    "height": 816,
    "sha256": "b649b94247496360e8815313db7e504bf720a088bb9261c6e2e112f815e5ca3d",
    "type": "webp",
    "alpha": true
  },
  "icons/nav-icons-5.webp": {
    "width": 1360,
    "height": 816,
    "sha256": "1cb75059a73941b578415122cc9d43d5bc9a3a3296698901385f09e77e403601",
    "type": "webp",
    "alpha": true
  },
  "icons/nav-icons-6.webp": {
    "width": 1360,
    "height": 816,
    "sha256": "a35ae63e4893a88e3251e9c2866242e76512399e421379c5431e43f2d2ed4a46",
    "type": "webp",
    "alpha": true
  },
  "icons/command-rack.webp": {
    "width": 808,
    "height": 1166,
    "sha256": "3f973542e4c80ae497aed1bea1f50e2d68a9f464be7dccb851d3f7180cdf3d17",
    "type": "webp",
    "alpha": true
  },
  "icons/command-cards.webp": {
    "width": 304,
    "height": 280,
    "sha256": "0fbdc75f004ddd8ee4630fd1bca00f11da2957c6aad5d7a6400f66fdc363a582",
    "type": "webp",
    "alpha": false
  },
  "icons/command-fan.webp": {
    "width": 848,
    "height": 516,
    "sha256": "2a2da082fa7750a38d3c61cea55a09cf5cafc8aa2906ab1e91bfc242d3010bcc",
    "type": "webp",
    "alpha": true
  },
  "icons/command-fan-open.webp": {
    "width": 848,
    "height": 516,
    "sha256": "4f925221877437641ebfa91873514fa47fdc27f1abdf305bf36321f468be0c49",
    "type": "webp",
    "alpha": true
  },
  "icons/command-fan-blades.webp": {
    "width": 472,
    "height": 472,
    "sha256": "60191928040a0cb859d989ad84e322c7a4b77acae08b943d500aa86048c393ad",
    "type": "webp",
    "alpha": true
  },
  "icons/command-fan-front.webp": {
    "width": 848,
    "height": 516,
    "sha256": "6cf9ea0d2a47cb902e49a887f55b2e8da1e2f5ebf17dcff8b6113d8a63c05524",
    "type": "webp",
    "alpha": true
  },
  "icons/command-fan-knob.webp": {
    "width": 88,
    "height": 88,
    "sha256": "e1e37073a6f02b2495addd519d41e7694d04d4514ea2d2d2079885bea8f29dab",
    "type": "webp",
    "alpha": true
  },
  "icons/scene-rooftop-unit-a.webp": {
    "width": 640,
    "height": 400,
    "sha256": "360a555bf27b3e28bff4624fce1951bcbe64e90e138f8844a59307a467609041",
    "type": "webp",
    "alpha": true
  },
  "icons/scene-rooftop-unit-b.webp": {
    "width": 640,
    "height": 400,
    "sha256": "7ce64f401d3c7f561cb4b7b2b088ac573a97b32b9cc7a732301448d49af9dfc3",
    "type": "webp",
    "alpha": true
  },
  "icons/wire-rtub.webp": {
    "width": 704,
    "height": 431,
    "sha256": "67cd79fcb6d3359525e6b861331a5d45758c72c9b702507d71ad48a4265f433d",
    "type": "webp",
    "alpha": true
  },
  "icons/wire-list.webp": {
    "width": 1456,
    "height": 88,
    "sha256": "50f62c0dccb8faa6c7578912df952b8b46184a58e1b0b99e0e316a966d8cfa7e",
    "type": "webp",
    "alpha": true
  },
  "icons/rooftop-unit-1000.webp": {
    "width": 1000,
    "height": 612,
    "sha256": "519e57b9fcbf9e956c7fd3403dd36d95fdb7a3431092525e3d8339b5a4814d60",
    "type": "webp",
    "alpha": true
  },
  "icons/rooftop-unit-2000.webp": {
    "width": 2000,
    "height": 1225,
    "sha256": "cac21e7a93e298c30d84a19693e7add6446c5bc9a91c7b863518bf9225a8ecaf",
    "type": "webp",
    "alpha": true
  },
  "icons/rooftop-unit-belt.webp": {
    "width": 310,
    "height": 246,
    "sha256": "4932c81da6b8499673e1b6fe1c96c70e96d3e4c94d5896f86c224721562c5c6d",
    "type": "webp",
    "alpha": true
  },
  "icons/rooftop-unit-covers-1000.webp": {
    "width": 1000,
    "height": 612,
    "sha256": "b478790a4cc0573b5baa39a16f6bd916470dec6684ed34f8fed9a8624a7f1ca4",
    "type": "webp",
    "alpha": true
  },
  "icons/rooftop-unit-covers-2000.webp": {
    "width": 2000,
    "height": 1225,
    "sha256": "f9cd8aec6c9a601606653761f34088b3fcecba5419136bfe77171f93755ff280",
    "type": "webp",
    "alpha": true
  },
  "icons/rooftop-unit-economizer.webp": {
    "width": 511,
    "height": 6565,
    "sha256": "ee89bb2a61ff29a4c04c9180546bc331fedb0533eee7cb86eb73597de40c8d61",
    "type": "webp",
    "alpha": true
  },
  "icons/rooftop-unit-fans.webp": {
    "width": 396,
    "height": 1575,
    "sha256": "087267c4ea30057e2054448d6548acd665235c7f8bf83967c93b7e9f19fa0a0d",
    "type": "webp",
    "alpha": true
  },
  "icons/rooftop-unit-filter.webp": {
    "width": 254,
    "height": 503,
    "sha256": "26e18b294fada1ace6e4fca4655a31b6b6ef12f6a13b605d2c50481bb1ad5f1b",
    "type": "webp",
    "alpha": true
  },
  "icons/rooftop-unit-gas-valve.webp": {
    "width": 122,
    "height": 71,
    "sha256": "f83c97713637457b3d3aa418490731f9ccd1feba9b60d57e4a839d4dab0999c7",
    "type": "webp",
    "alpha": true
  },
  "icons/rooftop-unit-lint.webp": {
    "width": 222,
    "height": 526,
    "sha256": "9849c11189a1f696a94f791ea1fc2171b7e1a1b14e40b0e2e496fde65697b21e",
    "type": "webp",
    "alpha": true
  },
  "icons/rooftop-unit-wheel.webp": {
    "width": 205,
    "height": 1620,
    "sha256": "13649a565ec4adeb908059ebd1327a348497d55c4db6c5a4c7a7d57df3711209",
    "type": "webp",
    "alpha": false
  },
  "icons/nav-icons.webp": {
    "width": 748,
    "height": 748,
    "sha256": "ebfd3f7502c77126193716956089d1b4fbc6ae536e9102227f607dedc87e7ca7",
    "type": "webp",
    "alpha": true
  },
  "icons/icon-bas.webp": {
    "width": 64,
    "height": 64,
    "sha256": "5f24be29ed8cf164a24e636d533d3a3f0bc8332278b2ddba3888f4be3b859d22",
    "type": "webp",
    "alpha": true
  },
  "icons/icon-document.webp": {
    "width": 64,
    "height": 64,
    "sha256": "67c581a24a9c0f52af84d6d107b464194883ee485464b46cba2759f7d71721c2",
    "type": "webp",
    "alpha": true
  },
  "icons/icon-video.webp": {
    "width": 64,
    "height": 64,
    "sha256": "155cfcb9b92940d6a75ddf29d188bfe3e8e73f2feaaec0b87ba82295c742efc8",
    "type": "webp",
    "alpha": true
  },
  "icons/icon-fan-coil.webp": {
    "width": 64,
    "height": 64,
    "sha256": "eab45cea4a927c897c371a1d4ed83daf32cf363072347aca5ee45fc5a987144e",
    "type": "webp",
    "alpha": true
  },
  "icons/icon-analytics.webp": {
    "width": 64,
    "height": 64,
    "sha256": "ad82be2816fb8a85f3fa83cd22d7d034d95a706a1959a70af7fab01370c8d191",
    "type": "webp",
    "alpha": true
  },
  "icons/icon-protocol-communications.webp": {
    "width": 64,
    "height": 64,
    "sha256": "08ca767f2d5750d72b3f333e49dcd9b9caf1a1c5f3e002bfc8005339f7ff8eb2",
    "type": "webp",
    "alpha": true
  },
  "icons/icon-prog-loop.webp": {
    "width": 64,
    "height": 64,
    "sha256": "79013ea5e2533f90700ddc31e8efdf3e1133681bde689cb014fc4ed83688ce63",
    "type": "webp",
    "alpha": true
  },
  "icons/icon-wire-power.webp": {
    "width": 64,
    "height": 64,
    "sha256": "5a661626cd2e68f0466cd5604c1479bbc172f3875e2022b869306094c4153222",
    "type": "webp",
    "alpha": true
  },
  "icons/icon-wire-sensor.webp": {
    "width": 64,
    "height": 64,
    "sha256": "0ebc69889bbd19defe086d61fc71f2c6dc1ebd97bc8b5bae95707ad2a46e0725",
    "type": "webp",
    "alpha": true
  },
  "icons/icon-wire-actuator.webp": {
    "width": 64,
    "height": 64,
    "sha256": "9b52ca2ba659f3b64bce003070086274bd1b87853c88518fa882c255fef0ab09",
    "type": "webp",
    "alpha": true
  },
  "icons/icon-wire-bus.webp": {
    "width": 64,
    "height": 64,
    "sha256": "e457330ec3cba088c1bd6459dd8b36122f580240da70292026ef844ad1ede1f3",
    "type": "webp",
    "alpha": true
  },
  "icons/icon-wire-meter.webp": {
    "width": 64,
    "height": 64,
    "sha256": "a7f4961549ec1571e938174b85224dddafe49ce2badd62f6db7e4694a523cc93",
    "type": "webp",
    "alpha": true
  },
  "icons/icon-seq-zone.webp": {
    "width": 64,
    "height": 64,
    "sha256": "dbe49c1d1b5d26692ac716ec3807b1074dd2859e8e7ffe5fd18a94466206ef53",
    "type": "webp",
    "alpha": true
  },
  "icons/icon-seq-ahu.webp": {
    "width": 64,
    "height": 64,
    "sha256": "e73cc92e733b98838ed2652987cd1809d8f6007e376ed59c9f93bc279ceffeac",
    "type": "webp",
    "alpha": true
  },
  "icons/icon-seq-econ.webp": {
    "width": 64,
    "height": 64,
    "sha256": "606ece1feb0c02ac4c14eef3214e920ddbd12084656a6014911d3122650122e9",
    "type": "webp",
    "alpha": true
  },
  "icons/icon-seq-reset.webp": {
    "width": 64,
    "height": 64,
    "sha256": "bc101eec9cae567dc993ff7418ac87466a6f57c2e45d6803d077a5a5d2ad8897",
    "type": "webp",
    "alpha": true
  },
  "icons/icon-seq-chiller.webp": {
    "width": 64,
    "height": 64,
    "sha256": "fad35d00f8c20c1791b3677204fc99b1b0ec4d01017de6cd806ed358501483b5",
    "type": "webp",
    "alpha": true
  },
  "icons/icon-seq-boiler.webp": {
    "width": 64,
    "height": 64,
    "sha256": "62b7dc4c85b8f30af2466582ef229b9752741d2c7d74057a07c96026ee22c7d2",
    "type": "webp",
    "alpha": true
  },
  "icons/icon-net-ip.webp": {
    "width": 64,
    "height": 64,
    "sha256": "f3c97dc9d27ebd6977353cca2536f7781f4a3b91082fb2ac7619bbd3b9bb0bda",
    "type": "webp",
    "alpha": true
  },
  "icons/icon-prj-tag.webp": {
    "width": 64,
    "height": 64,
    "sha256": "33c6d052ae4cb7f6b98da48711a7b80552ccafecb93caad4a744cfe0373a8d2e",
    "type": "webp",
    "alpha": true
  },
  "icons/icon-prj-meter.webp": {
    "width": 64,
    "height": 64,
    "sha256": "14992733e8955cb217e8832b4dc5abb38efb8f53b7bbfcc554abd5983a9799e0",
    "type": "webp",
    "alpha": true
  },
  "icons/icon-lab-switch.webp": {
    "width": 64,
    "height": 64,
    "sha256": "d482791e7d4b9780a906247a3c77397872a0d9e07245c2fe0d7e97bd13028830",
    "type": "webp",
    "alpha": true
  },
  "icons/icon-field-calc.webp": {
    "width": 64,
    "height": 64,
    "sha256": "b9d09bb9eac9414a61c875229887aa8480239b212233c1e0e0bc47a3bdbcdf80",
    "type": "webp",
    "alpha": true
  },
  "icons/icon-bas-words.webp": {
    "width": 64,
    "height": 64,
    "sha256": "75c887c31bbc77db2942851ab3943a14971ff715cdd3d8db0610f9bc84bd876e",
    "type": "webp",
    "alpha": true
  },
  "icons/icon-trend-patterns.webp": {
    "width": 64,
    "height": 64,
    "sha256": "32e60e3143ea293cb13fe7d31e3be214ceb6a847d5c081f35959a84b11d86008",
    "type": "webp",
    "alpha": true
  },
  "icons/icon-wiring-diagrams.webp": {
    "width": 64,
    "height": 64,
    "sha256": "c24660f3b7af58f534ec642c09a642e40f5e98c2f4c8218196a6543ec9ec5ef5",
    "type": "webp",
    "alpha": true
  },
  "icons/icon-points-list.webp": {
    "width": 64,
    "height": 64,
    "sha256": "fa1a4df1bbd47412d1739cb983ac5565b59c042928174052fb55d2a1dcb30d35",
    "type": "webp",
    "alpha": true
  },
  "icons/icon-troubleshooting.webp": {
    "width": 64,
    "height": 64,
    "sha256": "161ba14a3ab50f7f607abb39a0bf1148dc6497ba5b3384a6404ec4632e8b1eea",
    "type": "webp",
    "alpha": true
  },
  "icons/icon-brand-translator.webp": {
    "width": 64,
    "height": 64,
    "sha256": "5ba3b36b1708d4ca9d0407e71db6febc749cf6db369220ba52760cbb978a8ff7",
    "type": "webp",
    "alpha": true
  },
  "icons/icon-command-rack.webp": {
    "width": 64,
    "height": 64,
    "sha256": "7834111222457c3a46c5501ba8a9b3663efe50f5c3c21a89c13753b570acdb5c",
    "type": "webp",
    "alpha": true
  },
  "icons/icon-sequence-reader.webp": {
    "width": 64,
    "height": 64,
    "sha256": "1f4c340362a6e69b6b69aaaacd3afb596cb6efc7f74aa7b76e8d4409c4a1e9f6",
    "type": "webp",
    "alpha": true
  },
  "icons/icon-rooftop-unit.webp": {
    "width": 64,
    "height": 64,
    "sha256": "3d52009cbc90044168df5f3a96b0a44157047161fce4e9ca29147809bbc6785b",
    "type": "webp",
    "alpha": true
  },
  "icons/scene-air-handler-s.webp": {
    "width": 336,
    "height": 210,
    "sha256": "7f3506092a282f4a3c9b6414e7d3eebd117fc114fa551cc249c9c152cfa7f277",
    "type": "webp",
    "alpha": true
  },
  "icons/scene-rooftop-unit-s.webp": {
    "width": 336,
    "height": 210,
    "sha256": "4505245eccef4a46947a0f09897d4e9a59212ed117b08b25489d2a36d53266a1",
    "type": "webp",
    "alpha": true
  },
  "icons/scene-vav-box-s.webp": {
    "width": 336,
    "height": 210,
    "sha256": "8b80834b066000b64b3fd1e339d824a97eb92f25a35f9858db0849f0214be3dd",
    "type": "webp",
    "alpha": true
  },
  "icons/scene-chilled-water-plant-s.webp": {
    "width": 336,
    "height": 210,
    "sha256": "c8b65c923943791e466ee5a877a867c491186377a8940161d936a7878545e7c4",
    "type": "webp",
    "alpha": true
  },
  "icons/scene-hot-water-plant-s.webp": {
    "width": 336,
    "height": 210,
    "sha256": "73f6cc1e263fd39d8ae1d2d619505ce1b21764839909ba30a400d6e715407be7",
    "type": "webp",
    "alpha": true
  },
  "icons/scene-mstp-bus-s.webp": {
    "width": 336,
    "height": 210,
    "sha256": "fdfbce4ed4715b5d5f862ba443afba3f133e9bbcdcad4510c1f27e7bbd78dc0f",
    "type": "webp",
    "alpha": true
  },
  "icons/tower-day-off-car.webp": {
    "width": 400,
    "height": 433,
    "sha256": "32ef78b4a5da278f9c1befe23a9876270495145f0a301cb9df91ece69d52b232",
    "type": "webp",
    "alpha": true
  },
  "icons/tower-day-on-car.webp": {
    "width": 400,
    "height": 433,
    "sha256": "a2e7d08daf7f30f01a777c49ee3e0ddfa4065191bd63a33386b7d7721e58f942",
    "type": "webp",
    "alpha": true
  },
  "icons/tower-night-off-car.webp": {
    "width": 400,
    "height": 433,
    "sha256": "545dccdd7df15a86aadc72b79f5a3ac04a45e266612fa633c9ebc32b4cd88c3c",
    "type": "webp",
    "alpha": true
  },
  "icons/tower-night-on-car.webp": {
    "width": 400,
    "height": 433,
    "sha256": "2d8690e5c214fef358ac012e18e9916c00a0e1cc6c4d80c16f84a1f43e94d50b",
    "type": "webp",
    "alpha": true
  },
  "icons/fan-coil-1000.webp": {
    "width": 1000,
    "height": 570,
    "sha256": "39c21d05ca87ba8e0fd6259535394954b93d18e17f9b29d1828d979d4a47f584",
    "type": "webp",
    "alpha": true
  },
  "icons/fan-coil-2000.webp": {
    "width": 2000,
    "height": 1140,
    "sha256": "6dfc1d84d39091776f4fd9734abf86c70e976e0cab0fac7d14cfe52bb285154d",
    "type": "webp",
    "alpha": true
  },
  "icons/fan-coil-dirty.webp": {
    "width": 445,
    "height": 376,
    "sha256": "6eba2637c8f7781b96e3a89ec61f4a3752ceff7d5a9c0b93069f07ebbeb1c142",
    "type": "webp",
    "alpha": true
  },
  "icons/fan-coil-lamp.webp": {
    "width": 689,
    "height": 449,
    "sha256": "afa90aa5574fa22a82dd29d3f70d181a19cb7ba2eac965718ebea6374b82f03f",
    "type": "webp",
    "alpha": true
  },
  "icons/fan-coil-pan.webp": {
    "width": 38,
    "height": 57,
    "sha256": "4dac89c5ad16c5432d158465798de5369c3a3aa710d479562b641b22d23771fd",
    "type": "webp",
    "alpha": true
  },
  "icons/fan-coil-sun.webp": {
    "width": 1166,
    "height": 760,
    "sha256": "8dcda94c5db70a316895eb426d6e9f50243f11f2fc600122d0a5040a2ec4ef1a",
    "type": "webp",
    "alpha": true
  },
  "icons/fan-coil-wheel.webp": {
    "width": 126,
    "height": 952,
    "sha256": "fe437addbe769aaf9b1035e019be94d8f1f7cacd5f52fb74a3c20d3c5e28af11",
    "type": "webp",
    "alpha": false
  },
  "icons/scene-fan-coil-a.webp": {
    "width": 640,
    "height": 400,
    "sha256": "9f1976ed91deb627faa4aa5915e81c837317b8d30fdb0bcf1b4c4a7d7cc85692",
    "type": "webp",
    "alpha": true
  },
  "icons/scene-fan-coil-b.webp": {
    "width": 640,
    "height": 400,
    "sha256": "6d41ad113c6f4ec0dc0cd2d78238293735cf3f29e83724e15705c65bdd664434",
    "type": "webp",
    "alpha": true
  },
  "icons/scene-fan-coil-s.webp": {
    "width": 336,
    "height": 210,
    "sha256": "422cd85e1a2da1c559d579f127ccb7d25d2f0dff96da7f684ba87d7bfd624469",
    "type": "webp",
    "alpha": true
  },
  "icons/pump-1000.webp": {
    "width": 1000,
    "height": 570,
    "sha256": "8cd6c93ae3684dea61e5119e89e10bbbf1cddae16320c7ace5b2596247f4dac2",
    "type": "webp",
    "alpha": true
  },
  "icons/pump-2000.webp": {
    "width": 2000,
    "height": 1140,
    "sha256": "208758365b6eec123d858d609aad8f4ecb3c9ebe0d256b8d6bf06676532b979b",
    "type": "webp",
    "alpha": true
  },
  "icons/pump-broken.webp": {
    "width": 84,
    "height": 117,
    "sha256": "ecf8a5c1dec17425aa4d9ccd63d1cb5e9c88c99df49cf7f99b9b26473cb397ef",
    "type": "webp",
    "alpha": true
  },
  "icons/pump-dirt.webp": {
    "width": 102,
    "height": 72,
    "sha256": "df6a9f32517ab9eb8af63f71e363bd0f98d1795edac20be747f10ef8c016e26f",
    "type": "webp",
    "alpha": true
  },
  "icons/pump-turn.webp": {
    "width": 180,
    "height": 776,
    "sha256": "b094fba89d1bf3b80e9d11f5ac8844adca850fb2c9cf25bf0b6c892fb84b2b31",
    "type": "webp",
    "alpha": false
  },
  "icons/pump-valve-covers.webp": {
    "width": 179,
    "height": 138,
    "sha256": "fafcd0bdd37b1a276af634e46ae7d5e5e2a2a02b20eb8ba9f8caf7e1234ef4d7",
    "type": "webp",
    "alpha": true
  },
  "icons/pump-valve.webp": {
    "width": 179,
    "height": 138,
    "sha256": "ac613de43b913d077dbe9c2460fec904739ed90ef184fc87d6493e6403af2b7f",
    "type": "webp",
    "alpha": true
  },
  "icons/pump-covers-1000.webp": {
    "width": 1000,
    "height": 570,
    "sha256": "17c548b65540f611645f8962fc194bf090fec137f9dbc0df558f3bf3ac3f55bd",
    "type": "webp",
    "alpha": true
  },
  "icons/pump-covers-2000.webp": {
    "width": 2000,
    "height": 1140,
    "sha256": "c87f766abf126d108a1c52a404c252297e61acac658bfeb3befda29c9b91a7e8",
    "type": "webp",
    "alpha": true
  },
  "icons/fan-coil-covers-1000.webp": {
    "width": 1000,
    "height": 570,
    "sha256": "edad200b5e0a5c0138015e6434575b70d3861115635992318f22cb98c749b16d",
    "type": "webp",
    "alpha": true
  },
  "icons/fan-coil-covers-2000.webp": {
    "width": 2000,
    "height": 1140,
    "sha256": "cca1402a59e98443ac30e50540f04df47caf9e5196220b83dd7aa6aa7f06406d",
    "type": "webp",
    "alpha": true
  },
  "icons/scene-pump-and-drive-a.webp": {
    "width": 640,
    "height": 400,
    "sha256": "9e81e111222d987667f0ec3764bd92e658bf4307b74834986a7b8f48254fbc95",
    "type": "webp",
    "alpha": true
  },
  "icons/scene-pump-and-drive-b.webp": {
    "width": 640,
    "height": 400,
    "sha256": "133462d5ed6c3e74b51072305e42376b4b79c5e822ad0f0dc460019a182c8f1a",
    "type": "webp",
    "alpha": true
  },
  "icons/scene-pump-and-drive-s.webp": {
    "width": 336,
    "height": 210,
    "sha256": "8c1022dbf141877f57cc70774774d1406973d15d97ad27f7f7d4deb1860aba6a",
    "type": "webp",
    "alpha": true
  },
  "icons/tower-day-off-1.webp": {
    "width": 4440,
    "height": 618,
    "sha256": "b175ac04ef96c697659fc0ebf62656f4e70b04fdaa70928215d171fc51960a0d",
    "type": "webp",
    "alpha": true
  },
  "icons/tower-day-off-1100.webp": {
    "width": 1100,
    "height": 1225,
    "sha256": "b74834b43290b360d9154ebaf6a42effaa90bb82d3425408a6180a50c8e091e9",
    "type": "webp",
    "alpha": true
  },
  "icons/tower-day-off-2.webp": {
    "width": 4440,
    "height": 618,
    "sha256": "82d504c9c545ce62c938a541caa3d3132b4866bd87400f4ab363078d562378ed",
    "type": "webp",
    "alpha": true
  },
  "icons/tower-day-off-2200.webp": {
    "width": 2200,
    "height": 2450,
    "sha256": "57a47fdaabcdbdd01b52246c563a7dd664bd09c3de0df9ff562f99dac8e1310e",
    "type": "webp",
    "alpha": true
  },
  "icons/tower-day-off-3.webp": {
    "width": 4440,
    "height": 618,
    "sha256": "eeb52497ab6af17c2ce4be9fde6b5e9414672924b2faa5a9392e7f286a5ed829",
    "type": "webp",
    "alpha": true
  },
  "icons/tower-day-off-4.webp": {
    "width": 4440,
    "height": 618,
    "sha256": "2544e9c93e08008ad2f4ce01399fb1cf39f3c5061e6627419da35a0cca97770c",
    "type": "webp",
    "alpha": true
  },
  "icons/tower-day-off-5.webp": {
    "width": 4440,
    "height": 618,
    "sha256": "981be6cd78531b67a8b5ca0c69205d6bc5076e3ebab6c20fd93d83fa60ac18e8",
    "type": "webp",
    "alpha": true
  },
  "icons/tower-day-off-6.webp": {
    "width": 4440,
    "height": 618,
    "sha256": "9c0b4837ba20395905e80f37d9dc59d3ae5369922730a0216e1cc13df3891037",
    "type": "webp",
    "alpha": true
  },
  "icons/tower-day-off-7.webp": {
    "width": 4440,
    "height": 618,
    "sha256": "adf9ca1b6d1ce44f9a3478f5bc3432d9eaa7700c58e74a5c01fba17025365c95",
    "type": "webp",
    "alpha": true
  },
  "icons/tower-day-off-8.webp": {
    "width": 4440,
    "height": 618,
    "sha256": "b47a12f959d575ac4af416dae066170ef419907c36078db98ccf36183b7b4017",
    "type": "webp",
    "alpha": true
  },
  "icons/tower-day-on-1.webp": {
    "width": 4440,
    "height": 618,
    "sha256": "5ca2289a085d79b2f30f5750812d9dee122baeb946df71b65eddac2be10b9dbf",
    "type": "webp",
    "alpha": true
  },
  "icons/tower-day-on-1100.webp": {
    "width": 1100,
    "height": 1225,
    "sha256": "613fd0d36871a4736662130645c81878b3eb30d8e54292faa28826ebb155d615",
    "type": "webp",
    "alpha": true
  },
  "icons/tower-day-on-2.webp": {
    "width": 4440,
    "height": 618,
    "sha256": "4150e954f574f0002436615b2ab84d9f2664576571c338706ad3ba2737e11378",
    "type": "webp",
    "alpha": true
  },
  "icons/tower-day-on-2200.webp": {
    "width": 2200,
    "height": 2450,
    "sha256": "20d76d90da5c09ccb180a635ad7cd6fc15921c09600a485132fc5967f4ebddd1",
    "type": "webp",
    "alpha": true
  },
  "icons/tower-day-on-3.webp": {
    "width": 4440,
    "height": 618,
    "sha256": "c9490866d54c5ebb692e6e07894ffa5b1bd637eda296437f6d70ee93d288f078",
    "type": "webp",
    "alpha": true
  },
  "icons/tower-day-on-4.webp": {
    "width": 4440,
    "height": 618,
    "sha256": "3d4a8101f80dd36ff9e39e656f258febbc76e4fd66c235e2efe86c6b5fe00a11",
    "type": "webp",
    "alpha": true
  },
  "icons/tower-day-on-5.webp": {
    "width": 4440,
    "height": 618,
    "sha256": "80ebd1d2d841c737c6626c5ebe35d81e1467f5e2a8e946a07bf8c8732655e856",
    "type": "webp",
    "alpha": true
  },
  "icons/tower-day-on-6.webp": {
    "width": 4440,
    "height": 618,
    "sha256": "42a015ad39862b1f71836f3123ce8b655675ea651c8724c1c0225f41a92ab579",
    "type": "webp",
    "alpha": true
  },
  "icons/tower-day-on-7.webp": {
    "width": 4440,
    "height": 618,
    "sha256": "7e4eb6f348f0813027913d83610889dc898d6c7050d86d49efcdf952bd8f86be",
    "type": "webp",
    "alpha": true
  },
  "icons/tower-day-on-8.webp": {
    "width": 4440,
    "height": 618,
    "sha256": "af14d96c1ec8f053625213c16f5779eaa769776a3fb6568ccacc88873ef948ac",
    "type": "webp",
    "alpha": true
  },
  "icons/tower-erv1-day-off.webp": {
    "width": 1632,
    "height": 1360,
    "sha256": "49d0f3bb551e970445257da839ea5aa2068e899e05d804096a2b1097a29a107e",
    "type": "webp",
    "alpha": true
  },
  "icons/tower-erv1-day-on.webp": {
    "width": 1632,
    "height": 1360,
    "sha256": "8d3f3704fd32b028f5792b72de61dfbe1004ea661e78815128f31b74c3630f2d",
    "type": "webp",
    "alpha": true
  },
  "icons/tower-erv1-night-off.webp": {
    "width": 1632,
    "height": 1360,
    "sha256": "0645a9c6de370cc3334eaaac33ad10b3486a0df05ec97bbf2476e23b4d7462c8",
    "type": "webp",
    "alpha": true
  },
  "icons/tower-erv1-night-on.webp": {
    "width": 1632,
    "height": 1360,
    "sha256": "fada9d749c6f81fdd2bc6ed746037591755cbf6ffed1f65748541bf1ec921484",
    "type": "webp",
    "alpha": true
  },
  "icons/tower-erv6-day-off.webp": {
    "width": 1632,
    "height": 1360,
    "sha256": "4b667e0c9919d7d8ed82bac5e63caf08255f33326dbbeaf67c04da9a55ee4de8",
    "type": "webp",
    "alpha": true
  },
  "icons/tower-erv6-day-on.webp": {
    "width": 1632,
    "height": 1360,
    "sha256": "cf238112542cd1d752dacd07eb9805cb93f72c77c5b19ee5b543a50e836c9e93",
    "type": "webp",
    "alpha": true
  },
  "icons/tower-erv6-night-off.webp": {
    "width": 1632,
    "height": 1360,
    "sha256": "803e28bae74216cf3acaa9b013c3bc63837edd3ebc0b73140e6d962632157e31",
    "type": "webp",
    "alpha": true
  },
  "icons/tower-erv6-night-on.webp": {
    "width": 1632,
    "height": 1360,
    "sha256": "03d89c3310a235d52c315c7680aab723c05cef26c362f07347411a014c4a7846",
    "type": "webp",
    "alpha": true
  },
  "icons/tower-erv7-day-off.webp": {
    "width": 1632,
    "height": 1360,
    "sha256": "cd099fcff42b12db202aecdf4935544e7d79daf510fb0aabfa53278f47cb580e",
    "type": "webp",
    "alpha": true
  },
  "icons/tower-erv7-day-on.webp": {
    "width": 1632,
    "height": 1360,
    "sha256": "066ec5dde76fa5aa03b18212e2bf501a561052c8dd57c4e53dec2e0207ef0d60",
    "type": "webp",
    "alpha": true
  },
  "icons/tower-erv7-night-off.webp": {
    "width": 1632,
    "height": 1360,
    "sha256": "7d1fce1cdd345d1fcbe1ccc235aba00bfdd1d4ccb4429c166a5eceb28a5e3175",
    "type": "webp",
    "alpha": true
  },
  "icons/tower-erv7-night-on.webp": {
    "width": 1632,
    "height": 1360,
    "sha256": "0359af03cb089f22b49b135550069da5dc3429b9d29b66157641914455f74496",
    "type": "webp",
    "alpha": true
  },
  "icons/tower-night-off-1.webp": {
    "width": 4440,
    "height": 618,
    "sha256": "3b0ddf720ffe84019e5aac5da25fec569fc4f4d1a8f9fa505eed685bf3ec2077",
    "type": "webp",
    "alpha": true
  },
  "icons/tower-night-off-1100.webp": {
    "width": 1100,
    "height": 1225,
    "sha256": "fbe075ce0661857e794e9cba70fe480f9aa7f5521b63fd600769e7a5c06f5048",
    "type": "webp",
    "alpha": true
  },
  "icons/tower-night-off-2.webp": {
    "width": 4440,
    "height": 618,
    "sha256": "01f80642fe6be8deca1957db3c0231a3285faac51f44a2c05fdee6f231bcc1ff",
    "type": "webp",
    "alpha": true
  },
  "icons/tower-night-off-2200.webp": {
    "width": 2200,
    "height": 2450,
    "sha256": "8492eaa17b95a7f752bb6fdba5529f93216b8bbcbc8642c41d8b9d165f438057",
    "type": "webp",
    "alpha": true
  },
  "icons/tower-night-off-3.webp": {
    "width": 4440,
    "height": 618,
    "sha256": "a5f7cee296015a729c96bd986299b4894ea009c2bece9d922ed87eb1a37357d4",
    "type": "webp",
    "alpha": true
  },
  "icons/tower-night-off-4.webp": {
    "width": 4440,
    "height": 618,
    "sha256": "d28949777aa6f1602d7833b4649b0b5511e7ffa9202562f5a931eee1f0ee0315",
    "type": "webp",
    "alpha": true
  },
  "icons/tower-night-off-5.webp": {
    "width": 4440,
    "height": 618,
    "sha256": "ca6c10b844d50f1c327a9916aeb3dd82da832191b5577cb352a5c3b645e1c26b",
    "type": "webp",
    "alpha": true
  },
  "icons/tower-night-off-6.webp": {
    "width": 4440,
    "height": 618,
    "sha256": "eda9c2c43c79db10ad6a7f186857282f8397d40302cf0f6f137dfa97813bb77c",
    "type": "webp",
    "alpha": true
  },
  "icons/tower-night-off-7.webp": {
    "width": 4440,
    "height": 618,
    "sha256": "c6511c674588f68c3101dd81774b8d66269429674a89e2202e4ce13e70d1f962",
    "type": "webp",
    "alpha": true
  },
  "icons/tower-night-off-8.webp": {
    "width": 4440,
    "height": 618,
    "sha256": "011aea9a2b5ba05211a9e338b169908054581c71313cbc230c148e7588cd8209",
    "type": "webp",
    "alpha": true
  },
  "icons/tower-night-on-1.webp": {
    "width": 4440,
    "height": 618,
    "sha256": "706510dd0e5ea567173b0ef0f2ad1c43906dfc2d2aceb1841f100ea6b2879ba2",
    "type": "webp",
    "alpha": true
  },
  "icons/tower-night-on-1100.webp": {
    "width": 1100,
    "height": 1225,
    "sha256": "1323aa676108e2375948ba7cb345069b660ffbe906fd83ed2913d913f542fc87",
    "type": "webp",
    "alpha": true
  },
  "icons/tower-night-on-2.webp": {
    "width": 4440,
    "height": 618,
    "sha256": "f858d2386f99b5328f47162d8955fb9c84e53cae569f14d0f4b1ab4badbd05fa",
    "type": "webp",
    "alpha": true
  },
  "icons/tower-night-on-2200.webp": {
    "width": 2200,
    "height": 2450,
    "sha256": "7286250b4fef5ccf5fbcd38d73d2a76a4efab0daa9d91c650ec1ed5f59e754b1",
    "type": "webp",
    "alpha": true
  },
  "icons/tower-night-on-3.webp": {
    "width": 4440,
    "height": 618,
    "sha256": "023a3032cc19eb82a63a19bbaf95393eab98fa868e6e4fa1517382042680b5d3",
    "type": "webp",
    "alpha": true
  },
  "icons/tower-night-on-4.webp": {
    "width": 4440,
    "height": 618,
    "sha256": "69e3f4920c0054976cfb921a4a4a112d38acf7faabeb37315fa94aa06e3b3039",
    "type": "webp",
    "alpha": true
  },
  "icons/tower-night-on-5.webp": {
    "width": 4440,
    "height": 618,
    "sha256": "fdee03d9365ccaf195e35dd0b75194b1bb72cc93db9105bf7368dad4fc7d474d",
    "type": "webp",
    "alpha": true
  },
  "icons/tower-night-on-6.webp": {
    "width": 4440,
    "height": 618,
    "sha256": "309bd354f221cf03c6b1df69200f6ae068cf6952c52eb6e421c7f9d2b558a53d",
    "type": "webp",
    "alpha": true
  },
  "icons/tower-night-on-7.webp": {
    "width": 4440,
    "height": 618,
    "sha256": "3cafbdadc49b07f5dfd6c3ff642f04bc1d2725795b4640bf2120d59e4eed69a6",
    "type": "webp",
    "alpha": true
  },
  "icons/tower-night-on-8.webp": {
    "width": 4440,
    "height": 618,
    "sha256": "8e3df3dc0c592bfdd95efa760ebfddee1be649b0882f4f3437df7404b04cafab",
    "type": "webp",
    "alpha": true
  },
  "icons/icon-station.webp": {
    "width": 64,
    "height": 64,
    "sha256": "c9e8f0fb01b615c3da86d66219e8b164c087e743606d06200c2c676671392f33",
    "type": "webp",
    "alpha": true
  },
  "icons/icon-config.webp": {
    "width": 64,
    "height": 64,
    "sha256": "8887f1cbf1a0067a5dd96ead72582116309fe70bd96e33ba5c9cdd7aec425b06",
    "type": "webp",
    "alpha": true
  },
  "icons/icon-drivers.webp": {
    "width": 64,
    "height": 64,
    "sha256": "7046ed02734d4c726f452a22fb4ebf194dd33f2d35da9dd44307681ab31cf06a",
    "type": "webp",
    "alpha": true
  },
  "icons/icon-alarm.webp": {
    "width": 64,
    "height": 64,
    "sha256": "c58db98130ef351deaa08a7074b5ea4a72b7956f7950357c52d9bb752af4541c",
    "type": "webp",
    "alpha": true
  },
  "icons/icon-schedule.webp": {
    "width": 64,
    "height": 64,
    "sha256": "9cd664ba2fc3f26364cb2f71c93cfac59128e0cfbc4d683cf1a54e9bb19086d9",
    "type": "webp",
    "alpha": true
  },
  "icons/erv-1000.webp": {
    "width": 1000,
    "height": 625,
    "sha256": "78acf92c782e85d8cb829034e5fca7a6f4c79c71fba0951f254fcaa24427986a",
    "type": "webp",
    "alpha": true
  },
  "icons/erv-2000.webp": {
    "width": 2000,
    "height": 1250,
    "sha256": "a0f4bf0cacbc68c09c0fb93029d56094a233272d814474999f5c020c7d999be9",
    "type": "webp",
    "alpha": true
  },
  "icons/erv-broken-belt.webp": {
    "width": 258,
    "height": 543,
    "sha256": "42bae417a80600e7b92d90fdc96199d46430f363c08a1b260bc9369f16c4fd43",
    "type": "webp",
    "alpha": true
  },
  "icons/erv-condenser-fan.webp": {
    "width": 276,
    "height": 1269,
    "sha256": "6b271e8c4127615eff842be3037f3e5f6a4a0f4f77c29f2310370a3d5b0a2852",
    "type": "webp",
    "alpha": true
  },
  "icons/erv-covers-1000.webp": {
    "width": 1000,
    "height": 625,
    "sha256": "259212a2d0a7d23c9a28d28a24d0c2ac7cb01ad4d31e7788e8c4512fa15661c3",
    "type": "webp",
    "alpha": true
  },
  "icons/erv-covers-2000.webp": {
    "width": 2000,
    "height": 1250,
    "sha256": "51672afb9dc523f02de752322d5d57b0d751f74a472becfd37253a648168a145",
    "type": "webp",
    "alpha": true
  },
  "icons/erv-damper-bypass.webp": {
    "width": 98,
    "height": 2169,
    "sha256": "317592525bf2af46b739364f429771d1371c2e025a5922a6ca77e777e4dc0894",
    "type": "webp",
    "alpha": true
  },
  "icons/erv-damper-exhaust.webp": {
    "width": 182,
    "height": 873,
    "sha256": "978427ec8b4588615bf88cac2cd7641273acdb9a74aba02a301a12a2f9e2aa9e",
    "type": "webp",
    "alpha": true
  },
  "icons/erv-damper-outdoor.webp": {
    "width": 177,
    "height": 2205,
    "sha256": "6b318a030c22104a89937d9d15b7ece3e9322c09f44ce12115cf16c678a0f9f4",
    "type": "webp",
    "alpha": true
  },
  "icons/erv-damper-recirculation.webp": {
    "width": 264,
    "height": 1089,
    "sha256": "8137e452d50059516de231b23537e3235ae007b3a5cb687d0936c679bb4168cf",
    "type": "webp",
    "alpha": true
  },
  "icons/erv-dirty-filter.webp": {
    "width": 185,
    "height": 305,
    "sha256": "c73d67b59c64b1340fc097de11df0d4756b14ddfefa735451a418a73777571cd",
    "type": "webp",
    "alpha": true
  },
  "icons/erv-dirty-wheel.webp": {
    "width": 170,
    "height": 397,
    "sha256": "205b25027c28717ff044042f278931d8d26f14e7c4a8cd60fc20c8a47957ba27",
    "type": "webp",
    "alpha": true
  },
  "icons/erv-exhaust-fan.webp": {
    "width": 135,
    "height": 1206,
    "sha256": "563d176f567e1dd907aec68157846e875c92348480d4bf5fa9976559254045de",
    "type": "webp",
    "alpha": false
  },
  "icons/erv-flames.webp": {
    "width": 191,
    "height": 87,
    "sha256": "7ec0eb5383793ff299f304402094862d189607493cac97fdbc206d893b81abaa",
    "type": "webp",
    "alpha": true
  },
  "icons/erv-frost.webp": {
    "width": 170,
    "height": 397,
    "sha256": "6a4fc043c054590236a00cc45a64a0214c34af8c5368fef99467398ad2f56afb",
    "type": "webp",
    "alpha": true
  },
  "icons/erv-full-pan.webp": {
    "width": 240,
    "height": 91,
    "sha256": "249477285d0f4bbda97201e9834a82ae3a9596185241cccbd709a2a2cc86a85d",
    "type": "webp",
    "alpha": true
  },
  "icons/erv-supply-fan.webp": {
    "width": 128,
    "height": 1179,
    "sha256": "c051635d83d83d7ad515d005ac49dbec12314ccde0cd79244365485f48b36eec",
    "type": "webp",
    "alpha": false
  },
  "icons/erv-wheel.webp": {
    "width": 170,
    "height": 4764,
    "sha256": "aa55f287cd7623a3e0adeda15c9b80d7f22fd4ac3cbd63cb9ba3d80b1e334672",
    "type": "webp",
    "alpha": false
  },
  "icons/scene-energy-recovery-a.webp": {
    "width": 640,
    "height": 400,
    "sha256": "956b2355908370c5cb8a82b9239810e120c48760b5fcf10a890bf00006bf919e",
    "type": "webp",
    "alpha": true
  },
  "icons/scene-energy-recovery-b.webp": {
    "width": 640,
    "height": 400,
    "sha256": "7886afaaadb17afd7c25fcaabfee098ae34bb9dcb7f7322d61f17d2ff30c4740",
    "type": "webp",
    "alpha": true
  },
  "icons/scene-energy-recovery-s.webp": {
    "width": 336,
    "height": 210,
    "sha256": "d94a5b9f78aefc43bc0629af4848a228515e8d9e7a75925f081ed4466bb959db",
    "type": "webp",
    "alpha": true
  },
  "icons/control-panel-parts.webp": {
    "width": 1440,
    "height": 1488,
    "sha256": "5af6a0ba49c5d8bad23d7a3b67e33758ca7bd46cf0b92feeae1853475faec103",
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
