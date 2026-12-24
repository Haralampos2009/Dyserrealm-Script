(()=>{"use strict";
const SUPABASE_URL="https://krractyhrblivsejrpdm.supabase.co",KEY="sb_publishable_tFu5Dd07GWrVAS7p6_rcFQ_rgKhNqSg";
const $=s=>document.querySelector(s),esc=v=>String(v??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
let db,user=null,items=[],owned=new Set(),balance=0,category="all",loadout={};
const categoryName={avatar:"AVATAR",frame:"FRAME",background:"BACKGROUND"};
function status(message){$("#cosmetic-status").textContent=message}
function preview(item){const style=esc(item.style_key);return '<div class="cosmetic-preview '+style+'">'+(item.symbol?'<span class="preview-symbol">'+esc(item.symbol)+'</span>':'<span class="preview-symbol">D<span style="color:var(--green)">_</span></span>')+'</div>'}
function render(){
 const visible=items.filter(item=>(category==="all"||item.category===category||category==="owned"&&owned.has(item.id))&&(category!=="owned"||owned.has(item.id)));
 $("#cosmetic-grid").innerHTML=visible.length?visible.map(item=>{
  const isOwned=owned.has(item.id),equipped=loadout[item.category+"_cosmetic_id"]===item.id;
  const action=isOwned?'<button class="btn '+(equipped?'primary':'outline')+'" data-equip="'+esc(item.id)+'" data-kind="'+esc(item.category)+'">'+(equipped?'EQUIPPED':'EQUIP')+'</button>':'<button class="btn primary" data-buy="'+esc(item.id)+'">BUY ◈ '+Number(item.price).toLocaleString()+'</button>';
  return '<article class="cosmetic-card">'+preview(item)+'<div class="cosmetic-meta"><span>'+categoryName[item.category]+'</span><span>◈ '+Number(item.price).toLocaleString()+'</span></div><div class="cosmetic-name">'+esc(item.name)+'</div><div class="cosmetic-desc">'+esc(item.description)+'</div>'+(isOwned?'<div class="cosmetic-owned">✓ IN YOUR INVENTORY</div>':'')+'<div class="cosmetic-actions">'+action+'</div></article>'
 }).join(""):'<div class="cosmetic-empty">Nothing here yet. Check another collection.</div>';
}
async function refreshAccount(){
 if(!user){$("#wallet-balance").textContent="LOG IN";$("#daily-claim").disabled=true;$("#daily-copy").textContent="Log in to collect daily coins.";return true}
 const [wallet,inventory,equipment]=await Promise.all([
  db.from("realm_wallets").select("balance,last_daily_claim").eq("user_id",user.id).maybeSingle(),
  db.from("realm_user_cosmetics").select("cosmetic_id").eq("user_id",user.id),
  db.from("realm_cosmetic_loadouts").select("avatar_cosmetic_id,frame_cosmetic_id,background_cosmetic_id").eq("user_id",user.id).maybeSingle()
 ]);
 if(wallet.error||inventory.error||equipment.error){status("Database setup is incomplete. Run cosmetics-setup.sql in Supabase SQL Editor.");return false}
 balance=Number(wallet.data?.balance||0);owned=new Set((inventory.data||[]).map(x=>x.cosmetic_id));loadout=equipment.data||{};
 $("#wallet-balance").textContent=balance.toLocaleString();
 const today=new Date().toISOString().slice(0,10),claimed=wallet.data?.last_daily_claim===today;
 $("#daily-claim").disabled=claimed;$("#daily-claim").textContent=claimed?"CLAIMED TODAY":"CLAIM +25";
 $("#daily-copy").textContent=claimed?"Come back tomorrow for another reward.":"Claim 25 coins once per day.";
 render();return true;
}
async function init(){
 if(!window.supabase?.createClient){status("Supabase could not load. Refresh and try again.");return}
 db=window.supabase.createClient(SUPABASE_URL,KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
 const session=await db.auth.getSession();user=session.data.session?.user||null;
 if(user){$("#cosmetics-user-label").textContent=user.user_metadata?.display_name||user.email?.split("@")[0]||"Realm member";$("#cosmetics-login").classList.add("hidden")}
 const catalog=await db.from("realm_cosmetics").select("id,name,category,price,symbol,style_key,description").eq("active",true).order("price");
 if(catalog.error){status("Database setup is incomplete. Run cosmetics-setup.sql in Supabase SQL Editor.");return}
 items=catalog.data||[];const accountReady=await refreshAccount();if(!user)render();if(accountReady!==false)status("CATALOG ONLINE · "+items.length+" ITEMS");
 $("#cosmetic-tabs").addEventListener("click",e=>{const b=e.target.closest("[data-category]");if(!b)return;category=b.dataset.category;document.querySelectorAll(".cosmetic-tab").forEach(x=>x.classList.toggle("active",x===b));render()});
 $("#cosmetic-grid").addEventListener("click",async e=>{
  const buy=e.target.closest("[data-buy]"),equip=e.target.closest("[data-equip]");if(!buy&&!equip)return;
  if(!user){status("Log in first to collect coins and use the store.");return}
  if(buy){buy.disabled=true;const r=await db.rpc("buy_realm_cosmetic",{p_cosmetic_id:buy.dataset.buy});if(r.error){status(r.error.message==="not_enough_coins"?"Not enough Realm Coins. Claim your daily reward and try again.":r.error.message);buy.disabled=false;return}status("ITEM ADDED TO YOUR INVENTORY.");}
  if(equip){equip.disabled=true;const r=await db.rpc("equip_realm_cosmetic",{p_category:equip.dataset.kind,p_cosmetic_id:equip.dataset.equip});if(r.error){status(r.error.message||"Could not equip item.");equip.disabled=false;return}status("PROFILE LOOK UPDATED.");}
  await refreshAccount();
 });
 $("#daily-claim").addEventListener("click",async()=>{if(!user){status("Log in first to claim your daily reward.");return}const b=$("#daily-claim");b.disabled=true;const r=await db.rpc("claim_daily_realm_coins");if(r.error){status(r.error.message||"Could not claim daily reward.");b.disabled=false;return}if(!r.data?.success){status("Daily reward already claimed. Come back tomorrow.");}else{status("+"+r.data.reward+" REALM COINS ADDED.");}await refreshAccount()});
 $("#cosmetics-menu").onclick=()=>document.querySelector(".site-tabs").classList.toggle("open");
 document.querySelectorAll(".site-tabs a").forEach(a=>a.onclick=()=>document.querySelector(".site-tabs").classList.remove("open"));
 db.auth.onAuthStateChange((_event,session)=>{user=session?.user||null;$("#cosmetics-login").classList.toggle("hidden",!!user);$("#cosmetics-user-label").textContent=user?.user_metadata?.display_name||user?.email?.split("@")[0]||"";refreshAccount()});
}
document.addEventListener("DOMContentLoaded",init);
})();