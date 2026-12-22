const U=[
["A0","Cumprimentos","hello=olá;good morning=bom dia;good night=boa noite;thank you=obrigado;please=por favor;goodbye=tchau"],
["A0","Números","one=um;three=três;five=cinco;eight=oito;ten=dez;twelve=doze"],
["A0","Família","mother=mãe;father=pai;sister=irmã;brother=irmão;daughter=filha;son=filho"],
["A1","Rotina","I wake up=eu acordo;I work=eu trabalho;I study=eu estudo;I eat=eu como;I sleep=eu durmo;I read=eu leio"]
].map(([lv,name,w])=>({lv,name,words:w.split(';').map(x=>x.split('='))}));
const KEY='trilha-v1',DAY=864e5,app=document.getElementById('app');
let S={best:[],cards:{},xp:0};
try{S=Object.assign(S,JSON.parse(localStorage.getItem(KEY)))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const mix=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
const all=U.flatMap(u=>u.words);
function el(tag,text,cls,fn){const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;if(fn)e.onclick=fn;app.append(e);return e}
function say(t){if(!window.speechSynthesis)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='en-US';u.rate=.85;speechSynthesis.speak(u)}
const due=()=>all.filter(w=>S.cards[w[0]]&&S.cards[w[0]].next<=Date.now());

function home(){
  app.textContent='';el('h1','Trilha de Inglês');
  el('p',`${S.xp} XP. Acerte 80% de uma lição para liberar a próxima.`);
  const d=due();
  if(d.length)el('button',`Revisar ${d.length} palavra(s)`,'go',()=>quiz(d));
  U.forEach((u,i)=>{
    const b=el('button',`${u.lv}: ${u.name}${S.best[i]!=null?` (melhor: ${S.best[i]}%)`:''}`,'stop',()=>study(i));
    b.disabled=i>0&&!(S.best[i-1]>=80);
  });
}
function study(i){
  app.textContent='';el('h1',U[i].name);el('p','Toque em cada palavra para ouvir e repita em voz alta.');
  U[i].words.forEach(([en,pt])=>el('button',`🔊 ${en}: ${pt}`,'',()=>say(en)));
  el('button','Começar exercícios','go',()=>quiz(U[i].words,i));
  el('button','Voltar','',home);
}
function quiz(words,unit){
  const list=mix(words);let n=0,hits=0;
  function ask(){
    if(n===list.length)return end();
    const [en,pt]=list[n],type=n%3;app.textContent='';
    el('p',`Pergunta ${n+1} de ${list.length}`);
    let done=false;
    const answer=ok=>{
      done=true;
      const c=S.cards[en]||{box:0};c.box=ok?Math.min(c.box+1,5):0;
      c.next=Date.now()+[0,1,3,7,14,30][c.box]*DAY;S.cards[en]=c;
      if(ok){hits++;S.xp+=10}save();
      app.querySelectorAll('button,input').forEach(x=>x.disabled=true);
      el('p',ok?'Certo!':`A resposta é: ${en} (${pt})`,ok?'ok':'no');
      el('button','Continuar','go',()=>{n++;ask()}).focus();
    };
    if(type===1){
      el('h1',`Escreva em inglês: ${pt}`);
      const inp=el('input','');inp.autocapitalize='off';inp.autocomplete='off';inp.spellcheck=false;
      const check=()=>{if(!done&&inp.value.trim())answer(inp.value.trim().toLowerCase()===en.toLowerCase())};
      inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();check()}};
      el('button','Conferir','go',check);inp.focus();
    }else{
      el('h1',type?'O que você ouviu?':`Como se diz "${pt}"?`);
      if(type){el('button','🔊 Ouvir','go',()=>say(en));say(en)}
      mix([en,...mix(all.map(w=>w[0]).filter(x=>x!==en)).slice(0,3)])
        .forEach(o=>{const b=el('button',o,'',()=>{b.className=o===en?'ok':'no';answer(o===en)})});
    }
    el('button','Sair','',home);
  }
  function end(){
    const p=Math.round(hits/list.length*100);
    if(unit!=null){S.best[unit]=Math.max(p,S.best[unit]||0);save()}
    app.textContent='';el('h1',`${p}% de acerto`);
    el('p',unit==null?'Revisão concluída.':p>=80?'Lição dominada.':'Revise as palavras e tente de novo para chegar a 80%.');
    el('button','Voltar à trilha','go',home);
  }
  ask();
}
home();
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
