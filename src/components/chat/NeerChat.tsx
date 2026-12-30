import React,{useMemo} from 'react';
import chatHtml from './neer-chat.html?raw';

const URL_PLACEHOLDER = 'content="%VITE_SUPABASE_URL%"';
const KEY_PLACEHOLDER = 'content="%VITE_SUPABASE_ANON_KEY%"';

const escapeAttr = (value:string)=>value
  .replace(/&/g,'&amp;')
  .replace(/"/g,'&quot;')
  .replace(/</g,'&lt;')
  .replace(/>/g,'&gt;');

export default function NeerChat() {

  const {srcDoc,error} = useMemo(()=>{
    const url = (import.meta.env.VITE_SUPABASE_URL || '').replace(/\/$/,'');
    const key = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
    if(!url || !key) return {srcDoc:'',error:'إعدادات Supabase غير مكتملة. أضف VITE_SUPABASE_URL وVITE_SUPABASE_ANON_KEY إلى إعدادات المشروع.'};
    if(!chatHtml.includes(URL_PLACEHOLDER) || !chatHtml.includes(KEY_PLACEHOLDER)) return {srcDoc:'',error:'ملف واجهة المحادثة لا يحتوي على وسوم إعداد Supabase.'};
    return {
      srcDoc: chatHtml.replace(URL_PLACEHOLDER,'content="'+escapeAttr(url)+'"').replace(KEY_PLACEHOLDER,'content="'+escapeAttr(key)+'"'),
      error: '',
    };
  },[]);

  if(error) return <main dir="rtl" style={{height:'100dvh',display:'grid',placeItems:'center',padding:24,background:'#0F1115',color:'#ECE7DF',fontFamily:'IBM Plex Sans Arabic,sans-serif',textAlign:'center'}}>
    <section style={{maxWidth:440}}>
      <div style={{fontSize:36,marginBottom:12}}>⚠️</div>
      <h2 style={{fontSize:20}}>تعذر تشغيل Neer Chat</h2>
      <p style={{color:'#A2A5B0',lineHeight:1.9}}>{error}</p>
      <button onClick={()=>window.location.reload()} style={{marginTop:12,padding:'12px 22px',border:0,borderRadius:12,background:'#F59E0B',color:'#21170A',fontWeight:700}}>إعادة المحاولة</button>
    </section>
  </main>;

  if(!srcDoc) return <main dir="rtl" style={{height:'100dvh',display:'grid',placeItems:'center',background:'#0F1115',color:'#ECE7DF',fontFamily:'IBM Plex Sans Arabic,sans-serif'}}>
    <div style={{textAlign:'center'}}><div style={{fontSize:30}}>💬</div><p>جارٍ تجهيز واجهة المحادثة…</p></div>
  </main>;

  return <iframe
    title="Neer Chat"
    srcDoc={srcDoc}
    sandbox="allow-scripts allow-same-origin allow-forms allow-modals allow-downloads allow-popups"
    allow="microphone; clipboard-read; clipboard-write; notifications; web-share"
    referrerPolicy="strict-origin-when-cross-origin"
    style={{display:'block',width:'100%',height:'100dvh',border:0,background:'#0F1115'}}
  />;
}
