import { useState, useRef } from "react";

/* ── TOKENS ─────────────────────────────────────────── */
const L="#C5D000",N="#111111",W="#fff",GM="#6B7280";
const css=`
@import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Barlow:wght@400;600;700&display=swap');
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:'Barlow',sans-serif;background:#0f0f0f;color:${W};min-height:100vh}
.bb{font-family:'Bebas Neue',sans-serif;letter-spacing:.04em}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes fi{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.3}}
.anim{animation:fi .3s ease both}
.spin{animation:spin 1s linear infinite;display:inline-block}
.pulse{animation:pulse 1.5s ease infinite}
::-webkit-scrollbar{width:3px}::-webkit-scrollbar-thumb{background:${L};border-radius:2px}
`;

// ─── IMPORTANTE: reemplazar con tu URL de Vercel cuando desplegues ───────────
// Ejemplo: https://communicando-api.vercel.app/api/generate-image
// Para desarrollo local: http://localhost:3000/api/generate-image
const PROXY_URL = "https://TU-PROYECTO.vercel.app/api/generate-image";

/* ── HELPERS ─────────────────────────────────────────── */
function Spinner({size=18}){
  return <div className="spin" style={{width:size,height:size,border:`2px solid rgba(197,208,0,.3)`,borderTopColor:L,borderRadius:"50%",flexShrink:0}}/>;
}
function Lbl({children}){return <div style={{fontSize:10,fontWeight:700,letterSpacing:".12em",textTransform:"uppercase",color:GM,marginBottom:5}}>{children}</div>;}
function Pill({label,active,onClick}){
  return <span onClick={onClick} style={{padding:"7px 13px",borderRadius:99,border:`1px solid ${active?L:"rgba(255,255,255,.15)"}`,background:active?L:"transparent",color:active?N:W,fontSize:12,fontWeight:active?700:400,cursor:"pointer",transition:"all .15s",display:"inline-block",userSelect:"none"}}>{label}</span>;
}
function Card({children,style:s={},lima,dark}){
  return <div style={{background:dark?N:lima?"#F0F5C0":"rgba(255,255,255,.04)",border:`1px solid ${lima?"#D9E070":dark?"#333":"rgba(255,255,255,.08)"}`,borderRadius:10,padding:"14px 16px",...s}}>{children}</div>;
}
function Btn({children,onClick,disabled,variant="primary",full,size="md"}){
  const bg=variant==="primary"?L:variant==="danger"?"#DC2626":"rgba(255,255,255,.08)";
  const col=variant==="primary"?N:W;
  const pad=size==="lg"?"14px 28px":size==="sm"?"7px 13px":"11px 20px";
  return <button onClick={onClick} disabled={disabled} style={{background:bg,color:col,border:"none",padding:pad,borderRadius:8,fontFamily:"'Barlow',sans-serif",fontWeight:700,fontSize:size==="sm"?11:13,cursor:disabled?"not-allowed":"pointer",opacity:disabled?.4:1,width:full?"100%":"auto",display:"inline-flex",alignItems:"center",gap:8,justifyContent:"center",transition:"all .15s"}}>{children}</button>;
}

/* ── CLAUDE API ──────────────────────────────────────── */
async function askClaude(prompt){
  const r=await fetch("https://api.anthropic.com/v1/messages",{
    method:"POST",
    headers:{"Content-Type":"application/json"},
    body:JSON.stringify({
      model:"claude-sonnet-4-20250514",
      max_tokens:1000,
      system:"Sos experto en marketing digital para pymes argentinas. Devolvé ÚNICAMENTE JSON válido, sin markdown ni texto extra.",
      messages:[{role:"user",content:prompt}]
    })
  });
  const d=await r.json();
  const t=(d.content||[]).map(i=>i.text||"").join("");
  return JSON.parse(t.replace(/```json|```/g,"").trim());
}

/* ── IMAGEN VÍA PROXY ────────────────────────────────── */
async function generateImageViaProxy(prompt, model="dall-e-3"){
  const r = await fetch(PROXY_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt, model }),
  });
  const d = await r.json();
  if (!r.ok) throw new Error(d.error || "Error del proxy");
  return d.image; // base64 data URL
}

