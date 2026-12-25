(()=>{"use strict";
const URL="https://krractyhrblivsejrpdm.supabase.co",KEY="sb_publishable_tFu5Dd07GWrVAS7p6_rcFQ_rgKhNqSg";
const $=id=>document.getElementById(id);
const frameStyle=document.createElement("style");frameStyle.textContent=".header-profile{position:relative;isolation:isolate;overflow:visible!important}.header-profile[style*='--frame-art']::after{content:'';position:absolute;inset:-12.5%;background-image:var(--frame-art);background-position:center;background-repeat:no-repeat;background-size:contain;pointer-events:none;z-index:5;filter:drop-shadow(0 0 5px #0009)}";document.head.append(frameStyle);
const appPage=()=>!!(document.getElementById("posts-grid")||document.getElementById("scripts-grid"));
let db=null,currentUser=null,lookToken=0,authCallbacks=new Set();
const api=window.DyserrealmCore=window.DyserrealmCore||{};
api.ready=(async()=>{
 if(!window.supabase?.createClient)throw new Error("Supabase SDK unavailable");
 db=window.dyserrealmSupabaseClient||(window.dyserrealmSupabaseClient=window.supabase.createClient(URL,KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}}));
 api.db=db;
 const {data,error}=await db.auth.getSession();if(error)throw error;
 currentUser=data?.session?.user||null;api.user=currentUser;
 db.auth.onAuthStateChange((_event,session)=>publish(session?.user||null));
 publish(currentUser);return db;
})();
function publish(user){
 currentUser=user||null;api.user=currentUser;
 if(currentUser?.id&&db){const uid=currentUser.id;db.from("site_roles").select("role").eq("user_id",uid).maybeSingle().then(({data,error})=>{if(error)return;try{const role=String(data?.role||"user").toLowerCase();if(["creator","admin"].includes(role))localStorage.setItem("dyserrealm-role-cache:"+uid,role);else localStorage.removeItem("dyserrealm-role-cache:"+uid)}catch{}}).catch(()=>{})}
 window.dispatchEvent(new CustomEvent("dyserrealm:auth-changed",{detail:{user:currentUser,db}}));
 authCallbacks.forEach(fn=>{try{fn(currentUser)}catch(e){console.error(e)}});
 if(!appPage())paintHeader(currentUser);
}
api.onAuthChange=fn=>{authCallbacks.add(fn);return()=>authCallbacks.delete(fn)};
api.getUser=()=>currentUser;
function clearImage(img){if(img){img.onload=null;img.onerror=null;img.hidden=true;img.removeAttribute("src")}}
async function paintHeader(user){
 const token=++lookToken,signed=!!user,name=user?.user_metadata?.display_name||user?.user_metadata?.username||user?.email?.split("@")[0]||"";
 const label=$("user-label"),profile=$("header-profile"),settings=$("settings-open"),login=$("login-open"),signup=$("signup-open"),logout=$("logout-button"),avatar=$("header-avatar-image"),fallback=$("header-avatar-fallback");
 if(label)label.textContent=signed?name:"";
 if(settings)settings.classList.toggle("hidden",!signed);if(login)login.classList.toggle("hidden",signed);if(signup)signup.classList.toggle("hidden",signed);if(logout)logout.classList.toggle("hidden",!signed);
 if(!signed){if(profile)profile.classList.add("hidden");if(avatar)clearImage(avatar);if(fallback){fallback.hidden=false;fallback.textContent="U"}document.documentElement.classList.add("avatar-session-ready");return}
 if(profile)profile.classList.remove("hidden");
 if(fallback){fallback.hidden=false;fallback.textContent=(name.trim()[0]||"U").toUpperCase()}
 if(profile)profile.classList.add("avatar-ready");
 document.documentElement.classList.add("avatar-session-ready");
 // Reuse the last confirmed uploaded avatar while the profile query refreshes.
 try{const cached=localStorage.getItem("dyserrealm-avatar-cache:"+user.id);if(cached&&avatar){avatar.src=cached;avatar.hidden=false;if(fallback)fallback.hidden=true}}catch{}
 if(!db||!profile)return;
 try{
  const [loadoutResult,catalogResult,profileResult]=await Promise.all([
   db.from("realm_cosmetic_loadouts").select("avatar_cosmetic_id,frame_cosmetic_id").eq("user_id",user.id).maybeSingle(),
   db.from("realm_cosmetics").select("id,category,symbol,style_key,image_url").eq("active",true),
   db.from("realm_profiles").select("avatar_url").eq("user_id",user.id).maybeSingle()
  ]);
  if(token!==lookToken||currentUser?.id!==user.id)return;
  const items=catalogResult.data||[],loadout=loadoutResult.data||{},savedPhoto=profileResult.data?.avatar_url||user.user_metadata?.avatar_url||user.user_metadata?.picture||"";
  try{if(savedPhoto&&(!loadout.avatar_cosmetic_id||items.find(x=>x.id===loadout.avatar_cosmetic_id)?.id==="avatar-uploaded"))localStorage.setItem("dyserrealm-avatar-cache:"+user.id,savedPhoto);else localStorage.removeItem("dyserrealm-avatar-cache:"+user.id)}catch{}
  if(!loadoutResult.error&&!catalogResult.error){
   const frame=items.find(x=>x.id===loadout.frame_cosmetic_id),item=items.find(x=>x.id===loadout.avatar_cosmetic_id);
   if(frame?.style_key)profile.classList.add(frame.style_key);if(frame?.image_url)profile.style.setProperty("--frame-art",'url("'+frame.image_url.replace(/"/g,"%22")+'")');else profile.style.removeProperty("--frame-art");
   if(item?.style_key)profile.classList.add(item.style_key);
   if(item&&item.id!=="avatar-uploaded"){if(avatar)clearImage(avatar);if(fallback){fallback.textContent=item.symbol||"✦";fallback.hidden=false;fallback.classList.add("header-cosmetic-avatar")}return}
  }
  if(savedPhoto){
   const preloader=new Image();preloader.onload=()=>{if(token!==lookToken||currentUser?.id!==user.id)return;if(avatar){avatar.src=savedPhoto;avatar.hidden=false}if(fallback)fallback.hidden=true};
   preloader.onerror=()=>{if(token===lookToken&&fallback){fallback.hidden=false;fallback.textContent=(name.trim()[0]||"U").toUpperCase()}};
   preloader.src=savedPhoto;
  }else if(avatar)clearImage(avatar);
 }catch(e){console.warn("Shared profile display:",e)}
}
api.paintHeader=paintHeader;
api.ready.then(()=>{
 if(appPage())return;
 const logout=$("logout-button");if(logout)logout.addEventListener("click",async()=>{await db.auth.signOut();location.href="index.html"});
 const settings=$("settings-open");if(settings)settings.addEventListener("click",()=>{try{sessionStorage.setItem("dyserrealm-settings-return","1");sessionStorage.setItem("dyserrealm-settings-return-url",location.pathname+location.search+location.hash)}catch(e){}location.href="settings.html#settings-profile"});
 const login=$("login-open");if(login)login.addEventListener("click",()=>location.href="index.html?auth=login");
 const signup=$("signup-open");if(signup)signup.addEventListener("click",()=>location.href="index.html?auth=signup");
 const menu=$("mobile-menu");if(menu)menu.addEventListener("click",()=>document.querySelector(".topbar nav")?.classList.toggle("open"));
 document.querySelectorAll(".topbar nav a").forEach(a=>a.addEventListener("click",()=>document.querySelector(".topbar nav")?.classList.remove("open")));
}).catch(error=>console.error("Dyserrealm shared core failed:",error));
})();