(()=>{"use strict";
const eyeOpen='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>';
const eyeClosed='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 3 18 18M10.6 10.6a2 2 0 0 0 2.8 2.8"/><path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c6.4 0 10 7 10 7a16 16 0 0 1-3.1 3.8M6.2 6.2C3.5 8 2 12 2 12s3.6 7 10 7a10.7 10.7 0 0 0 4-.8"/></svg>';
function installStyles(){
 if(document.getElementById("password-toggle-styles"))return;
 const style=document.createElement("style");style.id="password-toggle-styles";
 style.textContent='.password-field-wrap{position:relative!important;display:block!important;width:100%!important;min-width:0}.password-field-wrap>input{width:100%!important;box-sizing:border-box!important;padding-right:48px!important}.password-visibility-toggle{position:absolute!important;z-index:5!important;right:9px!important;top:50%!important;transform:translateY(-50%)!important;width:34px!important;height:34px!important;min-width:34px!important;min-height:34px!important;padding:7px!important;display:grid!important;place-items:center!important;border:0!important;border-radius:7px!important;background:transparent!important;color:#9eb8b6!important;cursor:pointer!important;box-shadow:none!important}.password-visibility-toggle:hover{background:rgba(53,240,208,.10)!important;color:#55f4dc!important}.password-visibility-toggle:focus-visible{outline:2px solid #35f0d0!important;outline-offset:2px!important}.password-visibility-toggle svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;pointer-events:none}';
 document.head.appendChild(style);
}
function enhance(input){
 if(input.dataset.visibilityToggle==="ready")return;
 input.dataset.visibilityToggle="ready";
 const wrap=document.createElement("span");wrap.className="password-field-wrap";
 input.parentNode.insertBefore(wrap,input);wrap.appendChild(input);
 const button=document.createElement("button");button.type="button";button.className="password-visibility-toggle";button.innerHTML=eyeOpen;button.setAttribute("aria-label","Показать пароль");button.setAttribute("aria-pressed","false");
 button.addEventListener("click",()=>{
  const visible=input.type==="password";input.type=visible?"text":"password";
  button.innerHTML=visible?eyeClosed:eyeOpen;
  button.setAttribute("aria-label",visible?"Скрыть пароль":"Показать пароль");
  button.setAttribute("aria-pressed",visible?"true":"false");
 });
 wrap.appendChild(button);
}
function init(){installStyles();document.querySelectorAll('input[type="password"]').forEach(enhance);}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();