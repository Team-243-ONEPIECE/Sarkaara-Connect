import { readFile, mkdir, writeFile, rename, unlink, access } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve, dirname } from 'node:path';
import { randomUUID } from 'node:crypto';

// Only these fixed strings are sent. Never read local user records or form data.
const ids=['paperwork','paperwork_systemic','system','check','unknown','sch_pending_institute','sch_success_no_credit'];
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const key=process.env.ELEVENLABS_API_KEY;
const voiceId=process.env.ELEVENLABS_VOICE_ID;
const force=process.argv.slice(2).includes('--force');
if(!key || !voiceId || !/^[A-Za-z0-9_-]+$/.test(voiceId)) {
 console.error('Set ELEVENLABS_API_KEY and a valid ELEVENLABS_VOICE_ID in your environment.');
 process.exitCode=1;
} else {
 let temporary;
 try {
  const texts=JSON.parse(await readFile(resolve(root,'src/voice/texts.json'),'utf8')).kn;
  if(!texts || ids.some(id=>typeof texts[id]!=='string' || !texts[id].trim()))throw new Error('Missing fixed script');
  const directory=resolve(root,'public/audio/kn');await mkdir(directory,{recursive:true});
  for(const id of ids) {
   const destination=resolve(directory,`${id}.mp3`);
   if(!force){let exists=true;try{await access(destination);}catch(error){if(error?.code==='ENOENT')exists=false;else throw error;}if(exists){console.log(`Skipping existing ${id}.mp3`);continue;}}
   const response=await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}?output_format=mp3_44100_128`,{method:'POST',headers:{'Content-Type':'application/json','xi-api-key':key},body:JSON.stringify({text:texts[id],model_id:'eleven_v3',language_code:'kn'})});
   if(!response.ok)throw new Error('Voice service request failed');
   const data=Buffer.from(await response.arrayBuffer());
   // Do not replace a working clip with an error body or incomplete output.
   if(data.length<128 || !(data.subarray(0,3).toString()==='ID3' || (data[0]===0xff && (data[1]&0xe0)===0xe0)))throw new Error('Invalid MP3 response');
   temporary=resolve(directory,`.${id}.${randomUUID()}.tmp`);await writeFile(temporary,data,{flag:'wx'});await rename(temporary,destination);temporary=undefined;
   console.log(`Generated ${id}.mp3`);
  }
 } catch {
  if(temporary)await unlink(temporary).catch(()=>{});
  // Do not print request, response, environment values, or exception details.
  console.error('Voice generation stopped: the request, response, or file operation failed. Existing clips were not replaced by invalid data.');
  process.exitCode=1;
 }
}
