import React, {useState, useEffect, useRef} from "react";
import {Check, ShieldCheck, ArrowLeft, LockKeyhole} from "lucide-react";
import {Brand} from "./home/Home";
import {billing, destination, requested} from "./membership";

function Payment({session, done, coupon, q}) {
  const [busy,working]=useState(false),[message,setMessage]=useState("");
  const [method,setMethod]=useState("paypal");
  const started=useRef(false);
  const params=new URLSearchParams(location.search);
  const result=params.get("paypal");
  useEffect(()=>{
    if(!result || started.current)return;
    started.current=true;
    async function verify(){
      try {
        const order=params.get("token") || sessionStorage.getItem("paypalOrder");
        if(!order)throw Error("Could not identify this order. Check your payment history.");
        if(result==="cancelled"){
          await billing("cancel",{order},session.csrf);
          sessionStorage.removeItem("paypalOrder");
          location.replace("/cancelled");
        }else if(result==="approved"){
          const payment=await billing("capture",{order},session.csrf);
          if(payment.confirmed){sessionStorage.removeItem("paypalOrder");done(payment.item);}
        }
      }catch(error){setMessage(error.message);}
    }
    verify();
  },[result,session.csrf]);
  async function checkout(){
    if(started.current)return;
    started.current=true;
    working(true);
    try{
      const payment=await billing("order",{method,coupon,amount:q.amount,item:requested},session.csrf);
      sessionStorage.setItem("paypalOrder",payment.order);
      location.assign(payment.approval);
    }catch(error){started.current=false;working(false);setMessage(error.message);}
  }
  return <>{!result&&<>
    <div className="methods">
      <button type="button" aria-pressed={method==="paypal"} onClick={()=>setMethod("paypal")}>PayPal</button>
      <button type="button" aria-pressed={method==="card"} onClick={()=>setMethod("card")}>Visa / Mastercard</button>
    </div>
    <button className="secure" disabled={busy} onClick={checkout}>{busy?"Opening PayPal…":method==="card"?"Continue with Visa / Mastercard":"Pay with PayPal"}</button>
  </>}
    <p role="status">{message || (result?"Checking your PayPal order…":"")}</p></>;
}
export default function Checkout({session}) {
  const [confirmed,finish]=useState(null);
  const [offer,price]=useState(null),[error,warn]=useState("");
  const q=offer?.quote;
  const version=useRef(0);
  const [item,show]=useState(null);
  useEffect(()=>{if(requested)fetch("/api/catalog").then(r=>r.json()).then(d=>show(d.items?.find(x=>x.id===requested)||null)).catch(()=>{})},[]);
  async function apply(coupon){
    const id=++version.current;
    try{const d=await billing("quote",{coupon},session.csrf);if(id===version.current){price(d);warn("")}}catch(e){if(id===version.current)warn(e.message)}
  }
  useEffect(()=>{if(session.user&&session.csrf)apply("")},[session.csrf]);
  useEffect(()=>{
    if(session.loading || session.error) return;
    if(!session.user || session.subscription) location.replace(destination(requested,session.user,session.subscription));
  },[session.loading,session.user,session.subscription]);
  useEffect(()=>{
    if(confirmed!==null){
      const t=setTimeout(()=>location.replace(destination(confirmed,true,true)),1800);
      return ()=>clearTimeout(t);
    }
  },[confirmed]);
  return <main className="forge-home purchase">
    <header><Brand href="/"/><a href="/?view=library"><ArrowLeft size={16}/> Library</a></header>
    {confirmed!==null ? <section className="paid"><Check/> Payment verified · Opening Premium…</section> :
    <section className="order-card">
      <aside><small>UI FORGE &nbsp; / &nbsp; MEMBERSHIP</small><h1>Premium<span>.</span></h1>
        {item&&<p className="chosen"><LockKeyhole size={18}/> {item.name}</p>}
        <p>One payment. 30 days of full access.</p>
        {["Interactive 3D previews","Complete React source code","Individual & collection ZIPs","All new Premium releases"].map(x=><div key={x}><Check size={17}/>{x}</div>)}
        <strong>{offer?.base??"…"} DH <small>/ 30 days</small></strong>
      </aside>
      <article><small><ShieldCheck size={16}/> SECURE CHECKOUT</small><h2>Payment method</h2>
        <p>{session.user?.name} · {session.user?.email}</p>
        {!new URLSearchParams(location.search).has("paypal")&&<form className="coupon" onSubmit={e=>{e.preventDefault();apply(e.currentTarget.coupon.value)}}><input name="coupon" placeholder="Discount code" aria-label="Discount code"/><button>Apply</button></form>}
        {error&&<p role="alert">{error}</p>}{offer?.coupon&&<p>Applied · {offer.coupon}</p>}
        {offer?.discount>0&&<div className="total">Discount <b>−{offer.discount} DH</b></div>}
        <div className="total">Premium · 30 days <b>{offer?.mad??"…"} DH</b></div>
        {q && <p>Charged in EUR at 1 EUR = {q.rate} MAD. Total <b>€{q.amount}</b> · {q.mode==="sandbox"?"Sandbox test":"Live payment"}</p>}
        <p>Renew manually after 30 days. No automatic charges. </p>
        {q ? <Payment key={offer?.coupon} coupon={offer?.coupon||""} {...{session,q}} done={finish}/> :
        <><button disabled className="secure"><LockKeyhole size={17}/> Pay securely</button><p role="status">{session.error || (session.loading?"Checking availability…":"Payments are not available yet. You can still use Free.")}</p></>}
      </article>
    </section>}
  </main>;
}
