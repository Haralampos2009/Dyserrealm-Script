(()=>{"use strict";
const SUPABASE_URL="https://krractyhrblivsejrpdm.supabase.co",KEY="sb_publishable_tFu5Dd07GWrVAS7p6_rcFQ_rgKhNqSg";
const $=s=>document.querySelector(s),esc=v=>String(v??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
let db,user=null,items=[],owned=new Set(),balance=0,category=new URLSearchParams(location.search).get("view")==="inventory"?"owned":"all",loadout={},ownAvatarUrl="",page=0;
const inventoryView=new URLSearchParams(location.search).get("view")==="inventory";const categoryName={avatar:"AVATAR",frame:"FRAME",background:"BACKGROUND",script_card:"SCRIPT CARD",effect:"PROFILE EFFECT"};
function status(message){$("#cosmetic-status").textContent=message}
function preview(item){
 const style=esc(item.style_key);
 if(item.category==="effect")return '<div class="cosmetic-preview effect-cosmetic-preview '+style+'"><span class="effect-preview-wrap"><span class="effect-preview-avatar">D</span><i class="realm-avatar-effect-layer '+style+'" aria-hidden="true"></i></span><small>YOUR AVATAR · EFFECT</small></div>';
 if(item.category==="script_card")return '<div class="cosmetic-preview script-card-cosmetic-preview '+style+'"><span> D_ </span><small>SCRIPT CARD</small></div>';
 if(item.category==="background"&&item.image_url&&/^https:\/\/raw\.githubusercontent\.com\/Haralampos2009\/Dyserrealm-Script\/main\/assets\/avatar-frames\/[a-z0-9-]+\.webp$/.test(item.image_url))return '<div class="cosmetic-preview background-art-preview" style="background-image:linear-gradient(180deg,#09071008,#09071066),url(&quot;'+esc(item.image_url)+'&quot;)"><span class="background-preview-label">CARD ART</span></div>';
 if(item.category==="frame"&&item.image_url){
  const sample='<div class="frame-preview-face"><span>D</span></div><img class="frame-preview-art" src="'+esc(item.image_url)+'" alt="'+esc(item.name)+'" loading="lazy">';
  return '<div class="cosmetic-preview frame-cosmetic-preview '+style+'">'+sample+'</div>';
 }
 const image=item.id==="avatar-uploaded"&&ownAvatarUrl
  ?'<img class="uploaded-avatar-preview" src="'+esc(ownAvatarUrl)+'" alt="Your uploaded avatar">'
  :item.image_url
   ?'<img class="cosmetic-avatar-image" src="'+esc(item.image_url)+'" alt="'+esc(item.name)+'" loading="lazy">'
   :item.symbol?'<span class="preview-symbol">'+esc(item.symbol)+'</span>':'<span class="preview-symbol">D<span style="color:var(--green)">_</span></span>';
 return '<div class="cosmetic-preview '+style+(item.category==="avatar"?" anime-avatar-preview":"")+'">'+image+'</div>';
}
function render(){
 const visible=items.filter(item=>(item.id!=="avatar-uploaded"||!!ownAvatarUrl)&&(category==="all"||category==="free"&&Number(item.price)===0||item.category===category||category==="owned"&&owned.has(item.id))&&(category!=="owned"||owned.has(item.id)));
 const pageSize=24,totalPages=Math.max(1,Math.ceil(visible.length/pageSize));page=Math.min(page,totalPages-1);
 const shown=visible.slice(page*pageSize,(page+1)*pageSize);
 $("#cosmetic-grid").innerHTML=shown.length?shown.map(item=>{
  const isOwned=owned.has(item.id),equipped=loadout[item.category+"_cosmetic_id"]===item.id;
  const action=isOwned?'<button class="btn '+(equipped?'primary':'outline')+'" data-equip="'+esc(item.id)+'" data-kind="'+esc(item.category)+'">'+(equipped?'EQUIPPED':'EQUIP')+'</button>':'<button class="btn primary" data-buy="'+esc(item.id)+'">'+(Number(item.price)===0?'GET FREE':'BUY '+Number(item.price).toLocaleString()+' DRTY')+'</button>';
  return '<article class="cosmetic-card">'+preview(item)+'<div class="cosmetic-meta"><span>'+categoryName[item.category]+'</span><span class="cosmetic-rarity '+esc(item.rarity||'common')+'">'+esc(item.rarity||'common')+'</span><span>'+Number(item.price).toLocaleString()+' DRTY</span></div><div class="cosmetic-name">'+esc(item.name)+'</div><div class="cosmetic-desc">'+esc(item.description)+'</div>'+(isOwned?'<div class="cosmetic-owned">✓ IN YOUR INVENTORY</div>':'')+'<div class="cosmetic-actions">'+action+'</div></article>'
 }).join(""):'<div class="cosmetic-empty">Nothing here yet. Check another collection.</div>';
 let pager=$("#cosmetic-pager");if(!pager){pager=document.createElement("div");pager.id="cosmetic-pager";pager.className="cosmetic-pager";$("#cosmetic-grid").insertAdjacentElement("afterend",pager);pager.addEventListener("click",e=>{const b=e.target.closest("[data-page]");if(!b)return;page=Math.max(0,Math.min(totalPages-1,page+Number(b.dataset.page)));render()})}
 pager.innerHTML=visible.length>pageSize?'<button class="btn outline" data-page="-1" '+(page===0?'disabled':'')+'>PREVIOUS</button><span>PAGE '+(page+1)+' / '+totalPages+' · '+visible.length+' ITEMS</span><button class="btn outline" data-page="1" '+(page>=totalPages-1?'disabled':'')+'>NEXT</button>':'';
}
async function refreshAccount(){
 if(!user){$("#wallet-balance").textContent="LOG IN";$("#daily-claim").disabled=true;$("#daily-copy").textContent="Log in to collect daily coins.";return true}
 const [wallet,inventory,equipment,profile]=await Promise.all([
  db.from("realm_wallets").select("balance,last_daily_claim").eq("user_id",user.id).maybeSingle(),
  db.from("realm_user_cosmetics").select("cosmetic_id").eq("user_id",user.id),
  db.from("realm_cosmetic_loadouts").select("avatar_cosmetic_id,frame_cosmetic_id,background_cosmetic_id,effect_cosmetic_id").eq("user_id",user.id).maybeSingle(),
  db.from("realm_profiles").select("avatar_url").eq("user_id",user.id).maybeSingle()
 ]);
 const extraEquipment=await db.from("realm_cosmetic_loadouts").select("script_card_cosmetic_id,effect_cosmetic_id").eq("user_id",user.id).maybeSingle();
 if(!equipment.error&&!extraEquipment.error)equipment.data={...(equipment.data||{}),script_card_cosmetic_id:extraEquipment.data?.script_card_cosmetic_id||null,effect_cosmetic_id:extraEquipment.data?.effect_cosmetic_id||null};
 if(wallet.error||inventory.error||equipment.error){status("Database setup is incomplete. Run cosmetics-setup.sql and cosmetics-profile-effects-migration.sql in Supabase SQL Editor.");return false}
 balance=Number(wallet.data?.balance||0);owned=new Set((inventory.data||[]).map(x=>x.cosmetic_id));loadout=equipment.data||{};ownAvatarUrl=String(profile.data?.avatar_url||user.user_metadata?.avatar_url||"");if(ownAvatarUrl)owned.add("avatar-uploaded");else owned.delete("avatar-uploaded");
 $("#wallet-balance").textContent=balance.toLocaleString();
 const today=new Date().toISOString().slice(0,10),claimed=wallet.data?.last_daily_claim===today;
 $("#daily-claim").disabled=claimed;$("#daily-claim").textContent=claimed?"CLAIMED TODAY":"CLAIM DRTY";
 $("#daily-copy").textContent=claimed?"Come back tomorrow for another reward.":"Your daily DRTY reward depends on your site role.";
 render();return true;
}
async function loadRoleRewards(){
 const panel=$("#role-rewards-panel");if(!panel||!user)return;
 const roleResult=await db.from("site_roles").select("role").eq("user_id",user.id).maybeSingle();
 const role=String(roleResult.data?.role||"user").toLowerCase();
 if(roleResult.error||!["creator","admin"].includes(role)){panel.hidden=true;return}
 const result=await db.rpc("get_realm_role_daily_rewards");
 if(result.error){panel.hidden=false;panel.innerHTML='<div class="kicker">ROLE DAILY PAYOUTS</div><p class="cosmetic-status">Run drty-role-rewards-migration.sql in Supabase SQL Editor to enable role rewards.</p>';return}
 panel.hidden=false;const rewards=result.data||[];
 panel.innerHTML='<div class="kicker">CREATOR CONSOLE / DRTY CONTROL</div><h3>DAILY ROLE PAYOUTS</h3><p class="role-rewards-help">Set how many DRTY each role receives once per day.</p><div class="role-rewards-grid">'+["user","creator","admin"].map(name=>{const row=rewards.find(x=>x.role===name),amount=Number(row?.daily_reward??0);return '<label class="role-reward-field"><span>'+name.toUpperCase()+'</span><input type="number" min="0" max="1000000" step="1" value="'+amount+'" data-role-reward="'+name+'"><small>DRTY / DAY</small></label>'}).join("")+'</div><button class="btn primary" id="save-role-rewards" type="button">SAVE DAILY PAYOUTS</button><div id="role-rewards-status" class="cosmetic-status" role="status"></div><div class="drty-grant-divider"></div><div class="kicker">MANUAL TRANSFER / ONE-TIME</div><h3>GIVE DRTY TO A PLAYER.</h3><p class="role-rewards-help">Send a one-time amount to any registered player. Maximum 1,000,000 DRTY per transfer.</p><form id="drty-grant-form" class="drty-grant-form"><label class="role-reward-field"><span>PLAYER DISPLAY NAME OR ROBLOX USERNAME</span><input id="drty-target-player" type="text" maxlength="64" placeholder="Enter player name" required></label><label class="role-reward-field"><span>AMOUNT</span><input id="drty-grant-amount" type="number" min="1" max="1000000" step="1" value="100" required><small>1–1,000,000 DRTY</small></label><button class="btn primary" id="drty-grant-submit" type="submit">GIVE DRTY</button></form><div id="drty-grant-status" class="cosmetic-status" role="status"></div>';
 $("#save-role-rewards").onclick=async()=>{const button=$("#save-role-rewards"),msg=$("#role-rewards-status");button.disabled=true;msg.textContent="SAVING…";try{for(const field of panel.querySelectorAll("[data-role-reward]")){const amount=Number(field.value),targetRole=field.dataset.roleReward;if(!Number.isInteger(amount)||amount<0||amount>1000000)throw new Error("Enter a whole number from 0 to 1,000,000 for every role.");const saved=await db.rpc("set_realm_role_daily_reward",{p_role:targetRole,p_reward:amount});if(saved.error)throw saved.error;}msg.textContent="DAILY DRTY PAYOUTS SAVED.";}catch(error){msg.textContent=error.message||"Could not save payouts."}finally{button.disabled=false}};
 panel.querySelector("#drty-grant-form").addEventListener("submit",async event=>{
  event.preventDefault();
  const button=panel.querySelector("#drty-grant-submit"),msg=panel.querySelector("#drty-grant-status");
  const target=panel.querySelector("#drty-target-player").value.trim(),amount=Number(panel.querySelector("#drty-grant-amount").value);
  if(!target){msg.textContent="ENTER A PLAYER NAME.";return}
  if(!Number.isInteger(amount)||amount<1||amount>1000000){msg.textContent="AMOUNT MUST BE BETWEEN 1 AND 1,000,000 DRTY.";return}
  button.disabled=true;msg.textContent="SENDING DRTY…";
  try{
   const grant=await db.rpc("grant_realm_coins_to_player",{p_player_lookup:target,p_amount:amount});
   if(grant.error)throw grant.error;
   const data=grant.data||{};
   msg.textContent=amount+" DRTY SENT TO "+(data.display_name||target)+". NEW BALANCE: "+Number(data.balance||0).toLocaleString()+" DRTY.";
   panel.querySelector("#drty-target-player").value="";
   await refreshAccount();
  }catch(error){
   const code=error.message||"grant_failed";
   msg.textContent=code.includes("player_not_found")?"PLAYER PROFILE NOT FOUND. CHECK THE DISPLAY NAME OR ROBLOX USERNAME.":code.includes("ambiguous_player")?"MORE THAN ONE PLAYER MATCHED. USE THEIR EXACT ROBLOX USERNAME.":code.includes("not_authorized")?"ONLY CREATOR OR ADMIN CAN GIVE DRTY.":code.includes("invalid_amount")?"AMOUNT MUST BE BETWEEN 1 AND 1,000,000 DRTY.":"TRANSFER FAILED: "+code;
  }finally{button.disabled=false}
 });

}
async function init(){
 if(!window.supabase?.createClient){status("Supabase could not load. Refresh and try again.");return}
 db=window.supabase.createClient(SUPABASE_URL,KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
 const session=await db.auth.getSession();user=session.data.session?.user||null;
 if(user){$("#cosmetics-user-label").textContent=user.user_metadata?.display_name||user.email?.split("@")[0]||"Realm member";$("#cosmetics-login").classList.add("hidden")}
 const catalog=await db.from("realm_cosmetics").select("id,name,category,price,symbol,style_key,description,image_url").eq("active",true).order("price");
 if(catalog.error){status("Database setup is incomplete. Please run cosmetics-setup.sql in Supabase SQL Editor.");return;}
 items=(catalog.data||[]).filter(x=>x.id!=="avatar-uploaded");items.push({id:"avatar-uploaded",name:"My Previous Avatar",category:"avatar",price:0,symbol:"",style_key:"avatar-uploaded",description:"Your personal uploaded profile photo, saved here so you can equip it again anytime.",active:true});const accountReady=await refreshAccount();if(!user)render();if(accountReady!==false)status("CATALOG ONLINE · "+items.length+" ITEMS");
 if(inventoryView){$("#cosmetic-tabs").querySelectorAll("[data-category]").forEach(b=>b.classList.toggle("active",b.dataset.category==="owned"));$("#cosmetic-tabs").querySelectorAll("[data-category]").forEach(b=>{if(b.dataset.category!=="owned")b.hidden=true})}
 $("#cosmetic-tabs").addEventListener("click",e=>{const b=e.target.closest("[data-category]");if(!b)return;category=b.dataset.category;page=0;document.querySelectorAll(".cosmetic-tab").forEach(x=>x.classList.toggle("active",x===b));render()});
 $("#cosmetic-grid").addEventListener("click",async e=>{
  const buy=e.target.closest("[data-buy]"),equip=e.target.closest("[data-equip]");if(!buy&&!equip)return;
  if(!user){status("Log in first to collect coins and use the store.");return}
  if(buy){buy.disabled=true;const r=await db.rpc("buy_realm_cosmetic",{p_cosmetic_id:buy.dataset.buy});if(r.error){status(r.error.message==="not_enough_coins"?"Not enough DRTY. Claim your daily reward and try again.":r.error.message);buy.disabled=false;return}status("ITEM ADDED TO YOUR INVENTORY.");}
  if(equip){equip.disabled=true;const r=await db.rpc("equip_realm_cosmetic",{p_category:equip.dataset.kind,p_cosmetic_id:equip.dataset.equip});if(r.error){status(r.error.message||"Could not equip item.");equip.disabled=false;return}status("PROFILE LOOK UPDATED.");if(window.parent!==window)window.parent.postMessage({type:"realm-cosmetics-updated"},location.origin);}
  await refreshAccount();
 });
 $("#daily-claim").addEventListener("click",async()=>{if(!user){status("Log in first to claim your daily reward.");return}const b=$("#daily-claim");b.disabled=true;const r=await db.rpc("claim_daily_realm_coins");if(r.error){status(r.error.message||"Could not claim daily reward.");b.disabled=false;return}if(!r.data?.success){status("Daily reward already claimed. Come back tomorrow.");}else{status("+"+r.data.reward+" DRTY ADDED.");}await refreshAccount();loadRoleRewards()});
 await loadRoleRewards();
 window.addEventListener("message",event=>{if(event.origin!==location.origin||event.data?.type!=="realm-profile-avatar-updated")return;refreshAccount()});
 $("#cosmetics-menu").onclick=()=>document.querySelector(".site-tabs").classList.toggle("open");
 document.querySelectorAll(".site-tabs a").forEach(a=>a.onclick=()=>document.querySelector(".site-tabs").classList.remove("open"));
 db.auth.onAuthStateChange((_event,session)=>{user=session?.user||null;$("#cosmetics-login").classList.toggle("hidden",!!user);$("#cosmetics-user-label").textContent=user?.user_metadata?.display_name||user?.email?.split("@")[0]||"";refreshAccount()});
}
document.addEventListener("DOMContentLoaded",init);
})();