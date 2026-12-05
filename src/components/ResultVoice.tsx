import {useEffect,useRef,useState} from 'react';
import {useTranslation} from 'react-i18next';
import type {VoiceId} from '../voice/mapping';
import texts from '../voice/texts.json';
export function ResultVoice({id,resultKey}:{id:VoiceId|null;resultKey:string}) {
 const {t,i18n}=useTranslation();const language=i18n.resolvedLanguage ?? i18n.language;
 const [voice,setVoice]=useState<SpeechSynthesisVoice|null>(null);const [playing,setPlaying]=useState(false);const audio=useRef<HTMLAudioElement|null>(null);
 useEffect(()=>{if(!('speechSynthesis' in window))return;const synth=window.speechSynthesis;const update=()=>setVoice(synth.getVoices().find(item=>item.localService && /^en(?:-|$)/i.test(item.lang)) ?? null);update();synth.addEventListener('voiceschanged',update);return ()=>synth.removeEventListener('voiceschanged',update);},[]);
 function stop(){if(audio.current){audio.current.pause();audio.current.currentTime=0;audio.current=null;}if('speechSynthesis' in window)window.speechSynthesis.cancel();setPlaying(false);}
 useEffect(()=>{return ()=>{if(audio.current){audio.current.pause();audio.current.currentTime=0;audio.current=null;}if('speechSynthesis' in window)window.speechSynthesis.cancel();};},[id,language,resultKey]);
 useEffect(()=>{setPlaying(false);},[id,language,resultKey]);
 if(!id)return null;
 const available=language==='kn'?__KANNADA_VOICE_CLIPS__.includes(id):language==='en' && !!voice;
 if(!available)return null;
 function listen(){if(!id)return;stop();if(language==='kn'){const player=new Audio(`${import.meta.env.BASE_URL}audio/kn/${id}.mp3`);audio.current=player;player.onended=()=>{audio.current=null;setPlaying(false);};player.onerror=()=>{audio.current=null;setPlaying(false);};setPlaying(true);void player.play().catch(()=>{audio.current=null;setPlaying(false);});}else if(language==='en' && voice && voice.localService){const utterance=new SpeechSynthesisUtterance(texts.en[id]);utterance.voice=voice;utterance.lang=voice.lang;utterance.onend=()=>setPlaying(false);utterance.onerror=()=>setPlaying(false);setPlaying(true);window.speechSynthesis.speak(utterance);}}
 return <div className="screen-only space-y-2"><div className="flex flex-wrap gap-3"><button className="button secondary" onClick={listen}>{t('voiceListen')}</button><button className="button secondary" onClick={stop} disabled={!playing}>{t('voiceStop')}</button></div><p className="text-sm">{t('voiceCredit')}</p></div>;
}
