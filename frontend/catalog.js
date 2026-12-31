import {blocks} from "./blocks";
import Dashboard from "./home/Dashboard.jsx";
import dashboardSource from "./home/Dashboard.jsx?raw";
import dashboardCSS from "./home/dashboard.css?raw";

const entries = [
  [
    "Orbit button",
    "Buttons",
    "<button>Get started  ↗</button>",
    "button{border-radius:50px;color:white;background:linear-gradient(#302d2c,#111);border:1px solid #ff8752;padding:14px 28px;box-shadow:0 0 22px #ff530047,inset 0 -3px 8px #fe570058;transition:.3s}button:hover{box-shadow:0 0 40px #f505;transform:translateY(-3px)}",
  ],
  [
    "Pulse analytics",
    "Cards",
    '<section>Revenue<br/><strong>$24,860</strong> <small>+12.4%</small><svg viewBox="0 0 200 44"><path d="M0 41L17 32L29 36L52 20L69 26L88 14L101 23L119 16L133 23L155 8L172 15L199 2" fill="none" stroke="#ff652b" strokeWidth="3"/></svg></section>',
    "section{width:200px;padding:16px;color:#aaa;background:#19191b;border:1px solid #383838;border-radius:16px;font-size:13px}strong{font-size:26px;color:white}small{color:#7cda98}svg{display:block;width:100%;margin-top:10px}",
  ],
  [
    "Glass navigation",
    "Navigation",
    '<nav><a href="#home">Home</a><a href="#work">Work</a><a href="#about">About</a></nav>',
    "nav{display:flex;padding:5px;border:1px solid #fff5;border-radius:40px;background:#ffffff15;backdrop-filter:blur(16px)}a{color:white;text-decoration:none;padding:9px 14px;border-radius:32px;font-size:13px}a:first-child,a:hover{background:#fff;color:#171717}",
  ],
  [
    "Minimal login",
    "Forms",
    '<form><b>Welcome back</b><input type="email" placeholder="Email" required/><input type="password" placeholder="Password" required/><button type="button">Sign in</button></form>',
    "form{display:grid;gap:8px;width:210px;color:white}input,button{padding:10px;border:1px solid #444;border-radius:7px;background:#222;color:white}button{background:#ff6024;color:black;border:none}",
  ],
  [
    "Studio portfolio",
    "Page snippets",
    '<main><header>Forma® · Design studio</header><h1>Objects in<br/>motion.</h1><a href="mailto:studio@example.com">Contact us ↗</a></main>',
    "main{background:#e6e4dc;color:#111;padding:18px;width:250px;border-radius:5px}header,a{font-size:12px;color:inherit}h1{font-size:42px;line-height:.95;letter-spacing:-2px;margin:15px 0}",
  ],
  [
    "Launch page",
    "Page snippets",
    '<main><b>● Relay</b><h1>One inbox for<br/>your team.</h1><a href="mailto:hello@example.com">Join the waitlist →</a></main>',
    "main{text-align:center;padding:22px;width:240px;background:radial-gradient(at bottom,#4044b9,#151528 75%);color:white;border-radius:10px}h1{letter-spacing:-1px;line-height:1}a{color:white;font-size:13px}",
  ],
];
export const catalog = entries.map(([name, type, markup, styles], id) => {
  const css =
    ".uf" +
    id +
    " {font-family:Arial,sans-serif;button{cursor:pointer}" +
    styles +
    "}";
  const code =
    'import React from "react"\n\nexport default function ' +
    name.replace(/ (.)/g, (_, c) => c.toUpperCase()) +
    '() {\n  return (\n    <div className="uf' +
    id +
    '">\n      <style>{`' +
    css +
    "`}</style>\n      " +
    markup +
    "\n    </div>\n  )\n}";
  return {
    id,
    name,
    type,
    code,
    html:
      "<style>" +
      css +
      '</style><div class="uf' +
      id +
      '">' +
      markup.replace("strokeWidth", "stroke-width") +
      "</div>",
  };
});

// Include the panel's styles in the JSX developers copy from the library.
export const dashboard = {
  id: "portfolio-panel",
  type: "Cards",
  name: "Portfolio dashboard",
  Component: Dashboard,
  code: dashboardSource.replace(
    '<div className="pulse-bar">',
    "<style>{`" + dashboardCSS + '`}</style>\n    <div className="pulse-bar">',
  ),
};
catalog.unshift(dashboard);
catalog.unshift(...blocks);
