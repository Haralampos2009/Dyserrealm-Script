(()=>{"use strict";
const URL="https://krractyhrblivsejrpdm.supabase.co",KEY="sb_publishable_tFu5Dd07GWrVAS7p6_rcFQ_rgKhNqSg";
const $=id=>document.getElementById(id);
const frameStyle=document.createElement("style");frameStyle.textContent=".header-profile{position:relative;isolation:isolate;overflow:visible!important}.header-profile[style*='--frame-art']::after{content:'';position:absolute;inset:-12.5%;background-image:var(--frame-art);background-position:center;background-repeat:no-repeat;background-size:contain;pointer-events:none;z-index:5;filter:drop-shadow(0 0 5px #0009)}";document.head.append(frameStyle);
const appPage=()=>!!(document.getElementById("posts-grid")||document.getElementById("scripts-grid"));
let db=null,currentUser=null,headerUserId=null,lookToken=0,authCallbacks=new Set();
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

// Realtime online presence (Supabase Realtime Presence; no database migration required).
const onlineUsers=new Set(),presenceListeners=new Set();
let presenceChannel=null,presenceStartedFor="";
function emitPresence(){presenceListeners.forEach(fn=>{try{fn(onlineUsers)}catch(e){console.warn(e)}});paintPresenceIndicators()}
function apiIsOnline(id){return !!id&&onlineUsers.has(String(id))}
function apiOnPresence(fn){presenceListeners.add(fn);fn(onlineUsers);return()=>presenceListeners.delete(fn)}
function paintPresenceIndicators(){
 document.querySelectorAll("[data-presence-user]").forEach(node=>{
  const id=node.getAttribute("data-presence-user"),online=apiIsOnline(id);
  node.classList.toggle("is-online",online);node.classList.toggle("is-offline",!online);
  node.setAttribute("data-presence-status",online?"online":"offline");
  if(node.title!==(online?"ONLINE":"OFFLINE"))node.title=online?"ONLINE":"OFFLINE";
 });
 const header=document.getElementById("header-profile");
 if(header&&currentUser?.id){header.classList.toggle("is-online",apiIsOnline(currentUser.id));header.classList.toggle("is-offline",!apiIsOnline(currentUser.id));header.setAttribute("data-presence-status",apiIsOnline(currentUser.id)?"online":"offline")}
}
function startPresence(user){
 const uid=user?.id||"";
 if(!db||!uid){if(presenceChannel){db.removeChannel(presenceChannel).catch(()=>{});presenceChannel=null}presenceStartedFor="";onlineUsers.clear();emitPresence();return}
 if(presenceStartedFor===uid)return;
 if(presenceChannel){db.removeChannel(presenceChannel).catch(()=>{});presenceChannel=null}
 presenceStartedFor=uid;onlineUsers.clear();
 const channel=db.channel("dyserrealm-online-users",{config:{presence:{key:uid}}});
 presenceChannel=channel;
 channel.on("presence",{event:"sync"},()=>{onlineUsers.clear();const state=channel.presenceState();Object.keys(state||{}).forEach(key=>(state[key]||[]).forEach(entry=>{if(entry?.user_id)onlineUsers.add(String(entry.user_id))}));emitPresence()});
 channel.on("presence",{event:"join"},({key,newPresences})=>{(newPresences||[]).forEach(entry=>{if(entry?.user_id)onlineUsers.add(String(entry.user_id))});emitPresence()});
 channel.on("presence",{event:"leave"},({key,leftPresences})=>{const state=channel.presenceState();onlineUsers.clear();Object.keys(state||{}).forEach(k=>(state[k]||[]).forEach(entry=>{if(entry?.user_id)onlineUsers.add(String(entry.user_id))}));emitPresence()});
 channel.subscribe(async status=>{if(status==="SUBSCRIBED"){await channel.track({user_id:uid,online_at:new Date().toISOString()});emitPresence()}});
}
api.isOnline=apiIsOnline;api.onPresenceChange=apiOnPresence;
const presenceStyle=document.createElement("style");
 presenceStyle.textContent=".script-author-look[data-presence-user],.realm-user-avatar[data-presence-user],.comment-author-avatar[data-presence-user],.comment-profile-avatar[data-presence-user]{position:relative}.script-author-look[data-presence-user]::before,.realm-user-avatar[data-presence-user]::before,.comment-author-avatar[data-presence-user]::before,.comment-profile-avatar[data-presence-user]::before{content:''!important;display:block!important;position:absolute!important;right:50%!important;bottom:-5px!important;transform:translateX(50%)!important;width:7px!important;height:7px!important;border-radius:50%!important;border:1.5px solid #100d18!important;background:#85858f!important;z-index:30!important;box-shadow:0 0 5px #0008!important;pointer-events:none!important}.script-author-look.is-online::before,.realm-user-avatar[data-presence-user].is-online::before,.comment-author-avatar[data-presence-user].is-online::before,.comment-profile-avatar[data-presence-user].is-online::before{background:#35e68b!important;box-shadow:0 0 8px #35e68b99!important}.script-author-look.is-offline::before,.realm-user-avatar[data-presence-user].is-offline::before,.comment-author-avatar[data-presence-user].is-offline::before,.comment-profile-avatar[data-presence-user].is-offline::before{background:#85858f!important}";
presenceStyle.textContent += `.realm-avatar-effect-layer{position:absolute;inset:-2px;border-radius:50%;pointer-events:none;z-index:4;display:block;color:#b5ff3b}.realm-avatar-effect-layer::before,.realm-avatar-effect-layer::after{content:"";position:absolute;inset:0;border-radius:50%;pointer-events:none}.realm-avatar-effect-layer.effect-neon{color:#b5ff3b;filter:drop-shadow(0 0 5px currentColor)}.realm-avatar-effect-layer.effect-neon::before{inset:-2px;border:2px solid currentColor;box-shadow:0 0 9px currentColor,0 0 18px #b071ff;animation:realm-effect-breathe 2s ease-in-out infinite}.realm-avatar-effect-layer.effect-neon::after{inset:5px;border:1px dashed #b071ff;animation:realm-effect-spin 8s linear infinite}.realm-avatar-effect-layer.effect-stardust{color:#e5c7ff}.realm-avatar-effect-layer.effect-stardust::before{background:radial-gradient(circle at 8% 28%,#fff 0 1.5px,transparent 2.5px),radial-gradient(circle at 78% 8%,#e5c7ff 0 1.5px,transparent 2.5px),radial-gradient(circle at 94% 65%,#fff 0 1.5px,transparent 2.5px),radial-gradient(circle at 22% 90%,#d6a5ff 0 1.5px,transparent 2.5px),radial-gradient(circle at 52% 0%,#fff 0 1px,transparent 2px);animation:realm-effect-twinkle 1.8s ease-in-out infinite alternate}.realm-avatar-effect-layer.effect-stardust::after{inset:-4px;border:1px dotted currentColor;animation:realm-effect-spin 12s linear infinite}.realm-avatar-effect-layer.effect-electric{color:#58f5ff}.realm-avatar-effect-layer.effect-electric::before{inset:-3px;border:2px dashed currentColor;filter:drop-shadow(0 0 5px currentColor);animation:realm-effect-spin 1.8s linear infinite}.realm-avatar-effect-layer.effect-electric::after{inset:-8px;border:2px solid transparent;border-top-color:#fff;border-left-color:#58f5ff;clip-path:polygon(48% 0,58% 17%,72% 5%,69% 29%,100% 42%,76% 52%,92% 70%,64% 67%,50% 100%,39% 72%,12% 90%,25% 60%,0 48%,28% 37%,12% 14%,40% 27%);filter:drop-shadow(0 0 5px currentColor);animation:realm-effect-spin 2.4s linear infinite}.realm-avatar-effect-layer.effect-flame{color:#ff8054}.realm-avatar-effect-layer.effect-flame::before{inset:-7px;background:radial-gradient(ellipse at 50% 0%,#ffd36b99,transparent 52%),radial-gradient(ellipse at 0% 50%,#ff4d2d88,transparent 48%),radial-gradient(ellipse at 100% 50%,#ff4d2d88,transparent 48%);filter:blur(3px);animation:realm-effect-flame 1.1s ease-in-out infinite alternate}.realm-avatar-effect-layer.effect-flame::after{inset:-3px;border:2px solid #ff9a54;box-shadow:0 0 14px #ff5b32;animation:realm-effect-breathe .8s ease-in-out infinite}.realm-avatar-effect-layer.effect-frost{color:#9ceaff}.realm-avatar-effect-layer.effect-frost::before{inset:-5px;border:3px double currentColor;box-shadow:0 0 9px #83dfff,inset 0 0 8px #83dfff;clip-path:polygon(50% 0,60% 13%,76% 5%,81% 22%,96% 28%,88% 45%,100% 57%,84% 67%,90% 85%,70% 82%,58% 100%,45% 86%,27% 96%,24% 78%,5% 70%,15% 53%,0 39%,18% 29%,15% 12%,37% 18%);animation:realm-effect-breathe 2.8s ease-in-out infinite}.realm-avatar-effect-layer.effect-frost::after{inset:-1px;border:1px solid #fff;opacity:.65;animation:realm-effect-spin 14s linear infinite}.realm-avatar-effect-layer.effect-void{color:#bd8aff}.realm-avatar-effect-layer.effect-void::before{inset:-7px;border:2px dashed currentColor;box-shadow:0 0 14px #8f4bff;animation:realm-effect-spin 5s linear infinite}.realm-avatar-effect-layer.effect-void::after{inset:3px;border:1px solid #6840bb;border-left-color:transparent;border-right-color:transparent;transform:rotate(35deg);animation:realm-effect-spin 3s linear infinite reverse}.realm-avatar-effect-layer.effect-hearts{color:#ff83c8}.realm-avatar-effect-layer.effect-hearts::before{inset:-5px;background:radial-gradient(circle at 10% 22%,#ff83c8 0 2px,transparent 3px),radial-gradient(circle at 87% 20%,#ff83c8 0 2px,transparent 3px),radial-gradient(circle at 90% 78%,#ff83c8 0 2px,transparent 3px),radial-gradient(circle at 14% 82%,#ff83c8 0 2px,transparent 3px);filter:drop-shadow(0 0 5px currentColor);animation:realm-effect-twinkle 1.3s ease-in-out infinite alternate}.realm-avatar-effect-layer.effect-hearts::after{content:"♥";inset:-12px auto auto 50%;font:11px Arial;color:currentColor;background:none;animation:realm-effect-float 2.3s ease-in-out infinite}.realm-avatar-effect-layer.effect-matrix{color:#58ff83}.realm-avatar-effect-layer.effect-matrix::before{inset:-5px;background:repeating-linear-gradient(90deg,transparent 0 5px,#58ff8344 6px 7px,transparent 8px 12px);mask-image:linear-gradient(transparent,#000 20% 80%,transparent);animation:realm-effect-rain 1.5s linear infinite}.realm-avatar-effect-layer.effect-matrix::after{inset:-3px;border:1px solid currentColor;box-shadow:0 0 12px #38ff70;animation:realm-effect-breathe 2s ease-in-out infinite}.realm-avatar-effect-layer.effect-rainbow{color:#fff}.realm-avatar-effect-layer.effect-rainbow::before{inset:-4px;border:4px solid transparent;border-top-color:#ff6ba8;border-right-color:#ffe36b;border-bottom-color:#58f5ff;border-left-color:#b071ff;filter:drop-shadow(0 0 6px #b071ff);animation:realm-effect-spin 4s linear infinite}.realm-avatar-effect-layer.effect-rainbow::after{inset:3px;border:1px dotted #fff;opacity:.7;animation:realm-effect-spin 9s linear infinite reverse}.realm-avatar-effect-layer.effect-golden{color:#ffd36b}.realm-avatar-effect-layer.effect-golden::before{inset:-8px;border:2px solid currentColor;box-shadow:0 0 10px currentColor,0 0 20px #ffb347;animation:realm-effect-spin 7s linear infinite}.realm-avatar-effect-layer.effect-golden::after{inset:-2px;border:1px dashed #fff0b0;transform:rotate(35deg);animation:realm-effect-spin 4s linear infinite reverse}@keyframes realm-effect-breathe{50%{transform:scale(1.09);opacity:.5}}@keyframes realm-effect-spin{to{transform:rotate(360deg)}}@keyframes realm-effect-twinkle{to{opacity:.28;transform:scale(.92)}}@keyframes realm-effect-flame{to{transform:scale(1.08) translateY(-2px);opacity:.65}}@keyframes realm-effect-float{50%{transform:translate(-50%,-6px)}}@keyframes realm-effect-rain{to{background-position:0 18px}}@media(prefers-reduced-motion:reduce){.realm-avatar-effect-layer *,.realm-avatar-effect-layer::before,.realm-avatar-effect-layer::after{animation:none!important}}`;
presenceStyle.textContent+="\n/* Comment avatar centering, frame and effect alignment fix */\n.comment-item .comment-top .comment-author-link{display:inline-flex!important;align-items:center!important;vertical-align:middle!important;gap:8px!important;line-height:1!important}\n.comment-item .comment-top .comment-author-link .comment-author-avatar{width:26px!important;height:26px!important;min-width:26px!important;max-width:26px!important;flex:0 0 26px!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;position:relative!important;box-sizing:border-box!important;line-height:0!important;padding:0!important;margin:0!important;overflow:visible!important;vertical-align:middle!important}\n.comment-item .comment-top .comment-author-link .comment-author-avatar>.realm-user-avatar{position:relative!important;display:grid!important;place-items:center!important;width:22px!important;height:22px!important;min-width:22px!important;max-width:22px!important;min-height:22px!important;max-height:22px!important;flex:0 0 22px!important;margin:0!important;padding:0!important;transform:none!important;vertical-align:middle!important;box-sizing:border-box!important}\n.comment-item .comment-top .comment-author-link .comment-author-avatar>.realm-user-avatar>img,.comment-item .comment-top .comment-author-link .comment-author-avatar>.realm-user-avatar>.realm-user-avatar-fallback{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;min-width:0!important;max-width:100%!important;min-height:0!important;max-height:100%!important;display:block!important;object-fit:cover!important;border-radius:50%!important;margin:0!important}\n.comment-item .comment-top .comment-author-link .comment-author-avatar>.realm-user-avatar>.realm-avatar-effect-layer{position:absolute!important;inset:-7px!important;width:auto!important;height:auto!important;display:block!important;border-radius:50%!important;pointer-events:none!important;z-index:6!important}\n.comment-item .comment-top .comment-author-link .comment-author-avatar>.realm-user-avatar[style*='--frame-art']::after{position:absolute!important;inset:-22%!important;background-position:center!important;background-repeat:no-repeat!important;background-size:100% 100%!important;z-index:7!important;pointer-events:none!important}\n.comment-item .comment-top .comment-author-link .comment-author-avatar>.realm-user-avatar{isolation:isolate!important}\n";
document.head.append(presenceStyle);
const commentAvatarFitStyle=document.createElement("style");commentAvatarFitStyle.id="comment-avatar-frame-fit";commentAvatarFitStyle.textContent=".comment-item .comment-top .comment-author-link .comment-author-avatar{width:36px!important;height:36px!important;min-width:36px!important;max-width:36px!important;flex:0 0 36px!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;position:relative!important;overflow:visible!important}.comment-item .comment-top .comment-author-link .comment-author-avatar>.realm-user-avatar{width:32px!important;height:32px!important;min-width:32px!important;max-width:32px!important;min-height:32px!important;max-height:32px!important;flex:0 0 32px!important;position:relative!important;display:block!important;margin:0!important;padding:0!important;transform:none!important;overflow:visible!important;box-sizing:border-box!important}.comment-item .comment-top .comment-author-link .comment-author-avatar>.realm-user-avatar>img,.comment-item .comment-top .comment-author-link .comment-author-avatar>.realm-user-avatar>.realm-user-avatar-fallback{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;object-fit:cover!important;border-radius:50%!important;margin:0!important}.comment-item .comment-top .comment-author-link .comment-author-avatar>.realm-user-avatar::after{inset:-12%!important;background-position:center!important;background-repeat:no-repeat!important;background-size:100% 100%!important;pointer-events:none!important;z-index:7!important;transform:scale(.88)!important;transform-origin:center!important}";document.head.append(commentAvatarFitStyle);const commentFrameScaleFix=document.createElement("style");commentFrameScaleFix.textContent=".comment-item .comment-top .comment-author-link .comment-author-avatar .realm-user-avatar[style]::after{inset:0!important;transform:scale(.68)!important;transform-origin:50% 50%!important;background-size:100% 100%!important;background-position:center!important}";document.head.append(commentFrameScaleFix);const commentFrameExactStyle=document.createElement("style");commentFrameExactStyle.id="comment-frame-exact-fit";commentFrameExactStyle.textContent=".comment-item .comment-top .comment-author-link .comment-author-avatar>.realm-user-avatar[style*='--frame-art']::after{inset:-5%!important;transform:none!important;background-size:100% 100%!important;background-position:center!important}";document.head.append(commentFrameExactStyle);

const commentAvatarAlignStyle=document.createElement("style");commentAvatarAlignStyle.id="comment-avatar-frame-alignment";commentAvatarAlignStyle.textContent=".comment-item .comment-top .comment-author-link .comment-author-avatar{width:30px!important;height:30px!important;min-width:30px!important;max-width:30px!important;flex:0 0 30px!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;position:relative!important;overflow:visible!important}.comment-item .comment-top .comment-author-link .comment-author-avatar>.realm-user-avatar{width:26px!important;height:26px!important;min-width:26px!important;max-width:26px!important;min-height:26px!important;max-height:26px!important;flex:0 0 26px!important;position:relative!important;display:block!important;margin:0!important;padding:0!important;transform:none!important;overflow:visible!important}.comment-item .comment-top .comment-author-link .comment-author-avatar>.realm-user-avatar>img,.comment-item .comment-top .comment-author-link .comment-author-avatar>.realm-user-avatar>.realm-user-avatar-fallback{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;object-fit:cover!important;border-radius:50%!important;margin:0!important}.comment-item .comment-top .comment-author-link .comment-author-avatar>.realm-user-avatar[style*=\\\"--frame-art\\\"]::after{inset:-17%!important;background-position:center!important;background-size:100% 100%!important}";document.head.append(commentAvatarAlignStyle);
let presencePaintFrame=0;
const presenceObserver=new MutationObserver(()=>{
 if(presencePaintFrame)return;
 presencePaintFrame=requestAnimationFrame(()=>{
  presencePaintFrame=0;
  paintPresenceIndicators();
 });
});
presenceObserver.observe(document.documentElement,{childList:true,subtree:true});

function publish(user){
 currentUser=user||null;api.user=currentUser;startPresence(currentUser);
 if(currentUser?.id&&db){const uid=currentUser.id;db.from("site_roles").select("role").eq("user_id",uid).maybeSingle().then(({data,error})=>{if(error)return;try{const role=String(data?.role||"user").toLowerCase();if(["creator","admin"].includes(role))localStorage.setItem("dyserrealm-role-cache:"+uid,role);else localStorage.removeItem("dyserrealm-role-cache:"+uid)}catch{}}).catch(()=>{})}
 window.dispatchEvent(new CustomEvent("dyserrealm:auth-changed",{detail:{user:currentUser,db}}));
 authCallbacks.forEach(fn=>{try{fn(currentUser)}catch(e){console.error(e)}});
 if(!appPage())paintHeader(currentUser);
}
api.onAuthChange=fn=>{authCallbacks.add(fn);return()=>authCallbacks.delete(fn)};
api.getUser=()=>currentUser;
function clearImage(img){if(img){img.onload=null;img.onerror=null;img.hidden=true;img.removeAttribute("src")}}
const headerLookClasses=["frame-lime","frame-violet","frame-gold","frame-cyber","frame-crystal","frame-flame","frame-ice","frame-rose","avatar-neon","avatar-ghost","avatar-dragon","avatar-star","avatar-circuit","avatar-ember","avatar-void","avatar-frost","avatar-orbit","avatar-pixel","avatar-comet","avatar-crown","avatar-fox","effect-neon","effect-stardust","effect-electric","effect-flame","effect-frost","effect-void","effect-hearts","effect-matrix","effect-rainbow","effect-golden"];
function lookClass(item){const key=String(item?.style_key||"");return /^[a-z0-9-]+$/.test(key)?key:""}
async function paintHeader(user){
 const token=++lookToken,signed=!!user,previousUserId=headerUserId;headerUserId=user?.id||null;let name=user?.user_metadata?.display_name||user?.user_metadata?.username||user?.email?.split("@")[0]||"";
 const label=$("user-label"),profile=$("header-profile"),settings=$("settings-open"),login=$("login-open"),signup=$("signup-open"),logout=$("logout-button"),avatar=$("header-avatar-image"),fallback=$("header-avatar-fallback");
 currentUser=user||null;
 if(profile){profile.classList.remove(...headerLookClasses);profile.style.removeProperty("--frame-art");const layer=profile.querySelector(".realm-avatar-effect-layer");if(layer)layer.className="realm-avatar-effect-layer";}
 if(label)label.textContent=signed?name:"";
 if(settings)settings.classList.toggle("hidden",!signed);if(login)login.classList.toggle("hidden",signed);if(signup)signup.classList.toggle("hidden",signed);if(logout)logout.classList.toggle("hidden",!signed);
 if(previousUserId!==(user?.id||null)){if(profile)profile.classList.remove("avatar-ready");if(avatar)clearImage(avatar);if(fallback)fallback.classList.remove("header-cosmetic-avatar")}
 const reveal=()=>{if(token!==lookToken||currentUser?.id!==user?.id)return;if(profile){profile.classList.remove("hidden");profile.classList.add("avatar-ready")}document.documentElement.classList.add("avatar-session-ready")};
 const showInitial=()=>{if(token!==lookToken||currentUser?.id!==user?.id)return;const imageLoaded=avatar&&!avatar.hidden&&avatar.complete&&avatar.naturalWidth>0;if(!imageLoaded){if(avatar)clearImage(avatar);if(fallback){fallback.textContent=(name.trim()[0]||"U").toUpperCase();fallback.hidden=false;fallback.classList.remove("header-cosmetic-avatar")}}reveal()};
 if(!signed){if(profile)profile.classList.add("hidden");if(avatar)clearImage(avatar);if(fallback){fallback.hidden=false;fallback.textContent="U"}document.documentElement.classList.add("avatar-session-ready");return}
 if(fallback){fallback.hidden=false;fallback.textContent=(name.trim()[0]||"U").toUpperCase()}
 if(!db||!profile){reveal();return}
 try{const cached=localStorage.getItem("dyserrealm-avatar-cache:"+user.id);if(cached&&avatar){avatar.src=cached;avatar.hidden=false;if(fallback)fallback.hidden=true;if(profile)profile.classList.add("avatar-ready")}}catch(error){console.warn("Cached profile avatar unavailable:",error)}
 reveal();
 try{
  const [profileResult,loadoutResult,catalogResult]=await Promise.all([
   db.from("realm_profiles").select("display_name,avatar_url").eq("user_id",user.id).maybeSingle(),
   db.from("realm_cosmetic_loadouts").select("avatar_cosmetic_id,frame_cosmetic_id,effect_cosmetic_id").eq("user_id",user.id).maybeSingle(),
   db.from("realm_cosmetics").select("id,category,symbol,style_key,image_url").eq("active",true).in("category",["avatar","frame","effect"])
  ]);
  if(token!==lookToken||currentUser?.id!==user.id)return;
  if(profileResult.error)console.warn("Header profile lookup failed:",profileResult.error);
  if(loadoutResult.error)console.warn("Header cosmetics loadout lookup failed:",loadoutResult.error);
  if(catalogResult.error)console.warn("Header cosmetics catalog lookup failed:",catalogResult.error);
  const items=!catalogResult.error?(catalogResult.data||[]):[],loadout=!loadoutResult.error?(loadoutResult.data||{}):{},savedPhoto=profileResult.data?.avatar_url||user.user_metadata?.avatar_url||user.user_metadata?.picture||"";
  if(profileResult.data?.display_name){name=String(profileResult.data.display_name).trim()||name;if(label)label.textContent=name}
  const frame=items.find(x=>x.id===loadout.frame_cosmetic_id),item=items.find(x=>x.id===loadout.avatar_cosmetic_id),effect=items.find(x=>x.id===loadout.effect_cosmetic_id);
  const frameClass=lookClass(frame),avatarClass=lookClass(item),effectClass=lookClass(effect);
  if(frameClass)profile.classList.add(frameClass);
  if(frame?.image_url)profile.style.setProperty("--frame-art",'url("'+frame.image_url.replace(/"/g,"%22")+'")');
  if(avatarClass)profile.classList.add(avatarClass);
  if(effectClass)profile.classList.add(effectClass);
  let effectLayer=profile.querySelector(".realm-avatar-effect-layer");
  if(!effectLayer){effectLayer=document.createElement("i");effectLayer.className="realm-avatar-effect-layer";effectLayer.setAttribute("aria-hidden","true");profile.append(effectLayer)}
  effectLayer.className="realm-avatar-effect-layer "+effectClass;
  try{if(savedPhoto&&(!loadout.avatar_cosmetic_id||item?.id==="avatar-uploaded"))localStorage.setItem("dyserrealm-avatar-cache:"+user.id,savedPhoto);else localStorage.removeItem("dyserrealm-avatar-cache:"+user.id)}catch(error){console.warn("Profile avatar cache update failed:",error)}
  const imageUrl=item&&item.id!=="avatar-uploaded"?item.image_url:savedPhoto;
  if(item&&item.id!=="avatar-uploaded"&&!imageUrl){
   if(avatar)clearImage(avatar);
   if(fallback){fallback.textContent=item.symbol||"✦";fallback.hidden=false;fallback.classList.add("header-cosmetic-avatar")}
   reveal();return
  }
  if(imageUrl){
   const preloader=new Image();
   preloader.onload=()=>{if(token!==lookToken||currentUser?.id!==user.id)return;if(avatar){avatar.src=imageUrl;avatar.hidden=false}if(fallback){fallback.hidden=true;fallback.classList.remove("header-cosmetic-avatar")}reveal()};
   preloader.onerror=()=>{if(token!==lookToken||currentUser?.id!==user.id)return;if(item&&item.id!=="avatar-uploaded"&&fallback){if(avatar)clearImage(avatar);fallback.textContent=item.symbol||"✦";fallback.hidden=false;fallback.classList.add("header-cosmetic-avatar")}else showInitial()};
   preloader.src=imageUrl;
   if(preloader.complete&&preloader.naturalWidth>0)preloader.onload();
  }else showInitial();
 }catch(error){console.warn("Shared profile display failed:",error);showInitial()}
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