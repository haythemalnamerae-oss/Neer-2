import React,{useEffect,useState} from 'react';

const PARTS = [
  '/neer-chat-part1.b64',
  '/neer-chat-part2.b64',
  '/neer-chat-part3.b64',
  '/neer-chat-part4.b64',
  '/neer-chat-part5.b64',
];

export default function NeerChat() {
  const [srcDoc,setSrcDoc] = useState('');
  const [error,setError] = useState('');

  useEffect(()=>{
    let active = true;
    const load = async()=>{
      try {
        const url = (import.meta.env.VITE_SUPABASE_URL || '').replace(/\/$/,'');
        const key = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
        if(!url || !key) throw new Error('إعدادات Supabase غير مكتملة. أضف VITE_SUPABASE_URL وVITE_SUPABASE_ANON_KEY إلى إعدادات المشروع.');

        const chunks = await Promise.all(PARTS.map(async path=>{
          const response = await fetch(path,{cache:'no-cache'});
          if(!response.ok) throw new Error('تعذر تحميل ملفات واجهة المحادثة ('+path+').');
          return (await response.text()).replace(/\s+/g,'');
        }));
        const encoded = chunks.join('');
        const binary = atob(encoded);
        const bytes = Uint8Array.from(binary,c=>c.charCodeAt(0));
        if(typeof DecompressionStream === 'undefined') throw new Error('هذا المتصفح لا يدعم فك حزمة واجهة المحادثة. حدّث Chrome ثم أعد المحاولة.');
        const buffer = bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength) as ArrayBuffer;
        const compressed = new Blob([buffer]).stream().pipeThrough(new DecompressionStream('gzip'));
        const html = await new Response(compressed).text();
        const marker = "const CFG={url:'YOUR_SUPABASE_URL',key:'YOUR_SUPABASE_ANON_KEY'};";
        if(!html.includes(marker)) throw new Error('ملفات واجهة المحادثة غير متطابقة أو تالفة.');

        let ready = html.replace(marker,'const CFG='+JSON.stringify({url,key})+';');
        ready = ready.replace(
          " await sb.rpc('ensure_profile',{p_name:U.email?U.email.split('@')[0]:''});P=new Set((await sb.rpc('my_permissions')).data||[]);",
          " const profileCheck=await sb.rpc('ensure_profile',{p_name:U.email?U.email.split('@')[0]:''});if(profileCheck.error){$('#auth').hidden=false;$('#app').hidden=true;return toast('تعذر الوصول إلى مخطط chat. تحقق من Exposed schemas: '+profileCheck.error.message)}const permissionCheck=await sb.rpc('my_permissions');if(permissionCheck.error){$('#auth').hidden=false;$('#app').hidden=true;return toast('تعذر قراءة صلاحيات المحادثة: '+permissionCheck.error.message)}P=new Set(permissionCheck.data||[]);"
        );
        ready = ready.replace(
          "$('#att').onclick=()=>can('chat.attachments')||true?$('#file').click():0;",
          "$('#att').onclick=()=>{if(!can('chat.attachments'))return toast('لا تملك صلاحية إرفاق الملفات');$('#file').click()};"
        );
        ready = ready.replace(
          "if(Notification.permission==='default')",
          "if('Notification' in window&&Notification.permission==='default')"
        );
        ready = ready.replace(
          "if(Notification.permission==='granted'&&document.hidden)new Notification",
          "if('Notification' in window&&Notification.permission==='granted'&&document.hidden)new Notification"
        );
        if(active) setSrcDoc(ready);
      } catch(e) {
        if(active) setError(e instanceof Error?e.message:'تعذر تشغيل واجهة المحادثة.');
      }
    };
    load();
    return ()=>{active=false};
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
