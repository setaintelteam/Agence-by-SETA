import {performance} from "node:perf_hooks";
import {createSyntheticDataset,trainSAvGPU,trainCpuBaseline} from "../src/ralm/savgpu-training-engine.mjs";
const samples=Number(process.env.SAMPLES??512),steps=Number(process.env.STEPS??1000),repeats=Number(process.env.REPEATS??5);
if(![samples,steps,repeats].every(Number.isInteger)||samples<1||steps<1||repeats<1)throw new Error("SAMPLES, STEPS and REPEATS must be positive integers");
const data=createSyntheticDataset({seed:26026,samples});
function measure(fn){const times=[];let result;for(let i=0;i<repeats;i++){const start=performance.now();result=fn(data,{steps,learningRate:0.04});times.push(performance.now()-start);}times.sort((a,b)=>a-b);return{median_ms:Number(times[Math.floor(times.length/2)].toFixed(3)),loss:result.mean_squared_error};}
const virtual=measure(trainSAvGPU),cpu=measure(trainCpuBaseline);
console.log(JSON.stringify({benchmark:"savgpu-vs-direct-cpu-reference",environment:{node:process.version,platform:process.platform,arch:process.arch},workload:{samples,steps,repeats,trainable_parameters:3},savgpu_interpreter:virtual,direct_cpu:cpu,interpretation:"Microbenchmark only; both paths execute on the CPU. No speedup is assumed.",speed_ratio_cpu_over_interpreter:Number((cpu.median_ms/virtual.median_ms).toFixed(3))},null,2));
