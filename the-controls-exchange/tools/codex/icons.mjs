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
  "icons/control-panel-720.webp": {
    "width": 720,
    "height": 744,
    "sha256": "49459e982911af7c7257b5e4e618f09b6e1bc3f59481484805bb821d5c7e757f",
    "type": "webp",
    "alpha": true
  },
  "icons/control-panel-1440.webp": {
    "width": 1440,
    "height": 1488,
    "sha256": "bb0fad189ed71b61ff2d7d59101c24038fbb8d535a6dd92dede8174a2a0f7785",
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
  "icons/air-handler-1000.webp": {
    "width": 1000,
    "height": 452,
    "sha256": "d2fc1ef0dd5977d96521f5d27a3fdb59f1463ecbfb07f5b19a0f6423ba276900",
    "type": "webp",
    "alpha": true
  },
  "icons/air-handler-2000.webp": {
    "width": 2000,
    "height": 905,
    "sha256": "20cb01a87eedd2447a2ab33472d6ff0121febd7b9eb32141e2385f940712162f",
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
  "icons/air-handler-dampers-outside.webp": {
    "width": 228,
    "height": 6631,
    "sha256": "4c4c366d7ce36e4da53391ed3e0ae39b3b46f9b28a8639796a8d00f5983960b3",
    "type": "webp",
    "alpha": true
  },
  "icons/air-handler-dampers-relief.webp": {
    "width": 187,
    "height": 3211,
    "sha256": "52be9ccbc589cc2eadd5045f8eb2556138437791b571a9b83186212cf3f0a5a0",
    "type": "webp",
    "alpha": true
  },
  "icons/air-handler-dampers-return.webp": {
    "width": 242,
    "height": 2774,
    "sha256": "22bc25428cf996e3e98db7a776d181a8f4f70f7519e7e0486e7dedfdf6207610",
    "type": "webp",
    "alpha": true
  },
  "icons/air-handler-filter.webp": {
    "width": 182,
    "height": 426,
    "sha256": "5bd7ece3ee8b75cd6fc0d93341b8070e4017c4f841a83698047aad4ffad05b89",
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
  "icons/air-handler-panels-1000.webp": {
    "width": 1000,
    "height": 452,
    "sha256": "1d1f92fe09b1d99f92f3c437ed58617fcdf62a781172cccc76cadd82a81bd66e",
    "type": "webp",
    "alpha": true
  },
  "icons/air-handler-panels-2000.webp": {
    "width": 2000,
    "height": 905,
    "sha256": "83b8d0dd233dedde00d94f6ddbe0a872fea20199dc3980a406357dfcb51d500e",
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
  "icons/scene-air-handler-a.webp": {
    "width": 640,
    "height": 400,
    "sha256": "c8e28c73b3843c284ae05d0f6695b055b45a8d9cd9de5dcd4b204f9614b2b01c",
    "type": "webp",
    "alpha": true
  },
  "icons/scene-air-handler-b.webp": {
    "width": 640,
    "height": 400,
    "sha256": "8b6ddce7987d0a801be0ea1ef305a2728979f7aeee003e342b1f63ddc71bf977",
    "type": "webp",
    "alpha": true
  },
  "icons/hot-plant-1000.webp": {
    "width": 1000,
    "height": 575,
    "sha256": "b8bf1dffe8258f306b455dc1b78ef101254b82089ec63a215a7d898db48ed782",
    "type": "webp",
    "alpha": true
  },
  "icons/hot-plant-2000.webp": {
    "width": 2000,
    "height": 1150,
    "sha256": "f28aeac9e80306d4bb46329e376f63f177eb773b1e27e515b1d10bf22d794759",
    "type": "webp",
    "alpha": true
  },
  "icons/hot-plant-covers-1000.webp": {
    "width": 1000,
    "height": 575,
    "sha256": "1df3c85e158c55237a8161481ae8157f79ee182a5bab23caf53e949b3b938e14",
    "type": "webp",
    "alpha": true
  },
  "icons/hot-plant-covers-2000.webp": {
    "width": 2000,
    "height": 1150,
    "sha256": "d5d25348bf7e2001025e6daaccfd460f15c1c294248a2afe18f9fc2af62b4eca",
    "type": "webp",
    "alpha": true
  },
  "icons/hot-plant-snow.webp": {
    "width": 985,
    "height": 286,
    "sha256": "594f5ace044a4eb93c9660412bcbb8a2427ab73586edffdc67caddac5f85fed5",
    "type": "webp",
    "alpha": true
  },
  "icons/scene-hot-water-plant-a.webp": {
    "width": 640,
    "height": 400,
    "sha256": "9a7d1ed4a25d9ece3781a96c93769f15c7e9936be3bbc8d4329dafa67bd511b2",
    "type": "webp",
    "alpha": true
  },
  "icons/scene-hot-water-plant-b.webp": {
    "width": 640,
    "height": 400,
    "sha256": "284140f7af6632223b5c65cbbc36db8d62545edfc9ba5b38599889c34dba663a",
    "type": "webp",
    "alpha": true
  },
  "icons/water-plant-1000.webp": {
    "width": 1000,
    "height": 570,
    "sha256": "dc48e33b6203e5a4b70a91c40f453137fa16ca4c44b7748fa5eca3c0af6dce97",
    "type": "webp",
    "alpha": true
  },
  "icons/water-plant-2000.webp": {
    "width": 2000,
    "height": 1140,
    "sha256": "d95b4e7c59889cc2801f1dfe5840739487fe52dbea7649e039db9caa0d1c0e25",
    "type": "webp",
    "alpha": true
  },
  "icons/water-plant-covers-1000.webp": {
    "width": 1000,
    "height": 570,
    "sha256": "7866435e8a4b4afd7cd97b58de5320a439b97a177bf47b7691ef0b829eba141f",
    "type": "webp",
    "alpha": true
  },
  "icons/water-plant-covers-2000.webp": {
    "width": 2000,
    "height": 1140,
    "sha256": "91e54a7811c510085f100a283b0d4fa3a8f7872f444f7b5cc836b077f27184a1",
    "type": "webp",
    "alpha": true
  },
  "icons/water-plant-supply-fan.webp": {
    "width": 123,
    "height": 1467,
    "sha256": "17074f50ee5fb0b06354ab5e1a23342695fab8c5d3efd34432dff89d8b7fd208",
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
  "icons/vav-box-1000.webp": {
    "width": 1000,
    "height": 570,
    "sha256": "e4246b472bcfd6a8af3207054b63ddc3a7a250cf2631b2699221a1911e3e2e6e",
    "type": "webp",
    "alpha": true
  },
  "icons/vav-box-2000.webp": {
    "width": 2000,
    "height": 1140,
    "sha256": "d81d5c875295cd0c4149e39c778c346b718c10f5a7c4f1e712998ba73e2b42ca",
    "type": "webp",
    "alpha": true
  },
  "icons/vav-box-covers-1000.webp": {
    "width": 1000,
    "height": 570,
    "sha256": "5dea8807b874402b1a5e93929683fbb943a586f10948944433699ea969b10678",
    "type": "webp",
    "alpha": true
  },
  "icons/vav-box-covers-2000.webp": {
    "width": 2000,
    "height": 1140,
    "sha256": "418e3705b10230223eb8920bcbd7be6d60998d1cabf1790c40162bcec810f9b2",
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
  "icons/vav-box-lamp.webp": {
    "width": 552,
    "height": 345,
    "sha256": "31b8ccadefe6e47a450b61ed51ed50a7a87d0d13a76a23884487fd827d4a022b",
    "type": "webp",
    "alpha": true
  },
  "icons/vav-box-sun.webp": {
    "width": 710,
    "height": 646,
    "sha256": "08b85fd3442c7f905dbea847bb22aaf6dd116cd0fa02baac914422537395a2ab",
    "type": "webp",
    "alpha": true
  },
  "icons/vav-box-tube.webp": {
    "width": 437,
    "height": 171,
    "sha256": "b35aa9dd6b23667ef23c12e8416633cf6ed42b446cecd98e9a9b099b8d75bfa1",
    "type": "webp",
    "alpha": true
  },
  "icons/scene-chilled-water-plant-a.webp": {
    "width": 640,
    "height": 400,
    "sha256": "530dbf2cc54e9a1af62dac616a32da080e7ca526f07f9ea5a5e907beadcbe8bd",
    "type": "webp",
    "alpha": true
  },
  "icons/scene-chilled-water-plant-b.webp": {
    "width": 640,
    "height": 400,
    "sha256": "1196108c6aa410d7b0aec77469cc389eec4fe86ebe85a9a9f1f0a98498f16a7e",
    "type": "webp",
    "alpha": true
  },
  "icons/scene-vav-box-a.webp": {
    "width": 640,
    "height": 400,
    "sha256": "a15be58e91e4ff4e2c3ca00e5abfcf2c049599cada3d4d0b58ff7daa2a0ea34f",
    "type": "webp",
    "alpha": true
  },
  "icons/scene-vav-box-b.webp": {
    "width": 640,
    "height": 400,
    "sha256": "9693be80227762c5a74ba2c759654f0579b981a91bbb0f563cd01ac11440cdae",
    "type": "webp",
    "alpha": true
  },
  "icons/control-loop-1000.webp": {
    "width": 1000,
    "height": 575,
    "sha256": "421c977eaf11619505b0fb506d7b4de49f65baf774f513d7146becb31aa03d45",
    "type": "webp",
    "alpha": true
  },
  "icons/control-loop-2000.webp": {
    "width": 2000,
    "height": 1150,
    "sha256": "9f49631252eac0cb002c62568af8ce5cb01f493b633c9873dab145a9e02dd877",
    "type": "webp",
    "alpha": true
  },
  "icons/control-loop-covers-1000.webp": {
    "width": 1000,
    "height": 575,
    "sha256": "9a84e761403713294981728ee8a649ec15debc891392baf2758a82fb84c36ef2",
    "type": "webp",
    "alpha": true
  },
  "icons/control-loop-covers-2000.webp": {
    "width": 2000,
    "height": 1150,
    "sha256": "b7e787b450b7fe48b8c282e85f653703de80dab2c7cd1d3664abf990027a3064",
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
  "icons/control-loop-valve.webp": {
    "width": 500,
    "height": 665,
    "sha256": "462c8b387472259a32e798c3a17496da983bbc782aceac4fbe323e50df38b0b7",
    "type": "webp",
    "alpha": true
  },
  "icons/scene-control-loop-a.webp": {
    "width": 640,
    "height": 400,
    "sha256": "6d3ba6596d717b75589ef66d010514eadae1bdcceb9cb3f0214dd37bc92df7f2",
    "type": "webp",
    "alpha": true
  },
  "icons/scene-control-loop-b.webp": {
    "width": 640,
    "height": 400,
    "sha256": "4dd39571dce34239ef89bb84fdceab5c11162b88d3e75c6828fae10455ed6614",
    "type": "webp",
    "alpha": true
  },
  "icons/mstp-bus-1000.webp": {
    "width": 1000,
    "height": 575,
    "sha256": "6d848332b0e9391b2b7fe07b1e41b4e9e27cf7896cc1a0fb07b8a093b3c22f18",
    "type": "webp",
    "alpha": true
  },
  "icons/mstp-bus-2000.webp": {
    "width": 2000,
    "height": 1150,
    "sha256": "b8ae29c4255c6bc670158f5f54aef6dbd0d6962ab58fcb860efa880554a40fa5",
    "type": "webp",
    "alpha": true
  },
  "icons/mstp-bus-broken.webp": {
    "width": 119,
    "height": 90,
    "sha256": "a6bad88709563d94727ffc1f7c3d7da3d6bc5b32c973cb2b4c0f3500b92f0a73",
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
  "icons/mstp-bus-lower.webp": {
    "width": 1860,
    "height": 253,
    "sha256": "7ed9fd8e564c19dc77b042b7f72fb6a6d6326a7ecd85e33ba42f35d8db8ded64",
    "type": "webp",
    "alpha": true
  },
  "icons/mstp-bus-noend.webp": {
    "width": 52,
    "height": 52,
    "sha256": "a77ff0ebc199ed4fa4aefd68e1b199a12163311e7cdbde2ecd5cbb31300c8a08",
    "type": "webp",
    "alpha": true
  },
  "icons/mstp-bus-third.webp": {
    "width": 49,
    "height": 51,
    "sha256": "6003da9b71dff3d75d26a927f5a856e621e411a93ce9bcbe2fadaa2b24ae3aa0",
    "type": "webp",
    "alpha": true
  },
  "icons/mstp-bus-upper.webp": {
    "width": 1925,
    "height": 211,
    "sha256": "d76bbcbd4fc3abbe2ebd2b661b6f47a33f9656a6ee53c7d1e8db6c4e2f7eb87f",
    "type": "webp",
    "alpha": true
  },
  "icons/scene-mstp-bus-a.webp": {
    "width": 640,
    "height": 400,
    "sha256": "c44108a1184b0cca854e2424a4df7ee60db2dca6482a632c4a0d60bad2f877c8",
    "type": "webp",
    "alpha": true
  },
  "icons/scene-mstp-bus-b.webp": {
    "width": 640,
    "height": 400,
    "sha256": "89849fbfbb35f2dcd9d225d676b144d7a39e175a5fa69d513f1f2bda5debc561",
    "type": "webp",
    "alpha": true
  },
  "icons/io-board-1000.webp": {
    "width": 1000,
    "height": 575,
    "sha256": "6abdc60bbd50d3ab7d7266d0b992e65f0ac1f566849a89022330e09bf888e49f",
    "type": "webp",
    "alpha": true
  },
  "icons/io-board-2000.webp": {
    "width": 2000,
    "height": 1150,
    "sha256": "d916dff87efe77547668cfa07d9e9471fec0b7fae9914218fc14f16298c40276",
    "type": "webp",
    "alpha": true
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
  "icons/scene-inputs-and-outputs-a.webp": {
    "width": 640,
    "height": 400,
    "sha256": "79faa83769dde52efd26b247ef3672f8f87d871de09a0156d28a82ed46541d6f",
    "type": "webp",
    "alpha": true
  },
  "icons/scene-inputs-and-outputs-b.webp": {
    "width": 640,
    "height": 400,
    "sha256": "12aa8c14f88cbeb1b5fb17f78fa58e3a9a47dc8e0e21214afdaa32caf6c33e72",
    "type": "webp",
    "alpha": true
  },
  "icons/building-network-1000.webp": {
    "width": 1000,
    "height": 600,
    "sha256": "a0ef18537a5176b1756ea5e78551d466a97387b17e4efd86ff62614f138ed023",
    "type": "webp",
    "alpha": true
  },
  "icons/building-network-2000.webp": {
    "width": 2000,
    "height": 1200,
    "sha256": "63a596f9e5294b8be763f49c3d6a703447fff02390b8156ee5a176f19ec68707",
    "type": "webp",
    "alpha": true
  },
  "icons/building-network-laptop-floor-1.webp": {
    "width": 436,
    "height": 271,
    "sha256": "86dd38ea77e172907ab415696cea8c9c1eea1204b41973c11a13a7774717af79",
    "type": "webp",
    "alpha": true
  },
  "icons/building-network-laptop-floor-2.webp": {
    "width": 444,
    "height": 426,
    "sha256": "923867b4b30b31efbd697b0c5d31dd9015d75bd3c3c37d20c83c413eeed13f0d",
    "type": "webp",
    "alpha": true
  },
  "icons/building-network-loose-cable.webp": {
    "width": 230,
    "height": 244,
    "sha256": "4cb16aa0d7699799733958f781af13dba42a9e95e7b538f4ce08fb42783d4052",
    "type": "webp",
    "alpha": true
  },
  "icons/building-network-patch-cable-laptop.webp": {
    "width": 97,
    "height": 144,
    "sha256": "b5836d43eabc30f54fbaac0353b609fc9e7cb0d04f00a66744d33a7cb7e9f2c3",
    "type": "webp",
    "alpha": true
  },
  "icons/building-network-patch-cable.webp": {
    "width": 97,
    "height": 144,
    "sha256": "77bfd84b477cdb6f018725df1c5cf36f4b8c2c26f6c0120aa1130439aceda56f",
    "type": "webp",
    "alpha": true
  },
  "icons/scene-building-network-a.webp": {
    "width": 640,
    "height": 400,
    "sha256": "c0daf090d90bae6b95cf927fc5abb796b69e9bf477f32062e4f4b8eb97b778a3",
    "type": "webp",
    "alpha": true
  },
  "icons/scene-building-network-b.webp": {
    "width": 640,
    "height": 400,
    "sha256": "b3740f6278e8b2102f978aa74d956ccc50ded94695f51ba682f9d25c4e22f83b",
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
  "icons/collection-alc-webctrl.webp": {
    "width": 720,
    "height": 450,
    "sha256": "7d32729b69cc3bda032ec6e9c6aef0a21eadb6be2c402c6e44ed75322648c314",
    "type": "webp",
    "alpha": true
  },
  "icons/collection-bas-fundamentals.webp": {
    "width": 720,
    "height": 450,
    "sha256": "d9e3b089460ac555e8a9f3d093818d4496c0e86d73e887251435c21d9f302455",
    "type": "webp",
    "alpha": true
  },
  "icons/collection-carrier-ivu.webp": {
    "width": 720,
    "height": 450,
    "sha256": "ce50005ed57c22d145b6964e47b415ec6b3e014b8eebbb26af88b33fa6f87aa3",
    "type": "webp",
    "alpha": true
  },
  "icons/collection-communication-protocols.webp": {
    "width": 720,
    "height": 450,
    "sha256": "74cd130fc675e47d2910a2a062f9bc0f1be3b689b9dbccfc35128eba2ba87ad5",
    "type": "webp",
    "alpha": false
  },
  "icons/collection-delta-controls.webp": {
    "width": 720,
    "height": 450,
    "sha256": "ff80c2e99e0ce6626e873a75048cf3d96bb332de9163994512546058eab48082",
    "type": "webp",
    "alpha": false
  },
  "icons/collection-distech-gfx.webp": {
    "width": 720,
    "height": 450,
    "sha256": "0cf7ae42eea150250836ab82999078ba6236644c64452412aeb641cea50cfe9e",
    "type": "webp",
    "alpha": true
  },
  "icons/collection-honeywell-ciper.webp": {
    "width": 720,
    "height": 450,
    "sha256": "83eee0f906bb34eba13c02e6415673effb6bac2929aba385b7de70d6bae3eca4",
    "type": "webp",
    "alpha": true
  },
  "icons/collection-honeywell-classic-spyder.webp": {
    "width": 720,
    "height": 450,
    "sha256": "1532a8c52f89bb87693208e033a19daeac4873ebf85094527002c9e7a7caee76",
    "type": "webp",
    "alpha": false
  },
  "icons/collection-honeywell-optimizer-irm.webp": {
    "width": 720,
    "height": 450,
    "sha256": "a80da619fb2bb054059bd7ad699a6501933aabcad0371784a5609519b6c8d0ea",
    "type": "webp",
    "alpha": false
  },
  "icons/collection-honeywell-spyder-model-5-7.webp": {
    "width": 720,
    "height": 450,
    "sha256": "434817f8a4ee7e1388a7c870ed60314db41a14fb800b093886bbada3c2ab1c94",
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
    "sha256": "0e5ce60a05aa8b92d2bbcdea8084eb4497f737635a2cf13ee638f643d5e28223",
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
    "sha256": "a0f531ee697ac5e2af66f94357129bd8631ba32b193d1a16bf5f55badfb25142",
    "type": "webp",
    "alpha": true
  },
  "icons/collection-niagara-5.webp": {
    "width": 720,
    "height": 450,
    "sha256": "7565461228fcf903c5765a985dc74de103733e3b47f4409651be456510432560",
    "type": "webp",
    "alpha": true
  },
  "icons/collection-niagara-ax.webp": {
    "width": 720,
    "height": 450,
    "sha256": "9979b6b40eeca1a15abf3d5629479f65078b01d9b7dc94e58c2ade4d3e1f642d",
    "type": "webp",
    "alpha": false
  },
  "icons/collection-schneider-ecostruxure.webp": {
    "width": 720,
    "height": 450,
    "sha256": "e0f5066381c1437b291540ceaf5359599f000f56cbc83a080700bae83a7a11ef",
    "type": "webp",
    "alpha": true
  },
  "icons/collection-siemens-desigo-apogee.webp": {
    "width": 720,
    "height": 450,
    "sha256": "1def34a6f8d132eb7d386b376c63858341912055c49b5bf9d3e536c07d4d7cd9",
    "type": "webp",
    "alpha": true
  },
  "icons/collection-trane-tracer.webp": {
    "width": 720,
    "height": 450,
    "sha256": "3ca0b9f925a0f142fba7c56b79a885a12e675c92d490920b9862701de78138d5",
    "type": "webp",
    "alpha": true
  },
  "icons/building-day-1100.webp": {
    "width": 1100,
    "height": 387,
    "sha256": "c13db2069981e9df23947aa633e6836778ff26273cec8bb3c9fd576dfe76e831",
    "type": "webp",
    "alpha": true
  },
  "icons/building-day-2200.webp": {
    "width": 2200,
    "height": 773,
    "sha256": "305d47d65e668ebb675d95dc4a24209d906f9c5b0d90fbb15c1b27cc08a45a94",
    "type": "webp",
    "alpha": true
  },
  "icons/building-night-1100.webp": {
    "width": 1100,
    "height": 387,
    "sha256": "a621fcdeea728d173cd8e63fd545196cbc20a7dc50cc5132abf112270020dae7",
    "type": "webp",
    "alpha": true
  },
  "icons/building-night-2200.webp": {
    "width": 2200,
    "height": 773,
    "sha256": "797141f4e4aa15ccc517cc700330c0d860f6b2521b304387bb2d251213e58dcd",
    "type": "webp",
    "alpha": true
  },
  "icons/nav-icons.webp": {
    "width": 748,
    "height": 748,
    "sha256": "ea70772578ba80781b82efb23725330cff5795f01c3147d6c15abbfd080ee78d",
    "type": "webp",
    "alpha": true
  },
  "icons/nav-icons-6.webp": {
    "width": 1360,
    "height": 816,
    "sha256": "14e3ad168ea9dd135247775d710ecdcbc45361adc5a19eaf6c8d7929f494c280",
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
