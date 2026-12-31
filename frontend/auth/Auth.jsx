import {requested,destination} from "../membership";
import React, { useState } from "react";
import {
  LogIn,
  UserPlus,
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Pause,
  Play,
  Check,
  LogOut,
  Bookmark,
  CircleAlert,
} from "lucide-react";
import { Brand } from "../home/Home";
import { Sculpture } from "../home/Artwork";
import github from "./icons/github.svg?inline";
import google from "./icons/google.svg?inline";

const providers = [
  ["google", "Google", google],
  ["github", "GitHub", github],
];
const authErrors = {
  cancelled:
    "Sign-in was cancelled. Try another option or continue with email.",
  expired: "This sign-in link has expired. Please try again.",
  conflict: "This email is already in use. Log in using the original method.",
  failed: "We couldn’t verify this sign-in. Try again or use email.",
};

function Art({ signup }) {
  const [live, enable] = useState(false);
  const [paused, setPaused] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  return (
    <aside className="access-art">
      <Sculpture paused={paused} enable={enable} knot />
      <div className="access-top">
        <Brand href={location.pathname} />
        {live && (
          <button
            className="art-play"
            onClick={() => setPaused(!paused)}
            aria-label={paused ? "Play animation" : "Pause animation"}
          >
            {paused ? <Play /> : <Pause />}
          </button>
        )}
      </div>
      <div className="art-copy">
        <span>UI Forge &nbsp; / &nbsp; Collection 01</span>
        <h2 key={String(signup)}>
          {signup ? "Make it yours." : "Design in motion."}
        </h2>
      </div>
    </aside>
  );
}
export function adminDestination(login = false) {
  const section = new URLSearchParams(location.search).get("section");
  return (login ? "/admin/login" : "/admin") + (section === "ml" ? "?section=ml" : "");
}

export function AdminLogin({ session }) {
  const [fields, setFields] = useState({ email: "", password: "" });
  const [busy, setBusy] = useState(false);
  const [notice, notify] = useState(() =>
    new URLSearchParams(location.search).get("error") === "denied"
      ? "This account is not authorized for administrator access."
      : "",
  );
  const update = (event) => {
    setFields({ ...fields, [event.target.name]: event.target.value });
    notify("");
  };
  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    notify("");
    try {
      const next = await session.submit("login", fields);
      if (next?.admin) {
        location.assign(adminDestination());
        return;
      }
      if (next?.owner) {
        location.assign("/?view=account");
        return;
      }
      if (next) {
        await fetch("/api/auth/logout", {
          method: "POST",
          credentials: "same-origin",
          headers: {
            "Content-Type": "application/json",
            "X-CSRF-Token": next.csrf,
          },
          body: "{}",
        });
      }
      location.assign("/admin/login?error=denied");
    } catch (error) {
      notify(error.message);
      setFields((current) => ({ ...current, password: "" }));
    } finally {
      setBusy(false);
    }
  }
  const disabled = busy || session.loading || !!session.error;
  if (session.user && !session.admin)
    return (
      <main className="forge-home access">
        <Art signup={false} />
        <section className="access-right">
          <div className="access-inner">
            <h1>Administrator access</h1>
            <p className="access-sub">
              You are signed in as {session.user.email}. Open My account to log
              out, then sign in with the administrator account.
            </p>
            <a className="access-submit" href="/?view=account">
              My account <ArrowRight />
            </a>
          </div>
        </section>
      </main>
    );
  return (
    <main className="forge-home access">
      <Art signup={false} />
      <section className="access-right">
        <div className="access-bar">
          <a className="return-link" href="/">
            <ArrowLeft /> Back to home
          </a>
        </div>
        <div className="access-inner">
          <div className="mode-body">
            <h1>Admin access</h1>
            <form method="post" onSubmit={submit}>
              <label>
                Email address
                <input
                  name="email"
                  type="email"
                  autoComplete="email"
                  maxLength={254}
                  required
                  placeholder="admin@example.com"
                  value={fields.email}
                  onChange={update}
                />
              </label>
              <label>
                Password
                <input
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  minLength={1}
                  maxLength={72}
                  required
                  placeholder="Enter your password"
                  value={fields.password}
                  onChange={update}
                />
              </label>
              {(notice || session.error) && (
                <p className="access-message" role="alert">
                  <CircleAlert />
                  {notice || session.error}
                </p>
              )}
              <button
                className="access-submit"
                type="submit"
                aria-label="Log in as administrator"
                disabled={disabled}
              >
                {busy ? "Please wait…" : "Log in"}
                <ArrowRight />
              </button>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}

