import test from "node:test";
import assert from "node:assert/strict";
import { analyzeGrayscaleImage } from "../src/vitalistics/perception/analyze-grayscale-image.mjs";

function image(width,height,fn) {
  const pixels=[];
  for(let y=0;y<height;y++) for(let x=0;x<width;x++) pixels.push(fn(x,y));
  return {width,height,pixels};
}

test("returns deterministic multi-scale image measurements",()=>{
  const input=image(128,96,(x,y)=>((x+y)%2?210:40));
  const a=analyzeGrayscaleImage(input),b=analyzeGrayscaleImage(input);
  assert.deepEqual(a,b);
  assert.equal(a.multi_scale[0].width,128);
  assert.ok(a.multi_scale.length>=3);
  assert.equal(a.reproducibility.deterministic,true);
});

test("does not interpret repeated contrast bands as writing",()=>{
  const input=image(128,96,(_x,y)=>Math.floor(y/6)%2?220:30);
  const result=analyzeGrayscaleImage(input);
  assert.equal(result.interpretation.status,"INDETERMINATE");
  assert.equal(result.interpretation.inscription_detected,false);
  assert.equal(result.interpretation.candidate_meaning,null);
  assert.ok(result.structure_descriptors.row_contrast_projection.peak_count>=0);
});

test("flags low resolution and low contrast",()=>{
  const result=analyzeGrayscaleImage(image(20,20,()=>120));
  assert.equal(result.image_quality.status,"LIMITED");
  assert.ok(result.image_quality.flags.includes("LOW_RESOLUTION_FOR_FINE_MARK_ANALYSIS"));
  assert.ok(result.image_quality.flags.includes("LOW_GLOBAL_CONTRAST"));
});

test("rejects malformed pixel buffers and out-of-range values",()=>{
  assert.throws(()=>analyzeGrayscaleImage({width:4,height:4,pixels:[1,2]}),/Expected/);
  assert.throws(()=>analyzeGrayscaleImage({width:4,height:4,pixels:Array(16).fill(300)}),/Expected/);
});

test("does not invent physical scale or calibrated confidence",()=>{
  const result=analyzeGrayscaleImage(image(80,80,(x,y)=>(x*y)%256));
  assert.equal(result.input.physical_scale_available,false);
  assert.equal(result.interpretation.confidence_status,"NOT_CALIBRATED");
});
