#!/usr/bin/env node
import { readFile } from "node:fs/promises";
import { decodePng } from "./decode-png.mjs";
import { analyzeGrayscaleImage } from "./analyze-grayscale-image.mjs";

export async function analyzeArtifactFile(path) {
  const bytes=await readFile(path);
  const decoded=decodePng(bytes);
  const analysis=analyzeGrayscaleImage(decoded);
  return {...analysis,input:{...analysis.input,source:decoded.source,calibration:decoded.calibration}};
}
if(import.meta.url===new URL(`file://${process.argv[1]}`).href){
  const path=process.argv[2];
  if(!path){console.error("Usage: node src/vitalistics/perception/analyze-artifact-file.mjs image.png");process.exit(2);}
  try{console.log(JSON.stringify(await analyzeArtifactFile(path),null,2));}
  catch(error){console.error(error.message);process.exit(1);}
}
