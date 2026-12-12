import { inflateSync } from "node:zlib";
import { createHash } from "node:crypto";

const SIGNATURE=Buffer.from([137,80,78,71,13,10,26,10]);
function crc32(buffer) {
  let crc=0xffffffff;
  for(const byte of buffer){crc^=byte;for(let k=0;k<8;k++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);}
  return (crc^0xffffffff)>>>0;
}
function paeth(a,b,c){const p=a+b-c,pa=Math.abs(p-a),pb=Math.abs(p-b),pc=Math.abs(p-c);return pa<=pb&&pa<=pc?a:pb<=pc?b:c;}

export function decodePng(buffer) {
  if(!Buffer.isBuffer(buffer)) throw new TypeError("PNG input must be a Buffer.");
  if(buffer.length<33||!buffer.subarray(0,8).equals(SIGNATURE)) throw new Error("Invalid PNG signature or truncated PNG.");
  let offset=8,header=null,ended=false;
  const idats=[];
  while(offset<buffer.length){
    if(offset+12>buffer.length) throw new Error("Truncated PNG chunk.");
    const length=buffer.readUInt32BE(offset); offset+=4;
    if(length>buffer.length-offset-8) throw new Error("PNG chunk length exceeds file bounds.");
    const type=buffer.toString("ascii",offset,offset+4);offset+=4;
    const data=buffer.subarray(offset,offset+length);offset+=length;
    const stored=buffer.readUInt32BE(offset);offset+=4;
    const check=Buffer.concat([Buffer.from(type,"ascii"),data]);
    if(crc32(check)!==stored) throw new Error(`PNG CRC mismatch in ${type} chunk.`);
    if(type==="IHDR"){
      if(header||length!==13) throw new Error("Invalid PNG IHDR.");
      header={width:data.readUInt32BE(0),height:data.readUInt32BE(4),bitDepth:data[8],colorType:data[9],compression:data[10],filter:data[11],interlace:data[12]};
    } else if(type==="IDAT") idats.push(data);
    else if(type==="tRNS") throw new Error("PNG transparency-key chunks are not yet supported by this decoder.");
    else if(type==="IEND"){ended=true;break;}
    else if(type[0]===type[0].toUpperCase() && !["PLTE","tRNS"].includes(type)) throw new Error(`Unsupported critical PNG chunk: ${type}`);
  }
  if(!header||!ended||idats.length===0) throw new Error("PNG is missing IHDR, IDAT or IEND.");
  const {width,height,bitDepth,colorType,compression,filter,interlace}=header;
  if(!width||!height||width*height>12_000_000) throw new Error("PNG dimensions are invalid or exceed the 12-megapixel safety limit.");
  if(bitDepth!==8||![0,2,4,6].includes(colorType)||compression!==0||filter!==0||interlace!==0)
    throw new Error("Supported PNG subset: non-interlaced, 8-bit grayscale, RGB, grayscale-alpha or RGBA.");
  const channels=({0:1,2:3,4:2,6:4})[colorType],stride=width*channels,bpp=channels;
  const raw=inflateSync(Buffer.concat(idats),{maxOutputLength:(stride+1)*height});
  if(raw.length!==(stride+1)*height) throw new Error("PNG decompressed scanline length is inconsistent.");
  const pixels=Buffer.alloc(stride*height);
  let pos=0;
  for(let y=0;y<height;y++){
    const mode=raw[pos++],rowStart=y*stride;
    if(mode>4) throw new Error("Invalid PNG scanline filter.");
    for(let x=0;x<stride;x++){
      const value=raw[pos++],left=x>=bpp?pixels[rowStart+x-bpp]:0,up=y?pixels[rowStart-stride+x]:0,upperLeft=y&&x>=bpp?pixels[rowStart-stride+x-bpp]:0;
      let predictor=0;
      if(mode===1)predictor=left;else if(mode===2)predictor=up;else if(mode===3)predictor=Math.floor((left+up)/2);else if(mode===4)predictor=paeth(left,up,upperLeft);
      pixels[rowStart+x]=(value+predictor)&255;
    }
  }
  const grayscale=new Array(width*height);
  for(let i=0;i<width*height;i++){
    const base=i*channels;
    if(colorType===0)grayscale[i]=pixels[base];
    else if(colorType===4){const a=pixels[base+1]/255;grayscale[i]=Math.round(pixels[base]*a+255*(1-a));}
    else {const a=channels===4?pixels[base+3]/255:1;const r=pixels[base],g=pixels[base+1],b=pixels[base+2];grayscale[i]=Math.round((0.2126*r+0.7152*g+0.0722*b)*a+255*(1-a));}
  }
  return {width,height,pixels:grayscale,source:{format:"PNG",sha256:createHash("sha256").update(buffer).digest("hex"),byte_length:buffer.length,bit_depth:8,color_type:colorType,decoder:"SVPE-PNG-0.1",original_preserved:true},calibration:{physical_scale_available:false}};
}
