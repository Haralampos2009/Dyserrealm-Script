(()=>{"use strict";const SUPABASE_URL="https://krractyhrblivsejrpdm.supabase.co",KEY="sb_publishable_tFu5Dd07GWrVAS7p6_rcFQ_rgKhNqSg",REALM_DYSER_OWNER_ID="07479c2f-12b4-4292-b2d5-3675473f025b",$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];let db,user=null,siteRole="user",postsFilter="All",scriptFilter="All",scripts=[],saved=new Set(),activeScript=null,editingScriptId=null,mode="signup",timer,avatarLookupToken=0,profileAvatarData="",avatarSaving=false;let commentProfileCache=new Map(),realmCosmeticsById={},realmLoadoutsByUser={},realmCosmeticsLoaded=false;
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])),date=v=>{let d=new Date(v);return isNaN(d)? "":d.toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"})},name=u=>u?.user_metadata?.display_name||u?.user_metadata?.username||u?.email?.split("@")[0]||"Realm member",roblox=()=>user?.user_metadata?.roblox_username||"";
const GAME_CHOICES=["Roblox","Minecraft","Fortnite","Blox Fruits","Arsenal","Brookhaven","Adopt Me","Murder Mystery 2","Tower of Hell","DOORS","BedWars","Jailbreak","Piggy","Welcome to Bloxburg","Royale High","Dress to Impress","Evade","The Strongest Battlegrounds","Tower Defense Simulator","3008","Bee Swarm Simulator","Natural Disaster Survival","Work at a Pizza Place","Epic Minigames","Pet Simulator 99","Blade Ball","Fisch","Build a Boat for Treasure","Theme Park Tycoon 2","Genshin Impact","Terraria","Stardew Valley","Rocket League","Valorant","Counter-Strike 2"];
const GAME_DESCRIPTIONS={
 "roblox":"Create, explore and play millions of community experiences.",
 "minecraft":"Build, survive and explore an endless block world.",
 "fortnite":"Battle, build and discover constantly changing worlds.",
 "blox fruits":"Train your powers, sail the seas and defeat powerful enemies.",
 "arsenal":"Fast-paced multiplayer battles with a huge weapon arsenal.",
 "brookhaven":"Role-play, build homes and explore a lively city.",
 "adopt me":"Adopt pets, decorate homes and play with friends.",
 "murder mystery 2":"Solve mysteries, survive and uncover the murderer.",
 "tower of hell":"Climb an unpredictable obstacle tower against the clock.",
 "doors":"Explore eerie rooms and survive the entities behind every door.",
 "bedwars":"Protect your bed and destroy rival teams across the arena.",
 "jailbreak":"Escape prison or protect the city in a huge open world.",
 "piggy":"Solve puzzles and escape before Piggy finds you.",
 "welcome to bloxburg":"Build a home, work jobs and create a life in town.",
 "royale high":"Attend classes and explore a magical fantasy school.",
 "dress to impress":"Create outfits and compete in themed fashion rounds.",
 "evade":"Run, dodge and survive against unpredictable nextbots.",
 "the strongest battlegrounds":"Fight in fast anime-inspired battles and master abilities.",
 "tower defense simulator":"Place defenses and stop waves of enemies with your team.",
 "3008":"Survive, build and avoid the creatures inside an endless store.",
 "bee swarm simulator":"Collect pollen, grow your hive and discover rare bees.",
 "natural disaster survival":"Survive hurricanes, floods, storms and disasters.",
 "work at a pizza place":"Work together to cook, deliver and run a busy pizzeria.",
 "epic minigames":"Try a huge collection of quick competitive challenges.",
 "pet simulator 99":"Collect pets, unlock worlds and grow their power.",
 "blade ball":"Deflect the ball and become the last player standing.",
 "fisch":"Fish, discover secrets and explore the open seas.",
 "build a boat for treasure":"Build a boat and sail through dangerous obstacles.",
 "theme park tycoon 2":"Design rides, manage crowds and create a huge park.",
 "genshin impact":"Explore a vast fantasy world and build a team of heroes.",
 "terraria":"Dig, fight, craft and explore a hand-made 2D world.",
 "stardew valley":"Farm, fish, mine and build relationships in a cozy valley.",
 "rocket league":"Play high-speed football with rocket-powered cars.",
 "valorant":"Compete in precise tactical 5v5 combat.",
 "counter-strike 2":"Master tactical team combat and classic objective modes."
};
function gameDescription(game){return GAME_DESCRIPTIONS[String(game||"").trim().toLowerCase()]||"Explore this game, discover its world and play with the community."}
function gameLaunchUrl(game){
 const name=String(game||"").trim(),key=name.toLowerCase();
 const robloxGames=["roblox","blox fruits","arsenal","brookhaven","adopt me","murder mystery 2","tower of hell","doors","bedwars","jailbreak","piggy","welcome to bloxburg","royale high","dress to impress","evade","the strongest battlegrounds","tower defense simulator","3008","bee swarm simulator","natural disaster survival","work at a pizza place","epic minigames","pet simulator 99","blade ball","fisch","build a boat for treasure","theme park tycoon 2"];
 if(robloxGames.includes(key))return "https://www.roblox.com/search?q="+encodeURIComponent(name);
 if(["counter-strike 2","terraria","stardew valley","rocket league"].includes(key))return "https://store.steampowered.com/search/?term="+encodeURIComponent(name);
 if(["fortnite","rocket league"].includes(key))return "https://store.epicgames.com/en-US/browse?q="+encodeURIComponent(name)+"&sortBy=relevancy";
 if(key==="genshin impact")return "https://genshin.hoyoverse.com/";
 if(key==="minecraft")return "https://www.minecraft.net/en-us/store/minecraft-java-bedrock-edition-pc";
 if(key==="valorant")return "https://playvalorant.com/";
 return "https://www.google.com/search?q="+encodeURIComponent(name+" game");
}
const ROBLOX_GAME_COVERS=new Map([
 ["blox fruits","https://tr.rbxcdn.com/180DAY-fe9d424e4ee9e6c60a6e9d81decaf758/256/256/Image/Png/noFilter"],
 ["arsenal","https://tr.rbxcdn.com/180DAY-804afb6ec60e88ba3567bfaf6a20e37d/256/256/Image/Png/noFilter"],
 ["brookhaven","https://tr.rbxcdn.com/180DAY-59ed9bd6343f7940fe9ad9b955977504/256/256/Image/Png/noFilter"],
 ["adopt me","https://tr.rbxcdn.com/180DAY-36b8b0ef2dc6037a4698801cc7ce4896/256/256/Image/Png/noFilter"],
 ["murder mystery 2","https://tr.rbxcdn.com/180DAY-3ac5af325970a745b0156a5358174169/256/256/Image/Png/noFilter"],
 ["tower of hell","https://tr.rbxcdn.com/180DAY-9704151d9c8a70e7ebe0ced8cb2b95c1/256/256/Image/Png/noFilter"],
 ["doors","https://tr.rbxcdn.com/180DAY-162de85b0d395c94c02f367b52dc5ddd/256/256/Image/Png/noFilter"],
 ["bedwars","https://tr.rbxcdn.com/180DAY-6b84dd707b7aeae097f1cd160be5d3c7/256/256/Image/Png/noFilter"],
 ["jailbreak","https://tr.rbxcdn.com/180DAY-93f76d825c5df1a0de6803a3f8ae87e6/256/256/Image/Png/noFilter"],
 ["piggy","https://tr.rbxcdn.com/180DAY-3fc2667cc5b4f16fb223a773a44984bf/256/256/Image/Png/noFilter"],
 ["welcome to bloxburg","https://tr.rbxcdn.com/180DAY-f5530c603bca45490eb6de1df8defce1/256/256/Image/Png/noFilter"],
 ["royale high","https://tr.rbxcdn.com/180DAY-580ef3420a82cfa100ff14b841000898/256/256/Image/Png/noFilter"],
 ["dress to impress","https://tr.rbxcdn.com/180DAY-050c81749612c3f17438eba072329a5d/256/256/Image/Png/noFilter"],
 ["evade","https://tr.rbxcdn.com/180DAY-50876bddb8bc21fbbf944825a49c9709/256/256/Image/Png/noFilter"],
 ["the strongest battlegrounds","https://tr.rbxcdn.com/180DAY-626ff7dfa38ca3e268be77f44f70cef1/256/256/Image/Png/noFilter"],
 ["tower defense simulator","https://tr.rbxcdn.com/180DAY-eba692935126ef4891c13d4200431109/256/256/Image/Png/noFilter"],
 ["3008","https://tr.rbxcdn.com/180DAY-d64adc40cb8a0c4369839f5002a5e4af/256/256/Image/Png/noFilter"],
 ["bee swarm simulator","https://tr.rbxcdn.com/180DAY-27876377608cefbf097299b332601ae6/256/256/Image/Png/noFilter"],
 ["natural disaster survival","https://tr.rbxcdn.com/180DAY-ac1c764a99cfae201fd4fe916170a218/256/256/Image/Png/noFilter"],
 ["work at a pizza place","https://tr.rbxcdn.com/180DAY-7a5c4c180223026b66565362f476c680/256/256/Image/Png/noFilter"],
 ["epic minigames","https://tr.rbxcdn.com/180DAY-775796da6493cb766a7245a676387342/256/256/Image/Png/noFilter"],
 ["pet simulator 99","https://tr.rbxcdn.com/180DAY-450dede9b3b957dc1104f9e0a1a4ac0b/256/256/Image/Png/noFilter"],
 ["blade ball","https://tr.rbxcdn.com/180DAY-3c88eed9b1403ffbdce521cbc96745d3/256/256/Image/Png/noFilter"],
 ["fisch","https://tr.rbxcdn.com/180DAY-10970fc95b5522474cb32b93d9973027/256/256/Image/Png/noFilter"],
 ["build a boat for treasure","https://tr.rbxcdn.com/180DAY-88172459d6aec8bf28e99556fc0562a8/256/256/Image/Png/noFilter"],
 ["theme park tycoon 2","https://tr.rbxcdn.com/180DAY-cdddc8bcd502f7c749cd5ea7692ba940/256/256/Image/Png/noFilter"]
]);
let selectedHomeGames=new Set(),favoriteGamePicksLoaded=false,communityProfilesById=new Map(),friendships=[],friendProfilesById=new Map(),friendSearchResults=[],friendSearchTimer,friendSearchGeneration=0,communityGamesLoadedFor=null,communityGamesLoadingFor=null,communityGamesLoadPromise=null,gameCarouselScrollFrame=0,gameCarouselDrag=null;
const homeGameArtworkCache=new Map();

async function loadRealmLooks(ids){
 const wanted=[...new Set((ids||[]).filter(Boolean))];if(!wanted.length||!db)return;
 const missing=wanted.filter(id=>!Object.prototype.hasOwnProperty.call(realmLoadoutsByUser,id));
 if(missing.length){const{data,error}=await db.from("realm_cosmetic_loadouts").select("user_id,avatar_cosmetic_id,frame_cosmetic_id,background_cosmetic_id,script_card_cosmetic_id,effect_cosmetic_id").in("user_id",missing);if(!error){missing.forEach(id=>realmLoadoutsByUser[id]={});(data||[]).forEach(x=>realmLoadoutsByUser[x.user_id]=x)}}
 const selectedIds=[...new Set(wanted.flatMap(id=>{const l=realmLoadoutsByUser[id]||{};return[l.avatar_cosmetic_id,l.frame_cosmetic_id,l.background_cosmetic_id,l.script_card_cosmetic_id,l.effect_cosmetic_id].filter(Boolean)}))];
 const missingCosmetics=selectedIds.filter(id=>!Object.prototype.hasOwnProperty.call(realmCosmeticsById,id));
 if(missingCosmetics.length){const{data,error}=await db.from("realm_cosmetics").select("id,category,symbol,style_key,image_url").in("id",missingCosmetics).eq("active",true);if(!error)(data||[]).forEach(x=>realmCosmeticsById[x.id]=x)}
 realmCosmeticsLoaded=true;
}
function realmLookClass(item){const key=String(item?.style_key||"");return /^[a-z0-9-]+$/.test(key)?key:""}
function realmAvatarMarkup(userId,displayName,avatarUrl,sizeClass=""){
 const ready=realmCosmeticsLoaded&&Object.prototype.hasOwnProperty.call(realmLoadoutsByUser,userId);
 const l=ready?(realmLoadoutsByUser[userId]||{}):{},avatar=ready?realmCosmeticsById[l.avatar_cosmetic_id]:null,frame=ready?realmCosmeticsById[l.frame_cosmetic_id]:null,valid=/^(https:\/\/|data:image\/)/i.test(String(avatarUrl||"")),initial=String(displayName||"R").trim()[0]||"R";
 const effect=ready?realmCosmeticsById[l.effect_cosmetic_id]:null;
 const classes=["realm-user-avatar",sizeClass,realmLookClass(frame),realmLookClass(avatar),realmLookClass(effect)].filter(Boolean).join(" ");
 // Fail closed: if the cosmetic state is unknown, never render a potentially outdated saved photo.
 const image=!ready?'<span class="realm-user-avatar-fallback">'+esc(initial.toUpperCase())+'</span>':avatar?.id==="avatar-uploaded"&&valid?'<img src="'+esc(avatarUrl)+'" alt="" loading="lazy">':avatar?.image_url?'<img src="'+esc(avatar.image_url)+'" alt="" loading="lazy">':avatar?'<span class="realm-user-avatar-fallback realm-selected-avatar">'+esc(avatar.symbol||"✦")+'</span>':valid?'<img src="'+esc(avatarUrl)+'" alt="" loading="lazy">':'<span class="realm-user-avatar-fallback">'+esc(initial.toUpperCase())+'</span>';
 const frameStyle=frame?.image_url?' style="--frame-art:url(&quot;'+esc(frame.image_url)+'&quot;)"':"";
 return '<span class="'+classes+'" data-presence-user="'+esc(userId)+'"'+frameStyle+'>'+image+'<i class="realm-avatar-effect-layer '+realmLookClass(effect)+'" aria-hidden="true"></i></span>';
}
function realmBackgroundClass(userId){const l=realmLoadoutsByUser[userId]||{};return realmLookClass(realmCosmeticsById[l.background_cosmetic_id])}
function realmScriptCardClass(userId){const l=realmLoadoutsByUser[userId]||{};return realmLookClass(realmCosmeticsById[l.script_card_cosmetic_id])}
function realmEffectClass(userId){const l=realmLoadoutsByUser[userId]||{};return realmLookClass(realmCosmeticsById[l.effect_cosmetic_id])}
function realmBackgroundImage(userId){const l=realmLoadoutsByUser[userId]||{},item=realmCosmeticsById[l.background_cosmetic_id],url=String(item?.image_url||"");return /^https:\/\/raw\.githubusercontent\.com\/Haralampos2009\/Dyserrealm-Script\/main\/assets\/avatar-frames\/[a-z0-9-]+\.webp$/.test(url)?url:""}
function installRealmLookStyles(){
 if(document.getElementById("realm-look-global-style"))return;
 const style=document.createElement("style");style.id="realm-look-global-style";
 style.textContent=`.realm-user-avatar{position:relative;display:inline-grid;place-items:center;flex:0 0 auto;width:32px;height:32px;border-radius:50%;overflow:visible;background:#171020;color:#fff;border:2px solid #8e63b8;box-sizing:border-box}.realm-user-avatar>img,.realm-user-avatar-fallback{width:100%;height:100%;border-radius:50%;object-fit:cover;display:grid;place-items:center;overflow:hidden}.realm-user-avatar-fallback{font-weight:800}.realm-user-avatar[style*='--frame-art']::after{content:"";position:absolute;inset:-12.5%;background-image:var(--frame-art);background-position:center;background-repeat:no-repeat;background-size:contain;pointer-events:none;z-index:5;filter:drop-shadow(0 0 5px #0009)}.header-profile{position:relative;isolation:isolate;overflow:visible}.header-profile[style*='--frame-art']::after{content:"";position:absolute;inset:-12.5%;background-image:var(--frame-art);background-position:center;background-repeat:no-repeat;background-size:contain;pointer-events:none;z-index:5;filter:drop-shadow(0 0 5px #0009)}.realm-avatar-cosmetic-mark{position:absolute;right:-4px;bottom:-4px;width:15px;height:15px;border-radius:50%;display:grid;place-items:center;background:#101018;border:1px solid #b5ff3b;color:#b5ff3b;font-size:9px;font-style:normal;line-height:1}.realm-user-avatar.frame-lime{border:3px solid #b5ff3b;box-shadow:0 0 10px #b5ff3b99}.realm-user-avatar.frame-violet{border:3px solid #b071ff;box-shadow:0 0 10px #b071ff99}.realm-user-avatar.frame-gold{border:3px solid #ffd36b;box-shadow:0 0 10px #ffd36b99}.realm-user-avatar.frame-cyber{border:3px solid #48f4e8;box-shadow:0 0 12px #48f4e8aa}.realm-user-avatar.frame-crystal{border:3px double #c9b8ff;box-shadow:0 0 12px #c9b8ffaa}.realm-user-avatar.frame-flame{border:3px solid #ff704f;box-shadow:0 0 12px #ff704faa}.realm-user-avatar.frame-ice{border:3px solid #83dfff;box-shadow:0 0 12px #83dfffaa}.realm-user-avatar.frame-rose{border:3px solid #ff83c8;box-shadow:0 0 12px #ff83c8aa}.realm-user-avatar.avatar-circuit{box-shadow:0 0 13px #47f6e8aa}.realm-user-avatar.avatar-ember{box-shadow:0 0 13px #ff754faa}.realm-user-avatar.avatar-void{box-shadow:0 0 13px #9d68ffaa}.realm-user-avatar.avatar-frost{box-shadow:0 0 13px #8bdfffff}.realm-user-avatar.avatar-orbit{box-shadow:0 0 13px #d6a5ffcc}.realm-avatar-effect-layer{position:absolute;inset:-2px;border-radius:50%;pointer-events:none;z-index:4;display:block;color:#b5ff3b}.realm-avatar-effect-layer::before,.realm-avatar-effect-layer::after{content:"";position:absolute;inset:0;border-radius:50%;pointer-events:none}.realm-avatar-effect-layer.effect-neon{color:#b5ff3b;filter:drop-shadow(0 0 5px currentColor)}.realm-avatar-effect-layer.effect-neon::before{inset:-2px;border:2px solid currentColor;box-shadow:0 0 9px currentColor,0 0 18px #b071ff;animation:realm-effect-breathe 2s ease-in-out infinite}.realm-avatar-effect-layer.effect-neon::after{inset:5px;border:1px dashed #b071ff;animation:realm-effect-spin 8s linear infinite}.realm-avatar-effect-layer.effect-stardust{color:#e5c7ff}.realm-avatar-effect-layer.effect-stardust::before{background:radial-gradient(circle at 8% 28%,#fff 0 1.5px,transparent 2.5px),radial-gradient(circle at 78% 8%,#e5c7ff 0 1.5px,transparent 2.5px),radial-gradient(circle at 94% 65%,#fff 0 1.5px,transparent 2.5px),radial-gradient(circle at 22% 90%,#d6a5ff 0 1.5px,transparent 2.5px),radial-gradient(circle at 52% 0%,#fff 0 1px,transparent 2px);animation:realm-effect-twinkle 1.8s ease-in-out infinite alternate}.realm-avatar-effect-layer.effect-stardust::after{inset:-4px;border:1px dotted currentColor;animation:realm-effect-spin 12s linear infinite}.realm-avatar-effect-layer.effect-electric{color:#58f5ff}.realm-avatar-effect-layer.effect-electric::before{inset:-3px;border:2px dashed currentColor;filter:drop-shadow(0 0 5px currentColor);animation:realm-effect-spin 1.8s linear infinite}.realm-avatar-effect-layer.effect-electric::after{inset:-8px;border:2px solid transparent;border-top-color:#fff;border-left-color:#58f5ff;clip-path:polygon(48% 0,58% 17%,72% 5%,69% 29%,100% 42%,76% 52%,92% 70%,64% 67%,50% 100%,39% 72%,12% 90%,25% 60%,0 48%,28% 37%,12% 14%,40% 27%);filter:drop-shadow(0 0 5px currentColor);animation:realm-effect-spin 2.4s linear infinite}.realm-avatar-effect-layer.effect-flame{color:#ff8054}.realm-avatar-effect-layer.effect-flame::before{inset:-7px;background:radial-gradient(ellipse at 50% 0%,#ffd36b99,transparent 52%),radial-gradient(ellipse at 0% 50%,#ff4d2d88,transparent 48%),radial-gradient(ellipse at 100% 50%,#ff4d2d88,transparent 48%);filter:blur(3px);animation:realm-effect-flame 1.1s ease-in-out infinite alternate}.realm-avatar-effect-layer.effect-flame::after{inset:-3px;border:2px solid #ff9a54;box-shadow:0 0 14px #ff5b32;animation:realm-effect-breathe .8s ease-in-out infinite}.realm-avatar-effect-layer.effect-frost{color:#9ceaff}.realm-avatar-effect-layer.effect-frost::before{inset:-5px;border:3px double currentColor;box-shadow:0 0 9px #83dfff,inset 0 0 8px #83dfff;clip-path:polygon(50% 0,60% 13%,76% 5%,81% 22%,96% 28%,88% 45%,100% 57%,84% 67%,90% 85%,70% 82%,58% 100%,45% 86%,27% 96%,24% 78%,5% 70%,15% 53%,0 39%,18% 29%,15% 12%,37% 18%);animation:realm-effect-breathe 2.8s ease-in-out infinite}.realm-avatar-effect-layer.effect-frost::after{inset:-1px;border:1px solid #fff;opacity:.65;animation:realm-effect-spin 14s linear infinite}.realm-avatar-effect-layer.effect-void{color:#bd8aff}.realm-avatar-effect-layer.effect-void::before{inset:-7px;border:2px dashed currentColor;box-shadow:0 0 14px #8f4bff;animation:realm-effect-spin 5s linear infinite}.realm-avatar-effect-layer.effect-void::after{inset:3px;border:1px solid #6840bb;border-left-color:transparent;border-right-color:transparent;transform:rotate(35deg);animation:realm-effect-spin 3s linear infinite reverse}.realm-avatar-effect-layer.effect-hearts{color:#ff83c8}.realm-avatar-effect-layer.effect-hearts::before{inset:-5px;background:radial-gradient(circle at 10% 22%,#ff83c8 0 2px,transparent 3px),radial-gradient(circle at 87% 20%,#ff83c8 0 2px,transparent 3px),radial-gradient(circle at 90% 78%,#ff83c8 0 2px,transparent 3px),radial-gradient(circle at 14% 82%,#ff83c8 0 2px,transparent 3px);filter:drop-shadow(0 0 5px currentColor);animation:realm-effect-twinkle 1.3s ease-in-out infinite alternate}.realm-avatar-effect-layer.effect-hearts::after{content:"♥";inset:-12px auto auto 50%;font:11px Arial;color:currentColor;background:none;animation:realm-effect-float 2.3s ease-in-out infinite}.realm-avatar-effect-layer.effect-matrix{color:#58ff83}.realm-avatar-effect-layer.effect-matrix::before{inset:-5px;background:repeating-linear-gradient(90deg,transparent 0 5px,#58ff8344 6px 7px,transparent 8px 12px);mask-image:linear-gradient(transparent,#000 20% 80%,transparent);animation:realm-effect-rain 1.5s linear infinite}.realm-avatar-effect-layer.effect-matrix::after{inset:-3px;border:1px solid currentColor;box-shadow:0 0 12px #38ff70;animation:realm-effect-breathe 2s ease-in-out infinite}.realm-avatar-effect-layer.effect-rainbow{color:#fff}.realm-avatar-effect-layer.effect-rainbow::before{inset:-4px;border:4px solid transparent;border-top-color:#ff6ba8;border-right-color:#ffe36b;border-bottom-color:#58f5ff;border-left-color:#b071ff;filter:drop-shadow(0 0 6px #b071ff);animation:realm-effect-spin 4s linear infinite}.realm-avatar-effect-layer.effect-rainbow::after{inset:3px;border:1px dotted #fff;opacity:.7;animation:realm-effect-spin 9s linear infinite reverse}.realm-avatar-effect-layer.effect-golden{color:#ffd36b}.realm-avatar-effect-layer.effect-golden::before{inset:-8px;border:2px solid currentColor;box-shadow:0 0 10px currentColor,0 0 20px #ffb347;animation:realm-effect-spin 7s linear infinite}.realm-avatar-effect-layer.effect-golden::after{inset:-2px;border:1px dashed #fff0b0;transform:rotate(35deg);animation:realm-effect-spin 4s linear infinite reverse}@keyframes realm-effect-breathe{50%{transform:scale(1.09);opacity:.5}}@keyframes realm-effect-spin{to{transform:rotate(360deg)}}@keyframes realm-effect-twinkle{to{opacity:.28;transform:scale(.92)}}@keyframes realm-effect-flame{to{transform:scale(1.08) translateY(-2px);opacity:.65}}@keyframes realm-effect-float{50%{transform:translate(-50%,-6px)}}@keyframes realm-effect-rain{to{background-position:0 18px}}@media(prefers-reduced-motion:reduce){.realm-avatar-effect-layer *,.realm-avatar-effect-layer::before,.realm-avatar-effect-layer::after{animation:none!important}}.background-aurora{background:radial-gradient(ellipse at 20% 20%,#42e6d955,transparent 48%),linear-gradient(135deg,#10172a,#28143c)!important}.background-sunset{background:linear-gradient(135deg,#411c42,#b45b49 52%,#171326)!important}.background-ocean{background:radial-gradient(ellipse at 50% 0%,#287fae88,transparent 60%),linear-gradient(135deg,#071d32,#101327)!important}.background-crimson{background:radial-gradient(ellipse at 80% 10%,#ff4d6d66,transparent 55%),linear-gradient(135deg,#260b18,#120d19)!important}.post-footer .realm-user-avatar,.script-footer .realm-user-avatar{width:24px;height:24px}.post-footer .realm-avatar-effect-layer,.script-footer .realm-avatar-effect-layer{inset:-5px}.post-footer .realm-user-avatar[style*='--frame-art']::after,.script-footer .realm-user-avatar[style*='--frame-art']::after{inset:-8%}.author,.script-author-look{display:inline-flex;align-items:center;gap:8px}.comment-author-avatar{overflow:visible!important;border:0!important;background:transparent!important}.comment-profile-avatar{overflow:visible!important;border:0!important;background:transparent!important}.comment-author-avatar .realm-user-avatar{width:22px!important;height:22px!important;grid-area:1/1;display:inline-grid;margin:0 auto}.comment-author-avatar .realm-avatar-effect-layer{inset:-4px!important}.comment-author-avatar .realm-user-avatar[style*='--frame-art']::after{inset:-8%}.comment-profile-avatar .realm-user-avatar{width:40px;height:40px;display:block;margin:auto}.comment-author-avatar{width:26px;height:26px;flex:0 0 26px;display:grid;place-items:center;position:relative;overflow:visible!important;vertical-align:middle}.comment-profile-avatar{width:68px;height:68px;flex-basis:68px}.header-profile.frame-lime{border:3px solid #b5ff3b;box-shadow:0 0 12px #b5ff3b99}.header-profile.frame-violet{border:3px solid #b071ff;box-shadow:0 0 12px #b071ff99}.header-profile.frame-gold{border:3px solid #ffd36b;box-shadow:0 0 12px #ffd36b99}.header-profile.frame-cyber{border:3px solid #48f4e8;box-shadow:0 0 12px #48f4e8aa}.header-profile.frame-crystal{border:3px double #c9b8ff;box-shadow:0 0 12px #c9b8ffaa}.header-profile.frame-flame{border:3px solid #ff704f;box-shadow:0 0 12px #ff704faa}.header-profile.frame-ice{border:3px solid #83dfff;box-shadow:0 0 12px #83dfffaa}.header-profile.frame-rose{border:3px solid #ff83c8;box-shadow:0 0 12px #ff83c8aa}.header-profile[data-cosmetic-symbol]:not([data-cosmetic-symbol=''])::after{content:attr(data-cosmetic-symbol);position:absolute;right:-5px;bottom:-5px;width:17px;height:17px;border-radius:50%;display:grid;place-items:center;background:#100d18;border:1px solid #b5ff3b;color:#b5ff3b;font-size:10px;line-height:1}`;
 style.textContent+="\n/* Comment avatar centering, frame and effect alignment fix */\n.comment-item .comment-top .comment-author-link{display:inline-flex!important;align-items:center!important;vertical-align:middle!important;gap:8px!important;line-height:1!important}\n.comment-item .comment-top .comment-author-link .comment-author-avatar{width:26px!important;height:26px!important;min-width:26px!important;max-width:26px!important;flex:0 0 26px!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;position:relative!important;box-sizing:border-box!important;line-height:0!important;padding:0!important;margin:0!important;overflow:visible!important;vertical-align:middle!important}\n.comment-item .comment-top .comment-author-link .comment-author-avatar>.realm-user-avatar{position:relative!important;display:grid!important;place-items:center!important;width:22px!important;height:22px!important;min-width:22px!important;max-width:22px!important;min-height:22px!important;max-height:22px!important;flex:0 0 22px!important;margin:0!important;padding:0!important;transform:none!important;vertical-align:middle!important;box-sizing:border-box!important}\n.comment-item .comment-top .comment-author-link .comment-author-avatar>.realm-user-avatar>img,.comment-item .comment-top .comment-author-link .comment-author-avatar>.realm-user-avatar>.realm-user-avatar-fallback{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;min-width:0!important;max-width:100%!important;min-height:0!important;max-height:100%!important;display:block!important;object-fit:cover!important;border-radius:50%!important;margin:0!important}\n.comment-item .comment-top .comment-author-link .comment-author-avatar>.realm-user-avatar>.realm-avatar-effect-layer{position:absolute!important;inset:-7px!important;width:auto!important;height:auto!important;display:block!important;border-radius:50%!important;pointer-events:none!important;z-index:6!important}\n.comment-item .comment-top .comment-author-link .comment-author-avatar>.realm-user-avatar[style*='--frame-art']::after{position:absolute!important;inset:-22%!important;background-position:center!important;background-repeat:no-repeat!important;background-size:100% 100%!important;z-index:7!important;pointer-events:none!important}\n.comment-item .comment-top .comment-author-link .comment-author-avatar>.realm-user-avatar{isolation:isolate!important}\n";
document.head.append(style);
const commentAvatarFitStyle=document.createElement("style");commentAvatarFitStyle.id="comment-avatar-frame-fit";commentAvatarFitStyle.textContent=".comment-item .comment-top .comment-author-link .comment-author-avatar{width:36px!important;height:36px!important;min-width:36px!important;max-width:36px!important;flex:0 0 36px!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;position:relative!important;overflow:visible!important}.comment-item .comment-top .comment-author-link .comment-author-avatar>.realm-user-avatar{width:32px!important;height:32px!important;min-width:32px!important;max-width:32px!important;min-height:32px!important;max-height:32px!important;flex:0 0 32px!important;position:relative!important;display:block!important;margin:0!important;padding:0!important;transform:none!important;overflow:visible!important;box-sizing:border-box!important}.comment-item .comment-top .comment-author-link .comment-author-avatar>.realm-user-avatar>img,.comment-item .comment-top .comment-author-link .comment-author-avatar>.realm-user-avatar>.realm-user-avatar-fallback{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;object-fit:cover!important;border-radius:50%!important;margin:0!important}.comment-item .comment-top .comment-author-link .comment-author-avatar>.realm-user-avatar::after{inset:-12%!important;background-position:center!important;background-repeat:no-repeat!important;background-size:100% 100%!important;pointer-events:none!important;z-index:7!important;transform:scale(.88)!important;transform-origin:center!important}";document.head.append(commentAvatarFitStyle);const commentFrameScaleFix=document.createElement("style");commentFrameScaleFix.textContent=".comment-item .comment-top .comment-author-link .comment-author-avatar .realm-user-avatar[style]::after{inset:0!important;transform:scale(.68)!important;transform-origin:50% 50%!important;background-size:100% 100%!important;background-position:center!important}";document.head.append(commentFrameScaleFix);const commentFrameExactStyle=document.createElement("style");commentFrameExactStyle.id="comment-frame-exact-fit";commentFrameExactStyle.textContent=".comment-item .comment-top .comment-author-link .comment-author-avatar>.realm-user-avatar[style*='--frame-art']::after{inset:-5%!important;transform:none!important;background-size:100% 100%!important;background-position:center!important}";document.head.append(commentFrameExactStyle);

const commentAvatarAlignStyle=document.createElement("style");commentAvatarAlignStyle.id="comment-avatar-frame-alignment";commentAvatarAlignStyle.textContent=".comment-item .comment-top .comment-author-link .comment-author-avatar{width:30px!important;height:30px!important;min-width:30px!important;max-width:30px!important;flex:0 0 30px!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;position:relative!important;overflow:visible!important}.comment-item .comment-top .comment-author-link .comment-author-avatar>.realm-user-avatar{width:26px!important;height:26px!important;min-width:26px!important;max-width:26px!important;min-height:26px!important;max-height:26px!important;flex:0 0 26px!important;position:relative!important;display:block!important;margin:0!important;padding:0!important;transform:none!important;overflow:visible!important}.comment-item .comment-top .comment-author-link .comment-author-avatar>.realm-user-avatar>img,.comment-item .comment-top .comment-author-link .comment-author-avatar>.realm-user-avatar>.realm-user-avatar-fallback{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;object-fit:cover!important;border-radius:50%!important;margin:0!important}.comment-item .comment-top .comment-author-link .comment-author-avatar>.realm-user-avatar[style*=\\\"--frame-art\\\"]::after{inset:-17%!important;background-position:center!important;background-size:100% 100%!important}";document.head.append(commentAvatarAlignStyle);
}
installRealmLookStyles();
function toast(s){let e=$("#toast");e.textContent=s;e.classList.remove("hidden");clearTimeout(timer);timer=setTimeout(()=>e.classList.add("hidden"),3500)}function notice(s){$("#notice").textContent=s;$("#notice").classList.toggle("hidden",!s)}function errMsg(e){let m=e?.message||"Something went wrong.";if(/discount_percent/i.test(m))return"Discount support is not installed yet. Run script-discounts-migration.sql in Supabase SQL Editor.";if(/Invalid login credentials/i.test(m))return"Email or password is incorrect.";if(/Email not confirmed/i.test(m))return"Confirm your email using the link we sent.";if(/User already registered/i.test(m))return"That email already has an account. Log in instead.";if(/column .* does not exist|Could not find the .* column/i.test(m))return"Script image/price fields are not set up yet. Run script-image-upload-migration.sql and script-price-migration.sql in Supabase SQL Editor.";if(/Bucket not found|bucket.*not found|storage.objects/i.test(m))return"Image storage is not set up yet. Run script-image-upload-migration.sql in Supabase SQL Editor.";if(/row-level security|permission denied/i.test(m))return"Database permissions missing. Run script-image-upload-migration.sql in Supabase SQL Editor, then retry.";if(/Failed to fetch|NetworkError/i.test(m))return"Cannot reach Supabase. Check the project URL, public key and internet.";if(/relation .* does not exist|Could not find the table/i.test(m))return"Database table missing. Run supabase-setup.sql in Supabase SQL Editor.";return m}
function open(id){$("#"+id).classList.remove("hidden");document.body.style.overflow="hidden"}function close(id){if(id==="settings-modal"&&location.pathname.split("/").pop()==="settings.html"){let returnTo="index.html";try{const saved=sessionStorage.getItem("dyserrealm-settings-return-url");if(saved&&saved.startsWith("/")&&!saved.startsWith("//"))returnTo=saved;sessionStorage.removeItem("dyserrealm-settings-return-url");sessionStorage.removeItem("dyserrealm-settings-return")}catch(e){}location.replace(returnTo);return}const target=$("#"+id);if(target)target.classList.add("hidden");if(document.querySelectorAll(".modal:not(.hidden)").length===0)document.body.style.overflow=""}function requireUser(){if(user)return true;setMode("signup");open("auth-modal");toast("Log in or create an account to continue.");return false}
function setMode(m){mode=m;let up=m==="signup";$("#auth-form").setAttribute("autocomplete","on");$("#auth-password").setAttribute("autocomplete",up?"new-password":"current-password");$("#auth-username").setAttribute("autocomplete","username");$("#login-identity").setAttribute("autocomplete","username");$("#auth-title").textContent=up?"JOIN THE REALM.":"WELCOME BACK.";$("#auth-subtitle").textContent=up?"Create an account to publish and save.":"Enter your username or email and password.";$("#name-label").classList.toggle("hidden",!up);$("#auth-name").required=up;$("#username-label").classList.toggle("hidden",!up);$("#auth-username").required=up;$("#login-identity-label").classList.toggle("hidden",up);$("#login-identity").required=!up;$("#login-identity").value="";$("#auth-email-label").classList.toggle("hidden",!up);$("#auth-email").required=up;$("#roblox-label").classList.toggle("hidden",!up);$("#auth-roblox").required=false;$("#auth-message").textContent="";$("#auth-submit").textContent=up?"CREATE ACCOUNT ↗":"LOG IN ↗";$("#auth-switch").textContent=up?"LOG IN":"CREATE ACCOUNT";$("#switch-copy").textContent=up?"Already connected?":"New to the realm?"}
async function lookupRobloxAvatar(username,userId,token,label){try{const r=await fetch("https://users.roblox.com/v1/usernames/users",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({usernames:[username],excludeBannedUsers:true})});if(!r.ok)throw new Error("Roblox lookup failed");const j=await r.json(),profile=j.data?.[0];if(!profile?.id)return;const t=await fetch("https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds="+encodeURIComponent(profile.id)+"&size=150x150&format=Png&isCircular=true");if(!t.ok)throw new Error("Roblox avatar unavailable");const thumbs=await t.json(),url=thumbs.data?.[0]?.imageUrl;if(!url||token!==avatarLookupToken||user?.id!==userId)return;const img=label.querySelector(".roblox-avatar");if(!img)return;img.onload=()=>{if(token===avatarLookupToken&&user?.id===userId){img.classList.add("loaded");const fallback=label.querySelector(".roblox-avatar-fallback");if(fallback)fallback.classList.add("hidden")}};img.onerror=()=>{};img.src=url}catch(e){/* Keep the profile initials visible if Roblox is unavailable. */}}
let headerNameLookupToken=0;function header(u){const previousId=user?.id||null,nextId=u?.id||null,identityChanged=previousId!==nextId;if(identityChanged){headerAvatarLookupToken++;document.documentElement.classList.remove("avatar-session-ready");const profile=$("#header-profile"),fallback=$("#header-avatar-fallback"),img=$("#header-avatar-image");if(profile){profile.classList.add("hidden");profile.classList.remove("avatar-ready","frame-lime","frame-violet","frame-gold","frame-cyber","frame-crystal","frame-flame","frame-ice","frame-rose","avatar-neon","avatar-ghost","avatar-dragon","avatar-star","avatar-circuit","avatar-ember","avatar-void","avatar-frost","avatar-orbit","avatar-pixel","avatar-comet","avatar-crown","avatar-fox")}if(fallback){fallback.textContent=(name(u).trim()[0]||"R").toUpperCase();fallback.hidden=false}if(img){img.onload=null;img.onerror=null;img.hidden=true;img.removeAttribute("src")}}user=u;$("#settings-open").classList.toggle("hidden",!u);const label=$("#user-label");label.replaceChildren();if(u)label.textContent=name(u);$("#login-open").classList.toggle("hidden",!!u);$("#signup-open").classList.toggle("hidden",!!u);$("#logout-button").classList.toggle("hidden",!u);const lookup=++headerNameLookupToken;if(u?.id&&db){db.from("realm_profiles").select("display_name").eq("user_id",u.id).maybeSingle().then(({data,error})=>{if(error||lookup!==headerNameLookupToken||user?.id!==u.id||!data?.display_name)return;const savedName=String(data.display_name).trim();if(!savedName)return;user={...user,user_metadata:{...(user.user_metadata||{}),display_name:savedName}};if(label.isConnected)label.textContent=savedName}).catch(()=>{})}}
let headerAvatarLookupToken=0;
async function loadHeaderAvatar(u){
 if(!u?.id||!db)return;
 const token=++headerAvatarLookupToken,userId=u.id;
 const profile=$("#header-profile"),img=$("#header-avatar-image"),fallback=$("#header-avatar-fallback");
 // Paint the last confirmed avatar synchronously before waiting for Supabase.
 try{const cached=localStorage.getItem("dyserrealm-avatar-cache:"+userId);if(cached&&img){img.onload=null;img.onerror=null;img.src=cached;img.hidden=false;if(fallback)fallback.hidden=true;if(profile){profile.classList.remove("hidden");profile.classList.add("avatar-ready")}document.documentElement.classList.add("avatar-session-ready")}}catch{}
 // Keep the avatar container hidden until the final choice is resolved and, for photos, decoded.
  // Keep the currently displayed avatar visible during token refreshes and repeated auth events.
  const alreadyReady=!!profile?.classList.contains("avatar-ready");
  const reveal=()=>{
   if(token!==headerAvatarLookupToken||user?.id!==userId)return;
   if(profile){profile.classList.remove("hidden");profile.classList.add("avatar-ready")}
   document.documentElement.classList.add("avatar-session-ready");
  };
  const showInitial=()=>{
   if(token!==headerAvatarLookupToken||user?.id!==userId)return;
   // If an avatar is already visible, keep it instead of replacing it during a failed refresh.
   if(!profile?.classList.contains("avatar-ready")){
    if(img){img.onload=null;img.onerror=null;img.hidden=true;img.removeAttribute("src")}
    if(fallback){fallback.textContent=(name(u).trim()[0]||"R").toUpperCase();fallback.hidden=false}
   }
   reveal();
  };
  if(!alreadyReady&&profile)profile.classList.add("hidden");
  if(!alreadyReady&&img){img.onload=null;img.onerror=null;img.hidden=true;img.removeAttribute("src")}
  if(!alreadyReady&&fallback){fallback.textContent=(name(u).trim()[0]||"R").toUpperCase();fallback.hidden=false}
 // Show the account avatar slot immediately with initials; replace it with the saved image when ready.
 reveal();
 try{
  const [profileResult,loadoutResult,catalogResult]=await Promise.all([
   db.from("realm_profiles").select("avatar_url").eq("user_id",userId).maybeSingle(),
   db.from("realm_cosmetic_loadouts").select("avatar_cosmetic_id,frame_cosmetic_id,effect_cosmetic_id").eq("user_id",userId).maybeSingle(),
   db.from("realm_cosmetics").select("id,category,symbol,style_key,image_url").eq("active",true).in("category",["avatar","frame","effect"])
  ]);
  if(token!==headerAvatarLookupToken||user?.id!==userId)return;
  if(profileResult.error||loadoutResult.error||catalogResult.error){showInitial();return}
  const savedPhoto=profileResult.data?.avatar_url||u.user_metadata?.avatar_url||"";
  const loadout=loadoutResult.data||{},catalog=catalogResult.data||[];
  try{if(savedPhoto&&(!loadout.avatar_cosmetic_id||catalog.find(x=>x.id===loadout.avatar_cosmetic_id)?.id==="avatar-uploaded"))localStorage.setItem("dyserrealm-avatar-cache:"+userId,savedPhoto);else localStorage.removeItem("dyserrealm-avatar-cache:"+userId)}catch{}
  const avatarItem=catalog.find(x=>x.id===loadout.avatar_cosmetic_id);
  const frameItem=catalog.find(x=>x.id===loadout.frame_cosmetic_id);
  const effectItem=catalog.find(x=>x.id===loadout.effect_cosmetic_id);
  const current={...u,user_metadata:{...(u.user_metadata||{}),avatar_url:savedPhoto}};
  user=current;
  if(profile){
   profile.classList.remove("frame-lime","frame-violet","frame-gold","frame-cyber","frame-crystal","frame-flame","frame-ice","frame-rose","avatar-neon","avatar-ghost","avatar-dragon","avatar-star","avatar-circuit","avatar-ember","avatar-void","avatar-frost","avatar-orbit","avatar-pixel","avatar-comet","avatar-crown","avatar-fox","effect-neon","effect-stardust","effect-electric","effect-flame","effect-frost","effect-void","effect-hearts","effect-matrix","effect-rainbow","effect-golden");
   const frameClass=realmLookClass(frameItem),avatarClass=realmLookClass(avatarItem);
   if(frameClass)profile.classList.add(frameClass);
   if(frameItem?.image_url)profile.style.setProperty("--frame-art",'url("'+frameItem.image_url.replace(/"/g,"%22")+'")');else profile.style.removeProperty("--frame-art");
   if(avatarClass)profile.classList.add(avatarClass);
   const effectClass=realmLookClass(effectItem);if(effectClass)profile.classList.add(effectClass);let effectLayer=profile.querySelector(".realm-avatar-effect-layer");if(!effectLayer){effectLayer=document.createElement("i");effectLayer.className="realm-avatar-effect-layer";effectLayer.setAttribute("aria-hidden","true");profile.append(effectLayer)}effectLayer.className="realm-avatar-effect-layer "+effectClass;
  }
  if(avatarItem&&avatarItem.id!=="avatar-uploaded"){
    if(avatarItem.image_url){
     const preloader=new Image();
     preloader.onload=()=>{
      if(token!==headerAvatarLookupToken||user?.id!==userId)return;
      if(img){img.onload=null;img.onerror=null;img.src=avatarItem.image_url;img.hidden=false}
      if(fallback)fallback.hidden=true;
      reveal();
     };
     preloader.onerror=()=>{if(fallback){fallback.textContent=avatarItem.symbol||"✦";fallback.hidden=false}reveal()};
     preloader.src=avatarItem.image_url;
     if(preloader.complete&&preloader.naturalWidth>0)preloader.onload();
     return;
    }
    if(fallback){fallback.textContent=avatarItem.symbol||"✦";fallback.hidden=false}
    reveal();
    return;
   }
  if(savedPhoto&&(!loadout.avatar_cosmetic_id||avatarItem?.id==="avatar-uploaded")){
   const preloader=new Image();
   preloader.onload=()=>{
    if(token!==headerAvatarLookupToken||user?.id!==userId)return;
    if(img){img.onload=null;img.onerror=null;img.src=savedPhoto;img.hidden=false}
    if(fallback)fallback.hidden=true;
    reveal();
   };
   preloader.onerror=showInitial;
   preloader.src=savedPhoto;
   if(preloader.complete&&preloader.naturalWidth>0)preloader.onload();
   return;
  }
  showInitial();
 }catch(e){showInitial()}
}
function postCard(p){let n=p.author_name||"Realm member",body=p.body||"";return '<article class="post-card"><div class="post-meta"><span class="category-tag">'+esc(p.category)+'</span><span class="post-date">'+esc(date(p.created_at))+'</span></div><h3>'+esc(p.title)+'</h3><p class="post-excerpt">'+esc(body.length>210?body.slice(0,210).trimEnd()+"…":body)+'</p><div class="post-footer"><span class="author">'+realmAvatarMarkup(p.author_id,n,p.author_avatar_url)+'<span class="post-author-name">'+esc(n)+'</span></span><span class="post-footer-actions"><span class="read-label">TRANSMISSION ↗</span>'+(siteRole==="creator"?'<button type="button" class="mini-btn post-delete-btn" data-delete-post="'+esc(p.id)+'">DELETE</button>':"")+'</span></div></article>'}
async function deletePost(id){if(siteRole!=="creator"){toast("Creator permission required.");return}if(!confirm("Delete this post permanently?"))return;try{const{data:sessionData,error:sessionError}=await db.auth.getSession();if(sessionError)throw sessionError;const accessToken=sessionData.session?.access_token;if(!accessToken)throw new Error("Your session expired. Log in again.");const response=await fetch(SUPABASE_URL+"/functions/v1/manage-post",{method:"POST",headers:{"Content-Type":"application/json","apikey":KEY,"Authorization":"Bearer "+accessToken},body:JSON.stringify({operation:"delete",post_id:Number(id)})});const payload=await response.json().catch(()=>({}));if(!response.ok||!payload.success)throw new Error(payload.error||"The server could not delete this post.");toast("Post deleted.");await loadPosts()}catch(error){toast(error.message||"Could not delete post.")}}
async function loadPosts(){let g=$("#posts-grid");g.innerHTML='<p class="loading">CONNECTING TO NETWORK...</p>';let q=db.from("posts").select("id,title,body,category,author_id,author_name,created_at").order("created_at",{ascending:false}).limit(60);if(postsFilter!=="All")q=q.eq("category",postsFilter);let{data,error}=await q;if(error){g.innerHTML="";notice(errMsg(error));$("#empty-state").classList.add("hidden");return}const rows=data||[],ids=[...new Set(rows.map(p=>p.author_id).filter(Boolean))],profiles={};if(ids.length){const r=await db.from("realm_profiles").select("user_id,display_name,roblox_username,avatar_url").in("user_id",ids);if(!r.error)(r.data||[]).forEach(p=>profiles[p.user_id]=p)}await loadRealmLooks(ids);rows.forEach(p=>{const profile=profiles[p.author_id];p.author_name=profile?.display_name||profile?.roblox_username||(p.author_name&&p.author_name!=="Realm member"?p.author_name:"Realm member");p.author_avatar_url=profile?.avatar_url||""});notice("");g.innerHTML=rows.map(postCard).join("");$("#empty-state").classList.toggle("hidden",!!rows.length)}
function scriptMedia(s){return Array.isArray(s?.images)?s.images.filter(x=>x&&typeof x.url==="string"&&x.url.startsWith("https://")&&!x._displayPrice):[]}function scriptImages(s){return scriptMedia(s).filter(x=>x.media_type!=="video"&&!/\.(mp4|webm|mov)(?:\?|$)/i.test(x.url))}function scriptVideos(s){return scriptMedia(s).filter(x=>x.media_type==="video"||/\.(mp4|webm|mov)(?:\?|$)/i.test(x.url))}
function displayPriceData(s){const meta=Array.isArray(s?.images)?s.images.find(x=>x&&x._displayPrice)?._displayPrice:null;const amount=s?.price??meta?.amount??0,currency=s?.price_currency||meta?.currency||"Robux";return{amount:Number(amount)||0,currency}}
function discountPercent(s){const value=Math.round(Number(s?.discount_percent)||0);return Number.isFinite(value)?Math.max(0,Math.min(90,value)):0}
function formatAmount(amount,currency){if(!Number.isFinite(amount)||amount<=0)return"FREE";if(currency==="Robux")return"R$ "+Math.round(amount).toLocaleString("en-US");if(currency==="USD")return new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(amount);if(currency==="EUR")return new Intl.NumberFormat("en-IE",{style:"currency",currency:"EUR"}).format(amount);return amount.toFixed(2)+" "+currency}
function formatPrice(s){const d=displayPriceData(s),discount=discountPercent(s);return formatAmount(d.amount*(1-discount/100),d.currency)}
function formatOriginalPrice(s){const d=displayPriceData(s);return formatAmount(d.amount,d.currency)}
function isMissingSchemaColumns(error){const m=String(error?.message||error||"");return /column .* does not exist|could not find (?:the )?.*column|schema cache.*column|price_currency|images.*column|discount_percent/i.test(m)}
function isMissingSchemaColumns(error){const m=String(error?.message||error||"");return /column .* does not exist|could not find (?:the )?.*column|schema cache.*column|price_currency|images.*column/i.test(m)}
function displayPriceData(s){const meta=Array.isArray(s?.images)?s.images.find(x=>x&&x._displayPrice)?._displayPrice:null;const amount=s?.price??meta?.amount??0,currency=s?.price_currency||meta?.currency||"Robux";return{amount:Number(amount)||0,currency}}
function formatPrice(s){const d=displayPriceData(s),discount=discountPercent(s);return formatAmount(d.amount*(1-discount/100),d.currency)}
function scriptCard(s){let is=saved.has(s.id),pics=scriptImages(s),vids=scriptVideos(s),discount=discountPercent(s),base=displayPriceData(s),copyBadge='<span class="script-copy-badge" title="Unique players who copied this script"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M5 17v3h14v-3"/></svg><span>'+Number(s.copy_count||0)+'</span></span>',photo=pics.length?'<div class="script-card-image"><img src="'+esc(pics[0].url)+'" alt="'+esc(s.title+" screenshot")+'" loading="lazy">'+(pics.length+vids.length>1?'<span class="image-count">+'+(pics.length+vids.length-1)+' media</span>':"")+copyBadge+"</div>":vids.length?'<div class="script-card-image"><video src="'+esc(vids[0].url)+'" muted playsinline controls preload="metadata" aria-label="'+esc(s.title+" video preview")+'"></video>'+copyBadge+"</div>":"";let price=discount>0&&base.amount>0?'<span class="script-price-old">'+esc(formatOriginalPrice(s))+'</span><span class="discount-badge">-'+discount+'%</span>':"";let art=realmBackgroundImage(s.author_id),cardStyle=realmScriptCardClass(s.author_id),artStyle=art?' style="background-image:linear-gradient(180deg,#100b19a8,#100b19ed),url(&quot;'+esc(art)+'&quot;);background-size:cover;background-position:center"':"";return '<article class="script-card'+(art?' has-profile-art':'')+(cardStyle?' '+cardStyle:'')+'"'+artStyle+'>'+photo+'<div class="script-card-content"><div class="script-meta"><span class="category-tag">'+esc(s.category)+'</span><span class="post-date">'+esc(date(s.created_at))+'</span></div><div class="script-card-pricing">'+price+'<div class="script-price '+(Number(s.price||0)===0?'is-free':'')+'">'+esc(formatPrice(s))+'</div></div><h3>'+esc(s.title)+'</h3><p class="script-description">'+esc((s.description||"").slice(0,180))+'</p><span class="script-code-badge">⌘ CODE FILE</span>'+(!pics.length&&!vids.length?copyBadge.replace('script-copy-badge','script-copy-badge script-copy-badge-inline'):"")+'<div class="script-footer"><span class="script-author-look">'+realmAvatarMarkup(s.author_id,s.author_name,s.author_avatar_url)+'<span>'+esc(s.author_name||"Realm member")+'</span></span><div class="script-actions"><button class="mini-btn" data-view="'+s.id+'">OPEN ↗</button><button class="mini-btn '+(is?"saved":"")+'" data-save="'+s.id+'">'+(is?"★ SAVED":"☆ SAVE")+'</button>'+(s.author_id===user?.id?'<button class="mini-btn delete-script-btn" data-delete-script="'+s.id+'" title="Delete your script">DELETE</button>':"")+'</div></div></div></article>'}
/* SCRIPT CARD CURSOR TILT — precise, smooth spring tracking */
(function installScriptCardTilt(){
 if(window.__dyserScriptCardTiltInstalled)return;
 window.__dyserScriptCardTiltInstalled=true;
 let activeCard=null,frame=0;
 let currentX=0,currentY=0,currentLift=0,currentScale=1;
 let targetX=0,targetY=0,targetLift=0,targetScale=1;
 const ease=0.24;
 function locate(x,y){
  const hit=document.elementFromPoint(x,y);
  return hit?.closest?.(".script-card")||null;
 }
 function setTarget(card,x,y){
  if(!card)return;
  const rect=card.getBoundingClientRect();
  if(rect.width<2||rect.height<2)return;
  const px=Math.max(0,Math.min(1,(x-rect.left)/rect.width));
  const py=Math.max(0,Math.min(1,(y-rect.top)/rect.height));
  targetY=(px-.5)*24;
  targetX=(.5-py)*18;
  targetLift=-5;
  targetScale=1.018;
 }
 function resetTarget(){
  targetX=0;targetY=0;targetLift=0;targetScale=1;
 }
 function animate(){
  frame=0;
  currentX+=(targetX-currentX)*ease;
  currentY+=(targetY-currentY)*ease;
  currentLift+=(targetLift-currentLift)*ease;
  currentScale+=(targetScale-currentScale)*ease;
  if(activeCard){
   activeCard.style.setProperty("will-change","transform");
   activeCard.style.setProperty("transform","perspective(1000px) rotateX("+currentX.toFixed(3)+"deg) rotateY("+currentY.toFixed(3)+"deg) translateY("+currentLift.toFixed(3)+"px) scale("+currentScale.toFixed(4)+")","important");
  }
  const settled=Math.abs(targetX-currentX)<.015&&Math.abs(targetY-currentY)<.015&&Math.abs(targetLift-currentLift)<.02&&Math.abs(targetScale-currentScale)<.0002;
  if(!settled){frame=requestAnimationFrame(animate);return}
  currentX=targetX;currentY=targetY;currentLift=targetLift;currentScale=targetScale;
  if(activeCard&&targetX===0&&targetY===0&&targetLift===0&&targetScale===1){
   activeCard.style.removeProperty("transform");
   activeCard.style.removeProperty("will-change");
   activeCard=null;
  }
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(animate)}
 function leaveCard(){
  resetTarget();
  schedule();
 }
 document.addEventListener("pointermove",function(event){
  if(event.pointerType!=="mouse")return;
  const card=locate(event.clientX,event.clientY);
  if(!card){
   if(activeCard)leaveCard();
   return;
  }
  if(activeCard!==card){
   if(activeCard)activeCard.style.removeProperty("transform");
   activeCard=card;
   currentX=0;currentY=0;currentLift=0;currentScale=1;
  }
  setTarget(card,event.clientX,event.clientY);
  schedule();
 },{passive:true,capture:true});
 document.addEventListener("pointerout",function(event){
  if(!activeCard)return;
  const next=event.relatedTarget?.closest?.(".script-card")||null;
  if(next!==activeCard)leaveCard();
 },{passive:true,capture:true});
 document.addEventListener("pointercancel",leaveCard,{passive:true});
 window.addEventListener("blur",leaveCard);
})();async function loadSaved(){saved=new Set();if(!user)return;let{data,error}=await db.from("script_favorites").select("script_id").eq("user_id",user.id);if(!error)(data||[]).forEach(x=>saved.add(Number(x.script_id)))}
async function loadScripts(){
 const queries=[
  "id,title,description,category,author_id,author_name,roblox_username,images,price,price_currency,discount_percent,copy_count,created_at",
  "id,title,description,category,author_id,author_name,roblox_username,images,price,price_currency,discount_percent,created_at",
  "id,title,description,category,author_id,author_name,roblox_username,images,created_at",
  "id,title,description,category,author_id,author_name,created_at",
  "id,title,description,category,author_id,created_at",
  "id,title,description,category,created_at"
 ];
 let result;
 for(const columns of queries){
  result=await db.from("scripts").select(columns).order("created_at",{ascending:false}).limit(100);
  if(!result.error)break;
  if(!isMissingSchemaColumns(result.error))break;
 }
 const{data,error}=result;
 if(error){$("#scripts-grid").innerHTML="";$("#scripts-empty").classList.remove("hidden");notice(errMsg(error));return}
 const rows=data||[],ids=[...new Set(rows.map(s=>s.author_id).filter(Boolean))],profiles={};if(ids.length){const r=await db.from("realm_profiles").select("user_id,display_name,roblox_username,avatar_url").in("user_id",ids);if(!r.error)(r.data||[]).forEach(p=>profiles[p.user_id]=p)}await loadRealmLooks(ids);
 scripts=rows.map(s=>({...s,author_avatar_url:profiles[s.author_id]?.avatar_url||"",author_name:profiles[s.author_id]?.display_name||s.roblox_username||profiles[s.author_id]?.roblox_username||(s.author_name&&s.author_name!=="Realm member"?s.author_name:"Realm member"),roblox_username:s.roblox_username||profiles[s.author_id]?.roblox_username||"",images:Array.isArray(s.images)?s.images:[],price:Number(s.price||0),price_currency:s.price_currency||"Robux",discount_percent:Number(s.discount_percent||0),copy_count:Number(s.copy_count||0),code:""}));
 renderScripts()
}
const SCRIPT_PAGE_SIZE=12;let scriptPage=1;let committedScriptSearch=null;let selectedScriptSuggestionId=null;let scriptSearchRenderTimer=0;
const SCRIPT_SEARCH_GROUPS=[
 ["name","names","username","usernames","nickname","nick","displayname","playername","имя","имени","ник","никнейм","юзернейм","отображение","отображать","отображает","показывает","показать","выводит","вывести","вывод","над головой","display","displays","displaying","show","shows"],
 ["avatar","аватар","аватарка","иконка","иконки","profile picture"],
 ["health","хп","здоровье","жизни","hp"],
 ["speed","скорость","быстрота"],
 ["fly","flight","летать","полёт","полета"],
 ["aim","aimbot","прицел","наводка"],
 ["esp","wallhack","сквозь стены","видеть игроков"],
 ["teleport","телепорт","телепортация"],
 ["admin","админ","администратор","команды"]
];
const SCRIPT_SEARCH_STOP=new Set(["a","an","the","for","to","my","me","script","scripts","that","which","with","and","is","are","of","on","in","с","для","мой","моя","мое","мои","это","который","которая","которое","которые","мне","чтобы","и","в","на","скрипт","скрипты","скрипта","скриптом","скрипте","когда","если","могу","может","нужно","над","покажи","сделай"]);
function scriptSearchNormalize(v){return String(v||"").toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim()}
function scriptSearchScore(s,query){
 const normalize=scriptSearchNormalize;
 const text=normalize([s.title,s.author_name].join(" "));
 const words=normalize(query).split(/\s+/).filter(w=>w&&!SCRIPT_SEARCH_STOP.has(w));
 if(!words.length)return 1;
 const concepts=[];
 for(const word of words){
  const group=SCRIPT_SEARCH_GROUPS.find(g=>g.some(x=>normalize(x)===word));
  const alternatives=(group||[word]).map(normalize);
  const key=group?group[0]:word;
  if(!concepts.some(c=>c.key===key))concepts.push({key,alternatives});
 }
 let matched=0;
 for(const concept of concepts){
  const found=concept.alternatives.some(term=>text.includes(term))||
   concept.alternatives.some(term=>term.length>=4&&text.split(/\s+/).some(t=>t.startsWith(term)||term.startsWith(t)));
  if(found)matched++;
 }
 return concepts.length?matched/concepts.length:1;
}
function renderScriptSearchSuggestions(query){
 const box=$("#script-search-suggestions");
 if(!box)return;
 const q=String(query||"").trim();
 if(!q||committedScriptSearch!==null){box.classList.add("hidden");box.innerHTML="";return}
 const base=scripts.filter(s=>scriptFilter==="All"||(scriptFilter==="Saved"?saved.has(s.id):scriptFilter==="Mine"?s.author_id===user?.id:s.category===scriptFilter));
 const matches=base.map(s=>({script:s,score:scriptSearchScore(s,q)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,6);
 if(!matches.length){box.innerHTML='<div class="script-search-no-results">NO SIMILAR SCRIPTS OR PUBLISHERS FOUND</div>';box.classList.remove("hidden");return}
 box.innerHTML=matches.map(({script:s})=>'<button type="button" class="script-search-suggestion" role="option" data-script-suggestion="'+esc(String(s.id))+'"><strong>'+esc(s.title||"Untitled script")+'</strong><small>BY '+esc(s.author_name||"Unknown player")+'</small></button>').join("");
 box.classList.remove("hidden");
}
function renderScripts(){
 const q=$("#script-search").value.trim();
 renderScriptSearchSuggestions(q);
 const activeQuery=committedScriptSearch;
 let filtered=scripts.filter(s=>scriptFilter==="All"||(scriptFilter==="Saved"?saved.has(s.id):scriptFilter==="Mine"?!!user&&String(s.author_id)===String(user.id):String(s.category||"").toLowerCase()===scriptFilter.toLowerCase()));
 if(selectedScriptSuggestionId!==null)filtered=filtered.filter(s=>String(s.id)===String(selectedScriptSuggestionId));
 if(q&&selectedScriptSuggestionId===null){
  if(activeQuery!==null){
   const exactQuery=scriptSearchNormalize(activeQuery);
   filtered=filtered.filter(s=>{
    const title=scriptSearchNormalize(s.title);
    const author=scriptSearchNormalize(s.author_name);
    return title.includes(exactQuery)||author.includes(exactQuery);
   });
  }else{
   const ranked=filtered.map(s=>({script:s,score:scriptSearchScore(s,q)}));
   filtered=ranked.filter(x=>x.score>0).sort((a,b)=>b.score-a.score).map(x=>x.script);
  }
 }
 const pages=Math.max(1,Math.ceil(filtered.length/SCRIPT_PAGE_SIZE));
 scriptPage=Math.min(Math.max(1,scriptPage),pages);
 const start=(scriptPage-1)*SCRIPT_PAGE_SIZE,list=filtered.slice(start,start+SCRIPT_PAGE_SIZE);
 $("#scripts-grid").innerHTML=list.map(scriptCard).join("");
 $("#script-result-count").textContent=filtered.length+" FILE"+(filtered.length===1?"":"S")+(q?(activeQuery===null?" · SIMILAR MATCHES":" · FILTERED"):"");
 $("#scripts-empty").classList.toggle("hidden",!!filtered.length);
 const nav=$("#scripts-pagination");
 if(nav){
  nav.innerHTML=pages>1?'<button type="button" class="mini-btn" data-script-page="'+(scriptPage-1)+'" '+(scriptPage===1?"disabled":"")+' aria-label="Previous page">←</button>'+Array.from({length:pages},(_,i)=>'<button type="button" class="mini-btn '+(scriptPage===i+1?"active":"")+'" data-script-page="'+(i+1)+'" aria-label="Page '+(i+1)+'">'+(i+1)+'</button>').join("")+'<button type="button" class="mini-btn" data-script-page="'+(scriptPage+1)+'" '+(scriptPage===pages?"disabled":"")+' aria-label="Next page">→</button><span class="pagination-info">PAGE '+scriptPage+' / '+pages+'</span>':"";
  nav.classList.toggle("hidden",pages<=1);
 }
}
async function loadCurrentSiteRole(){siteRole="user";if(!user||!db)return;try{const{data,error}=await db.from("site_roles").select("role").eq("user_id",user.id).maybeSingle();if(!error)siteRole=data?.role||"user"}catch{} }
async function refresh(){await loadCurrentSiteRole();const results=await Promise.allSettled([loadPosts(),loadSaved(),loadScripts()]);for(const result of results){if(result.status==="rejected")console.error("Dyserrealm page data loading failed:",result.reason)}if($("#community-games"))try{await loadCommunityGames()}catch(error){console.error("Community game data loading failed:",error);const status=$("#settings-game-picker-status");if(status){status.textContent="Community game data could not be loaded.";status.className="form-message error"}setFriendSearchStatus("Friend and community data could not be loaded.",true)}else if($("#settings-games-panel"))try{await loadCommunityGames()}catch(error){console.error("Favorite game data loading failed:",error);const status=$("#settings-game-picker-status");if(status){status.textContent="Favorite game data could not be loaded.";status.className="form-message error"}}else if($("#settings-friends-panel"))try{await loadFriendships()}catch(error){console.error("Friend list refresh failed:",error);setFriendSearchStatus("Friend list could not be loaded.",true)}}
async function showScript(id){
 let s=scripts.find(x=>Number(x.id)===Number(id));if(!s)return;
 activeScript=s;$("#detail-copy-count").textContent="COPIED BY "+Number(s.copy_count||0)+" PLAYERS";$("#detail-title").textContent=s.title;const detailDiscount=discountPercent(s),detailBase=displayPriceData(s);$("#detail-price").textContent=formatPrice(s);$("#detail-price").classList.toggle("is-free",Number(s.price||0)===0);$("#detail-price-old").textContent=detailDiscount>0&&detailBase.amount>0?formatOriginalPrice(s):"";$("#detail-price-old").classList.toggle("hidden",!(detailDiscount>0&&detailBase.amount>0));$("#detail-discount").textContent=detailDiscount>0&&detailBase.amount>0?"-"+detailDiscount+"%":"";$("#detail-discount").classList.toggle("hidden",!(detailDiscount>0&&detailBase.amount>0));
 $("#detail-description").textContent=(s.category||"Other")+" // by "+(s.author_name||"Realm member")+" — "+s.description;const detailAuthor=$("#detail-author");if(detailAuthor)detailAuthor.innerHTML=realmAvatarMarkup(s.author_id,s.author_name,s.author_avatar_url,"detail-author-avatar")+('<span>'+esc(s.author_name||"Realm member")+"</span>");
 $("#detail-images").innerHTML=scriptImages(s).map((p,i)=>'<a href="'+esc(p.url)+'" target="_blank" rel="noopener noreferrer"><img src="'+esc(p.url)+'" alt="'+esc(s.title+" image "+(i+1))+'" loading="lazy"></a>').join("")+scriptVideos(s).map((p,i)=>'<div class="media-video"><video src="'+esc(p.url)+'" controls playsinline preload="metadata" aria-label="'+esc(s.title+" video "+(i+1))+'"></video></div>').join("");
 $("#detail-code").textContent="LOADING SCRIPT CODE…";$("#detail-delete").classList.toggle("hidden",s.author_id!==user?.id);$("#detail-edit").classList.toggle("hidden",s.author_id!==user?.id);$("#comment-form").classList.toggle("hidden",!user);$("#comments-signin").classList.toggle("hidden",!!user);$("#comment-message").textContent="";$("#comment-body").value="";
 open("detail-modal");loadComments(s.id);
 const{data,error}=await db.from("scripts").select("code").eq("id",s.id).single();
 if(activeScript?.id!==s.id)return;
 if(error){$("#detail-code").textContent="Could not load script code. Close and try again.";notice(errMsg(error));return}
 s.code=data?.code||"";$("#detail-code").textContent=s.code||"";
}

function ensureCommentProfileCard(){
 let card=document.getElementById("comment-profile-popover");
 if(card)return card;
 if(!document.getElementById("comment-profile-popover-style")){
  const style=document.createElement("style");style.id="comment-profile-popover-style";
  style.textContent=".comment-author-link{appearance:none;border:0;padding:0;background:none;color:var(--green,#67f5cf);font:inherit;font-weight:700;cursor:pointer;text-align:left}.comment-author-link{display:inline-flex;align-items:center;gap:8px;min-width:0}.comment-author-avatar{width:25px;height:25px;flex:0 0 25px;border-radius:50%;overflow:hidden;display:grid;place-items:center;background:#a66bdb22;border:1px solid #b98bea88;color:#fff;font-size:11px;font-weight:700}.comment-author-avatar img{width:100%;height:100%;object-fit:cover}.comment-author-name{overflow-wrap:anywhere}.comment-author-link:hover{text-decoration:underline}.comment-profile-popover{position:fixed;z-index:10050;width:min(320px,calc(100vw - 28px));max-height:min(440px,calc(100vh - 28px));overflow:auto;padding:18px;border:1px solid #9a6bcb88;border-radius:13px;background:linear-gradient(145deg,#191323f5,#090811f7);box-shadow:0 18px 60px #000b;color:#f5efff;backdrop-filter:blur(16px)}.comment-profile-popover[hidden]{display:none}.comment-profile-head{display:flex;align-items:center;gap:12px;margin-bottom:14px}.comment-profile-avatar{width:42px;height:42px;flex:0 0 42px;border-radius:50%;overflow:hidden;display:grid;place-items:center;background:#a66bdb22;border:1px solid #b98bea;color:#fff;font-size:17px;font-weight:700}.comment-profile-avatar img{width:100%;height:100%;object-fit:cover}.comment-profile-avatar .realm-user-avatar{width:40px!important;height:40px!important}.comment-profile-name{font-size:17px;font-weight:700;overflow-wrap:anywhere}.comment-profile-roblox{font:10px var(--mono,monospace);color:var(--green,#67f5cf);overflow-wrap:anywhere;margin-top:3px}.comment-profile-section{border-top:1px solid #ffffff19;padding:10px 0 0;margin-top:10px}.comment-profile-label{font:9px var(--mono,monospace);letter-spacing:1px;color:#b9a8cc;margin-bottom:5px}.comment-profile-value{font-size:12px;line-height:1.55;white-space:pre-wrap;overflow-wrap:anywhere}.comment-profile-link{display:inline-block;margin-top:12px;color:#d5b2ff;font:10px var(--mono,monospace);text-decoration:none}.comment-profile-link:hover{text-decoration:underline}";
  document.head.append(style);
 }
 card=document.createElement("aside");card.id="comment-profile-popover";card.className="comment-profile-popover";card.hidden=true;card.setAttribute("role","dialog");card.setAttribute("aria-label","Player profile");document.body.append(card);
 document.addEventListener("click",e=>{if(!card.hidden&&!card.contains(e.target)&&!e.target.closest("[data-comment-user]"))card.hidden=true});
 document.addEventListener("keydown",e=>{if(e.key==="Escape")card.hidden=true});
 return card;
}
function positionCommentProfileCard(card,anchor){
 const rect=anchor.getBoundingClientRect(),width=Math.min(320,window.innerWidth-28);
 let left=Math.max(14,Math.min(rect.left,window.innerWidth-width-14));
 let top=rect.bottom+8;
 card.style.width=width+"px";card.style.left=left+"px";card.style.top="0px";card.hidden=false;
 const height=card.getBoundingClientRect().height;
 if(top+height>window.innerHeight-14)top=Math.max(14,rect.top-height-8);
 card.style.top=top+"px";
}
async function showCommentProfile(userId,anchor){
 if(!userId||!db)return;
 const card=ensureCommentProfileCard();card.innerHTML='<div class="comment-profile-value">LOADING PLAYER PROFILE…</div>';positionCommentProfileCard(card,anchor);
 let profile=commentProfileCache.get(userId);
 if(!profile){
  const{data,error}=await db.from("realm_profiles").select("user_id,display_name,roblox_username,favorite_game,games,bio,avatar_url,created_at").eq("user_id",userId).maybeSingle();
  if(error){card.innerHTML='<div class="comment-profile-value">PLAYER PROFILE IS UNAVAILABLE.</div>';return}
  profile=data||null;if(profile)commentProfileCache.set(userId,profile);
 }
 if(!profile){card.innerHTML='<div class="comment-profile-value">NO PUBLIC PROFILE FOUND.</div>';return}
 await loadRealmLooks([userId]);const display=profile.display_name||"Realm member",avatar=String(profile.avatar_url||""),bg=realmBackgroundClass(userId);
 const avatarHtml=realmAvatarMarkup(userId,display,avatar),art=realmBackgroundImage(userId);
 const section=(label,value)=>'<div class="comment-profile-section"><div class="comment-profile-label">'+label+'</div><div class="comment-profile-value">'+esc(value||"Not added yet")+'</div></div>';
 card.className="comment-profile-popover "+bg+(art?" has-art-background":"");card.style.backgroundImage=art?'linear-gradient(180deg,#100b19b8,#100b19e8),url("'+esc(art)+'")':"";card.style.backgroundSize=art?"cover":"";card.style.backgroundPosition="center";const createdDate=profile.created_at?new Date(profile.created_at).toLocaleDateString("en-US",{year:"numeric",month:"long",day:"numeric"}):"Date unavailable";
 card.innerHTML='<div class="comment-profile-head"><div class="comment-profile-avatar">'+avatarHtml+'</div><div><div class="comment-profile-name">'+esc(display)+'</div><div class="comment-profile-roblox">'+(profile.roblox_username?'ROBLOX / @'+esc(profile.roblox_username):'ROBLOX USERNAME NOT SET')+'</div></div></div>'+'<div class="comment-profile-section comment-profile-created"><div class="comment-profile-label">ACCOUNT CREATED</div><div class="comment-profile-value">'+esc(createdDate)+'</div></div>'+section("ABOUT",profile.bio)+section("FAVOURITE GAME",profile.favorite_game)+section("GAMES I PLAY",profile.games);
 positionCommentProfileCard(card,anchor);
}
async function loadComments(scriptId){
 const list=$("#comments-list");list.innerHTML='<p class="loading">LOADING COMMENTS…</p>';
 const{data,error}=await db.from("script_comments").select("id,script_id,user_id,author_name,body,created_at").eq("script_id",scriptId).order("created_at",{ascending:true}).limit(100);
 if(error){list.innerHTML='<p class="comment-error">Comments are not configured yet. The site owner needs to run <code>script-comments-settings.sql</code> in Supabase SQL Editor.</p>';return}
 if(!data?.length){list.innerHTML='<p class="comments-empty">NO COMMENTS YET — START THE CONVERSATION.</p>';return}
 const ids=[...new Set(data.map(c=>c.user_id).filter(Boolean))];let profilesById={};
 if(ids.length){const result=await db.from("realm_profiles").select("user_id,display_name,avatar_url").in("user_id",ids);if(!result.error)(result.data||[]).forEach(p=>{profilesById[p.user_id]=p})}await loadRealmLooks(ids);
 list.innerHTML=data.map(c=>{const profile=profilesById[c.user_id],author=profile?.display_name||c.author_name||"Realm member",avatarHtml=realmAvatarMarkup(c.user_id,author,profile?.avatar_url||"");return '<article class="comment-item"><div class="comment-top"><button type="button" class="comment-author-link" data-comment-user="'+esc(c.user_id)+'"><span class="comment-author-avatar">'+avatarHtml+'</span><span class="comment-author-name">'+esc(author)+'</span></button><time>'+esc(date(c.created_at))+'</time>'+(user&&c.user_id===user.id?'<button type="button" class="mini-btn comment-edit" data-edit-comment="'+esc(c.id)+'">EDIT</button><button type="button" class="mini-btn comment-delete" data-delete-comment="'+esc(c.id)+'">DELETE</button>':"")+"</div><p>"+esc(c.body)+"</p></article>"}).join("");
}
function renderSettingsAvatar(){const preview=$("#settings-avatar-preview");if(!preview)return;preview.replaceChildren();if(profileAvatarData){const img=document.createElement("img");img.src=profileAvatarData;img.alt="Profile avatar preview";preview.append(img)}else{const fallback=document.createElement("span");fallback.textContent=(($("#settings-profile-display-name")?.value||name()).trim()[0]||"R").toUpperCase();preview.append(fallback)}}
async function prepareAvatar(file){
 if(!file)throw new Error("Choose an image first.");
 if(file.size>10*1024*1024)throw new Error("Image must be 10 MB or smaller.");
 const allowed=["image/png","image/jpeg","image/webp","image/gif"];
 if(!allowed.includes(file.type))throw new Error("Choose a PNG, JPG, WEBP or GIF image.");
 // Preserve animated GIFs. Static formats are centered and resized to a square JPEG thumbnail.
 if(file.type==="image/gif"){
  const header=new Uint8Array(await file.slice(0,6).arrayBuffer());
  if(String.fromCharCode(...header)!=="GIF87a"&&String.fromCharCode(...header)!=="GIF89a")throw new Error("This GIF file is invalid.");
  return {blob:file,extension:"gif",contentType:"image/gif",animated:true};
 }
 const img=new Image(),url=URL.createObjectURL(file);
 try{
  await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=()=>reject(new Error("Could not read this image."));img.src=url});
  if(!img.naturalWidth||!img.naturalHeight||img.naturalWidth>12000||img.naturalHeight>12000)throw new Error("Image dimensions are invalid or too large.");
  const size=512,canvas=document.createElement("canvas");canvas.width=size;canvas.height=size;
  const ctx=canvas.getContext("2d");if(!ctx)throw new Error("Could not process this image.");
  const side=Math.min(img.naturalWidth,img.naturalHeight),sx=(img.naturalWidth-side)/2,sy=(img.naturalHeight-side)/2;
  ctx.drawImage(img,sx,sy,side,side,0,0,size,size);
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/jpeg",.88));
  if(!blob)throw new Error("Could not create the avatar thumbnail.");
  return {blob,extension:"jpg",contentType:"image/jpeg",animated:false};
 }finally{URL.revokeObjectURL(url)}
}

async function saveProfileOnServer(profile){
 const{data:sessionData,error:sessionError}=await db.auth.getSession();
 if(sessionError)throw sessionError;
 const accessToken=sessionData.session?.access_token;
 if(!accessToken)throw new Error("Your session expired. Log in again.");
 const response=await fetch(SUPABASE_URL+"/functions/v1/save-profile",{
  method:"POST",
  headers:{"Content-Type":"application/json","apikey":KEY,"Authorization":"Bearer "+accessToken},
  body:JSON.stringify(profile)
 });
 const payload=await response.json().catch(()=>({}));
 if(!response.ok||!payload.success||!payload.profile)throw new Error(payload.error||"The server could not save your profile.");
 return payload;
}
function homeGameNames(profile){
 const values=[profile?.favorite_game,...String(profile?.games||"").split(",")].map(value=>String(value||"").replace(/[\r\n]/g," ").trim().slice(0,40)).filter(Boolean);
 return [...new Map(values.map(value=>[value.toLowerCase(),value])).values()].slice(0,10);
}
function homeProfileName(profile){return profile?.display_name||profile?.roblox_username||"Realm member"}
function gameArtworkDataUrl(game){
 const title=String(game||"Game");
 if(homeGameArtworkCache.has(title))return homeGameArtworkCache.get(title);
 let hash=2166136261;
 for(const char of title)hash=Math.imul(hash^char.charCodeAt(0),16777619)>>>0;
 const palettes=[["#18284f","#7a4fd1","#8dffe1"],["#3e174c","#d15086","#ffc16e"],["#103b42","#249e88","#c7ff70"],["#4a2817","#d8763d","#ffe08a"],["#1b2445","#547cce","#98d8ff"],["#3b1a2e","#b64b65","#ffb5a2"],["#20294c","#7059bd","#d2b4ff"]];
 const[first,second,accent]=palettes[hash%palettes.length],monogram=title.split(/\s+/).filter(Boolean).slice(0,2).map(part=>part[0]).join("").toUpperCase().slice(0,3)||"G";
 const cx=90+hash%460,cy=65+(hash>>>8)%120,svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="'+first+'"/><stop offset="1" stop-color="'+second+'"/></linearGradient><pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" fill="none" stroke="#fff" stroke-opacity=".11"/></pattern></defs><rect width="640" height="360" fill="url(#bg)"/><rect width="640" height="360" fill="url(#grid)"/><circle cx="'+cx+'" cy="'+cy+'" r="125" fill="'+accent+'" fill-opacity=".2"/><path d="M0 300 145 185l105 88 122-150 268 174v63H0Z" fill="'+accent+'" fill-opacity=".2"/><path d="m385 0 255 0v205L494 154Z" fill="#fff" fill-opacity=".06"/><text x="34" y="224" fill="#fff" fill-opacity=".82" font-family="Arial,sans-serif" font-size="118" font-weight="700">'+esc(monogram)+'</text><text x="36" y="328" fill="'+accent+'" font-family="monospace" font-size="17" letter-spacing="3">DYSERREALM / GAME PICKS</text></svg>';
 const url="data:image/svg+xml;charset=UTF-8,"+encodeURIComponent(svg);
 homeGameArtworkCache.set(title,url);
 return url;
}
function gameArtworkUrl(game){return ROBLOX_GAME_COVERS.get(String(game||"").trim().toLowerCase())||gameArtworkDataUrl(game)}
function renderFavoriteGameSettings(isDirty=false){
 const grid=$("#settings-game-picker-grid"),count=$("#settings-game-selection-count"),status=$("#settings-game-picker-status"),save=$("#settings-game-picker-save");
 if(!grid)return;
 if(count)count.textContent=selectedHomeGames.size+" / 10 SELECTED";
 const choices=[...new Map([...GAME_CHOICES,...selectedHomeGames].map(value=>[value.toLowerCase(),value])).values()];
 grid.innerHTML=choices.map(game=>'<button class="game-pick-button" type="button" data-game-pick="'+esc(game)+'" aria-pressed="'+selectedHomeGames.has(game)+'"><img class="game-pick-art" src="'+esc(gameArtworkUrl(game))+'" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer"><span class="game-pick-shade" aria-hidden="true"></span><span class="game-pick-title">'+esc(game)+'</span><span class="game-pick-check" aria-hidden="true">✓</span></button>').join("");
 if(status&&!user){status.textContent="Log in to save games to your public profile.";status.className="form-message"}
 else if(status&&isDirty){status.textContent="Unsaved changes — save to update your public profile.";status.className="form-message"}
 else if(status&&status.textContent==="Log in to save games to your public profile."){status.textContent="Your picks are public. Save to publish changes.";status.className="form-message"}
 if(save)save.disabled=false;
}
function updateHomeGameCarouselCount(){
 const host=$("#home-game-carousel"),count=$("#home-game-carousel-count");
 if(!host||!count)return;
 const slides=[...host.querySelectorAll(".home-game-slide")];
 if(!slides.length){count.textContent="00 / 00";return}
 const width=slides[0].getBoundingClientRect().width,gap=parseFloat(getComputedStyle(host).columnGap)||0,index=Math.max(0,Math.min(slides.length-1,Math.round(host.scrollLeft/(width+gap))));
 count.textContent=String(index+1).padStart(2,"0")+" / "+String(slides.length).padStart(2,"0");
}
function renderHomeGameCarousel(){
 const host=$("#home-game-carousel"),status=$("#home-game-carousel-status"),previous=$("#home-game-prev"),next=$("#home-game-next");
 if(!host)return;
 const games=[...selectedHomeGames];
 if(!games.length){
  host.innerHTML='<div class="home-game-empty"><span class="kicker">YOUR PROFILE / GAME PICKS</span><strong>Nothing in your carousel yet.</strong><p>Choose your favorites in Settings and they will appear here as game cards.</p></div>';
  if(status)status.textContent=user?"Pick up to 10 games in Settings → Favorite Games.":"Log in and choose your favorite games to build your carousel.";
  if(previous)previous.disabled=true;if(next)next.disabled=true;
  updateHomeGameCarouselCount();return;
 }
 host.innerHTML=games.map((game,index)=>'<a class="home-game-slide" role="listitem" href="'+esc(gameLaunchUrl(game))+'" target="_blank" rel="noopener noreferrer" draggable="false"><img src="'+esc(gameArtworkUrl(game))+'" alt="'+esc(game)+' game artwork" loading="'+(index<2?"eager":"lazy")+'" decoding="async" referrerpolicy="no-referrer"><span class="home-game-slide-kicker">FAVORITE '+String(index+1).padStart(2,"0")+' / '+String(games.length).padStart(2,"0")+'</span><div class="home-game-slide-info"><span class="kicker">PLAYER PICK</span><h3>'+esc(game)+'</h3><p>'+esc(gameDescription(game))+'</p><span class="home-game-open">OPEN GAME ↗</span></div></a>').join("");
 host.scrollLeft=0;
 if(status)status.textContent="Drag with your mouse, swipe, or use the arrows to browse your public game picks.";
 if(previous)previous.disabled=games.length<2;if(next)next.disabled=games.length<2;
 updateHomeGameCarouselCount();
}
function bindHomeGameCarousel(){
 const host=$("#home-game-carousel");if(!host||host.dataset.carouselBound)return;
 host.dataset.carouselBound="true";
 host.addEventListener("scroll",()=>{if(gameCarouselScrollFrame)return;gameCarouselScrollFrame=requestAnimationFrame(()=>{gameCarouselScrollFrame=0;updateHomeGameCarouselCount()})},{passive:true});
 host.addEventListener("pointerdown",event=>{
  if(event.pointerType!=="mouse"||event.button!==0)return;
  gameCarouselDrag={pointerId:event.pointerId,startX:event.clientX,startScrollLeft:host.scrollLeft,moved:false};
  host.classList.add("is-dragging");
  host.setPointerCapture(event.pointerId);
 });
 host.addEventListener("pointermove",event=>{
  if(!gameCarouselDrag||event.pointerId!==gameCarouselDrag.pointerId)return;
  const distance=event.clientX-gameCarouselDrag.startX;
  if(Math.abs(distance)>3)gameCarouselDrag.moved=true;
  if(gameCarouselDrag.moved)host.dataset.justDragged="true";
  if(gameCarouselDrag.moved){event.preventDefault();host.scrollLeft=gameCarouselDrag.startScrollLeft-distance}
 });
 const endDrag=event=>{
  if(!gameCarouselDrag||event.pointerId!==gameCarouselDrag.pointerId)return;
  gameCarouselDrag=null;host.classList.remove("is-dragging");
 };
 host.addEventListener("pointerup",endDrag);
 host.addEventListener("pointercancel",endDrag);
 host.addEventListener("lostpointercapture",endDrag);
 host.addEventListener("click",event=>{
  if(host.dataset.justDragged==="true"){event.preventDefault();host.dataset.justDragged="false"}
 },true);
 host.addEventListener("wheel",event=>{
  if(Math.abs(event.deltaY)>Math.abs(event.deltaX)&&host.scrollWidth>host.clientWidth){host.scrollLeft+=event.deltaY;event.preventDefault()}
 },{passive:false});
 host.addEventListener("dragstart",event=>event.preventDefault());
}
function moveHomeGameCarousel(direction){
 const host=$("#home-game-carousel");if(!host)return;
 const slides=[...host.querySelectorAll(".home-game-slide")];if(slides.length<2)return;
 const width=slides[0].getBoundingClientRect().width,gap=parseFloat(getComputedStyle(host).columnGap)||0,index=Math.max(0,Math.min(slides.length-1,Math.round(host.scrollLeft/(width+gap)))),target=(index+direction+slides.length)%slides.length;
 host.scrollTo({left:target*(width+gap),behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
}
function renderCommunityGameMembers(){
 const host=$("#community-game-members");if(!host)return;
 if(!communityProfilesById.size){host.innerHTML='<p class="friend-empty">No public game picks yet. Add yours to start the list.</p>';return}
 host.innerHTML=[...communityProfilesById.values()].slice(0,24).map(profile=>{
  const games=homeGameNames(profile),art=games.map(game=>'<figure class="community-game-art" role="listitem"><img src="'+esc(gameArtworkUrl(game))+'" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer"><figcaption>'+esc(game)+'</figcaption></figure>').join("");
  return '<article class="community-game-card"><div class="community-game-card-head"><div class="community-game-card-name">'+esc(homeProfileName(profile))+'<span class="community-game-card-sub">'+(profile.roblox_username?'ROBLOX · '+esc(profile.roblox_username):'COMMUNITY MEMBER')+'</span></div><span class="kicker">'+games.length+' GAME'+(games.length===1?"":"S")+'</span></div><div class="community-game-gallery" role="list">'+art+'</div></article>';
 }).join("");
 renderHomeGameCarousel();
}
function setFriendSearchStatus(message,isError=false){
 const status=$("#friend-search-status");if(!status)return;
 status.textContent=message;status.className="form-message"+(isError?" error":"");
}
function renderFriendSearchResults(){
 const host=$("#friend-search-results");if(!host)return;
 if(!friendSearchResults.length){host.innerHTML="";return}
 host.innerHTML=friendSearchResults.map(profile=>{
  const id=String(profile.user_id),display=homeProfileName(profile),relation=friendships.find(row=>row.requester_id===id&&row.addressee_id===user?.id||row.addressee_id===id&&row.requester_id===user?.id);
  let action="";
  if(!user)action='<button class="friend-action" type="button" data-friend-action="login">LOG IN TO SEND A REQUEST</button>';
  else if(id===user.id)action='<span class="friend-profile-sub">THIS IS YOU</span>';
  else if(relation?.status==="accepted")action='<span class="friend-request-state accepted">FRIENDS</span>';
  else if(relation?.status==="pending"&&relation.requester_id===user.id)action='<span class="friend-request-state pending">WAITING FOR ACCEPTANCE</span>';
  else if(relation?.status==="pending")action='<button class="friend-action primary-action" type="button" data-friend-action="accept" data-request-id="'+esc(relation.id)+'">ACCEPT REQUEST</button>';
  else action='<button class="friend-action primary-action" type="button" data-friend-action="send" data-user-id="'+esc(id)+'">SEND FRIEND REQUEST ↗</button>';
  return '<article class="friend-search-card"><div class="friend-search-card-avatar">'+realmAvatarMarkup(id,display,profile.avatar_url,"friend-search-avatar")+'</div><div class="friend-search-card-body"><div class="friend-profile-name">'+esc(display)+'<span class="friend-profile-sub">'+(profile.roblox_username?'ROBLOX · '+esc(profile.roblox_username):'PUBLIC PROFILE')+'</span></div><div class="friend-search-card-actions"><button class="friend-action" type="button" data-view-games-user="'+esc(id)+'">VIEW GAME PICKS</button>'+action+'</div></div></article>';
 }).join("");
}
function renderFriendships(){
 const requests=$("#friend-requests"),list=$("#friend-list");if(!requests||!list)return;
 if(!user){updateFriendTabCounts(0,0);requests.innerHTML='<p class="friend-empty">Log in to manage requests.</p>';list.innerHTML='<p class="friend-empty">Log in to see your friends.</p>';return}
 const incoming=friendships.filter(row=>row.status==="pending"&&row.addressee_id===user.id);
 const outgoing=friendships.filter(row=>row.status==="pending"&&row.requester_id===user.id);
 updateFriendTabCounts(incoming.length,friendships.filter(row=>row.status==="accepted").length);
 requests.innerHTML=[...incoming.map(row=>{
  const profile=friendProfilesById.get(row.requester_id),display=homeProfileName(profile);
  return '<div class="friend-request-row"><div class="friend-search-card-avatar">'+realmAvatarMarkup(row.requester_id,display,profile?.avatar_url,"friend-search-avatar")+'</div><div class="friend-request-person"><div class="friend-profile-name">'+esc(display)+'<span class="friend-profile-sub">WANTS TO CONNECT</span></div></div><div class="friend-request-actions"><button class="friend-action primary-action" type="button" data-friend-action="accept" data-request-id="'+esc(row.id)+'">ACCEPT</button><button class="friend-action" type="button" data-friend-action="decline" data-request-id="'+esc(row.id)+'">DECLINE</button></div></div>';
 }),...outgoing.map(row=>'<p class="friend-empty">Request sent to '+esc(homeProfileName(friendProfilesById.get(row.addressee_id)))+'. Waiting for their acceptance.</p>')].join("")||'<p class="friend-empty">No pending requests.</p>';
 const accepted=friendships.filter(row=>row.status==="accepted");
 list.innerHTML=accepted.map(row=>{
  const otherId=row.requester_id===user.id?row.addressee_id:row.requester_id,profile=friendProfilesById.get(otherId);
  return '<article class="friend-search-card"><div class="friend-search-card-avatar">'+realmAvatarMarkup(otherId,homeProfileName(profile),profile?.avatar_url,"friend-search-avatar")+'</div><div class="friend-search-card-body"><div class="friend-profile-name">'+esc(homeProfileName(profile))+'<span class="friend-profile-sub">'+(profile?.roblox_username?'ROBLOX · '+esc(profile.roblox_username):'FRIEND')+'</span></div><div class="friend-search-card-actions"><button class="friend-action" type="button" data-view-games-user="'+esc(otherId)+'">VIEW GAME PICKS</button><button class="friend-action" type="button" data-friend-action="remove" data-user-id="'+esc(otherId)+'">REMOVE FRIEND</button></div></div></article>';
 }).join("")||'<p class="friend-empty">Your accepted friends will appear here.</p>';
}
function updateFriendTabCounts(requestCount,friendCount){
 const requests=$("#friend-request-count"),friends=$("#friend-count");
 if(requests)requests.textContent=String(requestCount);
 if(friends)friends.textContent=String(friendCount);
}
function activateFriendSettingsTab(tabName,focusTab=false){
 const panel=$("#settings-friends-panel");if(!panel)return;
 const targetPanelId=tabName==="friends"?"friend-list-panel":"friend-"+tabName+"-panel";
 const tabs=[...panel.querySelectorAll("[data-friend-tab]")];
 tabs.forEach(tab=>{
  const active=tab.dataset.friendTab===tabName;
  tab.setAttribute("aria-selected",String(active));tab.tabIndex=active?0:-1;tab.classList.toggle("active",active);
 });
 panel.querySelectorAll(".friend-settings-tab-panel").forEach(content=>{
  const active=content.id===targetPanelId;
  content.hidden=!active;content.classList.toggle("hidden",!active);
 });
 if(focusTab)tabs.find(tab=>tab.dataset.friendTab===tabName)?.focus();
}
async function loadCommunityGameMembers(){
 const host=$("#community-game-members");if(!host||!db)return;
 host.innerHTML='<p class="loading">LOADING COMMUNITY PICKS...</p>';
 const{data,error}=await db.from("realm_profiles").select("user_id,display_name,roblox_username,favorite_game,games,avatar_url").neq("favorite_game","").order("updated_at",{ascending:false}).limit(24);
 if(error){host.innerHTML='<p class="friend-empty">Community game picks could not be loaded.</p>';console.error("Community game profile query failed:",error);return}
 communityProfilesById=new Map((data||[]).filter(profile=>homeGameNames(profile).length).map(profile=>[String(profile.user_id),profile]));
 if(user){const own=communityProfilesById.get(user.id);if(own)communityProfilesById.delete(user.id);communityProfilesById=new Map([[user.id,own].filter(([,profile])=>profile),...communityProfilesById])}
 renderCommunityGameMembers();
}
async function loadFriendships(){
 const requests=$("#friend-requests"),list=$("#friend-list");if(!requests||!list||!db)return;
 if(!user){friendships=[];friendProfilesById=new Map();renderFriendships();setFriendSearchStatus("Log in to send friend requests.");return}
 const{data,error}=await db.from("realm_friendships").select("id,requester_id,addressee_id,status,created_at").or("requester_id.eq."+user.id+",addressee_id.eq."+user.id).order("created_at",{ascending:false}).limit(100);
 if(error){
  const missing=/realm_friendships|relation .* does not exist|could not find the table/i.test(String(error.message||""));
  setFriendSearchStatus(missing?"Friend features are not configured yet.":"Friend list could not be loaded.",true);
  requests.innerHTML='<p class="friend-empty">'+(missing?"The friend database setup is pending.":"Could not load friend requests.")+'</p>';
  list.innerHTML='<p class="friend-empty">'+(missing?"Apply realm-friends-setup.sql and deploy manage-friends to enable friends.":"Could not load your friends.")+'</p>';
  console.error("Friendship query failed:",error);friendships=[];friendProfilesById=new Map();updateFriendTabCounts(0,0);return;
 }
 friendships=data||[];
 const ids=[...new Set(friendships.flatMap(row=>[row.requester_id,row.addressee_id]).filter(id=>id!==user.id))];
 if(!ids.length)friendProfilesById=new Map();
 else{
  const{data:profiles,error:profileError}=await db.from("realm_profiles").select("user_id,display_name,roblox_username,favorite_game,games,avatar_url").in("user_id",ids);
  if(profileError){console.error("Friend profile query failed:",profileError);friendProfilesById=new Map()}
  else friendProfilesById=new Map((profiles||[]).map(profile=>[String(profile.user_id),profile]));
 }
 renderFriendships();renderFriendSearchResults();
}
async function loadCommunityGames(force=false){
 if((!$("#community-games")&&!$("#settings-games-panel"))||!db)return;
 const profileUser=user,key=profileUser?.id||"guest";
 if(!force&&communityGamesLoadedFor===key)return;
 if(!force&&communityGamesLoadingFor===key&&communityGamesLoadPromise)return communityGamesLoadPromise;
 communityGamesLoadingFor=key;
 communityGamesLoadPromise=(async()=>{
  if(profileUser){
   selectedHomeGames=new Set();favoriteGamePicksLoaded=false;
   const{data:profile,error}=await db.from("realm_profiles").select("favorite_game,games").eq("user_id",profileUser.id).maybeSingle();
   if(error){const status=$("#settings-game-picker-status");if(status){status.textContent="Your game picks could not be loaded.";status.className="form-message error"}const carouselStatus=$("#home-game-carousel-status");if(carouselStatus)carouselStatus.textContent="Your game picks could not be loaded. Refresh and try again.";console.error("Own game profile query failed:",error)}
   else if(user?.id===profileUser.id){selectedHomeGames=new Set(homeGameNames(profile||{}));favoriteGamePicksLoaded=true}
  }else{selectedHomeGames=new Set();favoriteGamePicksLoaded=true}
  renderFavoriteGameSettings();
  renderHomeGameCarousel();
  const tasks=[loadFriendships()];
  if($("#community-games"))tasks.push(loadCommunityGameMembers());
  await Promise.all(tasks);
  communityGamesLoadedFor=key;
 })();
 try{await communityGamesLoadPromise}
 finally{if(communityGamesLoadingFor===key){communityGamesLoadingFor=null;communityGamesLoadPromise=null}}
}
async function saveHomeGamePicks(){
 if(!requireUser())return;
 const status=$("#settings-game-picker-status"),button=$("#settings-game-picker-save");
 if(selectedHomeGames.size>10){if(status){status.textContent="Choose no more than 10 games.";status.className="form-message error"}return}
 if(button)button.disabled=true;if(status){status.textContent="SAVING GAME PICKS…";status.className="form-message"}
 try{
  const{data:current,error}=await db.from("realm_profiles").select("*").eq("user_id",user.id).maybeSingle();
  if(error)throw error;
  const picks=[...selectedHomeGames];
  const row={...(current||{}),user_id:user.id,display_name:current?.display_name||name(),roblox_username:current?.roblox_username||roblox(),favorite_game:picks[0]||"",games:picks.join(", "),bio:current?.bio||"",social_links:current?.social_links||{},avatar_url:current?.avatar_url||user.user_metadata?.avatar_url||"",updated_at:new Date().toISOString()};
  await saveProfileOnServer(row);
  favoriteGamePicksLoaded=true;
  if($("#settings-profile-favorite-game"))$("#settings-profile-favorite-game").value=row.favorite_game;
  if($("#settings-profile-games"))$("#settings-profile-games").value=row.games;
  if(status){status.textContent="Saved! Your Home carousel and public profile are updated.";status.className="form-message success"}
  renderHomeGameCarousel();await loadCommunityGameMembers();toast("Game picks saved.");
 }catch(error){
  console.error("Game preference save failed:",error);
  if(status){status.textContent="Could not save your game picks: "+(error.message||"Try again.");status.className="form-message error"}
 }finally{if(button)button.disabled=false}
}
async function searchFriendProfiles(){
 const request=++friendSearchGeneration;
 const input=$("#friend-search"),term=String(input?.value||"").trim().replace(/[%_*]/g," ").replace(/\s+/g," ").slice(0,40);
 if(!input||!db)return;
 if(term.length<2){friendSearchResults=[];$("#friend-search-results").innerHTML="";setFriendSearchStatus(user?"Enter at least 2 characters to search.":"Log in to send friend requests.");return}
 setFriendSearchStatus("SEARCHING PUBLIC PROFILES…");
 try{
  const columns="user_id,display_name,roblox_username,favorite_game,games,avatar_url";
  const[byDisplay,byRoblox]=await Promise.all([
   db.from("realm_profiles").select(columns).ilike("display_name","%"+term+"%").limit(12),
   db.from("realm_profiles").select(columns).ilike("roblox_username","%"+term+"%").limit(12)
  ]);
  if(request!==friendSearchGeneration)return;
  if(byDisplay.error)throw byDisplay.error;if(byRoblox.error)throw byRoblox.error;
  friendSearchResults=[...new Map([...(byDisplay.data||[]),...(byRoblox.data||[])].map(profile=>[String(profile.user_id),profile])).values()].slice(0,12);
  friendSearchResults.forEach(profile=>communityProfilesById.set(String(profile.user_id),profile));
  renderFriendSearchResults();setFriendSearchStatus(friendSearchResults.length?"Select a profile to view picks or send a request.":"No matching public profiles.");
 }catch(error){if(request!==friendSearchGeneration)return;console.error("Friend profile search failed:",error);friendSearchResults=[];renderFriendSearchResults();setFriendSearchStatus("Profile search failed. Try again in a moment.",true)}
}
function viewCommunityGameProfile(id){
 const profile=communityProfilesById.get(String(id))||friendProfilesById.get(String(id)),panel=$("#settings-friend-game-view");
 if(!profile||!panel)return;
 const games=homeGameNames(profile);
 const art=games.map(game=>'<figure class="community-game-art" role="listitem"><img src="'+esc(gameArtworkUrl(game))+'" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer"><figcaption>'+esc(game)+'</figcaption></figure>').join("");
 panel.innerHTML='<h4>'+esc(homeProfileName(profile))+' / GAME PICKS</h4>'+(games.length?'<div class="community-game-gallery" role="list">'+art+'</div>':'<p>No game picks shared yet.</p>');
 panel.classList.remove("hidden");
}
function ensureFriendSettingsPanel(){
 const form=$("#settings-form"),sidebar=form?.querySelector(".settings-sidebar"),workspace=form?.querySelector(".settings-workspace");
 if(!sidebar||!workspace||$("#settings-friends-panel"))return;
 const nav=document.createElement("button");
 nav.type="button";nav.className="settings-nav-item";nav.dataset.settingsJump="settings-friends-panel";nav.innerHTML='♧ <span>Friends</span>';
 const sidebarBottom=sidebar.querySelector(".settings-sidebar-bottom");
 sidebar.insertBefore(nav,sidebarBottom||null);
 const panel=document.createElement("section");
 panel.id="settings-friends-panel";panel.className="settings-role-area settings-tab-panel settings-friends-settings-panel";panel.setAttribute("aria-labelledby","settings-friends-title");
 panel.innerHTML='<div class="kicker">COMMUNITY / FRIEND NETWORK</div><h3 id="settings-friends-title">Find your people.</h3><p>Search by display name or Roblox username. A request is only an invitation: you become friends after the other person accepts it.</p><div class="friend-request-consent"><span aria-hidden="true">↗</span><span>No one is added automatically. They can accept or decline every request.</span></div><div class="friend-settings-tabs" role="tablist" aria-label="Friends"><button id="friend-tab-search" class="friend-settings-tab active" type="button" role="tab" data-friend-tab="search" aria-controls="friend-search-panel" aria-selected="true" tabindex="0">FIND PLAYERS</button><button id="friend-tab-requests" class="friend-settings-tab" type="button" role="tab" data-friend-tab="requests" aria-controls="friend-requests-panel" aria-selected="false" tabindex="-1">REQUESTS <span id="friend-request-count" class="friend-tab-count" aria-live="polite">0</span></button><button id="friend-tab-friends" class="friend-settings-tab" type="button" role="tab" data-friend-tab="friends" aria-controls="friend-list-panel" aria-selected="false" tabindex="-1">FRIENDS <span id="friend-count" class="friend-tab-count" aria-live="polite">0</span></button></div><div id="friend-search-status" class="form-message" role="status">Log in to search and send a friend request.</div><section id="friend-search-panel" class="friend-settings-tab-panel" role="tabpanel" aria-labelledby="friend-tab-search"><label class="friend-search-label" for="friend-search">FIND A PLAYER<input id="friend-search" type="search" maxlength="40" placeholder="Search a display name or Roblox name"></label><div id="friend-search-results" class="friend-list friend-search-results"></div></section><section id="friend-requests-panel" class="friend-settings-tab-panel hidden" role="tabpanel" aria-labelledby="friend-tab-requests" hidden><div id="friend-requests" class="friend-list"><p class="friend-empty">Log in to view requests.</p></div></section><section id="friend-list-panel" class="friend-settings-tab-panel hidden" role="tabpanel" aria-labelledby="friend-tab-friends" hidden><div id="friend-list" class="friend-list friend-search-results"><p class="friend-empty">Log in to see your friends.</p></div></section><div id="settings-friend-game-view" class="friend-game-view hidden" aria-live="polite"></div>';
 const before=workspace.querySelector("#settings-role-area");
 workspace.insertBefore(panel,before||null);
}
function ensureFavoriteGamesSettingsPanel(){
 const form=$("#settings-form"),sidebar=form?.querySelector(".settings-sidebar"),workspace=form?.querySelector(".settings-workspace");
 if(!sidebar||!workspace||$("#settings-games-panel"))return;
 const nav=document.createElement("button");
 nav.type="button";nav.className="settings-nav-item";nav.dataset.settingsJump="settings-games-panel";nav.innerHTML='▧ <span>Favorite Games</span>';
 sidebar.insertBefore(nav,sidebar.querySelector(".settings-sidebar-bottom")||null);
 const panel=document.createElement("section");
 panel.id="settings-games-panel";panel.className="settings-role-area settings-tab-panel settings-games-settings-panel";panel.setAttribute("aria-labelledby","settings-games-title");
 panel.innerHTML='<div class="kicker">PROFILE / GAME COLLECTION</div><h3 id="settings-games-title">Choose your favorites.</h3><p>Pick up to 10 games for your public profile. Your selections appear as a swipeable image carousel on Home.</p><div class="game-settings-heading"><span class="kicker">YOUR PICKS</span><span id="settings-game-selection-count" class="pulse-clock" aria-live="polite">0 / 10 SELECTED</span></div><div id="settings-game-picker-grid" class="game-picker-grid" role="group" aria-label="Choose up to ten favorite games"></div><div class="game-custom-row"><label for="settings-custom-game-name">ADD ANOTHER GAME</label><div><input id="settings-custom-game-name" type="text" maxlength="40" placeholder="Type a game name"><button id="settings-custom-game-add" class="btn outline" type="button">ADD GAME +</button></div></div><div class="game-save-row"><p id="settings-game-picker-status" class="form-message" role="status">Log in to save games to your public profile.</p><button id="settings-game-picker-save" class="btn primary" type="button">SAVE MY GAMES</button></div><p class="game-art-source-note">Official Roblox game icons are used where available; other and custom titles use original Dyserrealm artwork.</p>';
 const before=workspace.querySelector("#settings-role-area");
 workspace.insertBefore(panel,before||null);
 ["settings-profile-favorite-game","settings-profile-games"].forEach(id=>{const field=$("#"+id);field?.closest("label")?.classList.add("hidden")});
}
function openSettingsPanel(panelId){
 if(!user){location.hash=panelId;if(!requireUser())return}
 const settings=$("#settings-modal");
 if(!settings){location.href="settings.html#"+panelId;return}
 open("settings-modal");
 document.querySelector('[data-settings-jump="'+panelId+'"]')?.click();
}
async function runFriendAction(action,button){
 if(action==="login"){if(!requireUser())return;return}
 if(!requireUser())return;
 const body={action};
 if(button.dataset.requestId)body.request_id=button.dataset.requestId;
 if(button.dataset.userId)body.target_user_id=button.dataset.userId;
 if(action==="remove"&&!confirm("Remove this friend?"))return;
 button.disabled=true;setFriendSearchStatus("UPDATING FRIENDS…");
 try{
  const{data,error}=await db.functions.invoke("manage-friends",{body});
  if(error){const detail=error.context&&typeof error.context.json==="function"?await error.context.json().catch(()=>null):null;throw new Error(detail?.error||error.message||"Friend request could not be updated.")}
  if(!data?.success)throw new Error(data?.error||"Friend request could not be updated.");
  setFriendSearchStatus(data.message||"Friend list updated.");
  await loadFriendships();renderFriendSearchResults();
 }catch(error){console.error("Friend action failed:",error);setFriendSearchStatus(error.message||"Friend request could not be updated.",true)}
 finally{button.disabled=false}
}
function initCommunityGamesEvents(){
 ensureFriendSettingsPanel();
 ensureFavoriteGamesSettingsPanel();
 const section=$("#community-games");
 bindHomeGameCarousel();
 renderFavoriteGameSettings();
 renderHomeGameCarousel();
 document.addEventListener("click",event=>{
  const friendsTab=event.target.closest('[data-settings-jump="settings-friends-panel"]');
  if(friendsTab)loadFriendships().catch(error=>{console.error("Friend list refresh failed:",error);setFriendSearchStatus("Friend list could not be loaded.",true)});
  const gamesTab=event.target.closest('[data-settings-jump="settings-games-panel"]');
  if(gamesTab)loadCommunityGames().catch(error=>{console.error("Favorite game data loading failed:",error);const status=$("#settings-game-picker-status");if(status)status.textContent="Favorite game data could not be loaded."});
  const friendTab=event.target.closest("[data-friend-tab]");
  if(friendTab){activateFriendSettingsTab(friendTab.dataset.friendTab);return}
  if(event.target.closest("#home-open-friends")){openSettingsPanel("settings-friends-panel");return}
  if(event.target.closest("#home-manage-games")){openSettingsPanel("settings-games-panel");return}
  if(event.target.closest("#home-game-prev")){moveHomeGameCarousel(-1);return}
  if(event.target.closest("#home-game-next")){moveHomeGameCarousel(1);return}
  const settingsGames=$("#settings-games-panel"),inGameSettings=settingsGames&&settingsGames.contains(event.target);
  const pick=inGameSettings&&event.target.closest("[data-game-pick]");
  if(pick){
   const game=pick.dataset.gamePick;
   if(selectedHomeGames.has(game))selectedHomeGames.delete(game);
   else if(selectedHomeGames.size>=10){const status=$("#settings-game-picker-status");if(status){status.textContent="You can choose up to 10 games.";status.className="form-message error"}return}
   else selectedHomeGames.add(game);
   renderFavoriteGameSettings(true);renderHomeGameCarousel();return;
  }
  const add=inGameSettings&&event.target.closest("#settings-custom-game-add");
  if(add){
   const input=$("#settings-custom-game-name"),status=$("#settings-game-picker-status"),game=String(input?.value||"").replace(/[,\r\n]/g," ").trim().replace(/\s+/g," ").slice(0,40);
   if(game.length<2){if(status){status.textContent="Enter a game name with at least 2 characters.";status.className="form-message error"}return}
   if([...selectedHomeGames].some(value=>value.toLowerCase()===game.toLowerCase())){if(status){status.textContent="That game is already selected.";status.className="form-message error"}return}
   if(selectedHomeGames.size>=10){if(status){status.textContent="You can choose up to 10 games.";status.className="form-message error"}return}
   selectedHomeGames.add(game);if(input)input.value="";renderFavoriteGameSettings(true);renderHomeGameCarousel();return;
  }
  const save=inGameSettings&&event.target.closest("#settings-game-picker-save");if(save){saveHomeGamePicks();return}
  const view=event.target.closest("[data-view-games-user]");if(view){viewCommunityGameProfile(view.dataset.viewGamesUser);return}
  const action=event.target.closest("[data-friend-action]");if(action)runFriendAction(action.dataset.friendAction,action);
 });
 const search=$("#friend-search");
 const friendTabList=$("#settings-friends-panel .friend-settings-tabs");
 if(friendTabList)friendTabList.addEventListener("keydown",event=>{
  if(!["ArrowLeft","ArrowRight","Home","End"].includes(event.key))return;
  const active=event.target.closest("[data-friend-tab]");if(!active)return;
  const tabs=[...friendTabList.querySelectorAll("[data-friend-tab]")],index=tabs.indexOf(active);
  const next=event.key==="Home"?0:event.key==="End"?tabs.length-1:(index+(event.key==="ArrowRight"?1:-1)+tabs.length)%tabs.length;
  event.preventDefault();activateFriendSettingsTab(tabs[next].dataset.friendTab,true);
 });
 if(search){
  search.addEventListener("input",()=>{friendSearchGeneration++;clearTimeout(friendSearchTimer);friendSearchTimer=setTimeout(searchFriendProfiles,250)});
  search.addEventListener("keydown",event=>{if(event.key==="Enter")event.preventDefault()});
 }
 const customGameInput=$("#settings-custom-game-name");
 if(customGameInput)customGameInput.addEventListener("keydown",event=>{if(event.key==="Enter"){event.preventDefault();$("#settings-custom-game-add")?.click()}});
}
async function publishPostOnServer(post){
 const{data:sessionData,error:sessionError}=await db.auth.getSession();
 if(sessionError)throw sessionError;
 const accessToken=sessionData.session?.access_token;
 if(!accessToken)throw new Error("Your session expired. Log in again.");
 const response=await fetch(SUPABASE_URL+"/functions/v1/publish-post",{
  method:"POST",
  headers:{"Content-Type":"application/json","apikey":KEY,"Authorization":"Bearer "+accessToken},
  body:JSON.stringify(post)
 });
 const payload=await response.json().catch(()=>({}));
 if(!response.ok||!payload.success||!payload.post)throw new Error(payload.error||"The server could not publish your post.");
 return payload.post;
}

async function manageCommentOnServer(payload){
 const{data:sessionData,error:sessionError}=await db.auth.getSession();
 if(sessionError)throw sessionError;
 const accessToken=sessionData.session?.access_token;
 if(!accessToken)throw new Error("Your session expired. Log in again.");
 const response=await fetch(SUPABASE_URL+"/functions/v1/manage-comment",{
  method:"POST",
  headers:{"Content-Type":"application/json","apikey":KEY,"Authorization":"Bearer "+accessToken},
  body:JSON.stringify(payload)
 });
 const result=await response.json().catch(()=>({}));
 if(!response.ok||!result.success)throw new Error(result.error||"The server could not process your comment.");
 return result;
}
async function updateAuthorNameOnServer(displayName){
 const{data:sessionData,error:sessionError}=await db.auth.getSession();
 if(sessionError)throw sessionError;
 const accessToken=sessionData.session?.access_token;
 if(!accessToken)throw new Error("Your session expired. Log in again.");
 const response=await fetch(SUPABASE_URL+"/functions/v1/update-author-name",{
  method:"POST",
  headers:{"Content-Type":"application/json","apikey":KEY,"Authorization":"Bearer "+accessToken},
  body:JSON.stringify({display_name:displayName})
 });
 const result=await response.json().catch(()=>({}));
 if(!response.ok||!result.success)throw new Error(result.detail||result.error||"The server could not update your author name.");
 return result;
}
async function setSiteThemeOnServer(theme){
 const{data:sessionData,error:sessionError}=await db.auth.getSession();
 if(sessionError)throw sessionError;
 const accessToken=sessionData.session?.access_token;
 if(!accessToken)throw new Error("Your session expired. Log in again.");
 const response=await fetch(SUPABASE_URL+"/functions/v1/set-site-theme",{
  method:"POST",
  headers:{"Content-Type":"application/json","apikey":KEY,"Authorization":"Bearer "+accessToken},
  body:JSON.stringify({theme})
 });
 const result=await response.json().catch(()=>({}));
 if(!response.ok||!result.success)throw new Error(result.error||"The server could not save the theme.");
 return result;
}
async function manageModerationOnServer(operation,payload={}){
 const{data:sessionData,error:sessionError}=await db.auth.getSession();
 if(sessionError)throw sessionError;
 const accessToken=sessionData.session?.access_token;
 if(!accessToken)throw new Error("Your session expired. Log in again.");
 const response=await fetch(SUPABASE_URL+"/functions/v1/manage-moderation",{
  method:"POST",
  headers:{"Content-Type":"application/json","apikey":KEY,"Authorization":"Bearer "+accessToken},
  body:JSON.stringify({operation,...payload})
 });
 const result=await response.json().catch(()=>({}));
 if(!response.ok||!result.success)throw new Error(result.error||"The server could not complete the moderation action.");
 return result;
}
async function manageSiteRoleOnServer(operation,email="",role=""){
 const{data:sessionData,error:sessionError}=await db.auth.getSession();
 if(sessionError)throw sessionError;
 const accessToken=sessionData.session?.access_token;
 if(!accessToken)throw new Error("Your session expired. Log in again.");
 const response=await fetch(SUPABASE_URL+"/functions/v1/manage-site-role",{
  method:"POST",
  headers:{"Content-Type":"application/json","apikey":KEY,"Authorization":"Bearer "+accessToken},
  body:JSON.stringify({operation,email,role})
 });
 const result=await response.json().catch(()=>({}));
 if(!response.ok||!result.success)throw new Error(result.error||"The server could not manage site roles.");
 return result;
}
async function manageFavoriteOnServer(operation,scriptId){
 const{data:sessionData,error:sessionError}=await db.auth.getSession();
 if(sessionError)throw sessionError;
 const accessToken=sessionData.session?.access_token;
 if(!accessToken)throw new Error("Your session expired. Log in again.");
 const response=await fetch(SUPABASE_URL+"/functions/v1/manage-favorite",{
  method:"POST",
  headers:{"Content-Type":"application/json","apikey":KEY,"Authorization":"Bearer "+accessToken},
  body:JSON.stringify({operation,script_id:Number(scriptId)})
 });
 const result=await response.json().catch(()=>({}));
 if(!response.ok||!result.success)throw new Error(result.error||"The server could not update saved scripts.");
 return result;
}
async function deleteScriptOnServer(id){
 const{data:sessionData,error:sessionError}=await db.auth.getSession();
 if(sessionError)throw sessionError;
 const accessToken=sessionData.session?.access_token;
 if(!accessToken)throw new Error("Your session expired. Log in again.");
 const response=await fetch(SUPABASE_URL+"/functions/v1/save-script",{
  method:"POST",
  headers:{"Content-Type":"application/json","apikey":KEY,"Authorization":"Bearer "+accessToken},
  body:JSON.stringify({operation:"delete",id:Number(id)})
 });
 const result=await response.json().catch(()=>({}));
 if(!response.ok||!result.success||!result.deleted)throw new Error(result.error||"The server could not delete your script.");
 return result;
}
async function saveScriptOnServer(payload){
 const{data:sessionData,error:sessionError}=await db.auth.getSession();
 if(sessionError)throw sessionError;
 const accessToken=sessionData.session?.access_token;
 if(!accessToken)throw new Error("Your session expired. Log in again.");
 const response=await fetch(SUPABASE_URL+"/functions/v1/save-script",{
  method:"POST",
  headers:{"Content-Type":"application/json","apikey":KEY,"Authorization":"Bearer "+accessToken},
  body:JSON.stringify(payload)
 });
 const result=await response.json().catch(()=>({}));
 if(!response.ok||!result.success||!result.script)throw new Error(result.error||"The server could not save your script.");
 return result.script;
}
async function loadSettingsProfile(){if(!user)return;if(!db?.auth){$("#settings-profile-message").textContent="Supabase is still loading. Refresh the page and try again.";return;}const msg=$("#settings-profile-message");msg.textContent="LOADING PROFILE…";const{data,error}=await db.from("realm_profiles").select("display_name,roblox_username,favorite_game,games,bio,avatar_url,social_links").eq("user_id",user.id).maybeSingle();if(error){msg.textContent=/avatar_url|column/i.test(error.message||"")?"Run the updated profiles-setup.sql in Supabase SQL Editor to enable avatar storage.":"Run profiles-setup.sql in Supabase SQL Editor if the profile table is not installed.";return}profileAvatarData=data?.avatar_url||user.user_metadata?.avatar_url||"";$("#settings-profile-display-name").value=data?.display_name||name();$("#settings-profile-roblox").value=data?.roblox_username||roblox();$("#settings-profile-favorite-game").value=data?.favorite_game||"";$("#settings-profile-games").value=data?.games||"";$("#settings-profile-bio").value=data?.bio||"";const socialLinks=data?.social_links&&typeof data.social_links==="object"?data.social_links:{};["discord","youtube","tiktok","instagram","x","twitch","github"].forEach(k=>{const el=$("#settings-social-"+k);if(el)el.value=socialLinks[k]||""});renderSettingsAvatar();msg.textContent=""}
async function manageAvatarOnServer(action,file=null,filename="avatar"){
 const{data:sessionData,error:sessionError}=await db.auth.getSession();
 if(sessionError)throw sessionError;
 const accessToken=sessionData.session?.access_token;
 if(!accessToken)throw new Error("Your session expired. Log in again.");
 const form=new FormData();form.append("action",action);
 if(action==="upload"&&file)form.append("file",file,filename);
 if(action==="remove"&&typeof file==="string")form.append("path",file);
 const response=await fetch(SUPABASE_URL+"/functions/v1/manage-avatar",{
  method:"POST",headers:{Authorization:"Bearer "+accessToken,apikey:KEY},body:form
 });
 const payload=await response.json().catch(()=>({}));
 if(!response.ok||!payload.success)throw new Error(payload.error||"The avatar server could not complete the request.");
 return payload;
}
function getOwnedAvatarPath(url){
 const marker="/storage/v1/object/public/profile-avatars/";
 const value=String(url||"");
 const index=value.indexOf(marker);
 if(index<0)return "";
 try{
  const path=decodeURIComponent(value.slice(index+marker.length).split("?")[0]);
  return user?.id&&path.startsWith(user.id+"/")&&!path.includes("..")?path:"";
 }catch{return ""}
}
async function persistAvatarImmediately(prepared){if(avatarSaving)throw new Error("An avatar update is already in progress. Please wait.");avatarSaving=true;const saveButton=$("#settings-profile-save"),fileInput=$("#settings-avatar-file"),removeButton=$("#settings-avatar-remove");if(saveButton)saveButton.disabled=true;if(fileInput)fileInput.disabled=true;if(removeButton)removeButton.disabled=true;try{
 if(!requireUser())throw new Error("Log in to save your avatar.");
 if(!db?.auth)throw new Error("Supabase is not ready. Refresh and try again.");
 const msg=$("#settings-profile-message");
 const previousAvatarUrl=profileAvatarData;
 let avatarUrl="";
 if(prepared){
  msg.textContent="UPLOADING AVATAR…";
  const uploadedAvatar=await manageAvatarOnServer("upload",prepared.blob,"avatar."+prepared.extension);
  avatarUrl=uploadedAvatar.avatar.url;
 }else{
  // Keep the previous image only if the user explicitly cancelled; remove button intentionally clears it.
  avatarUrl="";
 }
 const row={user_id:user.id,display_name:($("#settings-profile-display-name")?.value.trim()||name()),roblox_username:$("#settings-profile-roblox")?.value.trim()||roblox(),favorite_game:$("#settings-profile-favorite-game")?.value.trim()||"",games:$("#settings-profile-games")?.value.trim()||"",bio:$("#settings-profile-bio")?.value.trim()||"",social_links:Object.fromEntries(["discord","youtube","tiktok","instagram","x","twitch","github"].map(k=>[k,$("#settings-social-"+k)?.value.trim()||""])),avatar_url:avatarUrl,updated_at:new Date().toISOString()};
 const saved=await saveProfileOnServer(row);
 const previousAvatarPath=getOwnedAvatarPath(previousAvatarUrl);
 const nextAvatarPath=getOwnedAvatarPath(saved.profile.avatar_url||"");
 if(previousAvatarPath&&previousAvatarPath!==nextAvatarPath){
  try{await manageAvatarOnServer("remove",previousAvatarPath)}catch(cleanupError){console.warn("Old avatar cleanup failed:",cleanupError)}
 }
 profileAvatarData=saved.profile.avatar_url||"";
 user={...user,user_metadata:{...(user.user_metadata||{}),display_name:row.display_name,roblox_username:row.roblox_username,avatar_url:profileAvatarData}};
 header(user);
 renderSettingsAvatar();
 if(!saved.metadata_synced)msg.textContent="AVATAR SAVED TO PROFILE. Account display sync warning.";
 else msg.textContent=prepared?"AVATAR UPDATED AND SAVED AUTOMATICALLY.":"AVATAR REMOVED AND SAVED AUTOMATICALLY.";
 // Re-render current site data so avatar/name changes appear without a reload.
 await refresh();await loadHeaderAvatar(user);const cosmeticsFrame=document.querySelector('iframe[src*="cosmetics.html"]');cosmeticsFrame?.contentWindow?.postMessage({type:"realm-profile-avatar-updated"},location.origin);
}finally{avatarSaving=false;if(saveButton)saveButton.disabled=false;if(fileInput)fileInput.disabled=false;if(removeButton)removeButton.disabled=false;}
}
async function saveSettingsProfile(){
 if(avatarSaving){$("#settings-profile-message").textContent="Please wait until the avatar upload finishes.";return;}
 if(!requireUser())return;
 if(!db?.auth){$("#settings-profile-message").textContent="Supabase is not ready. Refresh and try again.";return}
 const btn=$("#settings-profile-save"),msg=$("#settings-profile-message");
 const displayName=$("#settings-profile-display-name").value.trim();
 if(displayName.length<2){msg.textContent="Display name must contain at least 2 characters.";return}
 btn.disabled=true;msg.textContent="SAVING PROFILE…";
 try{
  const savedGames=favoriteGamePicksLoaded?[...selectedHomeGames]:null;
  const row={user_id:user.id,display_name:displayName,roblox_username:$("#settings-profile-roblox").value.trim(),favorite_game:savedGames?savedGames[0]||"":$("#settings-profile-favorite-game")?.value.trim()||"",games:savedGames?savedGames.join(", "):$("#settings-profile-games")?.value.trim()||"",bio:$("#settings-profile-bio").value.trim(),social_links:Object.fromEntries(["discord","youtube","tiktok","instagram","x","twitch","github"].map(k=>[k,$("#settings-social-"+k)?.value.trim()||""])),avatar_url:profileAvatarData||"",updated_at:new Date().toISOString()};
  const saved=await saveProfileOnServer(row);
  profileAvatarData=saved.profile.avatar_url||"";
  user={...user,user_metadata:{...(user.user_metadata||{}),display_name:row.display_name,roblox_username:row.roblox_username,avatar_url:profileAvatarData}};
  header(user);
  renderSettingsAvatar();await refresh();await loadCommunityGameMembers();
  msg.textContent=saved.metadata_synced?"PUBLIC PROFILE SAVED SUCCESSFULLY.":"PROFILE SAVED. Account display sync warning.";
  toast("Profile saved.");
 }catch(e){const m=String(e?.message||"");msg.textContent=/row-level security|permission denied|42501/i.test(m)?"SAVE FAILED: Supabase is blocking this write. Run profiles-setup.sql in Supabase SQL Editor and retry.":"SAVE FAILED: "+(e?.message||errMsg(e))}
 finally{btn.disabled=false}
}
async function saveDisplayName(){
 if(!requireUser())return;
 const value=$("#settings-name").value.trim(),msg=$("#settings-name-message"),btn=$("#settings-name-save");
 if(value.length<2||value.length>40){msg.textContent="Use 2 to 40 characters.";return}
 btn.disabled=true;msg.textContent="SAVING PROFILE…";
 try{
  await updateAuthorNameOnServer(value);
  const{data:refreshed,error:refreshError}=await db.auth.refreshSession();
  if(refreshError)throw refreshError;
  user=refreshed.session?.user||user;header(user);
  await refresh();
  if(activeScript){activeScript=scripts.find(x=>Number(x.id)===Number(activeScript.id))||activeScript;$("#detail-description").textContent=(activeScript.category||"Other")+" // by "+(activeScript.author_name||"Realm member")+" — "+activeScript.description;await loadComments(activeScript.id)}
  msg.textContent="DISPLAY NAME UPDATED.";
  toast("Display name updated.");
 }catch(e){msg.textContent=errMsg(e)}
 finally{btn.disabled=false}
}
async function savePassword(){
 if(!requireUser())return;
 const p=$("#settings-password").value,c=$("#settings-password-confirm").value,msg=$("#settings-password-message"),btn=$("#settings-password-save");
 if(p.length<6){msg.textContent="Password must be at least 6 characters.";return}
 if(p!==c){msg.textContent="The passwords do not match.";return}
 btn.disabled=true;msg.textContent="UPDATING PASSWORD…";
 try{const{error}=await db.auth.updateUser({password:p});if(error)throw error;$("#settings-password").value="";$("#settings-password-confirm").value="";msg.textContent="PASSWORD UPDATED.";toast("Password changed successfully.")}catch(e){msg.textContent=errMsg(e)}finally{btn.disabled=false}
}

 async function issueRealmDyserKey(){
  const button=$("#realm-dyser-issue"),message=$("#realm-dyser-message"),result=$("#realm-dyser-result"),output=$("#realm-dyser-key");
  if(!user||user.id!==REALM_DYSER_OWNER_ID){message.textContent="OWNER ACCOUNT REQUIRED.";return}
  if(!db?.auth){message.textContent="AUTHENTICATION IS NOT READY. REFRESH AND TRY AGAIN.";return}
  button.disabled=true;message.textContent="GENERATING KEY…";result.classList.add("hidden");
  try{
   const{data:sessionData,error:sessionError}=await db.auth.getSession();
   if(sessionError)throw sessionError;
   const accessToken=sessionData.session?.access_token;
   if(!accessToken)throw new Error("Your session expired. Log in again.");
   const response=await fetch(SUPABASE_URL+"/functions/v1/realm-dyser",{
    method:"POST",
    headers:{"Content-Type":"application/json","apikey":KEY,"Authorization":"Bearer "+accessToken},
    body:JSON.stringify({action:"issue"})
   });
   const payload=await response.json().catch(()=>({}));
   if(!response.ok||!payload.success||!payload.key)throw new Error(payload.error||"Key generation failed. Check OWNER_USER_ID and the Edge Function logs.");
   output.textContent=payload.key;result.classList.remove("hidden");message.textContent="PERMANENT KEY CREATED. SAVE IT NOW.";
  }catch(e){message.textContent=errMsg(e)}
  finally{button.disabled=false}
 }
 async function loadRoleSettings(){
  const realmNav=$("#settings-realm-dyser-nav");if(realmNav)realmNav.classList.toggle("hidden",!user||user.id!==REALM_DYSER_OWNER_ID);
  const area=$("#settings-role-area"),status=$("#settings-role-status"),manager=$("#settings-role-manager"),keyNav=$("#settings-key-management-nav");
  if(!user){area.hidden=true;if(keyNav)keyNav.classList.add("hidden");return}
  area.hidden=false;manager.hidden=true;status.textContent="CHECKING YOUR ROLE…";
  // Use only a previously server-confirmed role to reveal the tab immediately; permissions are rechecked below.
  try{const cachedRole=localStorage.getItem("dyserrealm-role-cache:"+user.id);if(keyNav)keyNav.classList.toggle("hidden",!["creator","admin"].includes(String(cachedRole||"").toLowerCase()))}catch{}
  const{data,error}=await db.from("site_roles").select("role").eq("user_id",user.id).maybeSingle();
  if(error){status.textContent="ROLE CHECK UNAVAILABLE. Run role-management-setup.sql in Supabase SQL Editor.";return}
  const role=String(data?.role||"user").toLowerCase();
  try{if(["creator","admin"].includes(role))localStorage.setItem("dyserrealm-role-cache:"+user.id,role);else localStorage.removeItem("dyserrealm-role-cache:"+user.id)}catch{}
  if(keyNav)keyNav.classList.toggle("hidden",!["creator","admin"].includes(role));
  status.textContent="YOUR ROLE: "+(role==="creator"?"✦ CREATOR":role==="admin"?"ADMIN":"MEMBER / NO SPECIAL ROLE");status.dataset.role=role;
  if(!["creator","admin"].includes(role))return;manager.hidden=false;
  if(role==="admin"){$("#role-assign-button").hidden=true;$("#role-target-email").disabled=true;$("#role-target-role").disabled=true;$("#settings-role-list").hidden=true}else await loadRoleAccounts();
  await Promise.all([loadBanList(),loadWarningList(),loadGuardianQueue()]);
 }
 async function loadRoleAccounts(){
  const list=$("#settings-role-list");list.innerHTML='<p class="loading">LOADING ACCOUNTS…</p>';
  let data;try{const result=await manageSiteRoleOnServer("list");data=result.accounts||[]}catch(error){list.textContent="Could not load accounts. "+error.message;return}
  if(!data?.length){list.textContent="No registered accounts found.";return}
  list.innerHTML=data.map(row=>{const role=row.role||"user",isSelf=row.user_id===user?.id;return '<article class="settings-role-row"><div class="settings-role-account"><strong>'+esc(row.email||"Unknown email")+'</strong><span class="settings-role-chip '+esc(role)+'">'+esc(role.toUpperCase())+'</span></div><div class="settings-role-actions"><button type="button" class="mini-btn" data-role-target="'+esc(row.email||"")+'" data-role-value="admin" '+(isSelf||role==="admin"?'disabled':'')+'>MAKE ADMIN</button><button type="button" class="mini-btn" data-role-target="'+esc(row.email||"")+'" data-role-value="creator" '+(isSelf||role==="creator"?'disabled':'')+'>MAKE CREATOR</button><button type="button" class="mini-btn delete-script-btn" data-role-target="'+esc(row.email||"")+'" data-role-value="user" '+(isSelf||role==="user"?'disabled':'')+'>REMOVE</button></div></article>'}).join("");
 }
 async function loadBanList(){
  const list=$("#settings-ban-list");list.innerHTML='<p class="loading">LOADING BANS…</p>';
  try{
   const result=await manageModerationOnServer("list-bans");
   const bans=(result.bans||[]).filter(row=>row.ban_until===null||new Date(row.ban_until)>new Date());
   if(!bans.length){list.innerHTML='<p class="loading">NO ACTIVE BANS.</p>';return}
   list.innerHTML=bans.map(row=>'<article class="settings-role-row"><div class="settings-role-account"><strong>'+esc(row.email||"Unknown email")+'</strong><span class="settings-role-chip admin">'+(row.ban_until===null?"PERMANENT":"UNTIL "+esc(new Date(row.ban_until).toLocaleString("en-US")))+'</span><small>'+esc(row.reason||"No reason provided")+'</small></div><div class="settings-role-actions"><button type="button" class="mini-btn" data-unban-email="'+esc(row.email||"")+'">UNBAN</button></div></article>').join("");
  }catch(error){list.textContent=error.message||"Could not load bans."}
 }
 async function loadGuardianQueue(){
  const list=$("#guardian-review-list"),message=$("#guardian-queue-message"),filter=$("#guardian-status-filter");
  if(!list||!message)return;
  list.innerHTML='<p class="loading">SYNCING GUARDIAN…</p>';message.textContent="FETCHING REVIEW RECORDS…";
  try{
   const status=filter?.value||"pending";
   const result=await manageModerationOnServer("list-guardian",{status});
   const records=result.records||[];
   message.textContent=records.length+" RECORD"+(records.length===1?"":"S")+" / "+(status==="all"?"ALL STATUSES":status.toUpperCase());
   if(!records.length){list.innerHTML='<div class="guardian-empty"><span>✓</span><strong>NO DETECTIONS IN THIS VIEW</strong><small>New flagged posts and comments will appear here.</small></div>';return}
   const labels={many_links:"Multiple links",repeated_characters:"Repeated characters",repeated_word:"Repeated word spam",repeated_lines:"Repeated lines",excessive_caps:"Excessive uppercase"};
   list.innerHTML=records.map(row=>{
    const reasons=(row.reasons||[]).map(reason=>'<span class="guardian-reason">'+esc(labels[reason]||reason.replace(/_/g," "))+'</span>').join("");
    const statusLabel=String(row.status||"pending").toUpperCase();
    const dateLabel=row.created_at?new Date(row.created_at).toLocaleString():"Unknown date";
    const contentType=String(row.content_type||"content").toUpperCase();
    const excerpt=esc(row.content_excerpt||"");
    const actions=row.status==="pending"?'<div class="guardian-review-actions"><button type="button" class="mini-btn" data-guardian-id="'+Number(row.id)+'" data-guardian-status="reviewed">MARK REVIEWED</button><button type="button" class="mini-btn guardian-dismiss" data-guardian-id="'+Number(row.id)+'" data-guardian-status="dismissed">DISMISS FLAG</button></div>':"";
    return '<article class="guardian-review-card"><div class="guardian-review-top"><div><span class="guardian-type">'+contentType+'</span><span class="guardian-severity '+esc(row.severity||"low")+'">'+esc(String(row.severity||"low").toUpperCase())+' SIGNAL</span></div><span class="guardian-status '+esc(row.status||"pending")+'">'+statusLabel+'</span></div><div class="guardian-author"><img src="assets/guardian/dyser-guardian.svg" alt="" class="guardian-mini-avatar"><div><strong>'+esc(row.author_name||"Realm member")+'</strong><small>FLAGGED BY DYSER GUARDIAN · '+esc(dateLabel)+'</small></div></div><p class="guardian-excerpt">'+excerpt+'</p><div class="guardian-reasons">'+reasons+'</div><small class="guardian-record-id">RECORD #'+Number(row.id)+' · CONTENT ID '+Number(row.content_id)+'</small>'+actions+'</article>';
   }).join("");
  }catch(error){message.textContent="GUARDIAN QUEUE UNAVAILABLE";list.textContent=error.message||"Could not load Guardian records."}
 }
 async function updateGuardianRecord(id,status){
  const message=$("#guardian-queue-message");
  try{
   await manageModerationOnServer("set-guardian-status",{id:Number(id),status});
   message.textContent="REVIEW STATUS SAVED.";
   await loadGuardianQueue();
  }catch(error){message.textContent=error.message||"Could not update this review record."}
 }
 async function loadWarningList(){
  const list=$("#settings-warning-list");list.innerHTML='<p class="loading">LOADING WARNINGS…</p>';
  try{
   const result=await manageModerationOnServer("list-warnings"),warnings=result.warnings||[];
   if(!warnings.length){list.innerHTML='<p class="loading">NO WARNINGS RECORDED.</p>';return}
   list.innerHTML=warnings.map(row=>'<article class="settings-role-row"><div class="settings-role-account"><strong>'+esc(row.email||"Unknown email")+'</strong><span class="settings-role-chip admin">'+Number(row.warning_count||0)+' / 3 WARNINGS</span><small>Next automatic ban: '+esc(row.next_ban_label||"1 DAY")+(row.ban_level>0?' · escalation level '+Number(row.ban_level+1):'')+'</small>'+(row.latest_reason?'<small>Last warning: '+esc(row.latest_reason)+'</small>':'')+'</div></article>').join("");
  }catch(error){list.textContent=error.message||"Could not load warnings."}
 }
 async function issueSiteWarning(){
  const email=$("#warning-target-email").value.trim(),reason=$("#warning-reason").value.trim(),msg=$("#settings-warning-message"),button=$("#warning-issue-button");
  if(!email||!email.includes("@")){msg.textContent="Enter the account email.";return}
  if(!reason){msg.textContent="Enter a reason for the warning.";return}
  if(email.toLowerCase()===user?.email?.toLowerCase()){msg.textContent="You cannot warn your own account.";return}
  button.disabled=true;msg.textContent="ISSUING WARNING…";
  try{
   const response=await manageModerationOnServer("issue-warning",{email,reason});
   const result=response.result||{};
   if(result?.auto_banned)msg.textContent="3 WARNINGS REACHED. AUTOMATIC BAN APPLIED: "+(result.ban_until?new Date(result.ban_until).toLocaleString("en-US"):"PERMANENT BAN")+".";
   else msg.textContent="WARNING ISSUED. ACCOUNT NOW HAS "+Number(result?.warning_count||0)+" / 3 WARNINGS.";
   $("#warning-target-email").value="";$("#warning-reason").value="";
   await Promise.all([loadWarningList(),loadBanList()]);
   toast(result?.auto_banned?"Three warnings reached; automatic ban applied.":"Warning issued.");
  }catch(e){msg.textContent=/function .* does not exist|schema cache/i.test(e.message||"")?"Run the updated ban-management-setup.sql in Supabase SQL Editor.":e.message||"Could not issue warning."}
  finally{button.disabled=false}
 }
 async function applySiteBan(){
  const email=$("#ban-target-email").value.trim(),duration=$("#ban-duration").value,reason=$("#ban-reason").value.trim(),msg=$("#settings-ban-message"),button=$("#ban-apply-button");
  if(!email||!email.includes("@")){msg.textContent="Enter the account email.";return}
  if(email.toLowerCase()===user?.email?.toLowerCase()){msg.textContent="You cannot ban your own account.";return}
  button.disabled=true;msg.textContent="APPLYING BAN…";
  try{await manageModerationOnServer("set-ban",{email,duration_minutes:duration==="permanent"?null:Number(duration),reason});msg.textContent="BAN APPLIED TO "+email.toUpperCase()+".";$("#ban-target-email").value="";$("#ban-reason").value="";await loadBanList();toast("Account ban updated.")}
  catch(e){msg.textContent=/function .* does not exist|schema cache/i.test(e.message||"")?"Run ban-management-setup.sql in Supabase SQL Editor.":e.message||"Could not apply ban."}
  finally{button.disabled=false}
 }
 async function removeSiteBan(email){
  const msg=$("#settings-ban-message");if(!confirm("Remove the ban for "+email+"?"))return;msg.textContent="REMOVING BAN…";
  try{await manageModerationOnServer("unban",{email});msg.textContent="BAN REMOVED FOR "+email.toUpperCase()+".";await loadBanList();toast("Account unbanned.");}
  catch(error){msg.textContent=error.message||"Could not remove ban.";}
 }
 async function assignSiteRole(email,role){
  const msg=$("#settings-role-message"),button=$("#role-assign-button");
  email=email.trim();
  if(!email||!email.includes("@")){msg.textContent="Enter the account email.";return}
  if(!["creator","admin","user"].includes(role)){msg.textContent="Choose a valid role.";return}
  button.disabled=true;msg.textContent="UPDATING ROLE…";
  try{
   await manageSiteRoleOnServer("set",email,role);
   msg.textContent="ROLE UPDATED FOR "+email.toUpperCase()+".";
   $("#role-target-email").value="";
   await loadRoleAccounts();
   toast("Account role updated.");
  }catch(e){msg.textContent=/function .* does not exist|schema cache/i.test(e.message||"")?"Role tools are not installed yet. Run role-management-setup.sql in Supabase SQL Editor.":e.message||"Could not update role."}
  finally{button.disabled=false}
 }
 async function toggleSaved(id){if(!requireUser())return;id=Number(id);const wasSaved=saved.has(id);try{await manageFavoriteOnServer(wasSaved?"remove":"add",id);if(wasSaved){saved.delete(id);toast("Removed from saved scripts.")}else{saved.add(id);toast("Script saved to your account.")}renderScripts()}catch(error){toast(errMsg(error))}}
function beginEditScript(){if(!requireUser()||!activeScript||activeScript.author_id!==user.id)return;editingScriptId=activeScript.id;$("#script-form").reset();$("#script-name").value=activeScript.title||"";$("#script-category").value=activeScript.category||"Other";$("#script-description").value=activeScript.description||"";$("#script-code").value=activeScript.code||"";$("#script-price").value=Number(activeScript.price||0);$("#script-price-currency").value=activeScript.price_currency||"Robux";$("#script-discount").value=String(discountPercent(activeScript));$("#script-price").step=$("#script-price-currency").value==="Robux"?"1":"0.01";$("#script-modal .kicker").textContent="ARCHIVE / EDIT YOUR SCRIPT";$("#script-modal h2").textContent="EDIT SCRIPT.";$("#script-form button[type=submit]").textContent="SAVE CHANGES ↗";$("#script-media-fields").classList.add("hidden");$("#script-message").textContent="Existing media will be kept unchanged.";clearImagePreviews();close("detail-modal");open("script-modal")} async function deleteScript(id){
 if(!requireUser())return;
 const item=scripts.find(x=>Number(x.id)===Number(id));
 if(!item||item.author_id!==user.id)return toast("You can delete only scripts you published.");
 if(!confirm('Delete "'+item.title+'" and its images? This cannot be undone.'))return;
 try{
  const result=await deleteScriptOnServer(item.id);
  if(activeScript&&Number(activeScript.id)===Number(item.id)){close("detail-modal");activeScript=null}
  await loadSaved();
  await loadScripts();
  toast(result.cleanup_failed?"Script deleted, but some media files could not be removed.":"Your script was deleted.");
 }catch(error){toast(error.message||"The server could not delete your script.")}
}
function genKey(){let n=Math.max(3,Math.min(6,Number($("#key-groups").value)||4)),prefix=$("#key-prefix").value.replace(/[^a-z0-9]/gi,"").slice(0,10).toUpperCase(),alphabet="ABCDEFGHJKLMNPQRSTUVWXYZ23456789",bytes=new Uint8Array(n*4);if(!crypto?.getRandomValues)return toast("Secure random generator unavailable.");crypto.getRandomValues(bytes);let parts=[];for(let i=0;i<bytes.length;i+=4)parts.push([...bytes.slice(i,i+4)].map(b=>alphabet[b%alphabet.length]).join(""));$("#key-output").textContent=(prefix?prefix+"-":"")+parts.join("-");$("#key-message").textContent="GENERATED LOCALLY // NOT SERVER-VALIDATED"}
const MAX_SCRIPT_IMAGES=4,MAX_SCRIPT_IMAGE_BYTES=5*1024*1024,MAX_SCRIPT_VIDEOS=2,MAX_SCRIPT_VIDEO_BYTES=50*1024*1024;let imagePreviewUrls=[];
function clearImagePreviews(){imagePreviewUrls.forEach(u=>URL.revokeObjectURL(u));imagePreviewUrls=[];const p=$("#script-image-preview");if(p)p.innerHTML=""}
function validateScriptImages(files){if(files.length>MAX_SCRIPT_IMAGES)return"Choose up to 4 images.";for(const file of files){if(!["image/jpeg","image/png","image/webp","image/gif"].includes(file.type))return"Use JPG, PNG, WEBP or GIF images only.";if(file.size>MAX_SCRIPT_IMAGE_BYTES)return"Each image must be 5 MB or smaller."}return""}
function validateScriptVideos(files){if(files.length>MAX_SCRIPT_VIDEOS)return"Choose up to 2 videos.";for(const file of files){if(!["video/mp4","video/webm"].includes(file.type))return"Use MP4 or WEBM videos.";if(file.size>MAX_SCRIPT_VIDEO_BYTES)return"Each video must be 50 MB or smaller."}return""}
function renderImagePreviews(){clearImagePreviews();const input=$("#script-images"),videoInput=$("#script-videos"),preview=$("#script-image-preview"),files=[...input.files],videos=videoInput?[...videoInput.files]:[],problem=validateScriptImages(files)||validateScriptVideos(videos);if(problem){input.value="";if(videoInput)videoInput.value="";preview.textContent=problem;return}files.concat(videos).forEach(file=>{const url=URL.createObjectURL(file);imagePreviewUrls.push(url);const item=document.createElement("div");item.className="image-preview-item";const media=file.type.startsWith("video/")?document.createElement("video"):document.createElement("img");media.src=url;media.alt=file.name;if(media.tagName==="VIDEO"){media.muted=true;media.controls=true;media.playsInline=true}const caption=document.createElement("span");caption.textContent=file.name;item.append(media,caption);preview.append(item)})}
function setActiveTab(){const current=location.pathname.split("/").pop()||"index.html";$$(".site-tabs a").forEach(a=>{const active=(a.getAttribute("href")||"").split("#")[0]===current;a.classList.toggle("active-tab",active);if(active)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")});document.querySelector(".topbar nav")?.classList.remove("open")}
function initAppearanceThemeSettings(){
 const root=document.documentElement;
 const radios=Array.from(document.querySelectorAll('input[name="ui-theme"]'));
 const message=$("#ui-theme-message");
 const allowed=["dark","light"];
 const apply=value=>{
  const theme=allowed.includes(value)?value:"dark";
  root.dataset.uiTheme=theme;
  radios.forEach(r=>r.checked=r.value===theme);
  if(message)message.textContent=theme==="light"?"LIGHT THEME ACTIVE — SAVED IN THIS BROWSER.":"DARK THEME ACTIVE — SAVED IN THIS BROWSER.";
 };
 let saved="dark";
 try{const value=localStorage.getItem("dyserrealm-ui-theme");if(allowed.includes(value))saved=value}catch{}
 apply(saved);
 radios.forEach(r=>r.addEventListener("change",()=>{
  if(!r.checked)return;
  apply(r.value);
  try{localStorage.setItem("dyserrealm-ui-theme",r.value)}
  catch{if(message)message.textContent="THEME APPLIED, BUT THIS BROWSER BLOCKED LOCAL SAVING."}
 }));
}
async function initSeasonThemeSettings(){
 const allowed=["default","halloween","winter","summer","easter","newyear"];
 const radios=Array.from(document.querySelectorAll('input[name="season-theme"]'));
 if(!radios.length)return;
 const message=$("#season-theme-message"),grid=$(".season-theme-grid");
 const root=document.documentElement;
 const label=value=>({"halloween":"HALLOWEEN THEME ACTIVE — BACKGROUND IMAGE APPLIED.","winter":"WINTER THEME ACTIVE — BACKGROUND IMAGE APPLIED.","summer":"SUMMER THEME ACTIVE — BACKGROUND IMAGE APPLIED.","easter":"EASTER THEME ACTIVE — BACKGROUND IMAGE APPLIED.","newyear":"NEW YEAR THEME ACTIVE — BACKGROUND IMAGE APPLIED.","default":"ORIGINAL DYSERREALM THEME ACTIVE."}[value]||"ORIGINAL DYSERREALM THEME ACTIVE.");
 const apply=value=>{
   const theme=allowed.includes(value)?value:"default";
   root.style.removeProperty("--season-background-image");
   if(window.DyserrealmSeasonTheme?.apply) window.DyserrealmSeasonTheme.apply(theme);
   else root.dataset.seasonTheme=theme;
   radios.forEach(r=>r.checked=r.value===theme);
   if(message)message.textContent=label(theme);
 };
 let theme="default";
 try{const cached=localStorage.getItem("dyserrealm-season-theme-cache");if(allowed.includes(cached))theme=cached}catch{}
 try{
   if(window.DyserrealmSeasonTheme?.ready){
     const sharedTheme=await window.DyserrealmSeasonTheme.ready;
     if(allowed.includes(sharedTheme))theme=sharedTheme;
   }else if(db?.from){
     const {data,error}=await db.from("site_settings").select("value").eq("key","season_theme").maybeSingle();
     if(!error&&allowed.includes(data?.value)){theme=data.value;try{localStorage.setItem("dyserrealm-season-theme-cache",theme)}catch{}}
     else if(error)console.warn("Could not load shared site theme:",error.message);
   }
 }catch(e){console.warn("Could not load shared site theme",e)}
 apply(theme);
 let creator=false;
 if(user){try{const{data}=await db.from("site_roles").select("role").eq("user_id",user.id).maybeSingle();creator=data?.role==="creator"}catch{}}
 if(grid){grid.hidden=!creator;grid.style.display=creator?"":"none";if(!creator&&message)message.textContent=label(theme)+" THEME IS CONTROLLED BY THE SITE CREATOR."}
 radios.forEach(r=>{
   r.disabled=!creator;
   r.addEventListener("change",async()=>{
     if(!r.checked||!creator)return;
     radios.forEach(x=>x.disabled=true);
     if(message)message.textContent="SAVING THEME…";
     try{
       await setSiteThemeOnServer(r.value);
       apply(r.value);
       if(message)message.textContent=label(r.value)+" — SHARED WITH ALL VISITORS.";
     }catch(error){
       if(message)message.textContent="THEME SAVE FAILED: "+(error.message||"Check site-theme-setup.sql in Supabase.");
       console.error("Theme save failed",error);
     }finally{radios.forEach(x=>x.disabled=!creator)}
   });
 });
}
function events(){initCommunityGamesEvents();const avatarInput=$("#settings-avatar-file"),avatarFileName=$("#settings-avatar-file-name");if(avatarInput){avatarInput.addEventListener("click",()=>{avatarInput.value=""});avatarInput.addEventListener("change",async e=>{const file=e.target.files?.[0];if(!file)return;const msg=$("#settings-profile-message");const previousAvatar=profileAvatarData;if(avatarFileName)avatarFileName.textContent=file.name;let instantUrl="";try{instantUrl=URL.createObjectURL(file);profileAvatarData=instantUrl;renderSettingsAvatar();msg.textContent="AVATAR PREVIEW UPDATED — CHECKING AND SAVING…";const prepared=await prepareAvatar(file);await persistAvatarImmediately(prepared);if(instantUrl)URL.revokeObjectURL(instantUrl);toast("Avatar updated.")}catch(error){msg.textContent="AVATAR SHOWN IN PREVIEW, BUT NOT SAVED: "+(error.message||"Could not save avatar.");if(avatarFileName)avatarFileName.textContent=file.name;/* Keep the selected local preview visible so image processing or cloud errors do not make the avatar appear unselected. */}})}const removeAvatarButton=$("#settings-avatar-remove");if(removeAvatarButton)removeAvatarButton.onclick=async()=>{const previousAvatar=profileAvatarData;profileAvatarData="";if(avatarFileName)avatarFileName.textContent="No image selected";if(avatarInput)avatarInput.value="";renderSettingsAvatar();try{await persistAvatarImmediately(null);toast("Avatar removed.")}catch(error){profileAvatarData=previousAvatar;renderSettingsAvatar();$("#settings-profile-message").textContent="AVATAR NOT REMOVED: "+(error.message||"Could not save change.")}};
initAppearanceThemeSettings();initSeasonThemeSettings();
/* Register close controls first so they still work if a later page-specific handler fails. */
document.addEventListener("click",e=>{const button=e.target.closest("[data-close]");if(!button)return;const id=button.dataset.close;if(!id||!$("#"+id))return;e.preventDefault();e.stopImmediatePropagation();close(id)},true);
document.addEventListener("keydown",e=>{if(e.key==="Escape")$$(".modal:not(.hidden)").forEach(m=>close(m.id))});
if($("#login-open"))$("#login-open").onclick=()=>{setMode("login");open("auth-modal")};if($("#signup-open"))$("#signup-open").onclick=()=>{setMode("signup");open("auth-modal")};if($("#footer-signup"))$("#footer-signup").onclick=()=>{if(user)return toast("You're already connected.");setMode("signup");open("auth-modal")};
if($("#logout-button"))$("#logout-button").onclick=async()=>{let{error}=await db.auth.signOut();if(error)return toast(errMsg(error));header(null);await refresh();toast("Disconnected from the realm.")};
if($("#auth-switch"))$("#auth-switch").onclick=()=>setMode(mode==="signup"?"login":"signup");
if($("#auth-form"))$("#auth-form").onsubmit=async e=>{e.preventDefault();let btn=$("#auth-submit"),msg=$("#auth-message");const requiredFields=mode==="signup"?[["auth-name","Enter your display name."],["auth-username","Enter a username."],["auth-email","Enter a valid email address."],["auth-password","Enter a password of at least 6 characters."]]:[["login-identity","Enter your username or email."],["auth-password","Enter your password."]];for(const[id,message]of requiredFields){const field=$("#"+id),value=field.value.trim();if(!value||(id==="auth-email"&&!field.validity.valid)||(id==="auth-password"&&value.length<6)){msg.textContent=message;field.focus();return}}if(mode==="signup"&&!/^[A-Za-z0-9_]{3,24}$/.test($("#auth-username").value.trim())){msg.textContent="Username must be 3–24 characters and use only English letters, numbers, or underscores.";$("#auth-username").focus();return}btn.disabled=true;msg.textContent="CONTACTING AUTH SERVER…";try{if(!db?.auth&&window.supabase?.createClient){db=window.dyserrealmSupabaseClient||(window.dyserrealmSupabaseClient=window.supabase.createClient(SUPABASE_URL,KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}}));window.dyserrealmSupabaseClient=db}if(!db?.auth)throw new Error("Supabase library did not load. Open the page again in a minute; if it continues, check whether your network blocks cdn.jsdelivr.net and unpkg.com.");let r;if(mode==="signup"){const username=$("#auth-username").value.trim().toLowerCase();if(!/^[a-z0-9_]{3,24}$/.test(username))throw new Error("Username must be 3–24 characters and use only English letters, numbers, or underscores.");r=await db.auth.signUp({email:$("#auth-email").value.trim(),password:$("#auth-password").value,options:{data:{username,display_name:$("#auth-name").value.trim(),roblox_username:$("#auth-roblox").value.trim()}}});if(r.error)throw r.error;if(!r.data.session){msg.textContent="Account created. Check your email to confirm it, then log in with your new username.";return}}else{const identity=$("#login-identity").value.trim();const password=$("#auth-password").value;if(identity.includes("@")){r=await db.auth.signInWithPassword({email:identity,password})}else{const response=await fetch(SUPABASE_URL+"/functions/v1/username-login",{method:"POST",headers:{"Content-Type":"application/json","apikey":KEY,"Authorization":"Bearer "+KEY},body:JSON.stringify({username:identity,password})});const payload=await response.json().catch(()=>({}));if(!response.ok)throw new Error(payload.error||"Login failed. Check your username and password.");if(!payload.session?.access_token||!payload.session?.refresh_token)throw new Error("Login service returned no session. Check the username-login Edge Function.");const sessionResult=await db.auth.setSession({access_token:payload.session.access_token,refresh_token:payload.session.refresh_token});if(sessionResult.error)throw sessionResult.error;r={data:{user:sessionResult.data.user||payload.user,session:sessionResult.data.session},error:null}}}if(r.error)throw r.error;if(r.data.session){const ban=await db.rpc("check_my_site_ban");const b=Array.isArray(ban.data)?ban.data[0]:ban.data;const isBanned=b?.is_banned===true||b?.is_banned==="true";if(!ban.error&&isBanned){await db.auth.signOut();throw new Error("ACCOUNT BANNED"+(b.ban_until?" until "+new Date(b.ban_until).toLocaleString("en-US"):" permanently")+(b.reason?": "+b.reason:""))}}header(r.data.user);close("auth-modal");const requestedSettingsPanel=location.hash.slice(1);if($("#settings-modal")&&["settings-profile","settings-friends-panel","settings-games-panel","settings-cosmetics"].includes(requestedSettingsPanel)){open("settings-modal");const jump=requestedSettingsPanel==="settings-profile"?"settings-account-panel":requestedSettingsPanel==="settings-cosmetics"?"settings-cosmetics-panel":requestedSettingsPanel;document.querySelector('[data-settings-jump="'+jump+'"]')?.click()}if(location.pathname.split("/").pop()==="settings.html"){if($("#settings-name"))$("#settings-name").value=name();open("settings-modal");loadSettingsProfile();loadRoleSettings()}toast(mode==="signup"?"Welcome to the realm.":"You're logged in.");const returnTo=new URLSearchParams(location.search).get("return");if(returnTo==="key-generator.html"){location.href="key-generator.html";return}refresh().catch(e=>notice("You are signed in, but some content could not load: "+(e?.message||"network error")))}catch(e){msg.textContent=errMsg(e)}finally{btn.disabled=false}};
["write-open","hero-write","empty-write"].forEach(id=>{const el=$("#"+id);if(el)el.onclick=()=>{if(!requireUser())return;$("#post-form").reset();$("#post-message").textContent="";open("post-modal")}});
if($("#post-form"))$("#post-form").onsubmit=async e=>{e.preventDefault();if(!requireUser())return;let b=e.submitter;b.disabled=true;$("#post-message").textContent="TRANSMITTING…";try{await publishPostOnServer({title:$("#post-name").value.trim(),category:$("#post-category").value,body:$("#post-body").value.trim()})}catch(error){b.disabled=false;$("#post-message").textContent=errMsg(error);return}b.disabled=false;close("post-modal");await loadPosts();toast("Post published.")};
if($("#script-open"))$("#script-open").onclick=()=>{if(!requireUser())return;editingScriptId=null;$("#script-form").reset();$("#script-price").step="1";$("#script-modal .kicker").textContent="UPLOAD TO ARCHIVE";$("#script-modal h2").textContent="PUBLISH SCRIPT.";$("#script-form button[type=submit]").textContent="PUBLISH TO LIBRARY ↗";$("#script-media-fields").classList.remove("hidden");clearImagePreviews();$("#script-message").textContent="";open("script-modal")};
if($("#script-images"))$("#script-images").onchange=renderImagePreviews;if($("#script-videos"))if($("#script-videos"))$("#script-videos").onchange=renderImagePreviews;if($("#script-price-currency"))$("#script-price-currency").onchange=()=>{$("#script-price").step=$("#script-price-currency").value==="Robux"?"1":"0.01";if($("#script-price-currency").value==="Robux"&&!Number.isInteger(Number($("#script-price").value)))$("#script-price").value=Math.round(Number($("#script-price").value)||0)};
if($("#script-form"))$("#script-form").onsubmit=async e=>{
 e.preventDefault();if(!requireUser())return;
 const b=e.submitter,input=$("#script-images"),videoInput=$("#script-videos"),files=[...input.files],videos=videoInput?[...videoInput.files]:[],message=$("#script-message"),problem=validateScriptImages(files)||validateScriptVideos(videos),price=Number($("#script-price").value),priceCurrency=$("#script-price-currency").value,discountPercentValue=Number($("#script-discount").value||0);
 if(problem){message.textContent=problem;return}
 if(!Number.isInteger(discountPercentValue)||discountPercentValue<0||discountPercentValue>90){message.textContent="Discount must be a whole number from 0% to 90%.";return}
 if(!Number.isFinite(price)||price<0||price>100000000||(priceCurrency==="Robux"&&!Number.isInteger(price))){message.textContent=priceCurrency==="Robux"?"Enter a whole-number Robux price of 0 or more.":"Enter a valid price of 0 or more.";return}
 if(editingScriptId){b.disabled=true;message.textContent="SAVING SCRIPT CHANGES…";try{await saveScriptOnServer({operation:"update",id:editingScriptId,title:$("#script-name").value.trim(),category:$("#script-category").value,description:$("#script-description").value.trim(),code:$("#script-code").value,price,price_currency:priceCurrency,discount_percent:discountPercentValue});editingScriptId=null;b.disabled=false;close("script-modal");await loadScripts();toast("Script updated successfully.");return}catch(error){message.textContent=errMsg(error);b.disabled=false;return}}b.disabled=true;let uploaded=[],saved=false,imagesStored=true;
 try{
  message.textContent="UPLOADING SCRIPT…";
  for(let i=0;i<files.length;i++){
   const file=files[i];
   message.textContent="UPLOADING IMAGE "+(i+1)+" / "+files.length+"…";
   const mediaForm=new FormData();mediaForm.append("action","upload");mediaForm.append("file",file);
   const{data:sessionData}=await db.auth.getSession(),accessToken=sessionData?.session?.access_token;
   if(!accessToken)throw new Error("Your session expired. Please log in again.");
   const response=await fetch(SUPABASE_URL+"/functions/v1/manage-script-media",{method:"POST",headers:{Authorization:"Bearer "+accessToken,apikey:KEY},body:mediaForm});
   const payload=await response.json().catch(()=>({}));
   if(!response.ok||!payload.media)throw new Error(payload.error||"Image upload failed.");
   uploaded.push(payload.media)
  }
  for(let i=0;i<videos.length;i++){
   const file=videos[i];
   message.textContent="UPLOADING VIDEO "+(i+1)+" / "+videos.length+"…";
   const mediaForm=new FormData();mediaForm.append("action","upload");mediaForm.append("file",file);
   const{data:sessionData}=await db.auth.getSession(),accessToken=sessionData?.session?.access_token;
   if(!accessToken)throw new Error("Your session expired. Please log in again.");
   const response=await fetch(SUPABASE_URL+"/functions/v1/manage-script-media",{method:"POST",headers:{Authorization:"Bearer "+accessToken,apikey:KEY},body:mediaForm});
   const payload=await response.json().catch(()=>({}));
   if(!response.ok||!payload.media)throw new Error(payload.error||"Video upload failed.");
   uploaded.push(payload.media)
  }
  const base={title:$("#script-name").value.trim(),category:$("#script-category").value,description:$("#script-description").value.trim(),code:$("#script-code").value,author_id:user.id,author_name:name(),roblox_username:roblox()};
  message.textContent="PUBLISHING SCRIPT…";
  await saveScriptOnServer({operation:"create",title:base.title,category:base.category,description:base.description,code:base.code,images:uploaded,price,price_currency:priceCurrency,discount_percent:discountPercentValue});
  saved=true
 }catch(error){
  if(uploaded.length&&!saved){try{const{data:sessionData}=await db.auth.getSession(),accessToken=sessionData?.session?.access_token;if(accessToken){const cleanupForm=new FormData();cleanupForm.append("action","remove");cleanupForm.append("paths",JSON.stringify(uploaded.map(x=>x.path)));await fetch(SUPABASE_URL+"/functions/v1/manage-script-media",{method:"POST",headers:{Authorization:"Bearer "+accessToken,apikey:KEY},body:cleanupForm})}}catch(cleanupError){console.warn("Could not clean up uploaded media:",cleanupError)}}
  message.textContent=errMsg(error);b.disabled=false;return
 }
 if(!imagesStored&&uploaded.length){try{const{data:sessionData}=await db.auth.getSession(),accessToken=sessionData?.session?.access_token;if(accessToken){const cleanupForm=new FormData();cleanupForm.append("action","remove");cleanupForm.append("paths",JSON.stringify(uploaded.map(x=>x.path)));await fetch(SUPABASE_URL+"/functions/v1/manage-script-media",{method:"POST",headers:{Authorization:"Bearer "+accessToken,apikey:KEY},body:cleanupForm})}}catch(cleanupError){console.warn("Could not clean up uploaded media:",cleanupError)}}
 b.disabled=false;close("script-modal");$("#script-form").reset();$("#script-price").step="1";clearImagePreviews();await loadScripts();
 toast(imagesStored?"Script published.":"Script published, but photos need the image migration to appear. Run script-image-upload-migration.sql in Supabase SQL Editor.")
};
if($("#posts-grid"))$("#posts-grid").addEventListener("click",e=>{const b=e.target.closest("[data-delete-post]");if(b){e.preventDefault();deletePost(b.dataset.deletePost)}});if($("#post-filters"))if($("#post-filters"))$("#post-filters").onclick=e=>{let b=e.target.closest("[data-category]");if(!b)return;postsFilter=b.dataset.category;$$("[data-category]").forEach(x=>x.classList.toggle("active",x===b));loadPosts()};
if($("#script-filters"))if($("#script-filters"))$("#script-filters").onclick=e=>{const b=e.target.closest("[data-script-filter]");if(!b)return;scriptFilter=b.dataset.scriptFilter;selectedScriptSuggestionId=null;scriptPage=1;$$("[data-script-filter]").forEach(x=>x.classList.toggle("active",x===b));renderScripts()};
if($("#script-search")){
 const search=$("#script-search"),suggestions=$("#script-search-suggestions");
 search.oninput=()=>{
  clearTimeout(scriptSearchRenderTimer);
  scriptSearchRenderTimer=setTimeout(()=>{
   committedScriptSearch=null;
   selectedScriptSuggestionId=null;
   scriptPage=1;
   renderScripts();
  },120);
 };
 search.addEventListener("focus",()=>{if(search.value.trim())renderScriptSearchSuggestions(search.value)});
 search.addEventListener("keydown",e=>{
  if(e.key!=="Enter"&&e.key!=="Escape")return;
  clearTimeout(scriptSearchRenderTimer);
  if(e.key==="Enter"){
   e.preventDefault();
   selectedScriptSuggestionId=null;
   committedScriptSearch=search.value.trim();
   scriptPage=1;
   renderScripts();
  }else{
   search.value="";
   committedScriptSearch=null;
   selectedScriptSuggestionId=null;
   scriptPage=1;
   renderScripts();
  }
 });
 if(suggestions)suggestions.addEventListener("click",e=>{
  const b=e.target.closest("[data-script-suggestion]");
  if(!b)return;
  const found=scripts.find(s=>String(s.id)===b.dataset.scriptSuggestion);
  if(!found)return;
  clearTimeout(scriptSearchRenderTimer);
  selectedScriptSuggestionId=String(found.id);
  committedScriptSearch=search.value.trim();
  scriptPage=1;
  renderScripts();
  search.focus();
 });
 document.addEventListener("click",e=>{if(!e.target.closest(".script-search-wrap")&&suggestions)suggestions.classList.add("hidden")});
}
if($("#scripts-pagination"))if($("#scripts-pagination"))$("#scripts-pagination").onclick=e=>{const b=e.target.closest("[data-script-page]");if(!b||b.disabled)return;scriptPage=Number(b.dataset.scriptPage)||1;renderScripts();$("#scripts-grid").scrollIntoView({behavior:"smooth",block:"start"})};if($("#scripts-grid"))if($("#scripts-grid"))$("#scripts-grid").onclick=e=>{let d=e.target.closest("[data-delete-script]"),v=e.target.closest("[data-view]"),s=e.target.closest("[data-save]");if(d){deleteScript(d.dataset.deleteScript);return}if(v)showScript(v.dataset.view);if(s)toggleSaved(s.dataset.save)};
if($("#detail-edit"))if($("#detail-edit"))$("#detail-edit").onclick=beginEditScript;if($("#detail-copy"))if($("#detail-copy"))$("#detail-copy").onclick=async()=>{
 const target=activeScript;if(!target?.code){toast("Script code is not loaded.");return}
 try{
  await navigator.clipboard.writeText(target.code);
  if(user?.id){
   const{data:sessionData}=await db.auth.getSession();
   const accessToken=sessionData?.session?.access_token;
   if(!accessToken){toast("Code copied, but your session expired. Log in again.");return}
   const response=await fetch(SUPABASE_URL+"/functions/v1/manage-script-copy",{
    method:"POST",
    headers:{"Content-Type":"application/json","Authorization":"Bearer "+accessToken,"apikey":KEY},
    body:JSON.stringify({script_id:Number(target.id)})
   });
   const result=await response.json().catch(()=>({}));
   if(response.ok&&result.success){
    const count=Number(result.copy_count||0);target.copy_count=count;
    const cached=scripts.find(x=>Number(x.id)===Number(target.id));if(cached)cached.copy_count=count;
    if($("#detail-copy-count"))$("#detail-copy-count").textContent="COPIED BY "+count+" PLAYERS";
    renderScripts();
    toast("Code copied.");
   }else{toast("Code copied, but the counter could not be updated.");console.error("manage-script-copy:",result)}
  }else{toast("Code copied. Sign in to count your copy.")}
 }catch{toast("Clipboard access denied by browser.")}
};if($("#detail-delete"))if($("#detail-delete"))$("#detail-delete").onclick=()=>{if(activeScript)deleteScript(activeScript.id)};if($("#settings-open"))if($("#settings-open"))$("#settings-open").onclick=(event)=>{if(location.pathname.split("/").pop()!=="index.html"&&location.pathname.split("/").pop()!==""){event?.preventDefault?.();try{sessionStorage.setItem("dyserrealm-settings-return","1");sessionStorage.setItem("dyserrealm-settings-return-url",location.pathname+location.search+location.hash)}catch(e){}location.href="settings.html#settings-profile";return;}try{sessionStorage.removeItem("dyserrealm-settings-return");sessionStorage.removeItem("dyserrealm-settings-return-url")}catch(e){}if(!requireUser())return;if($("#settings-name"))$("#settings-name").value=name();["settings-name-message","settings-profile-message","settings-password-message","settings-role-message","settings-ban-message"].forEach(id=>{const el=$("#"+id);if(el)el.textContent=""});["settings-password","settings-password-confirm"].forEach(id=>{const el=$("#"+id);if(el)el.value=""});if(!$("#settings-modal")){location.href="settings.html#settings-profile";return;}open("settings-modal");loadSettingsProfile();loadRoleSettings()};if($("#realm-dyser-issue"))if($("#realm-dyser-issue"))$("#realm-dyser-issue").onclick=issueRealmDyserKey;
if($("#realm-dyser-copy"))if($("#realm-dyser-copy"))$("#realm-dyser-copy").onclick=async()=>{const value=$("#realm-dyser-key")?.textContent||"";if(!value)return;try{await navigator.clipboard.writeText(value);$("#realm-dyser-message").textContent="KEY COPIED TO CLIPBOARD."}catch{$("#realm-dyser-message").textContent="CLIPBOARD ACCESS DENIED."}};
if($("#settings-profile-save")){if($("#settings-profile-save"))$("#settings-profile-save").onclick=saveSettingsProfile;$("#settings-profile-display-name")?.addEventListener("input",()=>{if(!profileAvatarData)renderSettingsAvatar()});$$(".settings-nav-item").forEach(b=>b.onclick=()=>{const targetId=b.dataset.settingsJump;const target=document.getElementById(targetId);if(!target)return;$$(".settings-tab-panel").forEach(p=>p.classList.toggle("active",p.id===targetId));$$(".settings-nav-item").forEach(x=>x.classList.toggle("active",x===b));document.body.classList.toggle("key-manager-open",targetId==="settings-key-management-panel");const workspace=$("#settings-form .settings-workspace");if(workspace)workspace.scrollTop=0;});if($("#settings-name-save"))if($("#settings-name-save"))$("#settings-name-save").onclick=saveDisplayName;if($("#settings-password-save"))if($("#settings-password-save"))$("#settings-password-save").onclick=savePassword;if($("#role-assign-button"))if($("#role-assign-button"))$("#role-assign-button").onclick=()=>assignSiteRole($("#role-target-email").value,$("#role-target-role").value);if($("#settings-role-list"))if($("#settings-role-list"))$("#settings-role-list").onclick=e=>{const b=e.target.closest("[data-role-target]");if(!b||b.disabled)return;const role=b.dataset.roleValue,email=b.dataset.roleTarget;if(confirm("Set "+email+" role to "+role.toUpperCase()+"?"))assignSiteRole(email,role)};if($("#warning-issue-button"))if($("#warning-issue-button"))$("#warning-issue-button").onclick=issueSiteWarning;if($("#ban-apply-button"))if($("#ban-apply-button"))$("#ban-apply-button").onclick=applySiteBan;if($("#settings-ban-list"))if($("#settings-ban-list"))$("#settings-ban-list").onclick=e=>{const b=e.target.closest("[data-unban-email]");if(b)removeSiteBan(b.dataset.unbanEmail)};if($("#guardian-refresh"))$("#guardian-refresh").onclick=loadGuardianQueue;if($("#guardian-status-filter"))$("#guardian-status-filter").onchange=loadGuardianQueue;if($("#guardian-review-list"))$("#guardian-review-list").onclick=e=>{const b=e.target.closest("[data-guardian-id][data-guardian-status]");if(b&&!b.disabled){b.disabled=true;updateGuardianRecord(b.dataset.guardianId,b.dataset.guardianStatus)}}};if($("#comments-login"))if($("#comments-login"))$("#comments-login").onclick=()=>{close("detail-modal");setMode("login");open("auth-modal")};if($("#comment-form"))$("#comment-form").onsubmit=async e=>{
 e.preventDefault();
 if(!requireUser()||!activeScript)return;
 const btn=$("#comment-submit"),msg=$("#comment-message"),body=$("#comment-body").value.trim();
 if(!body){msg.textContent="Write a comment first.";return}
 btn.disabled=true;msg.textContent="POSTING…";
 try{
  await manageCommentOnServer({operation:"create",script_id:activeScript.id,body});
  $("#comment-body").value="";msg.textContent="";
  await loadComments(activeScript.id);toast("Comment posted.");
 }catch(error){
  msg.textContent=/relation .* does not exist|Could not find the table/i.test(error.message||"")?"Run script-comments-settings.sql in Supabase SQL Editor first.":(error.message||"Could not post comment.");
 }finally{btn.disabled=false}
};
if($("#comments-list"))$("#comments-list").onclick=async e=>{const profileButton=e.target.closest("[data-comment-user]");if(profileButton){e.preventDefault();showCommentProfile(profileButton.dataset.commentUser,profileButton);return}const edit=e.target.closest("[data-edit-comment]");if(edit&&requireUser()){const article=edit.closest(".comment-item"),current=article?.querySelector("p")?.textContent||"",body=prompt("Edit your comment:",current);if(body===null)return;const value=body.trim();if(!value)return toast("Comment cannot be empty.");if(value.length>2000)return toast("Comment is too long (maximum 2000 characters).");try{await manageCommentOnServer({operation:"update",id:edit.dataset.editComment,body:value});await loadComments(activeScript.id);toast("Comment updated.")}catch(error){toast(error.message||"Comment was not updated.")}return}const b=e.target.closest("[data-delete-comment]");if(!b||!requireUser())return;if(!confirm("Delete your comment?"))return;try{await manageCommentOnServer({operation:"delete",id:b.dataset.deleteComment});await loadComments(activeScript.id);toast("Comment deleted.")}catch(error){toast(error.message||"Comment was not deleted.")}};
if($("#generate-key"))if($("#generate-key"))$("#generate-key").onclick=genKey;if($("#copy-key"))if($("#copy-key"))$("#copy-key").onclick=async()=>{try{await navigator.clipboard.writeText($("#key-output").textContent);$("#key-message").textContent="COPIED TO CLIPBOARD"}catch{$("#key-message").textContent="CLIPBOARD ACCESS DENIED"}};
$$("[data-close]").forEach(button=>button.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();const id=button.dataset.close;if(id&&$("#"+id))close(id)}));document.addEventListener("click",e=>{const tabLink=e.target.closest("a[data-tab]");if(tabLink){const id=tabLink.dataset.tab;if(["home","feed","library"].includes(id)){return}}const closeButton=e.target.closest("[data-close]");if(closeButton){e.preventDefault();close(closeButton.dataset.close);return}const openButton=e.target.closest("[data-open]");if(openButton){e.preventDefault();open(openButton.dataset.open)}});document.addEventListener("keydown",e=>{if(e.key==="Escape")$$(".modal:not(.hidden)").forEach(m=>close(m.id))});if($("#mobile-menu"))if($("#mobile-menu"))$("#mobile-menu").onclick=()=>document.querySelector(".topbar nav")?.classList.toggle("open");$$(".topbar nav a").forEach(a=>a.onclick=()=>document.querySelector(".topbar nav").classList.remove("open"))}
async function init(){events();genKey();const standalone=location.pathname.split("/").pop()==="settings.html";if(!window.supabase?.createClient){notice("Supabase client failed to load. Check connection and refresh.");$("#posts-grid").innerHTML="";$("#scripts-grid").innerHTML="";return}try{db=window.DyserrealmCore?.db||window.dyserrealmSupabaseClient||window.supabase.createClient(SUPABASE_URL,KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});window.dyserrealmSupabaseClient=db;let{data,error}=await db.auth.getSession();if(error)throw error;let initialUser=data.session?.user||null;header(initialUser);if(initialUser){loadHeaderAvatar(initialUser);if(standalone){if($("#settings-name"))$("#settings-name").value=name(initialUser);open("settings-modal");loadSettingsProfile();loadRoleSettings()}}else if(standalone){setMode("login");open("auth-modal")}const themeTask=initSeasonThemeSettings();if(initialUser&&!standalone){try{const ban=await db.rpc("check_my_site_ban");if(!ban.error){const b=Array.isArray(ban.data)?ban.data[0]:ban.data;const isBanned=b?.is_banned===true||b?.is_banned==="true";if(isBanned){await db.auth.signOut();initialUser=null;header(null);toast("ACCOUNT BANNED"+(b.ban_until?" until "+new Date(b.ban_until).toLocaleString("en-US"):" permanently")+(b.reason?": "+b.reason:""))}}}catch(banError){console.warn("Ban status check failed; keeping restored session active.",banError)}}await themeTask;if(!standalone)await refresh();const params=new URLSearchParams(location.search);if(params.get("auth")==="login"||params.get("auth")==="signup"){setMode(params.get("auth")==="signup"?"signup":"login");open("auth-modal")}}catch(e){notice(errMsg(e));$("#posts-grid").innerHTML="";$("#scripts-grid").innerHTML=""}if(window.DyserrealmCore?.onAuthChange){window.DyserrealmCore.onAuthChange(next=>{let changed=user?.id!==next?.id;header(next);initSeasonThemeSettings();if(next)loadHeaderAvatar(next);if(changed&&!standalone)refresh().catch(e=>notice(errMsg(e)))})}else if(db?.auth){db.auth.onAuthStateChange((_event,session)=>{let next=session?.user||null,changed=user?.id!==next?.id;header(next);initSeasonThemeSettings();if(next)loadHeaderAvatar(next);if(changed&&!standalone)refresh().catch(e=>notice(errMsg(e)))})}}
document.addEventListener("click",event=>{const button=event.target.closest(".settings-nav-item[data-settings-jump]");if(!button)return;const form=document.getElementById("settings-form");if(!form)return;const targetId=button.dataset.settingsJump;const target=form.querySelector("#"+CSS.escape(targetId));if(!target)return;event.preventDefault();form.querySelectorAll(".settings-tab-panel").forEach(panel=>{panel.classList.toggle("active",panel.id===targetId)});form.querySelectorAll(".settings-nav-item").forEach(item=>{item.classList.toggle("active",item===button)});document.body.classList.toggle("key-manager-open",targetId==="settings-key-management-panel");const workspace=form.querySelector(".settings-workspace");if(workspace)workspace.scrollTop=0;},true);
window.addEventListener("message",event=>{if(event.origin!==location.origin||event.data?.type!=="realm-cosmetics-updated")return;realmLoadoutsByUser={};realmCosmeticsById={};realmCosmeticsLoaded=false;commentProfileCache.clear();if(user?.id)loadHeaderAvatar(user);if($("#posts-grid"))loadPosts();if($("#scripts-grid"))loadScripts()});
document.addEventListener("DOMContentLoaded",()=>{setActiveTab();init().then(()=>{const standalone=location.pathname.split("/").pop()==="settings.html";if(standalone){if(user&&["#settings-friends-panel","#settings-games-panel"].includes(location.hash))document.querySelector('[data-settings-jump="'+location.hash.slice(1)+'"]')?.click();return}const wantsSettings=location.hash==="#settings-profile"||location.hash==="#settings-cosmetics"||location.hash==="#settings-friends-panel"||location.hash==="#settings-games-panel";if(!wantsSettings)return;if(!user){setMode("login");open("auth-modal");toast("Log in to open Settings.");return;}const settingsName=$("#settings-name");if(settingsName)settingsName.value=name();open("settings-modal");loadSettingsProfile();loadRoleSettings();if(location.hash==="#settings-cosmetics")document.querySelector('[data-settings-jump="settings-cosmetics-panel"]')?.click();if(location.hash==="#settings-friends-panel")document.querySelector('[data-settings-jump="settings-friends-panel"]')?.click();if(location.hash==="#settings-games-panel")document.querySelector('[data-settings-jump="settings-games-panel"]')?.click();})})})();