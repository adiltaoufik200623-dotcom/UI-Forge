import React,{useState,useEffect} from "react";
import {zipSync,strToU8} from "fflate";
import {authorizeExport} from "./membership";
export const pages={
 about:["About UI Forge","Created by Adil Tawfik, UI Forge brings web layouts, interactive 3D scenes and React components together. Explore a live preview, inspect the source and export a starting point for your project."],
 faq:["Frequently asked questions","How do I start? Open the library and pick a Free resource. Select Source code to inspect files or Download ZIP to work locally.","Does Premium renew automatically? No. A verified payment opens 30 days of access. Check the end date in My account.","Where are my favorites? Signed-in bookmarks follow your account. Guest bookmarks stay in this browser."],
 privacy:["Privacy policy","Draft for Morocco · Review under Law 09-08 pending before commercial launch.","UI Forge Agent sends selected messages, code, images and relevant context to Google Gemini for generation. Free-tier data may be used to improve Google products. Do not send confidential data. Chat history and usage are stored in your account. Deleting chats does not reset your free allowance. Catalog searches stay on our servers. UI Forge uses your account details, sign-in identifiers, device sessions, saved items and order history to provide access, support and fraud prevention. Your selected identity and payment providers process their own transactions. Card details go to the payment provider.","Use My account to edit or close your profile. Contact us to request access, correction or objection. Financial records may remain subject to legal retention. Controller details, retention periods, recipients, transfers abroad and CNDP formalities await confirmation."],
 terms:["Terms and conditions","Draft for review before launch · Seller identity, business registration, tax details, jurisdiction and licensing terms remain to be confirmed.","Keep your account private. Free resources are accessible without a subscription. Premium access is personal and lasts 30 days after payment confirmation. Check the checkout currency and total before approval. Third-party assets remain subject to their licenses."],
 refunds:["Refund policy","Draft pending review under Moroccan consumer law 31-08. This page does not limit mandatory rights.","For a duplicate charge or missing access, contact us with the transaction reference and date. Never send card details. We will check the provider record and reply by email. Statutory deadlines and rules for digital content require confirmation before sales open."],
 cookies:["Cookie preferences","Only essential session and security cookies are used by the application. Remember me is optional and lasts up to 30 days. Sign out on all devices to revoke it. Guest favorites are stored in your browser. Payment providers may use cookies when checkout is available."],
 contact:["Contact","Send a question or report a problem. Do not include passwords or payment details."],
 forgot:["Forgot your password?","Enter the email used for your password account."],reset:["Reset password"],verify:["Verify your email"],cancelled:["Payment cancelled","No access was granted by this page. Check your account for the latest order status."]
};
function Action({session,action,label,children}){
 const [msg,set]=useState(""),[busy,wait]=useState(false);
 async function send(e){
  e.preventDefault();wait(true);set("");
  const form=new FormData(e.currentTarget),upload=action==="avatar",data=Object.fromEntries(form);
  if(["verify","reset"].includes(action))data.token=location.hash.slice(1);
  try{
   const r=await fetch(upload?"/api/avatar":"/api/account/"+action,{method:"POST",headers:{"X-CSRF-Token":session.csrf,...(!upload&&{"Content-Type":"application/json"})},body:upload?form:JSON.stringify(data)});
   const result=await r.json();if(!r.ok)throw Error(result.error);
   if(result.message){set(result.message);if(data.token)history.replaceState(null,"",location.search)}
   else if(action==="resend")set("Check your inbox.");
   else location.assign(action==="mfa"?"/admin":"/?view=account");
  }catch(error){set(error.message)}finally{wait(false)}
 }
 return <form onSubmit={send}>{children}<button disabled={busy||!session.csrf}>{busy?"Working…":label}</button><span role="status">{msg||session.error}</span></form>
}
const input=(name,label,type="text",value)=> <label>{label}<input required name={name} type={type} defaultValue={value} minLength={type==="password"?8:1}/></label>;
export function AccountTools({session:s}){
 if(!s.profile)return null;
 return <div className="panel">
 {s.admin&&<a href="/admin">Admin Dashboard ↗</a>}
 {s.owner_factor&&<Action session={s} action="mfa" label="Verify and open dashboard"><label>Authenticator or recovery code<input name="code" autoComplete="one-time-code" required maxLength={32}/></label></Action>}
 <details><summary>Profile & security</summary>
 <p>Joined {s.profile.created_at} · Last login {s.profile.last_login}</p>
 {s.profile.verified_at?"Email verified":<Action session={s} action="resend" label="Resend verification"/>}
 <Action session={s} action="profile" label="Save name">{input("name","Display name","text",s.user.name)}</Action>
 <Action session={s} action="avatar" label="Update photo">{input("file","Profile photo","file")}</Action>
 {s.user.provider==="email"&&<Action session={s} action="password" label="Change password and sign out">{input("current","Current password","password")}{input("password","New password","password")}</Action>}
 {s.links.filter(x=>x.provider!==s.user.provider).map(x=><Action key={x.provider} session={s} action="unlink" label={"Disconnect "+x.provider}><input type="hidden" name="provider" value={x.provider}/></Action>)}
 {!s.owner&&<details><summary>Close account permanently</summary><Action session={s} action="delete" label="Delete account">{input("confirm","Type DELETE to remove your profile and favorites")}</Action></details>}
 </details>
 <details><summary>Notifications · {s.notifications.filter(x=>!Number(x.seen)).length} unread</summary>{s.notifications.map(x=><p key={x.id}>{x.message} · {x.created_at}</p>)}<Action session={s} action="read" label="Mark all as read"/></details>
 <details><summary>Devices · {s.devices.length}</summary>{s.devices.map((d,i)=><p key={i}>{d.current_device?"This device · ":""}{d.device} · {d.last_seen}</p>)}<Action session={s} action="logout-all" label="Sign out everywhere"/></details>
 </div>
}
export function Portal({session,view}){
 const [title,...paragraphs]=pages[view], [cleared,clear]=useState(false);
 useEffect(()=>{document.title=title+" · UI Forge"},[title]);
 return <main className="portal"><nav><a href="/">UI Forge ↗</a><a href="/?view=library">Library</a><a href="/?view=account">My account</a></nav><section><h1>{title}</h1>
 {paragraphs.map(p=><p key={p}>{p}</p>)}
 {["forgot","reset","verify","contact"].includes(view)&&<Action session={session} action={view} label={{forgot:"Send reset link",reset:"Save password",verify:"Confirm email",contact:"Send message"}[view]}>
 {view==="contact"&&input("name","Your name","text",session.user?.name)}
 {["forgot","contact"].includes(view)&&input("email","Email","email",session.user?.email)}
 {view==="contact"&&<label>Message<textarea required name="body" maxLength={1500}/></label>}
 {view==="reset"&&input("password","New password","password")}
 </Action>}
 {view==="cookies"&&<button onClick={()=>{localStorage.removeItem("forge");clear(true)}}>{cleared?"Cleared":"Clear guest favorites"}</button>}
 <p><a href="/contact">Contact support</a> · <a href="/?view=login">Sign in</a></p></section></main>
}
export function Managed({item,close}){
 const [data,set]=useState(null),[file,pick]=useState("");
 const id=encodeURIComponent(item.id);
 useEffect(()=>{fetch("/api/resource/source?id="+id).then(r=>r.json()).then(d=>{set(d);pick(Object.keys(d.files||{})[0])}).catch(()=>set({error:"Unable to load files."}))},[id]);
 async function save(){
 if(!await authorizeExport([item]))return;
 if(data.archive)return location.assign("/api/resource/archive?id="+id);
 const url=URL.createObjectURL(new Blob([zipSync(Object.fromEntries(Object.entries(data.files).map(([n,v])=>[n,strToU8(v)])))],{type:"application/zip"}));
 const a=document.createElement("a");a.href=url;a.download=item.id+".zip";a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);
 }
 const files=data?.files;
 return <div className="managed"><button onClick={close}>Close ×</button><strong>{item.name}</strong>
 {files?<><button onClick={save}>Download ZIP</button>
 {files["index.html"]&&<StaticPreview files={files}/>}
 {Object.keys(files).map(n=><button key={n} onClick={()=>pick(n)}>{n}</button>)}{file&&<pre>{files[file]}</pre>}</>:<p>{data?.error||"Loading…"}</p>}</div>
}

export function StaticPreview({files}){const css=(files["style.css"]||"").replace(/<\/style/gi,"<\\/style");return <iframe title="Static preview" sandbox="" srcDoc={"<meta http-equiv='Content-Security-Policy' content=\"default-src 'none'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'\"><style>"+css+"</style>"+files["index.html"]}/>}
