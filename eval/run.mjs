import {createServer} from 'vite';
import {readFile} from 'node:fs/promises';
const server=await createServer({server:{middlewareMode:true,hmr:false,ws:false,watch:null},optimizeDeps:{noDiscovery:true},appType:'custom',configFile:false});
try {
 const {compareNames,compareDates,compareAddresses}=await server.ssrLoadModule('/src/engine/matcher.ts');
 const {triage}=await server.ssrLoadModule('/src/engine/triage.ts');
 const {scholarshipTriage}=await server.ssrLoadModule('/src/engine/scholarship.ts');
 const rule=JSON.parse(await readFile(new URL('../rules/gruha_lakshmi.json',import.meta.url),'utf8'));
 const lines=(await readFile(new URL('./cases.csv',import.meta.url),'utf8')).trim().split(/\r?\n/).slice(1);
 const groups=new Map();const failures=[];
 for(const [index,line] of lines.entries()){
  const [category,a,b,expected]=line.split(',');let actual='';
  if(category==='name')actual=compareNames(a,b).flags.join('+');
  else if(category==='date')actual=compareDates(a,b).flags.join('+');
  else if(category==='pin')actual=compareAddresses(a,b).flags.join('+');
  else {const answers={head:'unsure',active:'unsure',seeded:'unsure'};if(category==='household'){answers.head=a;answers.seeded=b;}if(category==='account'){answers.active=a;answers.seeded=b;}if(category==='stage')answers.seeded=b;const record={schemeId:category==='stage'?'scholarship':'gruha',documents:{},answers,sample:true,...(category==='stage'?{scholarshipStage:a}:{})};actual=category==='stage'?scholarshipTriage(record).owners.join('+'):triage(rule,record,{currentGap:null,hasEntries:false}).owners.join('+');}
  const asSet=value=>[...new Set(value.split('+').filter(Boolean))].sort();
  const passed=JSON.stringify(asSet(actual))===JSON.stringify(asSet(expected));const item=groups.get(category)??{pass:0,total:0};item.total++;if(passed)item.pass++;else failures.push(`line ${index+2} [${category}] ${a} / ${b}: expected ${expected}; got ${actual}`);groups.set(category,item);
 }
 console.log('SAMPLE: team-written cases, not an independent real-world accuracy measure.');for(const [category,{pass,total}] of groups)console.log(`${category}: ${pass}/${total}`);if(failures.length){console.log('Failures:');for(const failure of failures)console.log(failure);process.exitCode=1;}else console.log('Failures: none');
} finally {await server.close();}
