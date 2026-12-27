import {createHash} from 'node:crypto';
// Fixed local artwork: original interface symbols and reviewed identifying logos.
// Manufacturer and creator marks identify subjects/publishers, not endorsement.
// Shared Lucid-style gradients; every page that draws icons includes this once.
export const ICON_DEFS="<svg class=\"icon-defs\" aria-hidden=\"true\" focusable=\"false\" width=\"0\" height=\"0\"><defs><linearGradient id=\"cxl-metal\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#ffffff\"/><stop offset=\".5\" stop-color=\"#e4e7ea\"/><stop offset=\"1\" stop-color=\"#b9bfc5\"/></linearGradient><linearGradient id=\"cxl-steel\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#eef0f2\"/><stop offset=\".5\" stop-color=\"#b8bec4\"/><stop offset=\"1\" stop-color=\"#7f878f\"/></linearGradient><linearGradient id=\"cxl-dark\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#7b838b\"/><stop offset=\".5\" stop-color=\"#4a5157\"/><stop offset=\"1\" stop-color=\"#2a2f34\"/></linearGradient><linearGradient id=\"cxl-gold\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#fff4b8\"/><stop offset=\".5\" stop-color=\"#f4c64e\"/><stop offset=\"1\" stop-color=\"#c8891a\"/></linearGradient><linearGradient id=\"cxl-fox\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#ffd27a\"/><stop offset=\".5\" stop-color=\"#f0962a\"/><stop offset=\"1\" stop-color=\"#bd630f\"/></linearGradient><linearGradient id=\"cxl-blue\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#a8d6ff\"/><stop offset=\".5\" stop-color=\"#3f8ddc\"/><stop offset=\"1\" stop-color=\"#1c5aa7\"/></linearGradient><linearGradient id=\"cxl-screen\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#9cc8f4\"/><stop offset=\".5\" stop-color=\"#3a7cd0\"/><stop offset=\"1\" stop-color=\"#1c4c99\"/></linearGradient><linearGradient id=\"cxl-red\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#ff9a86\"/><stop offset=\".5\" stop-color=\"#e33f2c\"/><stop offset=\"1\" stop-color=\"#a91e12\"/></linearGradient><linearGradient id=\"cxl-cream\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#fffdf0\"/><stop offset=\".5\" stop-color=\"#f8e7b2\"/><stop offset=\"1\" stop-color=\"#e9cd7f\"/></linearGradient><linearGradient id=\"cxl-paper\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#ffffff\"/><stop offset=\".5\" stop-color=\"#f3f4f6\"/><stop offset=\"1\" stop-color=\"#dde0e4\"/></linearGradient><linearGradient id=\"cxl-folder\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#fff0b3\"/><stop offset=\".5\" stop-color=\"#f7cf5c\"/><stop offset=\"1\" stop-color=\"#dca22a\"/></linearGradient><linearGradient id=\"cxl-folderb\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#f6d56b\"/><stop offset=\".5\" stop-color=\"#e5ae33\"/><stop offset=\"1\" stop-color=\"#c78c1c\"/></linearGradient><linearGradient id=\"cxl-green\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#d4f7c4\"/><stop offset=\".5\" stop-color=\"#5cc44f\"/><stop offset=\"1\" stop-color=\"#2c8a2b\"/></linearGradient><linearGradient id=\"cxl-purple\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#ead8fb\"/><stop offset=\".5\" stop-color=\"#a274db\"/><stop offset=\"1\" stop-color=\"#6b40a8\"/></linearGradient><linearGradient id=\"cxl-glass\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#ffffff\"/><stop offset=\".5\" stop-color=\"#eef4fa\"/><stop offset=\"1\" stop-color=\"#c9d7e5\"/></linearGradient><linearGradient id=\"cxl-sky\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#d7efff\"/><stop offset=\".5\" stop-color=\"#9fd2f7\"/><stop offset=\"1\" stop-color=\"#6bb2e6\"/></linearGradient><linearGradient id=\"cxl-chart\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#fde9a0\"/><stop offset=\".5\" stop-color=\"#f2c24c\"/><stop offset=\"1\" stop-color=\"#d39421\"/></linearGradient><linearGradient id=\"cxl-wood\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#c99a63\"/><stop offset=\".5\" stop-color=\"#9a6a36\"/><stop offset=\"1\" stop-color=\"#6f4a22\"/></linearGradient><linearGradient id=\"cxl-orange\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#ffd08a\"/><stop offset=\".5\" stop-color=\"#f59a32\"/><stop offset=\"1\" stop-color=\"#c9650e\"/></linearGradient><linearGradient id=\"cxl-steelh\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"0\"><stop offset=\"0\" stop-color=\"#8a929a\"/><stop offset=\"0.3\" stop-color=\"#f7f9fa\"/><stop offset=\"0.65\" stop-color=\"#bcc3c9\"/><stop offset=\"1\" stop-color=\"#6d757d\"/></linearGradient><linearGradient id=\"cxl-goldh\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"0\"><stop offset=\"0\" stop-color=\"#c88d1c\"/><stop offset=\"0.28\" stop-color=\"#ffeeb0\"/><stop offset=\"0.62\" stop-color=\"#efba42\"/><stop offset=\"1\" stop-color=\"#a96d0c\"/></linearGradient><linearGradient id=\"cxl-case\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#fdfdfc\"/><stop offset=\"0.55\" stop-color=\"#e9ebe8\"/><stop offset=\"1\" stop-color=\"#c6cbc9\"/></linearGradient><linearGradient id=\"cxl-char\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#6d757d\"/><stop offset=\"0.12\" stop-color=\"#454c53\"/><stop offset=\"1\" stop-color=\"#22272b\"/></linearGradient><linearGradient id=\"cxl-lcd\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#2b5f8f\"/><stop offset=\"1\" stop-color=\"#0f2f52\"/></linearGradient><radialGradient id=\"cxl-bgreen\" cx=\".36\" cy=\".3\" r=\".75\"><stop offset=\"0\" stop-color=\"#eaffdf\"/><stop offset=\"0.5\" stop-color=\"#55c647\"/><stop offset=\"1\" stop-color=\"#1c7a1d\"/></radialGradient><radialGradient id=\"cxl-bpurple\" cx=\".36\" cy=\".3\" r=\".75\"><stop offset=\"0\" stop-color=\"#f3e6ff\"/><stop offset=\"0.5\" stop-color=\"#a06fe0\"/><stop offset=\"1\" stop-color=\"#56309a\"/></radialGradient><radialGradient id=\"cxl-borange\" cx=\".36\" cy=\".3\" r=\".75\"><stop offset=\"0\" stop-color=\"#fff0cf\"/><stop offset=\"0.5\" stop-color=\"#f59a32\"/><stop offset=\"1\" stop-color=\"#b1560a\"/></radialGradient><radialGradient id=\"cxl-bblue\" cx=\".36\" cy=\".3\" r=\".75\"><stop offset=\"0\" stop-color=\"#e2f2ff\"/><stop offset=\"0.5\" stop-color=\"#4a97e6\"/><stop offset=\"1\" stop-color=\"#1a55a3\"/></radialGradient><radialGradient id=\"cxl-bred\" cx=\".36\" cy=\".3\" r=\".75\"><stop offset=\"0\" stop-color=\"#ffe0d8\"/><stop offset=\"0.5\" stop-color=\"#e8412e\"/><stop offset=\"1\" stop-color=\"#96170c\"/></radialGradient><radialGradient id=\"cxl-moon\" cx=\".36\" cy=\".3\" r=\".75\"><stop offset=\"0\" stop-color=\"#fffbe0\"/><stop offset=\"0.5\" stop-color=\"#f6cb55\"/><stop offset=\"1\" stop-color=\"#bd7d10\"/></radialGradient></defs></svg>";

