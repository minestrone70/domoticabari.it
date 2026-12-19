
(()=>{const sel='details[data-nav]';for(const d of document.querySelectorAll(sel)){
d.addEventListener('keydown',e=>{if(e.key==='Escape'&&d.open){d.open=false;d.querySelector('summary').focus();}});
}
document.addEventListener('click',e=>{for(const d of document.querySelectorAll(sel+'[open]')){if(!d.contains(e.target)||(e.target.closest('a')&&d.matches('.mobile-nav'))){d.open=false;}}});
})();

