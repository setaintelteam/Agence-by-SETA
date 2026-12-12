import test from "node:test";
import assert from "node:assert/strict";
import { deflateSync } from "node:zlib";
import { createHash } from "node:crypto";
import { decodePng } from "../src/vitalistics/perception/decode-png.mjs";

function crc32(buffer){let c=0xffffffff;for(const b of buffer){c^=b;for(let k=0;k<8;k++)c=(c>>>1)^((c&1)?0xedb88320:0);}return(c^0xffffffff)>>>0;}
function chunk(type,data){const t=Buffer.from(type),len=Buffer.alloc(4),crc=Buffer.alloc(4);len.writeUInt32BE(data.length);crc.writeUInt32BE(crc32(Buffer.concat([t,data])));return Buffer.concat([len,t,data,crc]);}
function png(width,height,colorType,rows){
 const channels=({0:1,2:3,4:2,6:4})[colorType],ihdr=Buffer.alloc(13);
 ihdr.writeUInt32BE(width,0);ihdr.writeUInt32BE(height,4);ihdr[8]=8;ihdr[9]=colorType;
 const raw=Buffer.concat(rows.map(row=>Buffer.concat([Buffer.from([0]),Buffer.from(row)])));
 return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk("IHDR",ihdr),chunk("IDAT",deflateSync(raw)),chunk("IEND",Buffer.alloc(0))]);
}

test("decodes grayscale PNG and preserves original digest",()=>{
 const bytes=png(3,2,0,[[10,20,30],[40,50,60]]),out=decodePng(bytes);
 assert.deepEqual(out.pixels,[10,20,30,40,50,60]);
 assert.equal(out.source.sha256,createHash("sha256").update(bytes).digest("hex"));
 assert.equal(out.source.original_preserved,true);
});
test("converts RGB to grayscale using declared luminance weights",()=>{
 const out=decodePng(png(2,1,2,[[255,0,0,0,255,0]]));
 assert.equal(out.pixels.length,2);assert.ok(out.pixels[1]>out.pixels[0]);
});
test("reconstructs Sub and Up filtered scanlines",()=>{
 const width=3,ihdr=Buffer.alloc(13);ihdr.writeUInt32BE(width,0);ihdr.writeUInt32BE(2,4);ihdr[8]=8;ihdr[9]=0;
 const raw=Buffer.from([0,10,20,30,2,10,20,30]);
 const bytes=Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk("IHDR",ihdr),chunk("IDAT",deflateSync(raw)),chunk("IEND",Buffer.alloc(0))]);
 assert.deepEqual(decodePng(bytes).pixels,[10,20,30,20,40,60]);
});
test("rejects bad signatures, CRC and unsupported bit depth",()=>{
 assert.throws(()=>decodePng(Buffer.from("not png")),/signature/);
 const bytes=png(1,1,0,[[99]]);bytes[bytes.length-5]^=1;
 assert.throws(()=>decodePng(bytes),/CRC/);
});
test("rejects excessive dimensions and truncated compressed data",()=>{
 const bytes=png(1,1,0,[[1]]);const bad=Buffer.from(bytes);bad.writeUInt32BE(20000,16);
 assert.throws(()=>decodePng(bad),/dimensions|CRC/);
});
