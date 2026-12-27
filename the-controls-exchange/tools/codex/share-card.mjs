import {createHash} from 'node:crypto';

// Our own render of the control panel (tools/panel-model/card.py). Reject every unreviewed replacement.
export const SHARE_CARD='controls-exchange-share.jpg';
// Width and height from the frame header of a baseline or progressive JPEG.
function jpegSize(bytes){for(let i=2;i<bytes.length-9;){if(bytes[i]!==0xff)return null;const marker=bytes[i+1];if(marker===0xc0||marker===0xc2)return [bytes.readUInt16BE(i+7),bytes.readUInt16BE(i+5)];i+=2+bytes.readUInt16BE(i+2);}return null;}
export function validateShareCard(file,bytes){
 if(file!==SHARE_CARD||!Buffer.isBuffer(bytes)||bytes.length!==187893||
    bytes.subarray(0,3).toString('hex')!=='ffd8ff'||String(jpegSize(bytes))!=='1200,630'||
    createHash('sha256').update(bytes).digest('hex')!=='a50400aa5e07ed2e5384e62784e98822291fd42d97c9d88be9ceb837584658b2')throw Error('Unreviewed sharing artwork: '+file);
 return bytes;
}