/* ── SLIDE RENDERER ──────────────────────────────────── */
function SlideView({slide,index,total,animated=false}){
  const isFirst=index===0;
  const isLast=index===total-1;
  const bg=isFirst?"#C5D000":isLast?"#111111":"#fff";
  const textCol=isFirst?"#111":isLast?"#fff":"#111";
  const accentCol=isFirst?"#111":"#C5D000";
  const hasImg=!!slide?.image;

  if(!slide) return(
    <div style={{width:"100%",aspectRatio:"1/1",borderRadius:10,background:"rgba(255,255,255,.04)",border:"1px dashed rgba(255,255,255,.1)",display:"flex",alignItems:"center",justifyContent:"center"}}>
      <Spinner size={24}/>
    </div>
  );

  return(
    <div className={animated?"anim":""} style={{width:"100%",aspectRatio:"1/1",borderRadius:10,overflow:"hidden",position:"relative",background:hasImg?"transparent":bg,boxShadow:"0 4px 24px rgba(0,0,0,.5)",flexShrink:0}}>
      {hasImg&&<img src={slide.image} style={{position:"absolute",inset:0,width:"100%",height:"100%",objectFit:"cover"}} alt=""/>}
      {hasImg&&<div style={{position:"absolute",inset:0,background:isFirst?"rgba(197,208,0,.88)":isLast?"rgba(17,17,17,.92)":"rgba(255,255,255,.9)"}}/>}
      <div style={{position:"relative",height:"100%",display:"flex",flexDirection:"column",justifyContent:"space-between",padding:"8%"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
          {slide.pilar&&<div style={{fontSize:"clamp(7px,1.4vw,10px)",fontWeight:700,letterSpacing:".12em",textTransform:"uppercase",color:isFirst?"rgba(17,17,17,.55)":isLast?"rgba(197,208,0,.7)":"rgba(17,17,17,.4)",background:"rgba(0,0,0,.08)",padding:"2px 7px",borderRadius:3}}>{slide.pilar}</div>}
          <div style={{fontSize:"clamp(7px,1.4vw,10px)",fontWeight:700,color:isFirst?"rgba(17,17,17,.4)":isLast?"rgba(255,255,255,.3)":"rgba(17,17,17,.3)",marginLeft:"auto"}}>{String(index+1).padStart(2,"0")}/{String(total).padStart(2,"0")}</div>
        </div>
        <div style={{flex:1,display:"flex",flexDirection:"column",justifyContent:"center",gap:"4%"}}>
          {slide.titulo&&(
            <div className="bb" style={{fontSize:"clamp(18px,5vw,42px)",lineHeight:.92,color:textCol}}>
              {slide.titulo.split(" ").map((w,i)=>{
                const isAccent=slide.palabras_acento?.some(a=>w.toLowerCase().includes(a?.toLowerCase()));
                return <span key={i} style={{color:isAccent?accentCol:textCol}}>{w}{" "}</span>;
              })}
            </div>
          )}
          {slide.subtitulo&&<div style={{fontSize:"clamp(10px,2vw,14px)",color:isFirst?"rgba(17,17,17,.75)":isLast?"rgba(255,255,255,.7)":"rgba(17,17,17,.65)",lineHeight:1.4,maxWidth:"92%"}}>{slide.subtitulo}</div>}
          {slide.sin_plan&&slide.con_sistema&&(
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"3%",marginTop:"2%"}}>
              <div style={{background:"rgba(255,255,255,.7)",borderRadius:6,padding:"7% 6%"}}>
                <div style={{fontSize:"clamp(6px,1.3vw,9px)",fontWeight:700,letterSpacing:".1em",textTransform:"uppercase",color:"rgba(17,17,17,.45)",marginBottom:"6%"}}>SIN PLAN</div>
                <div style={{fontSize:"clamp(9px,1.9vw,12px)",color:"rgba(17,17,17,.7)",lineHeight:1.4}}>{slide.sin_plan}</div>
              </div>
              <div style={{background:"rgba(17,17,17,.9)",borderRadius:6,padding:"7% 6%"}}>
                <div style={{fontSize:"clamp(6px,1.3vw,9px)",fontWeight:700,letterSpacing:".1em",textTransform:"uppercase",color:"rgba(197,208,0,.8)",marginBottom:"6%"}}>CON SISTEMA</div>
                <div style={{fontSize:"clamp(9px,1.9vw,12px)",color:"rgba(255,255,255,.8)",lineHeight:1.4}}>{slide.con_sistema}</div>
              </div>
            </div>
          )}
          {slide.puntos?.length>0&&(
            <div style={{display:"flex",flexDirection:"column",gap:"3%",marginTop:"2%"}}>
              {slide.puntos.map((p,i)=>(
                <div key={i} style={{display:"flex",alignItems:"flex-start",gap:"3%",fontSize:"clamp(9px,1.9vw,12px)",color:isLast?"rgba(255,255,255,.8)":"rgba(17,17,17,.7)"}}>
                  <span style={{color:L,fontWeight:700,flexShrink:0}}>✓</span>{p}
                </div>
              ))}
            </div>
          )}
        </div>
        {isLast&&slide.cta&&(
          <div style={{textAlign:"center"}}>
            <div className="bb" style={{fontSize:"clamp(14px,3.2vw,26px)",color:"#C5D000",marginBottom:"2%"}}>{slide.cta}</div>
            {slide.handle&&<div style={{fontSize:"clamp(8px,1.6vw,11px)",color:"rgba(255,255,255,.45)",fontWeight:700}}>@{slide.handle}</div>}
          </div>
        )}
        {!isLast&&slide.cta&&(
          <div style={{fontSize:"clamp(8px,1.6vw,11px)",fontWeight:700,color:isFirst?"rgba(17,17,17,.45)":"rgba(17,17,17,.35)",textTransform:"uppercase",letterSpacing:".08em"}}>{slide.cta}</div>
        )}
      </div>
    </div>
  );
}

