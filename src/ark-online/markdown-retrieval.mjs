import { realpath, open } from "node:fs/promises";
import { constants } from "node:fs";
import path from "node:path";
const DEFAULT_MAX_BYTES=64*1024, DEFAULT_MAX_LINES=80, HARD_MAX_BYTES=256*1024, HARD_MAX_LINES=200;
function fail(code,message){const error=new Error(message);error.code=code;throw error;}
function assertInside(root,candidate){
 const relative=path.relative(root,candidate);
 if(relative===""||(!relative.startsWith(".."+path.sep)&&relative!==".."&&!path.isAbsolute(relative)))return;
 fail("PATH_OUTSIDE_ROOT","Requested Markdown path resolves outside the configured book root");
}
/** Read a bounded excerpt from a local Markdown file. Never interprets content. */
export async function readMarkdownExcerpt({root,relativePath,startLine=1,maxLines=DEFAULT_MAX_LINES,maxBytes=DEFAULT_MAX_BYTES}){
 if(typeof root!=="string"||!root)fail("INVALID_ROOT","A book root is required");
 if(typeof relativePath!=="string"||!relativePath)fail("INVALID_PATH","A relative Markdown path is required");
 if(path.isAbsolute(relativePath)||path.win32.isAbsolute(relativePath)||path.win32.parse(relativePath).root)fail("ABSOLUTE_PATH","Absolute or drive-qualified paths are not accepted");
 if(relativePath.includes(String.fromCharCode(0)))fail("INVALID_PATH","Null bytes are not accepted");
 const segments=relativePath.split(/[\\/]+/);
 if(segments.some(segment=>segment===".."||segment==="."||segment===""))fail("INVALID_PATH","Path traversal, dot segments or empty path segments are not accepted");
 if(path.extname(relativePath).toLowerCase()!==".md")fail("UNSUPPORTED_FILE_TYPE","Only Markdown files can be retrieved");
 if(!Number.isSafeInteger(startLine)||startLine<1)fail("INVALID_RANGE","startLine must be a positive integer");
 if(!Number.isSafeInteger(maxLines)||maxLines<1||maxLines>HARD_MAX_LINES)fail("INVALID_LIMIT","maxLines is outside the permitted range");
 if(!Number.isSafeInteger(maxBytes)||maxBytes<1||maxBytes>HARD_MAX_BYTES)fail("INVALID_LIMIT","maxBytes is outside the permitted range");
 const rootReal=await realpath(root),candidate=path.resolve(rootReal,relativePath);
 assertInside(rootReal,candidate);
 let targetReal;
 try{targetReal=await realpath(candidate);}catch(error){if(error.code==="ENOENT")fail("NOT_FOUND","Markdown file was not found");throw error;}
 assertInside(rootReal,targetReal);
 let handle;
 try{
  const flags=constants.O_RDONLY|(constants.O_NOFOLLOW??0);
  handle=await open(targetReal,flags);
  const info=await handle.stat();
  if(!info.isFile())fail("NOT_A_FILE","Requested Markdown resource is not a regular file");
  if(info.size>maxBytes)fail("RESOURCE_TOO_LARGE","Markdown file exceeds the configured byte limit");
  const buffer=Buffer.alloc(maxBytes+1);
  const read=await handle.read(buffer,0,buffer.length,0);
  if(read.bytesRead>maxBytes)fail("RESOURCE_TOO_LARGE","Markdown file grew beyond the configured byte limit");
  const source=buffer.subarray(0,read.bytesRead).toString("utf8"),lines=source.split(/\\r?\\n/);
  if(startLine>lines.length)fail("INVALID_RANGE","startLine is beyond the end of the document");
  const selected=lines.slice(startLine-1,startLine-1+maxLines);
  return Object.freeze({status:"found",path:relativePath.split(path.sep).join("/"),start_line:startLine,end_line:startLine+selected.length-1,total_lines:lines.length,truncated:startLine-1+selected.length<lines.length,content:selected.join("\\n")});
 }catch(error){
  if(error.code==="ELOOP")fail("PATH_CHANGED_OR_SYMLINK","Resolved Markdown file changed to a symlink before it was opened");
  throw error;
 }finally{await handle?.close();}
}