import {AccountTools} from "../Portal";
function Account({ session, busy, run, plan }) {
  const { user, subscription, links=[], payments=[], downloads=[] } = session;
  const avatar=session.profile?.avatar?"/api/avatar":links.find(x=>x.avatar)?.avatar;
  const methods=[...new Set([user.provider,...links.map(x=>x.provider)])];
  return (
    <div className="access-inner signed">
      <div className="user-initial">
        {avatar ? <img src={avatar} alt="" referrerPolicy="no-referrer"/> : Array.from(user.name)[0].toUpperCase()}
        <Check />
      </div>
      <h1>Hi, {user.name.split(" ")[0]}.</h1>
      <p className="access-sub">{user.email}</p>
      <div className="access-plan">
        <b>{subscription?.source==="owner"||subscription?.source==="admin" ? "Admin · Full access" : subscription ? "Premium · 30 days" : "Free · 0 DH"}</b>
        <p>{user.name} · {methods.join(" + ")}</p>
        {subscription?.source==="owner"||subscription?.source==="admin" ? <p>Unrestricted access to Free and Premium resources</p> : subscription ? <p>Access until {subscription.expires_at} UTC</p> :
        <a href="/?view=checkout">Upgrade to Premium ↗</a>}
      </div>
      <AccountTools session={session}/>
      <details><summary>Manage subscription</summary>
        <p>{subscription ? "30-day access. Your paid period is protected." : "Free membership. No recurring charge."}</p>
        {subscription?.auto_renew ? <button onClick={()=>run("cancel-renewal")}>Cancel renewal</button> : "Automatic renewal is off."}
      </details>
      <details><summary>Sign-in methods · {methods.length}</summary>
        <p>Connect a verified account with the same email within 10 minutes of signing in.</p>
        {providers.filter(([key])=>!methods.includes(key) && session.providers.includes(key)).map(([key,label])=>
          <button key={key} onClick={()=>run("oauth",{link:true,provider:key})}>Connect {label}</button>)}
      </details>
      <details><summary>Payments & receipts · {payments.length}</summary>
        {!payments.length && <p>No payments yet.</p>}
        {payments.map((x,i)=><p key={i}>{x.created_at} · {x.method} · {x.amount} {x.currency} · {x.mode} · {x.status} {x.receipt && <a href={"/api/receipt?id="+x.receipt}>Receipt ↓</a>}</p>)}
      </details>
      <details><summary>Download requests · {downloads.length}</summary>
        {downloads.map((x,i)=><p key={i}>{x.item_id} · {x.requested_at}</p>)}
      </details>
      <a className="access-submit" href="/?view=library">
        Explore library <ArrowRight />
      </a>
      <div className="account-actions">
        <a href="?view=saved">
          <Bookmark /> Saved designs
        </a>
        <button disabled={busy} onClick={() => run("logout")}>
          <LogOut /> Log out
        </button>
      </div>
    </div>
  );
}