export const ICON_ART=Object.freeze({
  "protocol-opcua": "<img class=\"logo-image\" src=\"icons/protocol-opcua.png\" alt=\"\" width=\"128\" height=\"128\" decoding=\"async\">",
  "wall-module": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-119.5\" y=\"-34.5\" width=\"187\" height=\"170\"/></svg>",
  "plc": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-0.5\" y=\"-51.5\" width=\"187\" height=\"170\"/></svg>",
  "creator-saia-burgess-controls": "<img class=\"logo-image\" src=\"icons/creator-saia-burgess-controls.png\" alt=\"\" width=\"128\" height=\"128\" decoding=\"async\">",
  "creator-connectiontimeout": "<img class=\"logo-image\" src=\"icons/creator-connectiontimeout.png\" alt=\"\" width=\"128\" height=\"128\" decoding=\"async\">",
  "protocol-lorawan": "<img class=\"logo-image\" src=\"icons/protocol-lorawan.png\" alt=\"\" width=\"192\" height=\"72\" decoding=\"async\">",
  "protocol-lora": "<img class=\"logo-image\" src=\"icons/protocol-lora.png\" alt=\"\" width=\"192\" height=\"72\" decoding=\"async\">",
  "creator-lumenradio": "<img class=\"logo-image\" src=\"icons/creator-lumenradio.png\" alt=\"\" width=\"128\" height=\"128\" decoding=\"async\">",
  "protocol-communications": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-119.5\" y=\"-51.5\" width=\"187\" height=\"170\"/></svg>",
  "vykon-pro": "<img class=\"logo-image\" src=\"icons/brand-vykon.png\" alt=\"\" width=\"128\" height=\"128\" decoding=\"async\">",
  "folder": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-0.5\" y=\"-17.5\" width=\"187\" height=\"170\"/></svg>",
  "folder-up": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-17.5\" y=\"-17.5\" width=\"187\" height=\"170\"/></svg>",
  "folder-back": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-34.5\" y=\"-17.5\" width=\"187\" height=\"170\"/></svg>",
  "folder-forward": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-51.5\" y=\"-17.5\" width=\"187\" height=\"170\"/></svg>",
  "host": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-0.5\" y=\"-0.5\" width=\"187\" height=\"170\"/></svg>",
  "platform": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-17.5\" y=\"-0.5\" width=\"187\" height=\"170\"/></svg>",
  "station": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-34.5\" y=\"-0.5\" width=\"187\" height=\"170\"/></svg>",
  "config": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-68.5\" y=\"-0.5\" width=\"187\" height=\"170\"/></svg>",
  "services": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-85.5\" y=\"-0.5\" width=\"187\" height=\"170\"/></svg>",
  "drivers": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-102.5\" y=\"-0.5\" width=\"187\" height=\"170\"/></svg>",
  "files": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-170.5\" y=\"-0.5\" width=\"187\" height=\"170\"/></svg>",
  "backup": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-102.5\" y=\"-51.5\" width=\"187\" height=\"170\"/></svg>",
  "document": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-68.5\" y=\"-17.5\" width=\"187\" height=\"170\"/></svg>",
  "history": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-34.5\" y=\"-51.5\" width=\"187\" height=\"170\"/></svg>",
  "alarm": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-17.5\" y=\"-51.5\" width=\"187\" height=\"170\"/></svg>",
  "schedule": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-51.5\" y=\"-51.5\" width=\"187\" height=\"170\"/></svg>",
  "security": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-68.5\" y=\"-51.5\" width=\"187\" height=\"170\"/></svg>",
  "query": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-102.5\" y=\"-17.5\" width=\"187\" height=\"170\"/></svg>",
  "qx-sim": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-0.5\" y=\"-85.5\" width=\"187\" height=\"170\"/></svg>",
  "ppcl-sim": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-102.5\" y=\"-85.5\" width=\"187\" height=\"170\"/></svg>",
  "gfx-sim": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-85.5\" y=\"-85.5\" width=\"187\" height=\"170\"/></svg>",
  "cct-sim": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-68.5\" y=\"-85.5\" width=\"187\" height=\"170\"/></svg>",
  "snap": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-51.5\" y=\"-85.5\" width=\"187\" height=\"170\"/></svg>",
  "kitcontrol": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-34.5\" y=\"-85.5\" width=\"187\" height=\"170\"/></svg>",
  "ebo": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-17.5\" y=\"-85.5\" width=\"187\" height=\"170\"/></svg>",
  "simulator": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-153.5\" y=\"-0.5\" width=\"187\" height=\"170\"/></svg>",
  "program": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-119.5\" y=\"-0.5\" width=\"187\" height=\"170\"/></svg>",
  "route": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-136.5\" y=\"-17.5\" width=\"187\" height=\"170\"/></svg>",
  "news": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-153.5\" y=\"-17.5\" width=\"187\" height=\"170\"/></svg>",
  "release": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-170.5\" y=\"-17.5\" width=\"187\" height=\"170\"/><g transform=\"translate(-.43 0)\"><g class=\"i-hour\"><path d=\"M8 8.7V5.7\" stroke=\"#22272b\" stroke-width=\"1.15\" stroke-linecap=\"round\"/></g><g class=\"i-minute\"><path d=\"M8 8.9V4.7\" stroke=\"#22272b\" stroke-width=\".75\" stroke-linecap=\"round\"/></g><circle cx=\"8\" cy=\"8\" r=\".75\" fill=\"#d52e24\"/></g></svg>",
  "info": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-68.5\" y=\"-34.5\" width=\"187\" height=\"170\"/></svg>",
  "bookmark": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-34.5\" y=\"-34.5\" width=\"187\" height=\"170\"/></svg>",
  "notes": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-51.5\" y=\"-34.5\" width=\"187\" height=\"170\"/></svg>",
  "software": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-17.5\" y=\"-34.5\" width=\"187\" height=\"170\"/></svg>",
  "home": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-51.5\" y=\"-0.5\" width=\"187\" height=\"170\"/></svg>",
  "video": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-85.5\" y=\"-17.5\" width=\"187\" height=\"170\"/></svg>",
  "collection": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-119.5\" y=\"-17.5\" width=\"187\" height=\"170\"/></svg>",
  "graphics": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-153.5\" y=\"-34.5\" width=\"187\" height=\"170\"/></svg>",
  "controller": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-85.5\" y=\"-34.5\" width=\"187\" height=\"170\"/></svg>",
  "bas": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-136.5\" y=\"-0.5\" width=\"187\" height=\"170\"/></svg>",
  "lineup": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-136.5\" y=\"-34.5\" width=\"187\" height=\"170\"/></svg>",
  "optimizer": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><rect x=\"2.8\" y=\".9\" width=\"2\" height=\"2.5\" rx=\".2\" fill=\"url(#cxl-blue)\" stroke=\"#123c72\" stroke-width=\".4\"/><rect x=\"2.8\" y=\"13\" width=\"2\" height=\"2.3\" rx=\".2\" fill=\"url(#cxl-orange)\" stroke=\"#8a470a\" stroke-width=\".4\"/><circle cx=\"3.8\" cy=\"2\" r=\".35\" fill=\"#0d2a50\"/><circle cx=\"3.8\" cy=\"14.2\" r=\".35\" fill=\"#4a2604\"/><rect x=\"5.6\" y=\".9\" width=\"2\" height=\"2.5\" rx=\".2\" fill=\"url(#cxl-blue)\" stroke=\"#123c72\" stroke-width=\".4\"/><rect x=\"5.6\" y=\"13\" width=\"2\" height=\"2.3\" rx=\".2\" fill=\"url(#cxl-orange)\" stroke=\"#8a470a\" stroke-width=\".4\"/><circle cx=\"6.6\" cy=\"2\" r=\".35\" fill=\"#0d2a50\"/><circle cx=\"6.6\" cy=\"14.2\" r=\".35\" fill=\"#4a2604\"/><rect x=\"8.4\" y=\"13\" width=\"2\" height=\"2.3\" rx=\".2\" fill=\"url(#cxl-blue)\" stroke=\"#123c72\" stroke-width=\".4\"/><circle cx=\"9.4\" cy=\"14.2\" r=\".35\" fill=\"#0d2a50\"/><rect x=\"11.2\" y=\"13\" width=\"2\" height=\"2.3\" rx=\".2\" fill=\"url(#cxl-blue)\" stroke=\"#123c72\" stroke-width=\".4\"/><circle cx=\"12.2\" cy=\"14.2\" r=\".35\" fill=\"#0d2a50\"/><rect x=\".9\" y=\"3.1\" width=\"14.2\" height=\"10.2\" rx=\".8\" fill=\"url(#cxl-case)\" stroke=\"#434b52\" stroke-width=\".8\"/><path d=\"M2.2 4h7.2\" stroke=\"#fff\" stroke-width=\".5\" stroke-linecap=\"round\"/><rect x=\"1.7\" y=\"4.7\" width=\"1.5\" height=\"7\" rx=\".3\" fill=\"url(#cxl-red)\" stroke=\"#86190e\" stroke-width=\".4\"/><rect x=\"4.3\" y=\"5.4\" width=\"5\" height=\"3.3\" rx=\".3\" fill=\"url(#cxl-lcd)\" stroke=\"#3b434a\" stroke-width=\".5\"/><path d=\"M5.1 6.5h2M5.1 7.6h3.3\" stroke=\"#8fd0ff\" stroke-width=\".6\" stroke-linecap=\"round\"/><circle cx=\"5\" cy=\"10.9\" r=\".6\" fill=\"url(#cxl-bgreen)\" stroke=\"#1c5f1b\" stroke-width=\".3\" class=\"i-led1\"/><circle cx=\"6.9\" cy=\"10.9\" r=\".6\" fill=\"url(#cxl-borange)\" stroke=\"#8a470a\" stroke-width=\".3\" class=\"i-led2\"/><path d=\"M8.7 10.9h4.6\" stroke=\"#8d959d\" stroke-width=\".6\" stroke-linecap=\"round\"/><path d=\"M10 .7h2v2.1h1.2V.7h2v6.3h-2V4.8H12v2.2h-2z\" fill=\"#fff\" stroke=\"#fff\" stroke-width=\".9\" stroke-linejoin=\"round\"/><path d=\"M10 .7h2v2.1h1.2V.7h2v6.3h-2V4.8H12v2.2h-2z\" fill=\"#e20100\"/></svg>",
  "ciper-30": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><rect x=\"2.8\" y=\".9\" width=\"2\" height=\"2.5\" rx=\".2\" fill=\"url(#cxl-metal)\" stroke=\"#565e66\" stroke-width=\".4\"/><circle cx=\"3.8\" cy=\"2\" r=\".35\" fill=\"#22272b\"/><rect x=\"5.6\" y=\".9\" width=\"2\" height=\"2.5\" rx=\".2\" fill=\"url(#cxl-metal)\" stroke=\"#565e66\" stroke-width=\".4\"/><circle cx=\"6.6\" cy=\"2\" r=\".35\" fill=\"#22272b\"/><rect x=\"2.8\" y=\"13\" width=\"2\" height=\"2.3\" rx=\".2\" fill=\"url(#cxl-metal)\" stroke=\"#565e66\" stroke-width=\".4\"/><circle cx=\"3.8\" cy=\"14.2\" r=\".35\" fill=\"#22272b\"/><rect x=\"5.6\" y=\"13\" width=\"2\" height=\"2.3\" rx=\".2\" fill=\"url(#cxl-metal)\" stroke=\"#565e66\" stroke-width=\".4\"/><circle cx=\"6.6\" cy=\"14.2\" r=\".35\" fill=\"#22272b\"/><rect x=\"8.4\" y=\"13\" width=\"2\" height=\"2.3\" rx=\".2\" fill=\"url(#cxl-metal)\" stroke=\"#565e66\" stroke-width=\".4\"/><circle cx=\"9.4\" cy=\"14.2\" r=\".35\" fill=\"#22272b\"/><rect x=\"11.2\" y=\"13\" width=\"2\" height=\"2.3\" rx=\".2\" fill=\"url(#cxl-metal)\" stroke=\"#565e66\" stroke-width=\".4\"/><circle cx=\"12.2\" cy=\"14.2\" r=\".35\" fill=\"#22272b\"/><rect x=\".9\" y=\"3.1\" width=\"14.2\" height=\"10.2\" rx=\".8\" fill=\"url(#cxl-case)\" stroke=\"#434b52\" stroke-width=\".8\"/><path d=\"M2.2 4h7.2\" stroke=\"#fff\" stroke-width=\".5\" stroke-linecap=\"round\"/><rect x=\"1.7\" y=\"4.7\" width=\"1.2\" height=\"7\" rx=\".3\" fill=\"url(#cxl-red)\" stroke=\"#86190e\" stroke-width=\".4\"/><path transform=\"translate(4.3 7.6) scale(0.82)\" d=\"M.2.9C.5.3 1 0 1.7 0 2.6 0 3.2.5 3.2 1.3S2.6 2.5 1.6 2.5C2.7 2.5 3.4 3 3.4 3.9S2.7 5.4 1.7 5.4C.9 5.4.3 5 0 4.4\" stroke=\"#2f4657\" stroke-width=\"1.52\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path transform=\"translate(8.4 7.6) scale(0.82)\" d=\"M1.7 0C.5 0 0 1.2 0 2.7S.5 5.4 1.7 5.4 3.4 4.2 3.4 2.7 2.9 0 1.7 0z\" stroke=\"#2f4657\" stroke-width=\"1.52\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"13.5\" cy=\"8.6\" r=\".6\" fill=\"#4fdc48\" stroke=\"#17651a\" stroke-width=\".25\" class=\"i-led1\"/><circle cx=\"13.5\" cy=\"11.2\" r=\".6\" fill=\"#ffc533\" stroke=\"#8a6005\" stroke-width=\".25\" class=\"i-led2\"/><path d=\"M10 .7h2v2.1h1.2V.7h2v6.3h-2V4.8H12v2.2h-2z\" fill=\"#fff\" stroke=\"#fff\" stroke-width=\".9\" stroke-linejoin=\"round\"/><path d=\"M10 .7h2v2.1h1.2V.7h2v6.3h-2V4.8H12v2.2h-2z\" fill=\"#e20100\"/></svg>",
  "ciper-50": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><rect x=\"2.8\" y=\".9\" width=\"2\" height=\"2.5\" rx=\".2\" fill=\"url(#cxl-metal)\" stroke=\"#565e66\" stroke-width=\".4\"/><circle cx=\"3.8\" cy=\"2\" r=\".35\" fill=\"#22272b\"/><rect x=\"5.6\" y=\".9\" width=\"2\" height=\"2.5\" rx=\".2\" fill=\"url(#cxl-metal)\" stroke=\"#565e66\" stroke-width=\".4\"/><circle cx=\"6.6\" cy=\"2\" r=\".35\" fill=\"#22272b\"/><rect x=\"2.8\" y=\"13\" width=\"2\" height=\"2.3\" rx=\".2\" fill=\"url(#cxl-metal)\" stroke=\"#565e66\" stroke-width=\".4\"/><circle cx=\"3.8\" cy=\"14.2\" r=\".35\" fill=\"#22272b\"/><rect x=\"5.6\" y=\"13\" width=\"2\" height=\"2.3\" rx=\".2\" fill=\"url(#cxl-metal)\" stroke=\"#565e66\" stroke-width=\".4\"/><circle cx=\"6.6\" cy=\"14.2\" r=\".35\" fill=\"#22272b\"/><rect x=\"8.4\" y=\"13\" width=\"2\" height=\"2.3\" rx=\".2\" fill=\"url(#cxl-metal)\" stroke=\"#565e66\" stroke-width=\".4\"/><circle cx=\"9.4\" cy=\"14.2\" r=\".35\" fill=\"#22272b\"/><rect x=\"11.2\" y=\"13\" width=\"2\" height=\"2.3\" rx=\".2\" fill=\"url(#cxl-metal)\" stroke=\"#565e66\" stroke-width=\".4\"/><circle cx=\"12.2\" cy=\"14.2\" r=\".35\" fill=\"#22272b\"/><rect x=\".9\" y=\"3.1\" width=\"14.2\" height=\"10.2\" rx=\".8\" fill=\"url(#cxl-steel)\" stroke=\"#343b41\" stroke-width=\".8\"/><path d=\"M2.2 4h7.2\" stroke=\"#fff\" stroke-width=\".5\" stroke-linecap=\"round\"/><rect x=\"1.7\" y=\"4.7\" width=\"1.2\" height=\"7\" rx=\".3\" fill=\"url(#cxl-red)\" stroke=\"#86190e\" stroke-width=\".4\"/><path transform=\"translate(4.3 7.6) scale(0.82)\" d=\"M3.1 0H.6L.3 2.5C.7 2.2 1.2 2 1.7 2 2.7 2 3.4 2.7 3.4 3.7S2.7 5.4 1.7 5.4C.9 5.4.3 5 0 4.4\" stroke=\"#182b39\" stroke-width=\"1.52\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path transform=\"translate(8.4 7.6) scale(0.82)\" d=\"M1.7 0C.5 0 0 1.2 0 2.7S.5 5.4 1.7 5.4 3.4 4.2 3.4 2.7 2.9 0 1.7 0z\" stroke=\"#182b39\" stroke-width=\"1.52\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"13.5\" cy=\"8.6\" r=\".6\" fill=\"#4fdc48\" stroke=\"#17651a\" stroke-width=\".25\" class=\"i-led1\"/><circle cx=\"13.5\" cy=\"11.2\" r=\".6\" fill=\"#ffc533\" stroke=\"#8a6005\" stroke-width=\".25\" class=\"i-led2\"/><path d=\"M10 .7h2v2.1h1.2V.7h2v6.3h-2V4.8H12v2.2h-2z\" fill=\"#fff\" stroke=\"#fff\" stroke-width=\".9\" stroke-linejoin=\"round\"/><path d=\"M10 .7h2v2.1h1.2V.7h2v6.3h-2V4.8H12v2.2h-2z\" fill=\"#e20100\"/></svg>",
  "cct": "<img class=\"logo-image\" src=\"icons/creator-johnson-controls.png\" alt=\"\" width=\"128\" height=\"128\" decoding=\"async\">",
  "engineering": "<img class=\"logo-image\" src=\"icons/creator-distech-controls.png\" alt=\"\" width=\"128\" height=\"128\" decoding=\"async\">",
  "eclypse": "<img class=\"logo-image\" src=\"icons/creator-distech-controls.png\" alt=\"\" width=\"128\" height=\"128\" decoding=\"async\">",
  "points": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-102.5\" y=\"-34.5\" width=\"187\" height=\"170\"/></svg>",
  "honeywell": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\"><g transform=\"translate(-43.25 -.7) scale(.48)\"><path d=\"M92.249 35.144V4H101.911V17.0565H111.494V4H121.156V35.144H111.494V21.0489H101.911V35.144H92.249Z\" fill=\"#E20100\"/></g></svg>",
  "irm-sim": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-170.5\" y=\"-68.5\" width=\"187\" height=\"170\"/></svg>",
  "prog-wires": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-51.5\" y=\"-68.5\" width=\"187\" height=\"170\"/></svg>",
  "prog-braces": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-68.5\" y=\"-68.5\" width=\"187\" height=\"170\"/></svg>",
  "prog-blocks": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-85.5\" y=\"-68.5\" width=\"187\" height=\"170\"/></svg>",
  "prog-gate": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-102.5\" y=\"-68.5\" width=\"187\" height=\"170\"/></svg>",
  "prog-states": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-119.5\" y=\"-68.5\" width=\"187\" height=\"170\"/></svg>",
  "prog-loop": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-136.5\" y=\"-68.5\" width=\"187\" height=\"170\"/></svg>",
  "prog-terminal": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-153.5\" y=\"-68.5\" width=\"187\" height=\"170\"/></svg>",
  "wiring": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-136.5\" y=\"-51.5\" width=\"187\" height=\"170\"/></svg>",
  "wire-drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-153.5\" y=\"-85.5\" width=\"187\" height=\"170\"/></svg>",
  "wire-power": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-170.5\" y=\"-85.5\" width=\"187\" height=\"170\"/></svg>",
  "wire-relay": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-0.5\" y=\"-102.5\" width=\"187\" height=\"170\"/></svg>",
  "wire-sensor": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-17.5\" y=\"-102.5\" width=\"187\" height=\"170\"/></svg>",
  "wire-actuator": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-34.5\" y=\"-102.5\" width=\"187\" height=\"170\"/></svg>",
  "wire-ground": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-51.5\" y=\"-102.5\" width=\"187\" height=\"170\"/></svg>",
  "wire-bus": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-68.5\" y=\"-102.5\" width=\"187\" height=\"170\"/></svg>",
  "wire-meter": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-85.5\" y=\"-102.5\" width=\"187\" height=\"170\"/></svg>",
  "cloud-suite": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-51.5\" y=\"-153.5\" width=\"187\" height=\"170\"/></svg>",
  "cloud-portal": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-68.5\" y=\"-153.5\" width=\"187\" height=\"170\"/></svg>",
  "cloud-data": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-85.5\" y=\"-153.5\" width=\"187\" height=\"170\"/></svg>",
  "cloud-recover": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-102.5\" y=\"-153.5\" width=\"187\" height=\"170\"/></svg>",
  "cloud-remote": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-119.5\" y=\"-153.5\" width=\"187\" height=\"170\"/></svg>",
  "analytics": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-85.5\" y=\"-51.5\" width=\"187\" height=\"170\"/></svg>",
  "badge": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-136.5\" y=\"-153.5\" width=\"187\" height=\"170\"/></svg>",
  "container": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-153.5\" y=\"-153.5\" width=\"187\" height=\"170\"/></svg>",
  "fan-coil": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-170.5\" y=\"-34.5\" width=\"187\" height=\"170\"/></svg>",
  "sequence": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-153.5\" y=\"-51.5\" width=\"187\" height=\"170\"/></svg>",
  "seq-zone": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-102.5\" y=\"-102.5\" width=\"187\" height=\"170\"/></svg>",
  "seq-ahu": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-119.5\" y=\"-102.5\" width=\"187\" height=\"170\"/></svg>",
  "seq-econ": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-136.5\" y=\"-102.5\" width=\"187\" height=\"170\"/></svg>",
  "seq-reset": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-153.5\" y=\"-102.5\" width=\"187\" height=\"170\"/></svg>",
  "seq-chiller": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-170.5\" y=\"-102.5\" width=\"187\" height=\"170\"/></svg>",
  "seq-boiler": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-0.5\" y=\"-119.5\" width=\"187\" height=\"170\"/></svg>",
  "seq-schedule": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-17.5\" y=\"-119.5\" width=\"187\" height=\"170\"/></svg>",
  "seq-library": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-34.5\" y=\"-119.5\" width=\"187\" height=\"170\"/></svg>",
  "seq-trend": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-51.5\" y=\"-119.5\" width=\"187\" height=\"170\"/></svg>",
  "network": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-170.5\" y=\"-51.5\" width=\"187\" height=\"170\"/></svg>",
  "net-ip": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-68.5\" y=\"-119.5\" width=\"187\" height=\"170\"/></svg>",
  "net-hub": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-85.5\" y=\"-119.5\" width=\"187\" height=\"170\"/></svg>",
  "net-wall": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-102.5\" y=\"-119.5\" width=\"187\" height=\"170\"/></svg>",
  "net-cert": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-119.5\" y=\"-119.5\" width=\"187\" height=\"170\"/></svg>",
  "net-login": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-136.5\" y=\"-119.5\" width=\"187\" height=\"170\"/></svg>",
  "net-remote": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-153.5\" y=\"-119.5\" width=\"187\" height=\"170\"/></svg>",
  "net-server": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-170.5\" y=\"-119.5\" width=\"187\" height=\"170\"/></svg>",
  "net-tester": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-0.5\" y=\"-136.5\" width=\"187\" height=\"170\"/></svg>",
  "project": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-0.5\" y=\"-68.5\" width=\"187\" height=\"170\"/></svg>",
  "prj-plans": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-17.5\" y=\"-136.5\" width=\"187\" height=\"170\"/></svg>",
  "prj-tag": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-34.5\" y=\"-136.5\" width=\"187\" height=\"170\"/></svg>",
  "prj-calc": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-51.5\" y=\"-136.5\" width=\"187\" height=\"170\"/></svg>",
  "prj-gantt": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-68.5\" y=\"-136.5\" width=\"187\" height=\"170\"/></svg>",
  "prj-check": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-85.5\" y=\"-136.5\" width=\"187\" height=\"170\"/></svg>",
  "prj-tools": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-102.5\" y=\"-136.5\" width=\"187\" height=\"170\"/></svg>",
  "prj-beacon": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-119.5\" y=\"-136.5\" width=\"187\" height=\"170\"/></svg>",
  "prj-meter": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-136.5\" y=\"-136.5\" width=\"187\" height=\"170\"/></svg>",
  "prj-cap": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-153.5\" y=\"-136.5\" width=\"187\" height=\"170\"/></svg>",
  "lab": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-17.5\" y=\"-68.5\" width=\"187\" height=\"170\"/></svg>",
  "lab-board": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-170.5\" y=\"-136.5\" width=\"187\" height=\"170\"/></svg>",
  "lab-switch": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-0.5\" y=\"-153.5\" width=\"187\" height=\"170\"/></svg>",
  "lab-crimp": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-17.5\" y=\"-153.5\" width=\"187\" height=\"170\"/></svg>",
  "lab-gate": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-34.5\" y=\"-153.5\" width=\"187\" height=\"170\"/></svg>",
  "scene3d": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" class=\"i3\"><image href=\"icons/nav-icons.webp\" x=\"-34.5\" y=\"-68.5\" width=\"187\" height=\"170\"/></svg>",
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
  "icons/nav-icons.webp": {
    "width": 748,
    "height": 680,
    "sha256": "dd023f53815a8bccf5d7fdb71f43087817c8a8800aa4b4fe1cf55417b999522e",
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
    "sha256": "b4d0acebdb386b201878db04d94da814431a1f626c88fa8e5ef62caac94fe277",
    "type": "webp",
    "alpha": true
  },
  "icons/menu-board-evergreen-dark-lit.webp": {
    "width": 240,
    "height": 124,
    "sha256": "24b50b10259c77dc18c1aa86e62845e07c9a40d6d8071942e761cf6e36527cd8",
    "type": "webp",
    "alpha": true
  },
  "icons/menu-board-evergreen-dark.webp": {
    "width": 1000,
    "height": 124,
    "sha256": "737df279e15595cc0cb3f0964ef3b58ef2ac22f58f26b43a83e6beacbda275c0",
    "type": "webp",
    "alpha": false
  },
  "icons/menu-board-evergreen-lit.webp": {
    "width": 240,
    "height": 124,
    "sha256": "16ed120a340e9a62a5bfe41715b30b3c01d18cd7acc2d26caec71f8efb6e6071",
    "type": "webp",
    "alpha": true
  },
  "icons/menu-board-evergreen.webp": {
    "width": 1000,
    "height": 124,
    "sha256": "fef0e1f58713db9a1bfbb741350b89dd5b65f19805a26645fe4eed443fe91954",
    "type": "webp",
    "alpha": false
  },
  "icons/menu-board-lucid-dark-lit.webp": {
    "width": 240,
    "height": 124,
    "sha256": "872ff77c01ed5e92be0539f294193b448c9ebfe43faad44275db1b3fe271d27b",
    "type": "webp",
    "alpha": true
  },
  "icons/menu-board-lucid-dark.webp": {
    "width": 1000,
    "height": 124,
    "sha256": "c46064217a3ec6b2e81468ae915119ecbdab3546716cc6d538c2bdfe463b373a",
    "type": "webp",
    "alpha": false
  },
  "icons/menu-board-lucid-lit.webp": {
    "width": 240,
    "height": 124,
    "sha256": "c1582b41a0ef33dff432b2e43b300931ec5b6b2e719d00c48ddf855c3ecf0b18",
    "type": "webp",
    "alpha": true
  },
  "icons/menu-board-lucid.webp": {
    "width": 1000,
    "height": 124,
    "sha256": "dac4c8a27b70ddfb9c44ed2bfda3cca45e30483491139ed1bc9cc2c9656ed716",
    "type": "webp",
    "alpha": false
  },
  "icons/menu-board-indigo-dark-lit.webp": {
    "width": 240,
    "height": 124,
    "sha256": "d5876de1426435341a4706e90c9312ac08b0d8ca1ef4bf7fef9c15f1e174eff7",
    "type": "webp",
    "alpha": true
  },
  "icons/menu-board-indigo-dark.webp": {
    "width": 1000,
    "height": 124,
    "sha256": "89196f662b9a502fa50f00fa0e2c043dadd42b81521883ecf15581dc5fbd0d9c",
    "type": "webp",
    "alpha": false
  },
  "icons/menu-board-indigo-lit.webp": {
    "width": 240,
    "height": 124,
    "sha256": "4d318a9c2d82ee59524ab3b87df34e8837528521f57a96d8e537f88509fb9624",
    "type": "webp",
    "alpha": true
  },
  "icons/menu-board-indigo.webp": {
    "width": 1000,
    "height": 124,
    "sha256": "e2fcaf783d9c1d25ad94dd89e96ed0260eb4f8bd449ab88566965df28c00de93",
    "type": "webp",
    "alpha": false
  },
  "icons/menu-board-zebra-dark-lit.webp": {
    "width": 240,
    "height": 124,
    "sha256": "2042db2994946fbf44412e2fb139d8771cf925a8e85b090f43a48581e4f4de08",
    "type": "webp",
    "alpha": true
  },
  "icons/menu-board-zebra-dark.webp": {
    "width": 1000,
    "height": 124,
    "sha256": "1fcdefc499598efc101e1d77d0f50fcb79a5d43bb9e6221549e3764328b3d1af",
    "type": "webp",
    "alpha": false
  },
  "icons/menu-board-zebra-lit.webp": {
    "width": 240,
    "height": 124,
    "sha256": "73dc2e0d90f75fc5b4e340d5b2453f58d9250d3f31d7b7549577baf4f7aaaab2",
    "type": "webp",
    "alpha": true
  },
  "icons/menu-board-zebra.webp": {
    "width": 1000,
    "height": 124,
    "sha256": "416f5cc7f73ab0ce256d570daae4562fb4afa7a8e744ed2a43a33c454d98a9f2",
    "type": "webp",
    "alpha": false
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
