// Real accounts: everything here is stored in Supabase and protected by bido.sql
import React, { useCallback, useEffect, useState } from "react";
import { supabase } from "./Login";
import { T } from "./i18n";

const fail = (setError) => () => setError(T("Something went wrong. Try again."));

// Profiles of other people, plus my follows and blocks
export function usePeople(myId) {
  const [data, setData] = useState({ people: [], follows: [], blocks: [] });
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    const [p, f, b] = await Promise.all([
      supabase.from("bido_profiles").select("*").neq("id", myId).order("name"),
      supabase.from("bido_follows").select("*"),
      supabase.from("bido_blocks").select("*"),
    ]);
    if (p.error || f.error || b.error) return fail(setError)();
    setError("");
    setData({ people: p.data, follows: f.data, blocks: b.data });
  }, [myId]);
  useEffect(() => { load(); }, [load]);
  const run = async (query) => {
    const { error } = await query;
    await load();
    if (error) fail(setError)();
  };
  return { ...data, error, load, run };
}

export function FollowList({ myId }) {
  const { people, follows, blocks, error, run } = usePeople(myId);
  const name = (id) => people.find((p) => p.id === id)?.name || "User";
  const incoming = follows.filter((f) => f.followee === myId);
  const requests = incoming.filter((f) => f.status === "pending");
  const followers = incoming.filter((f) => f.status === "accepted");
  const remove = (follower, followee) => run(supabase.from("bido_follows").delete().match({ follower, followee }));
  const visible = people.filter((p) => !blocks.some((b) => b.blocked === p.id));
  return (
    <>
      {error && <p className="card">{error}</p>}
      <h4>{T("Follow requests")}</h4>
      {!requests.length && <p className="muted">{T("No requests.")}</p>}
      {requests.map((f) => (
        <div className="card row" key={f.follower}>
          <span className="grow">{name(f.follower)}</span>
          <button className="blue" onClick={() => run(supabase.from("bido_follows").update({ status: "accepted" }).match({ follower: f.follower, followee: myId }))}>{T("Approve")}</button>
          <button onClick={() => remove(f.follower, myId)}>{T("Remove")}</button>
        </div>
      ))}
      <h4>{T("Followers")}</h4>
      {followers.map((f) => (
        <div className="card row" key={f.follower}>
          <span className="grow">{name(f.follower)}</span>
          <button onClick={() => remove(f.follower, myId)}>{T("Remove")}</button>
        </div>
      ))}
      <h4>{T("People")}</h4>
      {!visible.length && <p className="muted">{T("No other people yet.")}</p>}
      {visible.map((p) => {
        const f = follows.find((x) => x.follower === myId && x.followee === p.id);
        return (
          <div className="card row" key={p.id}>
            <span className="grow">{p.name}{p.is_private ? " 🔒" : ""}</span>
            <button
              className={f ? "" : "blue"}
              onClick={() => f ? remove(myId, p.id) : run(supabase.from("bido_follows").insert({ followee: p.id, status: p.is_private ? "pending" : "accepted" }))}
            >
              {T(!f ? "Follow" : f.status === "pending" ? "Requested" : "Unfollow")}
            </button>
          </div>
        );
      })}
    </>
  );
}

export function BlockList({ myId }) {
  const { people, blocks, error, run } = usePeople(myId);
  return (
    <>
      {error && <p className="card">{error}</p>}
      {!people.length && <p className="muted">{T("No other people yet.")}</p>}
      {people.map((p) => {
        const on = blocks.some((b) => b.blocked === p.id);
        return (
          <div className="card row" key={p.id}>
            <span className="grow">{p.name}</span>
            <button
              className={on ? "blue" : ""}
              onClick={() => run(on
                ? supabase.from("bido_blocks").delete().match({ blocker: myId, blocked: p.id })
                : supabase.from("bido_blocks").insert({ blocked: p.id }))}
            >
              {T(on ? "Unblock" : "Block")}
            </button>
          </div>
        );
      })}
    </>
  );
}

