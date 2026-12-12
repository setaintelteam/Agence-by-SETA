#!/usr/bin/env node
/**
 * SVPE-001 offline grayscale analysis baseline.
 * Input: JSON { width, height, pixels } with row-major 8-bit grayscale values.
 * This extracts image-space features only; it does not identify materials, scripts,
 * authorship, meaning, or physical dimensions.
 */
import { readFile } from "node:fs/promises";

function assertImage(image) {
  if (!image || !Number.isInteger(image.width) || !Number.isInteger(image.height) ||
      image.width < 3 || image.height < 3 || !Array.isArray(image.pixels) ||
      image.pixels.length !== image.width * image.height ||
      image.pixels.some(v => !Number.isInteger(v) || v < 0 || v > 255)) {
    throw new TypeError("Expected width/height >= 3 and exactly width*height integer grayscale pixels in [0,255].");
  }
}

function stats(values) {
  let sum=0,min=Infinity,max=-Infinity;
  for(const v of values){sum+=v;if(v<min)min=v;if(v>max)max=v;}
  const mean=sum/values.length;
  let squared=0;for(const v of values)squared+=(v-mean)**2;
  return {mean,standard_deviation:Math.sqrt(squared/values.length),min,max};
}

function downsample(image) {
  const width = Math.max(1, Math.floor(image.width/2));
  const height = Math.max(1, Math.floor(image.height/2));
  const pixels = new Array(width*height);
  for (let y=0;y<height;y++) for(let x=0;x<width;x++) {
    const xs=x*2, ys=y*2;
    const vals=[image.pixels[ys*image.width+xs],image.pixels[ys*image.width+Math.min(xs+1,image.width-1)],
      image.pixels[Math.min(ys+1,image.height-1)*image.width+xs],
      image.pixels[Math.min(ys+1,image.height-1)*image.width+Math.min(xs+1,image.width-1)]];
    pixels[y*width+x]=Math.round(vals.reduce((a,b)=>a+b,0)/4);
  }
  return {width,height,pixels};
}

function analyzeLevel(image, level) {
  const pixelStats=stats(image.pixels);
  const histogram=new Array(16).fill(0);
  for(const v of image.pixels) histogram[Math.min(15,Math.floor(v/16))]++;
  const orientationBins=new Array(8).fill(0);
  let edgeCount=0,gradientSum=0,gradientMax=0,gradientSquareSum=0,gradientCount=0;
  for(let y=1;y<image.height-1;y++) for(let x=1;x<image.width-1;x++) {
    const p=image.pixels,w=image.width,i=y*w+x;
    const sx=-p[i-w-1]+p[i-w+1]-2*p[i-1]+2*p[i+1]-p[i+w-1]+p[i+w+1];
    const sy=-p[i-w-1]-2*p[i-w]-p[i-w+1]+p[i+w-1]+2*p[i+w]+p[i+w+1];
    const mag=Math.hypot(sx,sy);
    gradientSum+=mag;gradientSquareSum+=mag*mag;gradientCount++;
    if(mag>gradientMax)gradientMax=mag;
    if(mag>=160){edgeCount++;const angle=(Math.atan2(sy,sx)+Math.PI)%(Math.PI);orientationBins[Math.min(7,Math.floor(angle/Math.PI*8))]++;}
  }
  const meanMagnitude=gradientCount?gradientSum/gradientCount:0;
  const magnitudeStd=gradientCount?Math.sqrt(Math.max(0,gradientSquareSum/gradientCount-meanMagnitude**2)):0;
  const interior=Math.max(1,gradientCount);
  return {
    level,width:image.width,height:image.height,
    intensity:{...pixelStats,histogram_16_bins:histogram},
    gradients:{mean_magnitude:meanMagnitude,mean_magnitude_standard_deviation:magnitudeStd,max_magnitude:gradientMax,edge_density:edgeCount/interior,
      orientation_histogram_8_bins:orientationBins},
    coordinate_space:"level_image_pixels"
  };
}

