(()=>{"use strict";
const eyeOpen='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>';
const eyeClosed='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 3 18 18M10.6 10.6a2 2 0 0 0 2.8 2.8"/><path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c6.4 0 10 7 10 7a16 16 0 0 1-3.1 3.8M6.2 6.2C3.5 8 2 12 2 12s3.6 7 10 7a10.7 10.7 0 0 0 4-.8"/></svg>';
const KEY="dyserrealm-password-view-pin:";
const $=id=>document.getElementById(id);
function accountId(){return window.DyserrealmCore?.user?.id||window.supabase?.auth?.user?.id||document.querySelector("#settings-password")?.dataset.userId||"current";}
function storageKey(){return KEY+accountId()}
function hex(bytes){return [...new Uint8Array(bytes)].map(x=>x.toString(16).padStart(2,"0")).join("")}
function bytes(hexString){return new Uint8Array((hexString.match(/.{1,2}/g)||[]).map(x=>parseInt(x,16)))}
async function derive(pin,salt){const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(pin),"PBKDF2",false,["deriveBits"]);return hex(await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt,iterations:310000},key,256))}
async function createRecord(pin){const salt=crypto.getRandomValues(new Uint8Array(16));return{salt:hex(salt),hash:await derive(pin,salt)}}
async function verify(pin,record){try{return(await derive(pin,bytes(record.salt)))===record.hash}catch{return false}}
function readRecord(){try{return JSON.parse(localStorage.getItem(storageKey())||"null")}catch{return null}}
function message(text){const el=$("password-pin-message");if(el)el.textContent=text}
function installStyles(){
 if($("password-toggle-styles"))return;
 const style=document.createElement("style");style.id="password-toggle-styles";
 style.textContent='.password-field-wrap{position:relative!important;display:block!important;width:100%!important;min-width:0}.password-field-wrap>input{width:100%!important;box-sizing:border-box!important;padding-right:48px!important}.password-visibility-toggle{position:absolute!important;z-index:5!important;right:9px!important;top:50%!important;transform:translateY(-50%)!important;width:34px!important;height:34px!important;min-width:34px!important;min-height:34px!important;padding:7px!important;display:grid!important;place-items:center!important;border:0!important;border-radius:7px!important;background:transparent!important;color:#9eb8b6!important;cursor:pointer!important;box-shadow:none!important}.password-visibility-toggle:hover{background:rgba(53,240,208,.10)!important;color:#55f4dc!important}.password-visibility-toggle:focus-visible{outline:2px solid #35f0d0!important;outline-offset:2px!important}.password-visibility-toggle svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;pointer-events:none}.password-pin-settings{display:grid;gap:10px;margin:14px 0 20px;padding:14px;border:1px solid rgba(53,240,208,.22);border-radius:10px;background:rgba(8,6,14,.32)}.password-pin-settings p{margin:0}.password-pin-fields{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px}.password-pin-fields input{min-width:0;width:100%;box-sizing:border-box}.password-pin-actions{display:flex;flex-wrap:wrap;gap:8px}@media(max-width:600px){.password-pin-fields{grid-template-columns:1fr}}';
 document.head.appendChild(style);
}
function enhance(input){
 if(input.dataset.visibilityToggle==="ready")return;
 input.dataset.visibilityToggle="ready";
 const wrap=document.createElement("span");wrap.className="password-field-wrap";
 input.parentNode.insertBefore(wrap,input);wrap.appendChild(input);
 const button=document.createElement("button");button.type="button";button.className="password-visibility-toggle";button.innerHTML=eyeOpen;button.setAttribute("aria-label","Показать пароль");button.setAttribute("aria-pressed","false");
 button.addEventListener("click",async()=>{
  if(input.type==="password"){
   const record=readRecord();
   if(record){const entered=window.prompt("Введите PIN-код из 6 цифр, чтобы показать пароль:");if(entered===null)return;if(!/^\\d{6}$/.test(entered)||!(await verify(entered,record))){window.alert("Неверный PIN-код. Пароль остался скрыт.");return}}
   input.type="text";button.innerHTML=eyeClosed;button.setAttribute("aria-label","Скрыть пароль");button.setAttribute("aria-pressed","true");
  }else{input.type="password";button.innerHTML=eyeOpen;button.setAttribute("aria-label","Показать пароль");button.setAttribute("aria-pressed","false")}
 });
 wrap.appendChild(button);
}
function setupPinControls(){
 const save=$("password-pin-save"),remove=$("password-pin-remove");if(!save||save.dataset.ready)return;
 save.dataset.ready="1";
 const existing=readRecord();
 const current=$("password-pin-current"),next=$("password-pin-new"),confirm=$("password-pin-confirm");
 const status=$("password-pin-status");if(status)status.textContent=existing?"A PIN is active in this browser. You will need it every time you reveal a password.":"No PIN is set. Password visibility is currently unrestricted.";
 save.addEventListener("click",async()=>{
  const old=current.value.trim(),pin=next.value.trim(),again=confirm.value.trim(),record=readRecord();
  if(record&&(!/^\\d{6}$/.test(old)||!(await verify(old,record)))){message("Current PIN is incorrect.");return}
  if(!/^\\d{6}$/.test(pin)){message("New PIN must contain exactly 6 digits.");return}
  if(pin!==again){message("The new PINs do not match.");return}
  try{localStorage.setItem(storageKey(),JSON.stringify(await createRecord(pin)));current.value=next.value=confirm.value="";message("PIN saved in this browser. Password reveal is now protected.");if(status)status.textContent="A PIN is active in this browser."}catch(e){message("Could not save PIN in this browser.")}
 });
 if(remove)remove.addEventListener("click",async()=>{
  const record=readRecord();if(!record){message("No PIN is currently set.");return}
  const old=current.value.trim();if(!/^\\d{6}$/.test(old)||!(await verify(old,record))){message("Enter the correct current PIN first.");return}
  localStorage.removeItem(storageKey());current.value=next.value=confirm.value="";message("PIN removed. Password reveal no longer requires a PIN.");if(status)status.textContent="No PIN is set. Password visibility is unrestricted.";
 });
}
function init(){installStyles();document.querySelectorAll('input[type="password"]:not([id^="password-pin-"])').forEach(enhance);setupPinControls();window.addEventListener("dyserrealm:auth-changed",()=>{document.querySelectorAll(".password-field-wrap input").forEach(input=>{if(input.type==="text"){input.type="password";const b=input.parentElement.querySelector(".password-visibility-toggle");if(b){b.innerHTML=eyeOpen;b.setAttribute("aria-label","Показать пароль");b.setAttribute("aria-pressed","false")}}})})}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();