// With Data Saver, nothing is downloaded until the person taps
function PostMedia({ post, dataSaver }) {
  const [wanted, setWanted] = useState(!dataSaver);
  const [url, setUrl] = useState("");
  useEffect(() => {
    if (!dataSaver) setWanted(true);
  }, [dataSaver]);
  useEffect(() => {
    if (!wanted) return;
    supabase.storage.from("bido-media").createSignedUrl(post.media_path, 3600).then(({ data }) => setUrl(data?.signedUrl || ""));
  }, [wanted, post.media_path]);
  if (!wanted) return <button style={{ width: "100%", marginTop: 8 }} onClick={() => setWanted(true)}>⬇️ {T("Tap to load media")}</button>;
  if (!url) return null;
  return post.is_video
    ? <video className="media" src={url} controls playsInline preload={dataSaver ? "none" : "metadata"} />
    : <img className="media" src={url} alt="" loading="lazy" />;
}

export function CloudPosts({ myId, dataSaver }) {
  const [posts, setPosts] = useState([]);
  const [text, setText] = useState("");
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(null);
  const [comment, setComment] = useState("");

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from("bido_posts")
      .select("*, bido_profiles(name), bido_comments(id, text, bido_profiles(name)), bido_likes(user_id)")
      .order("created_at", { ascending: false })
      .limit(dataSaver ? 10 : 40);
    if (error) return fail(setError)();
    setPosts(data);
  }, [dataSaver]);
  useEffect(() => { load(); }, [load]);

  const run = async (query) => {
    const { error } = await query;
    await load();
    if (error) fail(setError)();
    return !error;
  };

  const publish = async (e) => {
    e.preventDefault();
    if (!text.trim() && !file) return;
    const form = e.target;
    setBusy(true);
    setError("");
    let path = null;
    if (file) {
      path = `${myId}/${Date.now()}.${file.name.split(".").pop()}`;
      const { error } = await supabase.storage.from("bido-media").upload(path, file);
      if (error) { setBusy(false); return fail(setError)(); }
    }
    const ok = await run(supabase.from("bido_posts").insert({ text, media_path: path, is_video: !!file?.type.startsWith("video") }));
    setBusy(false);
    if (!ok) return;
    setText("");
    setFile(null);
    form.reset();
  };

  const remove = async (p) => {
    if (!window.confirm(T("Delete this post?"))) return;
    if (p.media_path) await supabase.storage.from("bido-media").remove([p.media_path]);
    run(supabase.from("bido_posts").delete().eq("id", p.id));
  };

  return (
    <>
      <form className="card" onSubmit={publish}>
        <input placeholder={T("What's on your mind?")} value={text} onChange={(e) => setText(e.target.value)} />
        <input type="file" aria-label={T("Choose a file")} accept="image/*,video/*" style={{ marginTop: 8 }} onChange={(e) => setFile(e.target.files[0] || null)} />
        <div className="row" style={{ marginTop: 10, justifyContent: "space-between" }}>
          <button type="button" onClick={() => setText(text + " 😊")}>😊 {T("Feeling")}</button>
          <button className="blue" disabled={busy}>{busy ? T("Please wait...") : T("Post")}</button>
        </div>
      </form>
      {error && <p className="card">{error}</p>}
      {posts.map((p) => {
        const liked = p.bido_likes.some((l) => l.user_id === myId);
        return (
          <div className="card" key={p.id}>
            <div className="row">
              <b className="grow">{p.bido_profiles?.name}</b>
              {p.user_id === myId && <button className="icon" onClick={() => remove(p)}>🗑️</button>}
            </div>
            <p style={{ marginTop: 8 }}>{p.text}</p>
            {p.media_path && <PostMedia post={p} dataSaver={dataSaver} />}
            <div className="row" style={{ marginTop: 10 }}>
              <button onClick={() => run(liked
                ? supabase.from("bido_likes").delete().match({ post_id: p.id, user_id: myId })
                : supabase.from("bido_likes").insert({ post_id: p.id }))}>
                {liked ? "❤️" : "🤍"} {p.bido_likes.length}
              </button>
              <button onClick={() => { setOpen(open === p.id ? null : p.id); setComment(""); }}>💬 {p.bido_comments.length}</button>
              <button onClick={() => navigator.share
                ? navigator.share({ text: p.text }).catch(() => {})
                : alert(T("Sharing is not supported in this browser."))}>↗ {T("Share")}</button>
            </div>
            {open === p.id && (
              <div style={{ marginTop: 8 }}>
                {p.bido_comments.map((c) => <div className="bubble" key={c.id}><b>{c.bido_profiles?.name}</b> {c.text}</div>)}
                <form className="row" onSubmit={async (e) => {
                  e.preventDefault();
                  if (!comment.trim()) return;
                  if (await run(supabase.from("bido_comments").insert({ post_id: p.id, text: comment.trim() }))) setComment("");
                }}>
                  <input placeholder={T("Write a comment...")} value={comment} onChange={(e) => setComment(e.target.value)} />
                  <button className="blue">➤</button>
                </form>
              </div>
            )}
          </div>
        );
      })}
    </>
  );
}

