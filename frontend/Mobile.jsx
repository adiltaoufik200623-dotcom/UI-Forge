import React, {useEffect, useState} from "react";

async function call(path, csrf, data) {
  const response = await fetch("/api/" + path, {
    method: data ? "POST" : "GET", cache: "no-store",
    headers: {"Content-Type":"application/json","X-CSRF-Token":csrf},
    body: data ? JSON.stringify(data) : undefined,
  });
  const result = await response.json();
  if (!response.ok) throw Error(result.error || "Sign in again.");
  if (result.csrf && path === "mobile/state" && result.csrf !== csrf)
    throw Error("Your account changed. Reload to continue.");
  return result;
}

export default function Mobile({session, admin=false, saved=false, query=""}) {
  const [data,setData]=useState(null);
  const [error,setError]=useState("");
  const [pending,setPending]=useState(false);
  const [version,reload]=useState(0);
  const [filter,choose]=useState(saved?"Saved":"All");
  const [search,find]=useState("");
  const path=admin?"mobile/admin":"mobile/state";
  useEffect(()=>{
    let current=true, seq=0;
    async function refresh(){
      const id=++seq;
      try {
        const result=await call(path,session.csrf);
        if(current && id===seq){setData(result);setError("");}
      } catch(e) {
        if(current && id===seq){setData(null);setError(e.message);}
      }
    }
    const timer=setInterval(refresh,45000);
    window.addEventListener("focus",refresh);
    window.addEventListener("pageshow",refresh);
    refresh();
    return ()=>{current=false;clearInterval(timer);window.removeEventListener("focus",refresh);window.removeEventListener("pageshow",refresh);};
  },[session.csrf,path,version]);
  async function change(action,payload){
    if(action==="mobile/admin"&&!confirm("Change visibility of "+payload.item+"?"))return;
    setPending(true);
    try {
      await call(action,session.csrf,payload);
      if(action==="account/mfa") location.reload();
      else reload(n=>n+1);
    } catch(e){setData(null);setError(e.message);}
    finally{setPending(false);}
  }
  const library=data?.library||{};
  const groups=Object.keys(library);
  const rows=(data?.items||[]).filter(row=>{
    const match=(row.title+" "+row.category).toLowerCase().includes((search||query).toLowerCase());
    return match && (admin || filter==="All" || (filter==="Saved"?
      groups.some(key=>library[key].includes(row.id)):library[filter]?.includes(row.id)));
  });
  return <div className="mobileCollection">
    {!admin && <header><a href="/mobile/">Open Flutter studio ↗</a>
      <select aria-label="Mobile collection" value={filter} onChange={e=>choose(e.target.value)}>
        <option>All</option><option>Saved</option>
        {groups.map(key=><option key={key}>{key}</option>)}
      </select></header>}
    <input aria-label="Search mobile" placeholder="Search mobile resources" value={search} onChange={e=>find(e.target.value)}/>
    {error && <p role="alert">{error} <button onClick={()=>reload(n=>n+1)}>Refresh</button></p>}
    {admin && error && <form onSubmit={e=>{
      e.preventDefault();change("account/mfa",{code:new FormData(e.currentTarget).get("code")});
    }}><input required name="code" placeholder="Authenticator or recovery code" autoComplete="one-time-code"/>
    <button disabled={pending}>Verify owner</button></form>}
    {data && !rows.length && <p>No mobile resources here yet.</p>}
    <div className="mobileRows">{rows.map(({id,title,category,kind,visible,downloads})=>{
      const design=data.designs?.[id];
      const favorite=library.Favorites?.includes(id)??false;
      return <article key={id}>
        <small>{category} · {kind} · Free</small>
        <strong>{title}</strong>
        {admin && <small>{downloads} downloads</small>}
        {admin && visible && <a href={"/mobile/?workspace=1&item="+encodeURIComponent(id)} target="_blank" rel="noopener noreferrer">Preview ↗</a>}
        {design && <div style={{background:design.dark?"#191921":"#f3f1ff",color:design.dark?"white":"#171721",
          fontFamily:design.font,borderRadius:design.radius,borderLeft:"6px solid #"+design.accent.toString(16).padStart(8,"0").slice(2)}}>
          {["▦","ϟ","♥","★","⬢"][design.symbol]} {design.title} · Desktop
        </div>}
        <footer>{admin?<button disabled={pending} onClick={()=>change(path,{item:id,visible:!visible})}>
          {visible?"Hide":"Show"} {title}</button>:<>
          <a href={"/mobile/?workspace=1&item="+encodeURIComponent(id)}>{design?"Edit design":"Open"} ↗</a>
          <button disabled={pending} aria-pressed={favorite} aria-label={"Favorite "+title}
            onClick={()=>change("mobile/save",{item:id,group:"Favorites",add:!favorite})}>{favorite?"♥ Saved":"♡ Save"}</button>
        </>}</footer>
      </article>;
    })}</div>
  </div>;
}