export default function Auth({ view, session }) {
  const query = new URLSearchParams(location.search);
  const plan = query.get("plan") === "premium" ? "premium" : "free";
  const requestedNext = query.get("next") || "";
  const next = /^\/(?!\/|\\)/.test(requestedNext) ? requestedNext : "";
  const [signup, setSignup] = useState(view === "signup");
  const [shown, reveal] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, notify] = useState(
    Object.hasOwn(authErrors, query.get("error"))
      ? authErrors[query.get("error")]
      : "",
  );
  const [providerHint, setProviderHint] = useState("");
  const [fields, setFields] = useState({ email: "", password: "", name: "" });
  const update = (event) => {
    setFields({ ...fields, [event.target.name]: event.target.value });
    notify("");
    setProviderHint("");
  };
  function changeMode(next) {
    if (next === signup && !session.user) return;
    notify("");
    setProviderHint("");
    reveal(false);
    setFields((current) => ({ ...current, password: "" }));
    setSignup(next);
    const addr = new URL(location.href);
    addr.searchParams.set("view", next ? "signup" : "login");
    addr.searchParams.delete("error");
    history.replaceState(null, "", addr);
    document.title = (next ? "Sign up" : "Log in") + " · UI Forge";
  }
  async function run(action, payload) {
    if (busy) return;
    setBusy(true);
    notify("");
    setProviderHint("");
    try {
      await session.submit(action, payload);
      if(action==="cancel-renewal") return;
      if((action==="login" || action==="signup") && next){
        location.assign(next);
        return;
      }
      if((action==="login" || action==="signup") && plan==="premium"){
        location.assign(destination(requested,true,false));
        return;
      }
      if (action !== "oauth") {
        setFields({ email: "", password: "", name: "" });
        reveal(false);
        if (action === "logout") {
          history.replaceState(null, "", "?view=login");
          changeMode(false);
        } else {
          history.replaceState(null, "", "?view=account&plan=" + plan);
          document.title = "My account · UI Forge";
        }
      }
    } catch (error) {
      notify(error.message);
    } finally {
      setBusy(false);
    }
  }
  function handleSubmit(event) {
    event.preventDefault();
    if (signup && !fields.name.trim()) return notify("Enter your name.");
    if (new TextEncoder().encode(fields.password).length > 72)
      return notify("Please use a shorter password (72 bytes maximum).");
    run(signup ? "signup" : "login", fields);
  }
  function startProvider(key, label) {
    if (!session.providers?.includes(key)) {
      notify("");
      setProviderHint(
        label +
          " is currently unavailable. Please continue with email.",
      );
      return;
    }
    run("oauth", { provider: key, plan, item: requested });
  }
  const disabled = busy || session.loading || !!session.error;
  return (
    <main
      className={
        "forge-home access" + (signup && !session.user ? " is-signup" : "")
      }
    >
      <Art signup={signup && !session.user} />
      <section className="access-right">
        <div className="access-bar">
          <a className="return-link" href={location.pathname}>
            <ArrowLeft /> Back to home
          </a>
          <a href="/?view=library">
            Library <ArrowRight />
          </a>
        </div>
        {session.user ? (
          <Account {...{ session, busy, run, plan }} />
        ) : (
          <div className="access-inner">
            <div
              className="mode-control"
              role="group"
              aria-label="Account access"
            >
              <button
                aria-pressed={!signup}
                disabled={busy}
                onClick={() => changeMode(false)}
              >
                <LogIn />
                Log in
              </button>
              <button
                aria-pressed={signup}
                disabled={busy}
                onClick={() => changeMode(true)}
              >
                <UserPlus />
                Sign up
              </button>
            </div>
            <div className="mode-body" key={signup ? "signup" : "login"}>
              <h1>{signup ? "Create an account" : "Welcome back"}</h1>
              {signup && query.has("plan") && (
                <p className="plan-choice">
                  {plan === "premium"
                    ? "Premium · 30 days, manual renewal"
                    : "Free plan · 0 DH"}{" "}
                  <a href={location.pathname + "#pricing"}>Change</a>
                </p>
              )}
              <div className="providers">
                {providers.map(([key, label, icon]) => (
                  <button
                    key={key}
                    disabled={disabled}
                    onClick={() => startProvider(key, label)}
                    aria-label={
                      (signup ? "Sign up" : "Log in") + " with " + label
                    }
                  >
                    <img src={icon} alt="" />
                    {label}
                  </button>
                ))}
              </div>
              {providerHint && (
                <p
                  role="status"
                  className="access-message"
                  style={{ marginTop: 12 }}
                >
                  <CircleAlert />
                  {providerHint}
                </p>
              )}
              <div className="or-email">or continue with email</div>
              <form method="post" onSubmit={handleSubmit}>
                {signup && (
                  <label>
                    Full name
                    <input
                      name="name"
                      autoComplete="name"
                      maxLength={80}
                      required
                      placeholder="Your name"
                      value={fields.name}
                      onChange={update}
                    />
                  </label>
                )}
                <label>
                  Email address
                  <input
                    name="email"
                    type="email"
                    autoComplete="email"
                    maxLength={254}
                    required
                    placeholder="you@example.com"
                    value={fields.email}
                    onChange={update}
                  />
                </label>
                <label>
                  Password
                  <span className="pwd">
                    <input
                      name="password"
                      type={shown ? "text" : "password"}
                      value={fields.password}
                      onChange={update}
                      minLength={signup ? 8 : 1}
                      maxLength={72}
                      required
                      autoComplete={
                        signup ? "new-password" : "current-password"
                      }
                      placeholder={
                        signup ? "At least 8 characters" : "Enter your password"
                      }
                    />
                    <button
                      type="button"
                      aria-label={shown ? "Hide password" : "Show password"}
                      aria-pressed={shown}
                      onClick={() => reveal(!shown)}
                    >
                      {shown ? <EyeOff /> : <Eye />}
                    </button>
                  </span>
                </label>
                {!signup&&<div className="remember"><label><input type="checkbox" checked={!!fields.remember} onChange={e=>setFields({...fields,remember:e.target.checked})}/> Remember me</label><a href="/forgot">Forgot password?</a></div>}
                {(notice || session.error) && (
                  <p className="access-message" role="alert">
                    <CircleAlert />
                    {notice || session.error}
                  </p>
                )}
                <button
                  className="access-submit"
                  type="submit"
                  aria-label={signup ? "Create account" : "Log in with email"}
                  disabled={disabled}
                >
                  {busy ? "Please wait…" : signup ? "Create account" : "Log in"}
                  <ArrowRight />
                </button>
              </form>
            </div>
          </div>
        )}
        {session.user && notice && <p role="alert">{notice}</p>}
      </section>
    </main>
  );
}
