// Never share OAuth state, codes, identity or credentials between windows.
// A same-origin channel signals completion. PHP alone proves the session.
(() => {
  window.addEventListener('flutter-first-frame',()=>document.querySelector('#loading')?.remove());
  const route = location.pathname.split('/').pop();
  const channel = 'BroadcastChannel' in window ? new BroadcastChannel('forge-login-v1') : null;
  const session = async () => {
    const response = await fetch('/api/auth/session', {cache:'no-store'});
    if (!response.ok) throw Error();
    return response.json();
  };
  if (route === 'google' || route === 'github' || route === 'done' || route === 'cancelled') {
    if (self !== top) return;
    const finish = async () => {
      if (route === 'cancelled') {
        channel?.postMessage('cancelled');
        document.querySelector('p').textContent='Sign-in cancelled. You can close this window.';
        return;
      }
      if (route !== 'done') {
        const auth=await session();
        if (!auth.user) {
          const response=await fetch('/api/auth/oauth',{method:'POST',
            headers:{'Content-Type':'application/json','X-CSRF-Token':auth.csrf},
            body:JSON.stringify({provider:route,mobile:'popup'})});
          if (!response.ok) throw Error();
          const url=new URL((await response.json()).redirect);
          if(url.origin!==(route==='google'?'https://accounts.google.com':'https://github.com')) throw Error();
          location.replace(url.href);
          return;
        }
      }
      if (!(await session()).user) throw Error();
      if (channel) {
        channel.onmessage=e=>{if(e.data==='restored')window.close()};
        channel.postMessage('complete');
      }
      setTimeout(()=>location.replace('/mobile/'),channel ? 10000 : 2500);
    };
    finish().catch(()=>{document.querySelector('p').textContent='Sign-in unavailable. Open UI Forge in a regular Chrome tab and try again.'});
    return;
  }
  let timer, generation=0;
  window.forgeLogin = (provider, done) => {
    clearInterval(timer);
    const current=++generation;
    let attempts=0, checking=false, finished=false;
    const finish=ok=>{
      if(current!==generation || finished)return;
      finished=true;
      clearInterval(timer);
      if(channel){
        // Polling may see the new session before the popup opens its channel.
        // Acknowledge a late completion without calling Flutter twice.
        const acknowledge=e=>{
          if(e.data==='complete')channel.postMessage('restored');
        };
        channel.onmessage=ok ? acknowledge : null;
        if(ok){
          channel.postMessage('restored');
          setTimeout(()=>{if(channel.onmessage===acknowledge)channel.onmessage=null},30000);
        }
      }
      done(ok);
    };
    const check=async()=>{
      if(checking || finished || current!==generation)return;
      checking=true;
      try{
        if((await session()).user)finish(true);
        else if(++attempts>=120)finish(false);
      }catch{finish(false)}
      finally{checking=false}
    };
    if(channel)channel.onmessage=e=>{
      if(e.data==='complete')check();
      if(e.data==='cancelled')finish(false);
    };
    timer=setInterval(check,3000);
    window.open('/mobile/oauth/'+provider,'_blank','popup,noopener,noreferrer,width=520,height=740');
  };
})();
