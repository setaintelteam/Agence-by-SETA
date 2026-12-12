import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp,mkdir,writeFile,symlink,rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { readMarkdownExcerpt } from "../../src/ark-online/markdown-retrieval.mjs";
async function fixture(t){
 const parent=await mkdtemp(path.join(os.tmpdir(),"ark-read-")),root=path.join(parent,"books");
 await mkdir(root);t.after(()=>rm(parent,{recursive:true,force:true}));return{parent,root};
}
test("returns bounded excerpt and metadata",async t=>{
 const {root}=await fixture(t);await writeFile(path.join(root,"book.md"),"one\ntwo\nthree\nfour");
 const r=await readMarkdownExcerpt({root,relativePath:"book.md",startLine:2,maxLines:2});
 assert.equal(r.content,"two\nthree");assert.equal(r.start_line,2);assert.equal(r.end_line,3);assert.equal(r.total_lines,4);assert.equal(r.truncated,true);
});
test("rejects parent traversal",async t=>{const {root}=await fixture(t);await assert.rejects(readMarkdownExcerpt({root,relativePath:"../outside.md"}),{code:"INVALID_PATH"});});
test("rejects absolute paths",async t=>{const {root}=await fixture(t);await assert.rejects(readMarkdownExcerpt({root,relativePath:path.join(root,"book.md")}),{code:"ABSOLUTE_PATH"});});
test("rejects non-Markdown extensions",async t=>{const {root}=await fixture(t);await writeFile(path.join(root,"payload.js"),"export default 1;");await assert.rejects(readMarkdownExcerpt({root,relativePath:"payload.js"}),{code:"UNSUPPORTED_FILE_TYPE"});});
test("rejects missing files",async t=>{const {root}=await fixture(t);await assert.rejects(readMarkdownExcerpt({root,relativePath:"missing.md"}),{code:"NOT_FOUND"});});
test("rejects symlink escape",async t=>{const {parent,root}=await fixture(t);const outside=path.join(parent,"outside.md");await writeFile(outside,"private");await symlink(outside,path.join(root,"escape.md"));await assert.rejects(readMarkdownExcerpt({root,relativePath:"escape.md"}),{code:"PATH_OUTSIDE_ROOT"});});
test("enforces byte and line limits",async t=>{const {root}=await fixture(t);await writeFile(path.join(root,"book.md"),"1234567890\nsecond");await assert.rejects(readMarkdownExcerpt({root,relativePath:"book.md",maxBytes:5}),{code:"RESOURCE_TOO_LARGE"});await assert.rejects(readMarkdownExcerpt({root,relativePath:"book.md",maxLines:201}),{code:"INVALID_LIMIT"});});
test("rejects invalid excerpt range",async t=>{const {root}=await fixture(t);await writeFile(path.join(root,"book.md"),"one\ntwo");await assert.rejects(readMarkdownExcerpt({root,relativePath:"book.md",startLine:3}),{code:"INVALID_RANGE"});});

test("rejects Windows drive-relative paths",async t=>{const{root}=await fixture(t);await assert.rejects(readMarkdownExcerpt({root,relativePath:"C:book.md"}),{code:"ABSOLUTE_PATH"});});
test("rejects dot path segments",async t=>{const{root}=await fixture(t);await assert.rejects(readMarkdownExcerpt({root,relativePath:"./book.md"}),{code:"INVALID_PATH"});});
