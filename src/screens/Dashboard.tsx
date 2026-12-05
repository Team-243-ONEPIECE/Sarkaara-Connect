import {useState} from 'react';
import {useTranslation} from 'react-i18next';
import { Chart as ChartJS,CategoryScale,LinearScale,BarElement,Tooltip } from 'chart.js';
import {Bar} from 'react-chartjs-2';
import {aggregate,type Group,type SampleRecord} from '../dashboard/aggregate';
import {sampleRecords} from '../dashboard/sample';
ChartJS.register(CategoryScale,LinearScale,BarElement,Tooltip);
export function Dashboard() {
 const {t}=useTranslation();const [scheme,setScheme]=useState<SampleRecord['scheme']>('gruha');const data=aggregate(sampleRecords,scheme);
 const sections:{title:string;groups:Group[];prefix:string}[]=[{title:'chartOwners',groups:data.owners,prefix:'owner_'},{title:'chartIssues',groups:data.issues,prefix:'rule_'},{title:'chartStages',groups:data.stages,prefix:'stage_'},{title:'chartGaps',groups:data.gaps,prefix:''}];
 return <div className="space-y-6"><p className="rounded border-2 border-amber-800 bg-amber-100 p-4 font-bold">{t('dashboardSample')}</p><p>{t('dashboardSmall')}</p><label className="block font-bold">{t('filterScheme')}<select className="mt-1 block min-h-12 rounded border border-slate-500 bg-white p-2" value={scheme} onChange={e=>setScheme(e.target.value as SampleRecord['scheme'])}><option value="gruha">{t('gruha')}</option><option value="scholarship">{t('scholarship')}</option></select></label>{sections.map(section=><section key={section.title} className="rounded border border-slate-400 bg-white p-4"><h2 className="mb-3 text-xl font-bold">{t(section.title)}</h2>{section.groups.length===0?<p>{t('chartNoGroups')}</p>:<><div className="h-64"><Bar aria-hidden="true" data={{labels:section.groups.map(group=>section.prefix?t(section.prefix+group.key):group.key),datasets:[{data:section.groups.map(group=>group.count),backgroundColor:'#115e59'}]}} options={{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{y:{beginAtZero:true,ticks:{precision:0}}}}}/></div><table className="mt-4 w-full text-left"><thead><tr><th scope="col">{t('chartGroup')}</th><th scope="col">{t('chartCount')}</th></tr></thead><tbody>{section.groups.map(group=><tr key={group.key}><th className="py-2 pr-3 font-normal" scope="row">{section.prefix?t(section.prefix+group.key):group.key}</th><td>{group.count}</td></tr>)}</tbody></table></>}</section>)}</div>;
}
