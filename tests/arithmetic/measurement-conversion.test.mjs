import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const suite=JSON.parse(await readFile(new URL("./vectors/measurement-conversion-001.json",import.meta.url),"utf8"));
const units=suite.unit_definitions;
function gcd(a,b){a=a<0n?-a:a;b=b<0n?-b:b;while(b!==0n)[a,b]=[b,a%b];return a;}
function rat(n,d){if(d===0n)throw new Error("DIVISION_BY_ZERO");if(d<0n){n=-n;d=-d;}const g=gcd(n,d);return{n:n/g,d:d/g};}
function add(a,b){return rat(a.n*b.d+b.n*a.d,a.d*b.d);}
function sub(a,b){return rat(a.n*b.d-b.n*a.d,a.d*b.d);}
function mul(a,b){return rat(a.n*b.n,a.d*b.d);}
function div(a,b){return rat(a.n*b.d,a.d*b.n);}
function part(def,prefix){return rat(BigInt(def[prefix+"_num"]),BigInt(def[prefix+"_den"]));}
function convert(value,from,to){
 const source=units[from],target=units[to];
 if(!source||!target)throw new Error("UNKNOWN_UNIT");
 if(source.dimension!==target.dimension)throw new Error("INCOMPATIBLE_DIMENSIONS");
 const base=mul(add(value,part(source,"offset")),part(source,"factor"));
 return sub(div(base,part(target,"factor")),part(target,"offset"));
}
for(const item of suite.cases)test(item.id+" — "+item.from+" to "+item.to,()=>{
 const value=rat(BigInt(item.value_num),BigInt(item.value_den));
 if(item.expected_error){assert.throws(()=>convert(value,item.from,item.to),new RegExp(item.expected_error));return;}
 const actual=convert(value,item.from,item.to);
 assert.equal(String(actual.n),item.expected_num);
 assert.equal(String(actual.d),item.expected_den);
});
