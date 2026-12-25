(()=>{"use strict";
const URL="https://krractyhrblivsejrpdm.supabase.co",KEY="sb_publishable_tFu5Dd07GWrVAS7p6_rcFQ_rgKhNqSg";
const $=id=>document.getElementById(id);let db,lookToken=0,currentUser=null;
const clearImage=img=>{if(img){img.onload=null;img.onerror=null;img.hidden=true;img.removeAttribute("src")}};
async function paint(user){
 const previousId=currentUser?.id||null,nextId=user?.id||null,identityChanged=previousId!==nextId,token=++lookToken;currentUser=user||null;
 const signed=!!user,name=user?.user_metadata?.display_name||user?.user_metadata?.username||user?.email?.split("@")[0]||"";
 const label=$("user-label"),profile=$("header-profile"),settings=$("settings-open"),login=$("login-open"),signup=$("signup-open"),logout=$("logout-button"),avatar=$("header-avatar-image"),fallback=$("header-avatar-fallback");
 if(identityChanged){
  document.documentElement.classList.remove("avatar-session-ready");
  if(profile){profile.classList.add("hidden");profile.classList.remove("avatar-ready","frame-lime","frame-violet","frame-gold","frame-cyber","frame-crystal","frame-flame","frame-ice","frame-rose","avatar-neon","avatar-ghost","avatar-dragon","avatar-star","avatar-circuit","avatar-ember","avatar-void","avatar-frost","avatar-orbit","avatar-pixel","avatar-comet","avatar-crown","avatar-fox");delete profile.dataset.cosmeticSymbol}
  clearImage(avatar);
  if(fallback){fallback.hidden=!signed;fallback.textContent=(name.trim()[0]||"U").toUpperCase();fallback.classList.remove("header-cosmetic-avatar")}
 }
 if(label)label.textContent=signed?name:"";
 if(settings)settings.classList.toggle("hidden",!signed);if(login)login.classList.toggle("hidden",signed);if(signup)signup.classList.toggle("hidden",signed);if(logout)logout.classList.toggle("hidden",!signed);
 const reveal=()=>{if(token!==lookToken||currentUser?.id!==user?.id)return;if(profile){profile.classList.remove("hidden");profile.classList.add("avatar-ready")}document.documentElement.classList.add("avatar-session-ready")};
 if(!signed){document.documentElement.classList.add("avatar-session-ready");return}
 if(!db||!profile){reveal();return}
 try{
  const [loadoutResult,catalogResult,profileResult]=await Promise.all([
   db.from("realm_cosmetic_loadouts").select("avatar_cosmetic_id,frame_cosmetic_id").eq("user_id",user.id).maybeSingle(),
   db.from("realm_cosmetics").select("id,category,symbol,style_key").eq("active",true),
   db.from("realm_profiles").select("avatar_url").eq("user_id",user.id).maybeSingle()
  ]);
  if(token!==lookToken||currentUser?.id!==user.id)return;
  const items=catalogResult.data||[],loadout=loadoutResult.data||{},savedPhoto=profileResult.data?.avatar_url||user.user_metadata?.avatar_url||user.user_metadata?.picture||"";
  if(!loadoutResult.error&&!catalogResult.error){
   const frame=items.find(x=>x.id===loadout.frame_cosmetic_id),item=items.find(x=>x.id===loadout.avatar_cosmetic_id);
   if(frame?.style_key)profile.classList.add(frame.style_key);
   if(item?.style_key)profile.classList.add(item.style_key);
   if(item&&item.id!=="avatar-uploaded"){
    if(avatar)clearImage(avatar);
    if(fallback){fallback.textContent=item.symbol||"✦";fallback.hidden=false;fallback.classList.add("header-cosmetic-avatar")}
    reveal();return;
   }
  }
  if(savedPhoto){
   const preloader=new Image();
   preloader.onload=()=>{if(token!==lookToken||currentUser?.id!==user.id)return;if(avatar){avatar.src=savedPhoto;avatar.hidden=false}if(fallback)fallback.hidden=true;reveal()};
   preloader.onerror=()=>{if(token!==lookToken||currentUser?.id!==user.id)return;if(!profile.classList.contains("avatar-ready")){clearImage(avatar);if(fallback){fallback.hidden=false;fallback.textContent=(name.trim()[0]||"U").toUpperCase()}}reveal()};
   preloader.src=savedPhoto;
  }else{if(avatar)clearImage(avatar);if(fallback){fallback.hidden=false;fallback.textContent=(name.trim()[0]||"U").toUpperCase()}reveal()}
 }catch{
  if(token===lookToken&&currentUser?.id===user.id){if(!profile.classList.contains("avatar-ready")){clearImage(avatar);if(fallback){fallback.hidden=false;fallback.textContent=(name.trim()[0]||"U").toUpperCase()}}reveal()}
 }
}
document.addEventListener("click",e=>{const b=e.target.closest("#settings-open");if(!b)return;e.preventDefault();e.stopImmediatePropagation();if(b.classList.contains("hidden"))return;if(document.getElementById("settings-overlay-frame"))return;const f=document.createElement("iframe");f.id="settings-overlay-frame";f.title="Dyserrealm account settings";f.src=new URL("index.html?settings-overlay=1#settings-profile",location.href).href;f.style.cssText="position:fixed;inset:0;width:100%;height:100%;border:0;z-index:2147483647;background:#08060e";document.body.append(f)},true);
async function init(){
 if(!window.supabase?.createClient)return;
 db=window.dyserrealmSupabaseClient||(window.dyserrealmSupabaseClient=window.supabase.createClient(URL,KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}}));
 try{const{data}=await db.auth.getSession();await paint(data?.session?.user||null)}catch{await paint(null)}
 db.auth.onAuthStateChange((_event,session)=>paint(session?.user||null));
 const logout=$("logout-button");if(logout)logout.addEventListener("click",async()=>{await db.auth.signOut();paint(null);location.href="index.html"});
 const settings=$("settings-open");if(settings)settings.addEventListener("click",()=>{if($("settings-modal"))return;if($("settings-overlay-frame"))return;const frame=document.createElement("iframe");frame.id="settings-overlay-frame";frame.title="Dyserrealm account settings";frame.src="index.html?settings-overlay=1#settings-profile";frame.style.cssText="position:fixed;inset:0;width:100vw;height:100vh;height:100dvh;border:0;z-index:2147483000;background:transparent";document.body.append(frame)});window.addEventListener("message",event=>{if(event.origin===location.origin&&event.data?.type==="dyserrealm-settings-closed")$("settings-overlay-frame")?.remove()});
 const login=$("login-open");if(login)login.addEventListener("click",()=>location.href="index.html?auth=login");
 const signup=$("signup-open");if(signup)signup.addEventListener("click",()=>location.href="index.html?auth=signup");
 window.addEventListener("dyserrealm:header-user",event=>paint(event.detail?.user||null));
 window.addEventListener("message",event=>{if(event.origin===location.origin&&event.data?.type==="realm-cosmetics-updated"&&currentUser)paint(currentUser)});
 const menu=$("mobile-menu");if(menu)menu.addEventListener("click",()=>document.querySelector(".topbar nav")?.classList.toggle("open"));
 document.querySelectorAll(".topbar nav a").forEach(a=>a.addEventListener("click",()=>document.querySelector(".topbar nav")?.classList.remove("open")));
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();