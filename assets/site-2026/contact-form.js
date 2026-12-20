'use strict';
const form=document.querySelector('#modulo-contatti');
if(form){
const button=form.querySelector('button[type="submit"]');
const status=document.querySelector('#esito-richiesta');
form.addEventListener('submit',async e=>{
  e.preventDefault();
  if(button.disabled||!form.reportValidity())return;
  const data=new FormData(form);
  const get=key=>String(data.get(key)||'').trim();
  const name=get('name'),email=get('email'),argomento=get('argomento'),message=get('message');
  if(!name||!email||!argomento||!message){status.textContent='Completa i campi obbligatori.';return;}
  const telefono=get('telefono')||'Non indicato';
  const payload={name,email,telefono,message:'[DomoticaBari · Contatti]\nArgomento: '+argomento+'\n\n'+message};
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),12000);
  button.disabled=true;status.textContent='Invio in corso…';
  try{
    const response=await fetch('https://maledizione.duckdns.org/api/webhook/form_domoticabari',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:controller.signal,credentials:'omit'});
    if(!response.ok)throw new Error('Invio non riuscito');
    form.reset();status.textContent='Grazie, abbiamo ricevuto la tua richiesta.';
  }catch{
    status.textContent='Non siamo riusciti a confermare l’invio. Il testo è ancora nel modulo. Se il problema continua, scrivici via email o WhatsApp.';
  }finally{clearTimeout(timeout);button.disabled=false;}
});
button.disabled=false;
}