function projectionPeaks(image, axis) {
  const length=axis==="rows"?image.height:image.width;
  const span=axis==="rows"?image.width:image.height;
  const sums=new Array(length).fill(0);
  for(let y=0;y<image.height;y++) for(let x=0;x<image.width;x++) {
    const v=image.pixels[y*image.width+x];
    sums[axis==="rows"?y:x]+=Math.abs(v-128);
  }
  const mean=sums.reduce((a,b)=>a+b,0)/length;
  const peaks=[];
  for(let i=1;i<length-1;i++) if(sums[i]>mean*1.35 && sums[i]>=sums[i-1] && sums[i]>sums[i+1]) peaks.push(i);
  const spacings=peaks.slice(1).map((p,i)=>p-peaks[i]);
  const m=spacings.length?spacings.reduce((a,b)=>a+b,0)/spacings.length:0;
  const sd=spacings.length?Math.sqrt(spacings.reduce((a,v)=>a+(v-m)**2,0)/spacings.length):0;
  return {axis,projection_length:length,peak_count:peaks.length,peak_positions:peaks,
    spacing_mean_px:m,spacing_cv:m>0?sd/m:null,
    note:"Projection peaks are image-space contrast structure, not glyph or inscription detections."};
}

export function analyzeGrayscaleImage(image) {
  assertImage(image);
  const levels=[];
  let current={width:image.width,height:image.height,pixels:[...image.pixels]};
  for(let level=0;level<4;level++) {
    levels.push(analyzeLevel(current,level));
    if(current.width<6||current.height<6) break;
    current=downsample(current);
  }
  const base=levels[0];
  const quality=[];
  if(image.width<64||image.height<64) quality.push("LOW_RESOLUTION_FOR_FINE_MARK_ANALYSIS");
  if(base.intensity.standard_deviation<8) quality.push("LOW_GLOBAL_CONTRAST");
  if(base.gradients.edge_density>0.65) quality.push("HIGH_EDGE_DENSITY_OR_TEXTURE");
  const usable=quality.length===0;
  return {
    engine_id:"SVPE-001-GRAYSCALE-BASELINE",engine_version:"0.1.0",
    input:{width:image.width,height:image.height,pixel_format:"8-bit-grayscale-row-major",
      calibration:"none",physical_scale_available:false},
    image_quality:{status:usable?"PRELIMINARY_ANALYSIS_POSSIBLE":"LIMITED",
      flags:quality,limitations:["No color, focus, glare, perspective, material or provenance analysis.",
        "Synthetic or grayscale inputs only; this module does not decode JPEG/PNG.",
        "No trained classifier or calibrated confidence model is included."]},
    multi_scale:levels,
    structure_descriptors:{row_contrast_projection:projectionPeaks(image,"rows"),
      column_contrast_projection:projectionPeaks(image,"columns")},
    interpretation:{status:"INDETERMINATE",inscription_detected:false,
      candidate_meaning:null,confidence_status:"NOT_CALIBRATED",
      explanation:"This baseline reports image-space measurements only. It does not infer writing, material identity, authorship or meaning."},
    reproducibility:{deterministic:true,model_version:"SVPE-001-GRAYSCALE-BASELINE-0.1.0",
      preprocessing:"none",coordinate_origin:"top-left",measurement_units:"pixels or normalized ratios only"}
  };
}

if (import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  const inputPath=process.argv[2];
  if(!inputPath) { console.error("Usage: node src/vitalistics/perception/analyze-grayscale-image.mjs input.json"); process.exit(2); }
  try {
    const input=JSON.parse(await readFile(inputPath,"utf8"));
    console.log(JSON.stringify(analyzeGrayscaleImage(input),null,2));
  } catch(error) {
    console.error(error.message);
    process.exit(1);
  }
}