export function CloudMessages({ myId, dataSaver }) {
  const { people, blocks, error: peopleError } = usePeople(myId);
  const [other, setOther] = useState(null);
  const [list, setList] = useState([]);
  const [text, setText] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    if (!other) return;
    const { data, error } = await supabase.from("bido_messages").select("*")
      .or(`and(sender.eq.${myId},recipient.eq.${other.id}),and(sender.eq.${other.id},recipient.eq.${myId})`)
      .order("created_at", { ascending: false }).limit(dataSaver ? 30 : 200);
    if (error) return fail(setError)();
    setList([...data].reverse());
  }, [myId, other, dataSaver]);

  useEffect(() => {
    setList([]);
    load();
    const timer = setInterval(() => { if (!document.hidden) load(); }, dataSaver ? 15000 : 3000);
    return () => clearInterval(timer);
  }, [load, dataSaver]);

  const send = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    const { error } = await supabase.from("bido_messages").insert({ recipient: other.id, text: text.trim() });
    if (error) return fail(setError)();
    setText("");
    setError("");
    load();
  };

  // People I blocked are not offered; the database also refuses their messages
  const visible = people.filter((p) => !blocks.some((b) => b.blocked === p.id));

  if (!other)
    return (
      <>
        <h3 style={{ marginBottom: 10 }}>{T("Messages")}</h3>
        {peopleError && <p className="card">{peopleError}</p>}
        {!visible.length && <p className="muted">{T("No other people yet.")}</p>}
        {visible.map((p) => <div className="card" key={p.id} onClick={() => setOther(p)}>{p.name}</div>)}
      </>
    );

  return (
    <>
      <div className="row" style={{ marginBottom: 12 }}>
        <button onClick={() => setOther(null)}>←</button>
        <b>{other.name}</b>
      </div>
      {error && <p className="card">{error}</p>}
      {list.map((m) => <div key={m.id} className={"bubble" + (m.sender === myId ? " me" : "")}>{m.text}</div>)}
      <form className="row" onSubmit={send}>
        <input placeholder={T("Type a message...")} value={text} onChange={(e) => setText(e.target.value)} />
        <button className="blue">➤</button>
      </form>
    </>
  );
}

// Built from real rows; the database already leaves out blocked people
export function useNotices(myId, enabled, page) {
  const [notices, setNotices] = useState([]);
  useEffect(() => {
    if (!myId || !enabled) return setNotices([]);
    let alive = true;
    const load = async () => {
      const who = "bido_profiles!";
      const [m, c, l, f] = await Promise.all([
        supabase.from("bido_messages").select(`id, created_at, p:${who}sender(name)`).eq("recipient", myId).order("created_at", { ascending: false }).limit(5),
        supabase.from("bido_comments").select("id, p:bido_profiles(name), bido_posts!inner(user_id)").eq("bido_posts.user_id", myId).neq("user_id", myId).order("created_at", { ascending: false }).limit(5),
        supabase.from("bido_likes").select("post_id, user_id, p:bido_profiles(name), bido_posts!inner(user_id)").eq("bido_posts.user_id", myId).neq("user_id", myId).limit(5),
        supabase.from("bido_follows").select(`follower, p:${who}follower(name)`).eq("followee", myId).eq("status", "pending"),
      ]);
      if (!alive) return;
      const make = (res, kind, key) => (res.data || []).map((r) => ({ key: kind + key(r), name: r.p?.name || "User", kind }));
      setNotices([
        ...make(f, "wants to follow you", (r) => r.follower),
        ...make(m, "sent you a message", (r) => r.id),
        ...make(c, "commented on your post", (r) => r.id),
        ...make(l, "liked your post", (r) => r.post_id + r.user_id),
      ]);
    };
    load();
    const timer = setInterval(() => { if (!document.hidden) load(); }, 60000);
    return () => { alive = false; clearInterval(timer); };
  }, [myId, enabled, page]);
  return notices;
}
