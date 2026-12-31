import React, { useState, useRef, useEffect } from "react";
import {
  Copy,
  Download,
  Maximize2,
  Minimize2,
  Monitor,
  Tablet,
  Smartphone,
  RefreshCw,
  X,
  Undo2,
  Redo2,
  Save,
  Plus,
  Check,
} from "lucide-react";
import { preview } from "./preview";
import { api, Btn, targets, wrap } from "./shared";
export function Workspace({ doc, setDoc, close, chat, onSave, notify }) {
  const [tab, setTab] = useState("Preview"),
    [key, setKey] = useState(0),
    [size, sizeTo] = useState(0),
    [full, zoom] = useState(false),
    [file, choose] = useState(""),
    [before, compare] = useState(false),
    [busy, setBusy] = useState(false);
  const { files, title, framework, id, revision, undo = [], redo = [] } = doc;
  const selected = files[file] != null ? file : Object.keys(files)[0];
  const current =
    before && undo.length
      ? doc.previous?.files || undo[undo.length - 1]
      : files;
  const previewFramework =
    before && doc.previous ? doc.previous.framework : framework;
  const [images, showImages] = useState({});
  const retry = useRef();
  const upload = useRef();
  const replace = useRef("");
  useEffect(() => {
    let live = true;
    Promise.all(
      Object.entries(doc.assets || {}).map(async ([name, key]) => [
        name,
        (await api("file?id=" + key + "&json=1")).data,
      ]),
    )
      .then((entries) => {
        if (live) showImages(Object.fromEntries(entries));
      })
      .catch(() => notify("Private image unavailable."));
    return () => {
      live = false;
    };
  }, [doc.assets]);
  function replaceAsset(name) {
    replace.current = name;
    upload.current.click();
  }
  async function addImage(event) {
    const img = event.target.files[0];
    event.target.value = "";
    if (!img) return;
    if (img.size > 5242880) throw Error("Limit each image to 5 MB.");
    const data = await new Promise((ok, no) => {
      const reader = new FileReader();
      reader.onload = () => ok(reader.result.split(",")[1]);
      reader.onerror = no;
      reader.readAsDataURL(img);
    });
    const path =
      replace.current ||
      "assets/image-" + crypto.randomUUID().slice(0, 6) + ".webp";
    const result = await api("upload", { name: img.name, data });
    if (result.mime !== "image/webp")
      throw Error("Choose a PNG, JPEG or WebP.");
    setDoc((old) => ({
      ...old,
      assets: { ...old.assets, [path]: result.id },
      dirty: true,
    }));
    notify("Copy the image path into your source or ask Studio to use it.");
  }
  const [src, update] = useState("");
  useEffect(() => {
    const timer = setTimeout(
      () => update(preview(current, previewFramework, images)),
      240,
    );
    return () => clearTimeout(timer);
  }, [current, previewFramework, images]);
  const run = wrap(notify);
  function edit(next) {
    setDoc({
      ...doc,
      files: next,
      undo: [...undo.slice(-39), files],
      redo: [],
      dirty: true,
    });
    compare(false);
  }
  function step(back) {
    const from = back ? undo : redo,
      to = back ? redo : undo;
    if (!from.length) return;
    setDoc({
      ...doc,
      files: from.at(-1),
      [back ? "undo" : "redo"]: from.slice(0, -1),
      [back ? "redo" : "undo"]: [...to, files],
      dirty: true,
    });
    compare(false);
  }
  async function save(copy = false) {
    if (!title.trim()) throw Error("Add a title.");
    setBusy(true);
    try {
      const intent = JSON.stringify([
        copy,
        id,
        revision,
        title,
        framework,
        chat,
        files,
        doc.assets,
      ]);
      if (retry.current?.intent !== intent)
        retry.current = { intent, id: crypto.randomUUID() };
      const saved = await api("save", {
        requestId: retry.current.id,
        assets: doc.assets,
        chat: chat || "",
        title,
        framework,
        project: copy ? "" : id || "",
        base: revision,
        files,
      });
      retry.current = null;
      setDoc({ ...saved, undo, redo });
      onSave();
      notify("Saved · v" + saved.revision);
      return saved;
    } finally {
      setBusy(false);
    }
  }
  async function restore(rev) {
    const p = await api("project?id=" + id + "&revision=" + rev);
    edit(p.files);
    setDoc((d) => ({ ...d, framework: p.framework, assets: p.assets }));
    setTab("Preview");
  }
  return (
    <section className={"work " + (full ? "full" : "")}>
      <div className="rail">
        <input
          aria-label="Project title"
          value={title}
          onChange={(e) =>
            setDoc({ ...doc, title: e.target.value, dirty: true })
          }
        />
        <small>
          {id ? "v" + revision : "Draft"}
          {doc.dirty ? " •" : ""}
        </small>
        <Btn
          icon={full ? Minimize2 : Maximize2}
          title="Full screen"
          onClick={() => zoom(!full)}
        />
        <Btn icon={X} title="Close workspace" onClick={close} />
      </div>
      {doc.previous !== undefined && (
        <div className="rail tabs">
          <small>Proposed changes</small>
          <i />
          <button
            onClick={() => {
              setDoc(doc.previous);
              compare(false);
            }}
          >
            Discard
          </button>
          <button
            className="solid"
            onClick={() => {
              setDoc({ ...doc, previous: undefined });
              compare(false);
            }}
          >
            Accept draft
          </button>
        </div>
      )}
      <div className="rail tabs">
        {["Preview", "Code", "Files", "Versions"].map((t) => (
          <button
            key={t}
            className={tab === t ? "on" : ""}
            onClick={() => setTab(t)}
          >
            {t}
          </button>
        ))}
      </div>
      <div className="rail">
        <Btn
          icon={Undo2}
          title="Undo"
          disabled={!undo.length}
          onClick={() => step(true)}
        />
        <Btn
          icon={Redo2}
          title="Redo"
          disabled={!redo.length}
          onClick={() => step(false)}
        />
        <button
          disabled={!undo.length}
          className={before ? "on" : ""}
          onClick={() => compare(!before)}
        >
          {before ? "Show after" : "Before"}
        </button>
        <i />
        {tab === "Preview"
          ? [Monitor, Tablet, Smartphone, RefreshCw].map((I, i) => (
              <Btn
                key={i}
                icon={I}
                title={["Desktop", "Tablet", "iPhone", "Refresh"][i]}
                className={size === i ? "on" : ""}
                onClick={() => (i === 3 ? setKey(key + 1) : sizeTo(i))}
              />
            ))
          : null}
      </div>
      {tab === "Preview" ? (
        <>
          <div className={"stage s" + size}>
            <iframe
              key={key}
              title="Restricted preview"
              sandbox=""
              referrerPolicy="no-referrer"
              srcDoc={src}
            />
          </div>
          <small className="note">
            {framework === "Flutter"
              ? "Approximate widget preview · Dart is not compiled"
              : "Static HTML / JSX · scripts, remote assets and build plugins disabled"}
          </small>
        </>
      ) : tab === "Code" ? (
        <>
          <div className="rail">
            <select value={selected} onChange={(e) => choose(e.target.value)}>
              {Object.keys(files).map((f) => (
                <option key={f}>{f}</option>
              ))}
            </select>
            <i />
            <Btn
              title="Copy file"
              icon={Copy}
              onClick={() =>
                navigator.clipboard.writeText(current[selected] || "")
              }
            />
          </div>
          <textarea
            className="editor"
            aria-label="Source editor"
            spellCheck="false"
            readOnly={before}
            value={current[selected] || ""}
            onChange={(e) => edit({ ...files, [selected]: e.target.value })}
          />
        </>
      ) : (
        <div className="stack">
          {tab === "Files" ? (
            <>
              <input
                type="file"
                ref={upload}
                hidden
                accept="image/png,image/jpeg,image/webp"
                onChange={run(addImage)}
              />
              {Object.keys(doc.assets || {}).map((name) => (
                <div key={name}>
                  <div className="rail">
                    {images[name] && (
                      <img
                        width="48"
                        height="48"
                        alt=""
                        src={"data:image/webp;base64," + images[name]}
                      />
                    )}
                    <button onClick={() => navigator.clipboard.writeText(name)}>
                      <Copy />
                      {name}
                    </button>
                  </div>
                  <div className="rail">
                    <button onClick={() => replaceAsset(name)}>Replace</button>
                    <a
                      href={"/api/studio/file?id=" + doc.assets[name]}
                      download={name.split("/")[1]}
                    >
                      Download
                    </a>
                    <button
                      onClick={() => {
                        const assets = { ...doc.assets };
                        delete assets[name];
                        setDoc({ ...doc, assets, dirty: true });
                      }}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
              {Object.keys(doc.assets || {}).length < 4 && (
                <button onClick={() => replaceAsset("")}>
                  <Plus />
                  Import image asset
                </button>
              )}
              {Object.keys(files).map((f) => (
                <button
                  key={f}
                  onClick={() => {
                    choose(f);
                    setTab("Code");
                  }}
                >
                  {f} <small>{files[f].length} chars</small>
                </button>
              ))}
              <button
                onClick={() => {
                  const f = prompt("Filename");
                  if (
                    f &&
                    !files[f] &&
                    /^[\w-]+\.(jsx?|tsx?|css|html|txt|json|dart)$/.test(f)
                  ) {
                    edit({ ...files, [f]: "" });
                    choose(f);
                    setTab("Code");
                  }
                }}
              >
                <Plus />
                Add file
              </button>
            </>
          ) : id ? (
            Array.from({ length: revision }, (_, i) => (
              <button key={i} onClick={run(() => restore(revision - i))}>
                Restore v{revision - i} as a draft
              </button>
            ))
          ) : (
            <p>Save a version to start your history.</p>
          )}
        </div>
      )}
      <div className="rail bottom">
        <select
          aria-label="Project framework"
          value={framework}
          onChange={(e) =>
            setDoc({ ...doc, framework: e.target.value, dirty: true })
          }
        >
          {targets.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
        <i />
        {id && (
          <button disabled={busy} onClick={run(() => save(true))}>
            Save copy
          </button>
        )}
        <button className="solid" disabled={busy} onClick={run(() => save())}>
          <Save />
          Save
        </button>
        <Btn
          title="Download ZIP"
          icon={Download}
          disabled={busy}
          onClick={run(async () => {
            let p = doc;
            if (!id || doc.dirty) {
              if (!confirm("Save this version before exporting?")) return;
              p = await save();
            }
            location.href =
              "/api/studio/zip?id=" + p.id + "&revision=" + p.revision;
          })}
        />
      </div>
    </section>
  );
}
