import { useState, useEffect, useRef } from "react";

export default function App(){

const [pads,setPads] = useState<boolean[]>(Array(36).fill(false));

const audioCtx = useRef<AudioContext | null>(null);
const buffers = useRef<AudioBuffer[]>([]);
const sources = useRef<(AudioBufferSourceNode | null)[]>(Array(36).fill(null));

/* BPM */

const BPM = 120;
const BEAT = 60 / BPM;
const BAR = BEAT * 4;

/* tiempo del siguiente compás */

const nextBar = useRef(0);

/* cargar sonidos */

const loadSounds = async()=>{

const ctx = new AudioContext();
audioCtx.current = ctx;

nextBar.current = ctx.currentTime;

const paths:string[]=[];

for(let i=1;i<=12;i++){
paths.push(`/sounds/FRESA-${String(i).padStart(2,"0")}.wav`);
}

for(let i=1;i<=12;i++){
paths.push(`/sounds/NARANJA-${String(i).padStart(2,"0")}.wav`);
}

for(let i=1;i<=12;i++){
paths.push(`/sounds/MENTA-${String(i).padStart(2,"0")}.wav`);
}

const loaded = await Promise.all(
paths.map(async path=>{
const res = await fetch(path);
const arr = await res.arrayBuffer();
return await ctx.decodeAudioData(arr);
})
);

buffers.current = loaded;

};

useEffect(()=>{
loadSounds();
},[]);

/* calcular siguiente compás */

const getNextBarTime = ()=>{

if(!audioCtx.current) return 0;

const ctx = audioCtx.current;

const now = ctx.currentTime;

const barsPassed = Math.ceil((now - nextBar.current) / BAR);

return nextBar.current + barsPassed * BAR;

};

/* activar pads */

const togglePad=(index:number)=>{

if(!audioCtx.current) return;

const ctx = audioCtx.current;

if(ctx.state === "suspended"){
ctx.resume();
}

const updated=[...pads];
updated[index]=!updated[index];
setPads(updated);

/* activar loop */

if(updated[index]){

const startTime = getNextBarTime();

const source = ctx.createBufferSource();
source.buffer = buffers.current[index];
source.loop = true;

source.connect(ctx.destination);

source.start(startTime);

sources.current[index]=source;

}

/* detener loop */

else{

const s = sources.current[index];

if(s){
s.stop();
sources.current[index]=null;
}

}

};

/* reset */

const reset=()=>{

sources.current.forEach(s=>{
if(s) s.stop();
});

sources.current=Array(36).fill(null);

setPads(Array(36).fill(false));

};

/* render */

return(

<div className="app">

<img src="/tictacfondofinalfinal.gif" className="background"/>

<div className="pads">

<div className="pad-group group1">
{pads.slice(0,12).map((active,i)=>(
<button
key={i}
className={`pill ${active?"active":""}`}
onClick={()=>togglePad(i)}
/>
))}
</div>

<div className="pad-group group2">
{pads.slice(12,24).map((active,i)=>(
<button
key={i}
className={`pill ${active?"active":""}`}
onClick={()=>togglePad(i+12)}
/>
))}
</div>

<div className="pad-group group3">
{pads.slice(24,36).map((active,i)=>(
<button
key={i}
className={`pill ${active?"active":""}`}
onClick={()=>togglePad(i+24)}
/>
))}
</div>

</div>

<button className="reset" onClick={reset}>
RESET
</button>

</div>

);

}