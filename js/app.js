window.addEventListener("error",function(e){var b=document.getElementById("erroJS");if(b){b.hidden=false;b.textContent="Erro na página: "+(e.message||"desconhecido")+" (linha "+(e.lineno||"?")+"). Mande um print disto para o suporte."}});
(function(){
"use strict";

/* ======== CONFIGURAÇÃO (edite aqui) ======== */
const SETORES  = ["Embalagem","Fiação","Preparação"];
const UNIDADES = ["1","2"];
const TURNOS   = ["A","B","C"];
const MOTIVOS  = ["injustificado","atestado","declaração","não assinou a folha de extra","assinou mas não veio","outro"];
/* =========================================== */

const $=id=>document.getElementById(id);
const esc=v=>String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const CAMPOS=[["operadores","Operadores","operador","operadores"],["treinandos","Treinandos","treinando","treinandos"],
  ["ferias","Férias","férias","férias"],["aprendizes","Aprendizes","aprendiz","aprendizes"],["ausencias","Ausências","ausência","ausências"]];
const st={n:{operadores:0,treinandos:0,ferias:0,aprendizes:0,ausencias:0},aus:[]};

function fill(sel,arr){arr.forEach(v=>{const o=document.createElement("option");o.value=o.textContent=v;sel.appendChild(o)})}
fill($("setor"),SETORES);fill($("unidade"),UNIDADES);fill($("turno"),TURNOS);

function hoje(){const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function ddmm(iso){if(!iso)return"";const[a,m,d]=iso.split("-");return d+"/"+m+"/"+a}
function save(){}
function load(){$("setor").value="";$("unidade").value="";$("turno").value=""}

function renderNums(){const box=$("nums");box.innerHTML="";CAMPOS.forEach(([k,l])=>{
  const r=document.createElement("div");r.className="num";
  r.innerHTML=`<b>${l}</b><div class="step"><button type="button" aria-label="Diminuir ${l}">−</button>
    <input id="n-${k}" inputmode="numeric" aria-label="${l}" value="${st.n[k]}"><button type="button" aria-label="Aumentar ${l}">+</button></div>`;
  const[m,i,p]=r.querySelectorAll("button,input");const set=v=>{st.n[k]=Math.max(0,v|0);i.value=st.n[k];gerar()};
  m.onclick=()=>set(st.n[k]-1);p.onclick=()=>set(st.n[k]+1);i.onfocus=()=>i.select();
  i.oninput=()=>{const v=parseInt(i.value.replace(/\D/g,""),10);st.n[k]=isNaN(v)?0:v;gerar()};box.appendChild(r)})}

function renderLista(){const box=$("lista");box.innerHTML="";
  if(!st.aus.length)box.innerHTML='<p class="hint">Nenhuma matrícula. Se não houve falta, pode deixar assim.</p>';
  st.aus.forEach((a,idx)=>{const d=document.createElement("div");d.className="item-aus";
    d.innerHTML=`<div class="aus"><div class="grp"><label for="mat-${idx}">Matrícula</label>
      <input type="text" inputmode="numeric" id="mat-${idx}" value="${esc(a.mat)}" placeholder="000000" autocomplete="off"></div>
      <div class="grp"><label for="mot-${idx}">Motivo</label><select id="mot-${idx}"><option value="">Selecione</option></select></div>
      <button class="del" type="button" aria-label="Remover matrícula">Remover</button></div>
      <input type="text" id="outro-${idx}" placeholder="Escreva o motivo" value="${esc(a.outro)}" ${a.mot==="outro"?"":"hidden"}>`;
    const s=d.querySelector("select");fill(s,MOTIVOS);s.value=a.mot;
    s.onchange=()=>{a.mot=s.value;renderLista();gerar();if(a.mot==="outro")$("outro-"+idx).focus()};
    d.querySelector("#mat-"+idx).oninput=e=>{a.mat=e.target.value.replace(/\D/g,"");e.target.value=a.mat;gerar()};
    d.querySelector("#outro-"+idx).oninput=e=>{a.outro=e.target.value;gerar()};
    d.querySelector(".del").onclick=()=>{st.aus.splice(idx,1);renderLista();gerar()};box.appendChild(d)})}

function linha(n,s,p){return n+" "+(n===1?s:p)}
function texto(){const n=st.n;
  let t=`${$("setor").value} ${$("unidade").value} ${$("turno").value} ${ddmm($("data").value)}`.replace(/\s+/g," ").trim()+"\n";
  CAMPOS.slice(0,4).forEach(([k,,s,p])=>t+=linha(n[k],s,p)+"\n");
  t+="\n"+linha(n.ausencias,"ausência","ausências");
  st.aus.filter(a=>a.mat).forEach(a=>{const m=a.mot==="outro"?(a.outro.trim()||"outro"):(a.mot||"sem motivo");t+=`\n${a.mat} - ${m}`});
  return t}

function gerar(){$("preview").textContent=texto();
  const f=[];if(!$("setor").value)f.push("setor");if(!$("unidade").value)f.push("unidade");if(!$("turno").value)f.push("turno");
  $("aviso").hidden=!f.length;$("aviso").textContent="Falta escolher: "+f.join(", ")+"."}

function toast(m){const t=$("toast");t.textContent=m;t.hidden=false;clearTimeout(toast.h);toast.h=setTimeout(()=>t.hidden=true,2600)}
function copiar(msg){const txt=texto();const fb=()=>{const a=$("fb");a.value=txt;a.select();
    try{document.execCommand("copy");toast(msg)}catch(e){toast("Não deu para copiar. Segure o texto da mensagem.")}};
  try{navigator.clipboard.writeText(txt).then(()=>toast(msg),fb)}catch(e){fb()}}

$("copiar").onclick=()=>copiar("Mensagem copiada. Cole no grupo.");
$("enviar").onclick=()=>{
  {const a=document.createElement("a");a.href="https://wa.me/?text="+encodeURIComponent(texto());a.target="_blank";a.rel="noopener";
    document.body.appendChild(a);a.click();a.remove()}};
$("limpar").onclick=()=>{$("confLimpar").hidden=false};
$("naoLimpar").onclick=()=>{$("confLimpar").hidden=true};
$("simLimpar").onclick=()=>{Object.keys(st.n).forEach(k=>st.n[k]=0);st.aus=[];$("data").value=hoje();
  renderNums();renderLista();gerar();$("confLimpar").hidden=true;toast("Tudo limpo.")};
$("addAus").onclick=()=>{st.aus.push({mat:"",mot:"",outro:""});
  if(st.n.ausencias<st.aus.length){st.n.ausencias=st.aus.length;$("n-ausencias").value=st.n.ausencias}
  renderLista();gerar();$("mat-"+(st.aus.length-1)).focus()};
["setor","unidade","turno"].forEach(id=>$(id).addEventListener("change",()=>{save();gerar()}));
$("data").addEventListener("input",gerar);

$("data").value=hoje();load();renderNums();renderLista();gerar();

/* ======== APP INSTALÁVEL ======== */
if("serviceWorker" in navigator){window.addEventListener("load",()=>navigator.serviceWorker.register("/sw.js").catch(()=>{}))}
const instalado=window.matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
let pedidoInstalar=null;
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();pedidoInstalar=e;if(!instalado)$("boxInstalar").hidden=false});
$("btnInstalar").onclick=async()=>{if(!pedidoInstalar)return;pedidoInstalar.prompt();
  const r=await pedidoInstalar.userChoice;pedidoInstalar=null;$("boxInstalar").hidden=true;
  if(r.outcome==="accepted")toast("App instalado! Procure o ícone Chamada na tela inicial.")};
window.addEventListener("appinstalled",()=>{$("boxInstalar").hidden=true});
const ehIOS=/iphone|ipad|ipod/i.test(navigator.userAgent);
if(ehIOS&&!instalado)$("boxIOS").hidden=false;
})();