/* ── MAIN ────────────────────────────────────────────── */
export default function CarruselGenerator(){
  const [proxyUrl, setProxyUrl] = useState(PROXY_URL);
  const [model,setModel]=useState("dall-e-3");
  const [tipo,setTipo]=useState("educativo");
  const [nSlides,setNSlides]=useState(5);
  const [tema,setTema]=useState("");
  const [profile,setProfile]=useState({nombre:"",rubro:"",producto:"",audiencia:"",diferencial:"",tono:"cercano"});
  const [phase,setPhase]=useState("idle");
  const [progress,setProgress]=useState({step:"",current:0,total:0,log:[]});
  const [slides,setSlides]=useState([]);
  const [error,setError]=useState(null);
  const [activeIdx,setActiveIdx]=useState(0);
  const [testLoading,setTestLoading]=useState(false);
  const [testOk,setTestOk]=useState(false);
  const [testImg,setTestImg]=useState(null);
  const abortRef=useRef(false);

  const log=(msg)=>setProgress(p=>({...p,log:[...p.log.slice(-5),msg]}));

  /* TEST PROXY */
  const testProxy=async()=>{
    setTestLoading(true);setTestImg(null);setError(null);setTestOk(false);
    try{
      const img=await generateImageViaProxy(
        "Simple test image. Bold bright lime yellow (#C5D000) background. Large text 'API OK' in black. Clean minimal design.",
        model
      );
      setTestImg(img);setTestOk(true);
    }catch(e){
      setError("Error: "+e.message+"\n\n¿Desplegaste el proxy en Vercel y actualizaste la URL?");
    }
    setTestLoading(false);
  };

  /* GENERATE */
  const generate=async()=>{
    abortRef.current=false;
    setPhase("copy");setSlides([]);setError(null);
    setProgress({step:"Generando textos con Claude...",current:0,total:nSlides,log:[]});

    try{
      log("📝 Claude generando contenido de los slides...");
      const prompt=`Generá el contenido para un carrusel de Instagram de ${nSlides} slides para este negocio:
Negocio: ${profile.nombre||"Communicando MKT"}
Rubro: ${profile.rubro||"marketing digital"}
Producto: ${profile.producto||"servicios de marketing"}
Audiencia: ${profile.audiencia||"pymes argentinas"}
Diferencial: ${profile.diferencial||"no especificado"}
Tono: ${profile.tono}
Tipo: ${tipo}
Tema: ${tema}

JSON con exactamente ${nSlides} slides:
{
  "slides": [
    {
      "numero": 1,
      "rol": "portada",
      "titulo": "texto impactante máximo 6 palabras en mayúsculas",
      "subtitulo": "frase de apoyo de una línea",
      "palabras_acento": ["palabra"],
      "pilar": "EDUCATIVO|CASO|BTS|OPINIÓN",
      "cta": "deslizá →",
      "sin_plan": null,
      "con_sistema": null,
      "puntos": null,
      "handle": "communicandomkt",
      "image_prompt": "descripción en inglés para imagen de fondo, sin texto, editorial y profesional"
    }
  ]
}
Slide 1 = portada impactante. Slides intermedios = preguntas o contenido. Último slide = fondo negro con CTA.`;

      const data=await askClaude(prompt);
      const rawSlides=data.slides||[];
      log(`✓ ${rawSlides.length} slides generados`);
      setPhase("images");

      const finalSlides=[];
      for(let i=0;i<rawSlides.length;i++){
        if(abortRef.current) break;
        const s=rawSlides[i];
        setProgress(p=>({...p,step:`Generando imagen ${i+1} de ${rawSlides.length}...`,current:i+1}));
        log(`🎨 Imagen ${i+1}: ${s.image_prompt?.slice(0,40)}...`);

        const imgPrompt=`Background image for Instagram carousel slide. ${s.image_prompt||"abstract professional background"}. NO TEXT. Editorial quality, high contrast. ${i===0?"Energetic yellow and black tones":i===rawSlides.length-1?"Dark moody black tones":"Clean minimal composition"}.`;

        try{
          const img=await generateImageViaProxy(imgPrompt, model);
          finalSlides.push({...s,image:img});
          log(`✓ Imagen ${i+1} lista`);
        }catch(e){
          log(`⚠️ Sin imagen para slide ${i+1}`);
          finalSlides.push({...s,image:null});
        }
        setSlides([...finalSlides]);
      }

      setPhase("done");setActiveIdx(0);
      log(`🎉 Carrusel listo: ${finalSlides.length} slides`);
    }catch(e){
      setError(e.message);setPhase("idle");
    }
  };

  const downloading=useRef(false);
  const downloadAll=()=>{
    slides.forEach((s,i)=>{
      if(!s.image) return;
      setTimeout(()=>{
        const a=document.createElement("a");
        a.href=s.image;a.download=`slide-${String(i+1).padStart(2,"0")}.png`;a.click();
      },i*500);
    });
  };

  return(
    <>
      <style>{css}</style>
      <div style={{maxWidth:920,margin:"0 auto",padding:"24px 16px"}}>
        <div className="anim" style={{marginBottom:24}}>
          <div style={{fontSize:28,marginBottom:8}}>🎨</div>
          <div className="bb" style={{fontSize:30,marginBottom:4}}>GENERADOR DE <span style={{color:L}}>CARRUSELES</span></div>
          <p style={{fontSize:13,color:GM}}>Claude genera el copy · ChatGPT Images genera fondos · Resultado profesional automático.</p>
        </div>

        <div style={{display:"grid",gridTemplateColumns:"320px 1fr",gap:14,alignItems:"start"}}>

          {/* CONFIGURACIÓN */}
          <div style={{display:"flex",flexDirection:"column",gap:10}}>

            {/* Proxy URL */}
            <Card style={{border:"1px solid rgba(197,208,0,.25)",background:"rgba(197,208,0,.04)"}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
                <Lbl>URL del Proxy Vercel</Lbl>
                {testOk&&<span style={{fontSize:9,fontWeight:700,color:"#10B981",background:"rgba(16,185,129,.1)",padding:"2px 7px",borderRadius:4}}>✓ CONECTADO</span>}
              </div>
              <input value={proxyUrl} onChange={e=>setProxyUrl(e.target.value)}
                placeholder="https://tu-proyecto.vercel.app/api/generate-image"
                style={{width:"100%",padding:"9px 11px",background:"rgba(255,255,255,.06)",border:`1px solid ${testOk?"#10B981":"rgba(255,255,255,.12)"}`,borderRadius:7,color:W,fontSize:11,fontFamily:"'Barlow',sans-serif",outline:"none",marginBottom:10}}/>
              <div style={{marginBottom:10}}>
                <Lbl>Modelo OpenAI</Lbl>
                <div style={{display:"flex",gap:7}}>
                  {[["dall-e-3","DALL·E 3 (acceso general)"],["gpt-image-1","GPT Image 1 (mejor calidad)"]].map(([v,l])=>
                    <Pill key={v} label={l.split("(")[0].trim()} active={model===v} onClick={()=>setModel(v)}/>
                  )}
                </div>
                <div style={{fontSize:10,color:GM,marginTop:4}}>{model==="gpt-image-1"?"Requiere org verificada en OpenAI":"Disponible para todos los usuarios"}</div>
              </div>
              <Btn onClick={testProxy} disabled={testLoading||!proxyUrl} full size="sm">
                {testLoading?<><Spinner size={13}/> Testeando...</>:"🧪 Testear conexión"}
              </Btn>
              {testImg&&(
                <div className="anim" style={{marginTop:10}}>
                  <img src={testImg} style={{width:"100%",borderRadius:7,maxHeight:120,objectFit:"cover"}} alt="test"/>
                  <div style={{fontSize:10,color:"#10B981",fontWeight:700,textAlign:"center",marginTop:5}}>✓ Proxy funcionando</div>
                </div>
              )}
              {error&&<div style={{marginTop:8,fontSize:10,color:"#EF4444",lineHeight:1.5,whiteSpace:"pre-wrap"}}>{error}</div>}
            </Card>

            {/* Perfil */}
            <Card>
              <Lbl>Perfil del negocio</Lbl>
              {[["nombre","Negocio","Ej: Motos Twins"],["rubro","Rubro","Ej: Concesionaria de motos"],["producto","Producto","Ej: Motos 0km y usadas"],["audiencia","Audiencia","Ej: 18-40 años GBA oeste"],["diferencial","Diferencial","Ej: Service + venta + accesorios"]].map(([k,l,ph])=>(
                <div key={k} style={{marginBottom:8}}>
                  <Lbl>{l}</Lbl>
                  <input value={profile[k]} onChange={e=>setProfile(p=>({...p,[k]:e.target.value}))} placeholder={ph}
                    style={{width:"100%",padding:"8px 10px",background:"rgba(255,255,255,.05)",border:"1px solid rgba(255,255,255,.1)",borderRadius:6,color:W,fontSize:11,fontFamily:"'Barlow',sans-serif",outline:"none"}}/>
                </div>
              ))}
              <div>
                <Lbl>Tono</Lbl>
                <div style={{display:"flex",flexWrap:"wrap",gap:5}}>
                  {["cercano","profesional","disruptivo","educativo","premium"].map(t=>(
                    <Pill key={t} label={t} active={profile.tono===t} onClick={()=>setProfile(p=>({...p,tono:t}))}/>
                  ))}
                </div>
              </div>
            </Card>

            {/* Carrusel config */}
            <Card>
              <div style={{marginBottom:12}}>
                <Lbl>Tipo</Lbl>
                <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
                  {[["educativo","Educativo"],["errores","Errores"],["checklist","Checklist"],["caso","Caso de éxito"],["opinion","Opinión"],["comparacion","Comparación"]].map(([v,l])=>(
                    <Pill key={v} label={l} active={tipo===v} onClick={()=>setTipo(v)}/>
                  ))}
                </div>
              </div>
              <div style={{marginBottom:12}}>
                <Lbl>Slides</Lbl>
                <div style={{display:"flex",gap:6}}>
                  {[3,5,7].map(n=><Pill key={n} label={`${n}`} active={nSlides===n} onClick={()=>setNSlides(n)}/>)}
                </div>
              </div>
              <div style={{marginBottom:14}}>
                <Lbl>Tema *</Lbl>
                <textarea value={tema} onChange={e=>setTema(e.target.value)} rows={2}
                  placeholder="Ej: preguntas que hacerle a tu agencia antes de renovar"
                  style={{width:"100%",padding:"9px 11px",background:"rgba(255,255,255,.06)",border:"1px solid rgba(255,255,255,.12)",borderRadius:7,color:W,fontSize:11,fontFamily:"'Barlow',sans-serif",outline:"none",resize:"vertical",lineHeight:1.5}}/>
              </div>
              {phase==="idle"||phase==="done"?(
                <Btn onClick={generate} disabled={!testOk||!tema.trim()} full size="lg">
                  {!testOk?"Primero testear la conexión →":"✨ Generar carrusel →"}
                </Btn>
              ):(
                <Btn onClick={()=>{abortRef.current=true;setPhase("done");}} variant="danger" full>⏹ Detener</Btn>
              )}
            </Card>

            {/* Progress */}
            {(phase==="copy"||phase==="images")&&(
              <Card style={{background:"rgba(197,208,0,.04)",border:"1px solid rgba(197,208,0,.2)"}}>
                <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:8}}>
                  <Spinner size={13}/>
                  <span className="bb pulse" style={{fontSize:14,color:L}}>{progress.step}</span>
                </div>
                {progress.total>0&&(
                  <div style={{height:3,background:"rgba(255,255,255,.08)",borderRadius:99,overflow:"hidden",marginBottom:8}}>
                    <div style={{height:"100%",width:`${(progress.current/progress.total)*100}%`,background:L,borderRadius:99,transition:"width .4s"}}/>
                  </div>
                )}
                {progress.log.map((l,i)=>(
                  <div key={i} style={{fontSize:10,color:i===progress.log.length-1?"rgba(255,255,255,.8)":GM,lineHeight:1.4,marginBottom:2}}>{l}</div>
                ))}
              </Card>
            )}
          </div>

          {/* PREVIEW */}
          <div>
            {slides.length===0&&phase==="idle"&&(
              <div style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",height:360,background:"rgba(255,255,255,.03)",border:"1px dashed rgba(255,255,255,.1)",borderRadius:12,gap:10}}>
                <div style={{fontSize:36}}>🎨</div>
                <div className="bb" style={{fontSize:18,color:"rgba(255,255,255,.25)"}}>TUS SLIDES APARECEN AQUÍ</div>
                <p style={{fontSize:11,color:GM,textAlign:"center",maxWidth:220,lineHeight:1.5}}>Configurá, testá la conexión y generá.</p>
              </div>
            )}
            {slides.length>0&&(
              <div className="anim">
                <div style={{maxWidth:440,margin:"0 auto 12px"}}>
                  <SlideView slide={slides[activeIdx]} index={activeIdx} total={nSlides} animated/>
                </div>
                <div style={{display:"flex",justifyContent:"center",alignItems:"center",gap:10,marginBottom:12}}>
                  <button onClick={()=>setActiveIdx(i=>Math.max(0,i-1))} disabled={activeIdx===0}
                    style={{width:30,height:30,borderRadius:"50%",background:"rgba(255,255,255,.08)",border:"none",color:W,fontSize:13,cursor:activeIdx===0?"not-allowed":"pointer",opacity:activeIdx===0?.3:1}}>←</button>
                  <span style={{fontSize:12,color:GM,fontWeight:700}}>{activeIdx+1} / {slides.length}{phase!=="done"&&" (generando...)"}</span>
                  <button onClick={()=>setActiveIdx(i=>Math.min(slides.length-1,i+1))} disabled={activeIdx>=slides.length-1}
                    style={{width:30,height:30,borderRadius:"50%",background:"rgba(255,255,255,.08)",border:"none",color:W,fontSize:13,cursor:activeIdx>=slides.length-1?"not-allowed":"pointer",opacity:activeIdx>=slides.length-1?.3:1}}>→</button>
                </div>
                <div style={{display:"flex",gap:6,overflowX:"auto",paddingBottom:6,marginBottom:12}}>
                  {slides.map((s,i)=>(
                    <div key={i} onClick={()=>setActiveIdx(i)} style={{flexShrink:0,width:64,cursor:"pointer"}}>
                      <div style={{aspectRatio:"1/1",borderRadius:6,overflow:"hidden",border:`2px solid ${activeIdx===i?L:"transparent"}`,background:s.image?"transparent":"rgba(255,255,255,.05)"}}>
                        {s.image?<img src={s.image} style={{width:"100%",height:"100%",objectFit:"cover"}} alt=""/>
                          :<div style={{width:"100%",height:"100%",display:"flex",alignItems:"center",justifyContent:"center"}}><Spinner size={11}/></div>}
                      </div>
                      <div style={{fontSize:8,color:activeIdx===i?L:GM,textAlign:"center",marginTop:2,fontWeight:700}}>S{i+1}</div>
                    </div>
                  ))}
                  {phase!=="done"&&Array.from({length:nSlides-slides.length}).map((_,i)=>(
                    <div key={`p${i}`} style={{flexShrink:0,width:64}}>
                      <div style={{aspectRatio:"1/1",borderRadius:6,background:"rgba(255,255,255,.03)",border:"1px dashed rgba(255,255,255,.08)",display:"flex",alignItems:"center",justifyContent:"center"}}><Spinner size={10}/></div>
                      <div style={{fontSize:8,color:"rgba(255,255,255,.2)",textAlign:"center",marginTop:2}}>S{slides.length+i+1}</div>
                    </div>
                  ))}
                </div>
                {phase==="done"&&(
                  <div style={{display:"flex",gap:8,marginBottom:12,flexWrap:"wrap"}}>
                    <Btn onClick={()=>{const s=slides[activeIdx];if(s?.image){const a=document.createElement("a");a.href=s.image;a.download=`slide-${activeIdx+1}.png`;a.click();}}} disabled={!slides[activeIdx]?.image} size="sm">⬇️ Slide {activeIdx+1}</Btn>
                    <Btn onClick={downloadAll} disabled={!slides.some(s=>s.image)} size="sm" variant="secondary">⬇️ Todas las slides</Btn>
                    <Btn onClick={generate} size="sm" variant="secondary">🔄 Regenerar</Btn>
                  </div>
                )}
                {slides[activeIdx]&&(
                  <Card>
                    <div style={{fontSize:9,fontWeight:700,letterSpacing:".1em",textTransform:"uppercase",color:GM,marginBottom:8}}>Texto slide {activeIdx+1}</div>
                    {slides[activeIdx].titulo&&<div style={{fontSize:13,fontWeight:700,color:W,marginBottom:4}}>{slides[activeIdx].titulo}</div>}
                    {slides[activeIdx].subtitulo&&<div style={{fontSize:12,color:GM,marginBottom:4}}>{slides[activeIdx].subtitulo}</div>}
                    {slides[activeIdx].puntos?.map((p,i)=><div key={i} style={{fontSize:11,color:GM,marginBottom:2}}>✓ {p}</div>)}
                    {slides[activeIdx].cta&&<div style={{fontSize:11,color:L,fontWeight:700,marginTop:4}}>CTA: {slides[activeIdx].cta}</div>}
                    <button onClick={()=>{
                      const s=slides[activeIdx];
                      navigator.clipboard.writeText([s.titulo,s.subtitulo,s.puntos?.join(" | "),s.cta].filter(Boolean).join("\n")).catch(()=>{});
                    }} style={{marginTop:8,background:"rgba(255,255,255,.07)",border:"none",color:GM,padding:"4px 10px",borderRadius:5,fontSize:10,fontWeight:700,cursor:"pointer",fontFamily:"'Barlow',sans-serif"}}>
                      Copiar texto
                    </button>
                  </Card>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
