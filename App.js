import React, { useEffect, useRef, useState } from "react";
import Login, { supabase } from "./Login";
import { T, getLang, setLang } from "./i18n";
import { CloudPosts, CloudMessages, FollowList, BlockList, useNotices } from "./Cloud";

const VERSION = "1.1.0";

// ===== BIDO - demo data stays on this phone; real accounts use Supabase (Cloud.js) =====

function useSaved(key, start) {
  const [value, setValue] = useState(() => {
    try {
      const s = localStorage.getItem(key);
      return s ? JSON.parse(s) : start;
    } catch {
      return start;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  }, [key, value]);
  return [value, setValue];
}

const CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html,body,#root{width:100%;height:100%;min-width:0;min-height:100%;margin:0;padding:0}
html,body{height:100%;overflow:hidden;overscroll-behavior:none}
body{background:#000;font-family:system-ui,sans-serif}
#root{position:fixed;inset:0;overflow:hidden}
.app{--bg:#070c1c;--card:#131a2e;--text:#fff;--muted:#9aa5c3;
  position:fixed;inset:0;width:100vw;max-width:none;min-width:0;margin:0;height:100vh;height:100dvh;min-height:100dvh;overflow:hidden;display:flex;flex-direction:column;background:var(--bg);color:var(--text);padding-top:env(safe-area-inset-top)}
.app.light{--bg:#f2f4fa;--card:#fff;--text:#0d1326;--muted:#5d6785}
header,nav{display:flex;align-items:center;flex-shrink:0;padding:10px 12px;gap:10px;background:var(--bg)}
header b{font-size:21px;flex:1;white-space:nowrap}
header b small{font-size:15px;border-bottom:3px solid #a020f0}
.logo{color:#1e90ff}
header{gap:8px;min-width:0}
header button{flex:none}
header b{min-width:0;overflow:hidden;text-overflow:ellipsis}
header .av{width:30px;height:30px;font-size:13px}
nav{justify-content:space-around;border-top:1px solid #8884;padding-bottom:calc(10px + env(safe-area-inset-bottom))}
main{flex:1 1 auto;min-height:0;min-width:0;width:100%;max-width:none;overflow-x:hidden;overflow-y:auto;padding:10px;-webkit-overflow-scrolling:touch;overscroll-behavior-y:contain}
main.groups-main{padding:10px;display:flex;flex-direction:column}
.groups-page{display:flex;flex:1 0 100%;flex-direction:column;width:100%;min-width:0;min-height:100%;}
button{border:0;border-radius:20px;padding:9px 14px;background:var(--card);color:var(--text);font-size:14px;cursor:pointer}
button.blue{background:#0a6cff;color:#fff}
button.icon{background:none;font-size:20px;padding:4px;position:relative}
nav button{background:none;font-size:12px;color:var(--muted);padding:2px;min-width:0;flex:1}
nav button span{display:block;font-size:22px}
nav button.on{color:#1e90ff;border-bottom:3px solid #a020f0;border-radius:0}
input,textarea{width:100%;background:var(--card);color:var(--text);border:1px solid #8884;border-radius:18px;padding:10px 14px;font-size:15px}
.card{background:var(--card);border-radius:14px;padding:12px;margin-bottom:10px}
.row{display:flex;align-items:center;gap:10px}
.grow{flex:1;min-width:0}
.muted{color:var(--muted);font-size:13px}
.chips{display:flex;gap:8px;overflow-x:auto;padding-bottom:10px}
.chips button{white-space:nowrap}
.av{width:42px;height:42px;border-radius:50%;flex:none;display:grid;place-items:center;font-weight:700;color:#fff;background:linear-gradient(135deg,#00c6ff,#a020f0)}
.media{width:100%;border-radius:12px;margin-top:8px;max-height:360px;object-fit:cover}
main.full{padding:0;overflow:hidden;position:relative;min-height:0}
.reels,.feed{height:100%}
.feed{overflow-y:auto;scroll-snap-type:y mandatory}
.reel{height:100%;position:relative;scroll-snap-align:start;overflow:hidden;color:#fff;background:#000}
.reel video{width:100%;height:100%;object-fit:cover}
.add{position:absolute;top:10px;right:10px;z-index:2;background:#0008;color:#fff}
.play{position:absolute;top:45%;left:50%;transform:translate(-50%,-50%);font-size:46px;text-align:center;pointer-events:none;background:#0007;border-radius:40px;padding:8px 22px;white-space:nowrap}
.play small{font-size:16px}
.side{position:absolute;right:8px;bottom:20px;display:flex;flex-direction:column;gap:14px}
.side button{background:none;padding:0;display:flex;flex-direction:column;align-items:center;filter:drop-shadow(0 1px 3px #000)}
.side span{font-size:13px;color:#fff}
.cap{position:absolute;left:12px;right:64px;bottom:14px;text-shadow:0 1px 3px #000;line-height:1.6}
.follow{background:transparent;color:#fff;border:1px solid #fff;padding:5px 12px}
.sheet{position:absolute;left:0;right:0;bottom:0;max-height:60%;overflow-y:auto;background:var(--bg);color:var(--text);padding:12px;border-radius:18px 18px 0 0;z-index:3;text-shadow:none}
.sheet>button{margin:0 8px 8px 0}
.cover{height:130px;border-radius:14px;background:linear-gradient(135deg,#061a5c,#0a6cff,#ff8ab5)}
.bubble{max-width:75%;padding:9px 13px;border-radius:16px;margin-bottom:8px;background:var(--card);width:fit-content}
.bubble.me{margin-left:auto;background:#0a6cff;color:#fff}
.menu-bg{position:fixed;inset:0;z-index:9}
.dots-menu{position:absolute;right:10px;top:calc(56px + env(safe-area-inset-top));z-index:10;background:var(--card);border:1px solid #8884;border-radius:14px;padding:6px;min-width:170px;box-shadow:0 8px 24px #0006}
.dots-menu button{width:100%;text-align:left;border-radius:10px}
button.set-row{width:100%;display:flex;align-items:center;gap:12px;text-align:left;border-radius:14px;padding:14px;margin-bottom:8px;font-size:15px}
.badge{position:absolute;top:-2px;right:-4px;background:#f0284a;color:#fff;border-radius:10px;font-size:10px;padding:1px 5px}
`;

const Avatar = ({ name }) => <div className="av">{(name || "?")[0].toUpperCase()}</div>;

// Guhitamwo ifoto canke video muri telefone
const FilePick = ({ label, accept, onPick }) => (
  <label>
    <input
      type="file"
      accept={accept}
      hidden
      onChange={(e) => {
        const f = e.target.files[0];
        if (f) {
          if (typeof URL === "undefined" || typeof URL.createObjectURL !== "function") {
            alert(T("This browser cannot open that file."));
            e.target.value = "";
            return;
          }
          onPick({ url: URL.createObjectURL(f), video: f.type.startsWith("video") });
        }
        e.target.value = "";
      }}
    />
    <span style={{ cursor: "pointer" }}>{label}</span>
  </label>
);

const Media = ({ m }) =>
  !m ? null : m.video ? <video className="media" src={m.url} controls /> : <img className="media" src={m.url} alt="" />;

const P = {
  menu: "M3 6h18M3 12h18M3 18h18",
  search: "M11 4a7 7 0 100 14 7 7 0 000-14zM16 16l5 5",
  bell: "M6 9a6 6 0 0112 0c0 7 3 7 3 9H3c0-2 3-2 3-9M10 21h4",
  chat: "M21 11.5a8.5 8 0 01-12 7L3 21l2-5a8 8 0 1116-4.5z",
  home: "M3 11l9-8 9 8v10h-6v-6H9v6H3z",
  reels: "M3 5h18v15H3zM3 9h18M8 5l2 4M14 5l2 4M10 12l5 3-5 3z",
  groups: "M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM2 20c0-8 14-8 14 0M16 4a3.5 3.5 0 010 7M18 14c3 1 4 3 4 6",
  market: "M4 10v10h16V10M3 10l2-6h14l2 6zM9 20v-6h6v6",
  profile: "M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-9 16-9 16 0",
  heart: "M12 21S3 15 3 8.500C3 4 9 2.500 12 7c3-4.500 9-3 9 1.500C21 15 12 21 12 21z",
  share: "M14 4l7 7-7 7v-4c-6 0-9 2-11 6 0-8 4-12 11-12z",
  save: "M6 3h12v18l-6-5-6 5z",
  more: "M5 12h.01M12 12h.01M19 12h.01",
  dots: "M12 5h.01M12 12h.01M12 19h.01",
};
const Icon = ({ n, size = 26, fill = "none" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke="currentColor" strokeWidth={n === "more" || n === "dots" ? 3.5 : 1.8} strokeLinecap="round" strokeLinejoin="round">
    <path d={P[n]} />
  </svg>
);

/* ---------- HOME ---------- */
function Home({ user, openLive, myId, dataSaver, blocked }) {
  const [posts, setPosts] = useSaved("bido_posts", [
    { id: 1, name: "Travel Burundi", text: "Beautiful Burundi ❤️🇧🇮", likes: 210, comments: [] },
    { id: 2, name: "Tech Africa", text: "Building a better tomorrow together.", likes: 180, comments: [] },
  ]);
  const [stories, setStories] = useState([]);
  const [viewing, setViewing] = useState(null);
  const [text, setText] = useState("");
  const [media, setMedia] = useState(null);
  const [open, setOpen] = useState(null);
  const [comment, setComment] = useState("");

  const publish = () => {
    if (!text.trim() && !media) return;
    setPosts([{ id: Date.now(), name: user.name, text, media, likes: 0, comments: [] }, ...posts]);
    setText("");
    setMedia(null);
  };
  const change = (id, fn) => setPosts(posts.map((p) => (p.id === id ? fn(p) : p)));
  const share = (p) => {
    if (navigator.share) navigator.share({ text: p.text }).catch(() => {});
    else alert(T("Sharing is not supported in this browser."));
  };

  return (
    <>
      <div className="chips">
        <button className="blue">
          <FilePick label={"➕ " + T("Story")} accept="image/*,video/*" onPick={(m) => setStories([m, ...stories])} />
        </button>
        {stories.map((s, i) => (
          <button key={s.url} onClick={() => setViewing(s)}>Story {stories.length - i}</button>
        ))}
        <button onClick={openLive}>🔴 Live</button>
      </div>

      {viewing && (
        <div className="card">
          <button onClick={() => setViewing(null)}>✖ {T("Close")}</button>
          <Media m={viewing} />
        </div>
      )}

      {myId ? <CloudPosts myId={myId} dataSaver={dataSaver} /> : (
      <>
      <div className="card">
        <div className="row">
          <Avatar name={user.name} />
          <input placeholder={T("What's on your mind?")} value={text} onChange={(e) => setText(e.target.value)} />
        </div>
        <Media m={media} />
        <div className="row" style={{ marginTop: 10, justifyContent: "space-between" }}>
          <FilePick label={"📷 " + T("Photo")} accept="image/*" onPick={setMedia} />
          <FilePick label={"🎬 " + T("Video")} accept="video/*" onPick={setMedia} />
          <button onClick={() => setText(text + " 😊")}>😊 {T("Feeling")}</button>
          <button className="blue" onClick={publish}>{T("Post")}</button>
        </div>
      </div>

      {posts.filter((p) => !blocked.includes(p.name)).map((p) => (
        <div className="card" key={p.id}>
          <div className="row">
            <Avatar name={p.name} />
            <b className="grow">{p.name}</b>
            {p.name === user.name && (
              <button className="icon" onClick={() => setPosts(posts.filter((x) => x.id !== p.id))}>🗑️</button>
            )}
          </div>
          <p style={{ marginTop: 8 }}>{p.text}</p>
          {/* Ifoto/video yo muri telefone irazimira umaze gufungura bushasha */}
          <Media m={p.media} />
          <div className="row" style={{ marginTop: 10 }}>
            <button onClick={() => change(p.id, (x) => ({ ...x, liked: !x.liked, likes: x.likes + (x.liked ? -1 : 1) }))}>
              {p.liked ? "❤️" : "🤍"} {p.likes}
            </button>
            <button onClick={() => setOpen(open === p.id ? null : p.id)}>💬 {p.comments.length}</button>
            <button onClick={() => share(p)}>↗ {T("Share")}</button>
            <button onClick={() => change(p.id, (x) => ({ ...x, saved: !x.saved }))}>{p.saved ? "✅ " + T("Saved") : "🔖"}</button>
          </div>
          {open === p.id && (
            <div style={{ marginTop: 8 }}>
              {p.comments.map((c, i) => <div className="bubble" key={i}>{c}</div>)}
              <form
                className="row"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!comment.trim()) return;
                  change(p.id, (x) => ({ ...x, comments: [...x.comments, comment] }));
                  setComment("");
                }}
              >
                <input placeholder={T("Write a comment...")} value={comment} onChange={(e) => setComment(e.target.value)} />
                <button className="blue">➤</button>
              </form>
            </div>
          )}
        </div>
      ))}
      </>
      )}
    </>
  );
}

/* ---------- REELS ---------- */
// Shira video zawe muri folder "public" (reel1.mp4, reel2.mp4) zizoca ziboneka
const START = [
  { id: 1, name: "BidoOfficial", official: true, text: "Beautiful Cape Town 🇿🇦 ❤️", tags: "#BIDO #CapeTown #SouthAfrica", url: "/reel1.mp4", likes: 28700, shares: 4800, saves: 756 },
  { id: 2, name: "Music Vibes", text: "Amapiano 🎵", tags: "#Music #BIDO", url: "/reel2.mp4", likes: 1300, shares: 120, saves: 45 },
];
const short = (n) => (n >= 1000 ? (n / 1000).toFixed(1) + "K" : n);

function Reel({ r, data, update, muted, setMuted, dataSaver }) {
  const video = useRef(null);
  const [paused, setPaused] = useState(true);
  const [broken, setBroken] = useState(false);
  const [panel, setPanel] = useState("");
  const [text, setText] = useState("");
  const comments = data.comments || [];
  const [wanted, setWanted] = useState(false);
  const load = !dataSaver || wanted;

  // Video iri kuri screen niyo yonyene ikina
  useEffect(() => {
    const v = video.current;
    const watch = new IntersectionObserver(
      ([e]) => (e.isIntersecting ? !dataSaver && v.play().catch(() => {}) : v.pause()),
      { threshold: 0.7 }
    );
    watch.observe(v);
    return () => watch.disconnect();
  }, [dataSaver]);
  useEffect(() => {
    if (wanted) video.current.play().catch(() => {});
  }, [wanted]);

  const share = () => {
    if (!navigator.share) return alert(T("Sharing is not supported in this browser."));
    navigator.share({ title: "BIDO", text: r.text, url: window.location.href })
      .then(() => update({ shared: true }))
      .catch(() => {});
  };
  const Act = ({ icon, count, onClick, on, color }) => (
    <button onClick={onClick} style={{ color: on ? color : "#fff" }}>
      <Icon n={icon} size={32} fill={on ? color : "none"} />
      <span>{count}</span>
    </button>
  );

  return (
    <div className="reel">
      <video
        ref={video} src={load ? r.url : undefined} preload={dataSaver ? "none" : "auto"} loop playsInline muted={muted}
        onClick={() => (!load ? setWanted(true) : video.current.paused ? video.current.play().catch(() => {}) : video.current.pause())}
        onPlay={() => setPaused(false)} onPause={() => setPaused(true)}
        onError={() => setBroken(true)}
      />
      {paused && (
        <div className="play">{broken ? <small>{T("No video here. Tap ＋ Reel.")}</small> : !load ? <small>▶ {T("Tap to play")}</small> : "▶"}</div>
      )}
      <div className="side">
        <Act icon="heart" color="#f0284a" on={data.liked} count={short(r.likes + (data.liked ? 1 : 0))} onClick={() => update({ liked: !data.liked })} />
        <Act icon="chat" count={comments.length} onClick={() => setPanel(panel === "c" ? "" : "c")} />
        <Act icon="share" count={short(r.shares + (data.shared ? 1 : 0))} onClick={share} />
        <Act icon="save" color="#ffc400" on={data.saved} count={short(r.saves + (data.saved ? 1 : 0))} onClick={() => update({ saved: !data.saved })} />
        <Act icon="more" onClick={() => setPanel(panel === "m" ? "" : "m")} />
      </div>
      <div className="cap">
        <div className="row">
          <Avatar name={r.name} />
          <b>{r.name}{r.official && " ✅"}</b>
          <button className="follow" onClick={() => update({ follow: !data.follow })}>{T(data.follow ? "Following" : "Follow")}</button>
        </div>
        <p>{r.text}</p>
        <p>{r.tags}</p>
        <p onClick={() => setMuted(!muted)}>{muted ? "🔇 " + T("Tap to hear sound") : "🎵 " + T("Original Sound")} - {r.name}</p>
      </div>
      {panel && (
        <div className="sheet">
          <button onClick={() => setPanel("")}>✖</button>
          {panel === "m" ? (
            <button onClick={() => { alert(T("Thank you, noted.")); setPanel(""); }}>🚩 {T("Report")}</button>
          ) : (
            <>
              {comments.map((c, i) => <div className="bubble" key={i}>{c}</div>)}
              <form className="row" onSubmit={(e) => {
                e.preventDefault();
                if (!text.trim()) return;
                update({ comments: [...comments, text] });
                setText("");
              }}>
                <input placeholder={T("Write a comment...")} value={text} onChange={(e) => setText(e.target.value)} />
                <button className="blue">➤</button>
              </form>
            </>
          )}
        </div>
      )}
    </div>
  );
}

function Reels({ dataSaver, blocked }) {
  const [reels, setReels] = useState(START);
  const [data, setData] = useSaved("bido_reels", {});
  const [muted, setMuted] = useState(true);
  return (
    <div className="reels">
      <button className="add">
        <FilePick label="＋ Reel" accept="video/*" onPick={(m) =>
          setReels((old) => [{ id: Date.now(), name: "Wewe", text: T("New reel"), tags: "#BIDO", url: m.url, likes: 0, shares: 0, saves: 0 }, ...old])
        } />
      </button>
      <div className="feed">
        {reels.filter((r) => !blocked.includes(r.name)).map((r) => (
          <Reel key={r.id} dataSaver={dataSaver} r={r} muted={muted} setMuted={setMuted} data={data[r.id] || {}}
            update={(c) => setData((d) => ({ ...d, [r.id]: { ...d[r.id], ...c } }))} />
        ))}
      </div>
    </div>
  );
}

/* ---------- GROUPS ---------- */
function Groups() {
  const [groups, setGroups] = useSaved("bido_groups", [
    { id: 1, name: "BIDO Community", about: "Connect, Share, Discover" },
    { id: 2, name: "Burundi Diaspora", about: "Burundians around the world 🌍" },
    { id: 3, name: "Cape Town Life", about: "Explore Cape Town 🇿🇦" },
    { id: 4, name: "Music Vibes", about: "Amapiano, Afrobeat 🎵" },
    { id: 5, name: "Gaming Zone", about: "Play and compete 🏆" },
  ]);
  const [mine, setMine] = useState(false);

  const create = () => {
    const name = window.prompt(T("Group name:"));
    if (name?.trim()) setGroups([{ id: Date.now(), name, about: "New group", joined: true }, ...groups]);
  };

  return (
    <section className="groups-page">
      <div className="chips">
        <button className={mine ? "" : "blue"} onClick={() => setMine(false)}>{T("All Groups")}</button>
        <button className={mine ? "blue" : ""} onClick={() => setMine(true)}>{T("Your Groups")}</button>
        <button className="blue" onClick={create}>＋ {T("Create Group")}</button>
      </div>
      {groups.filter((g) => !mine || g.joined).map((g) => (
        <div className="card row" key={g.id}>
          <Avatar name={g.name} />
          <div className="grow">
            <b>{g.name}</b>
            <div className="muted">{T(g.about)}</div>
          </div>
          <button
            className={g.joined ? "" : "blue"}
            onClick={() => setGroups(groups.map((x) => (x.id === g.id ? { ...x, joined: !x.joined } : x)))}
          >
            {T(g.joined ? "Joined" : "Join")}
          </button>
        </div>
      ))}
    </section>
  );
}

/* ---------- MARKET ---------- */
function Market({ openChat, blocked }) {
  const [items, setItems] = useSaved("bido_items", [
    { id: 1, name: "Telefone", price: "1500", seller: "Kevin" },
    { id: 2, name: "Helmet ya moto", price: "350", seller: "Grace" },
  ]);
  const [q, setQ] = useState("");
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");

  return (
    <>
      <input placeholder={"🔍 " + T("Search the market...")} value={q} onChange={(e) => setQ(e.target.value)} />
      <form
        className="card row"
        style={{ marginTop: 10 }}
        onSubmit={(e) => {
          e.preventDefault();
          if (!name.trim() || !price) return;
          setItems([{ id: Date.now(), name, price, seller: "Wewe" }, ...items]);
          setName("");
          setPrice("");
        }}
      >
        <input placeholder={T("What are you selling?")} value={name} onChange={(e) => setName(e.target.value)} />
        <input placeholder="R" type="number" value={price} onChange={(e) => setPrice(e.target.value)} />
        <button className="blue">{T("Sell")}</button>
      </form>
      {items.filter((i) => !blocked.includes(i.seller) && i.name.toLowerCase().includes(q.toLowerCase())).map((i) => (
        <div className="card row" key={i.id}>
          <div className="grow">
            <b>{i.name}</b>
            <div className="muted">R{i.price} • {i.seller === "Wewe" ? T("You") : i.seller}</div>
          </div>
          {i.seller !== "Wewe" && <button className="blue" onClick={() => openChat(i.seller)}>💬 {T("Ask")}</button>}
        </div>
      ))}
    </>
  );
}

/* ---------- MESSAGES ---------- */
function Messages({ chat, setChat, blocked }) {
  const [chats, setChats] = useSaved("bido_chats", {
    Zoe: [{ me: false, text: "Amakuru? 👋" }],
    Kevin: [{ me: false, text: "Bite?" }],
  });
  const [text, setText] = useState("");

  if (!chat) {
    const names = Object.keys(chats).filter((n) => !blocked.includes(n));
    return (
      <>
        <h3 style={{ marginBottom: 10 }}>{T("Messages")}</h3>
        {names.map((n) => (
          <div className="card row" key={n} onClick={() => setChat(n)}>
            <Avatar name={n} />
            <div className="grow">
              <b>{n}</b>
              <div className="muted">{chats[n].at(-1)?.text}</div>
            </div>
          </div>
        ))}
      </>
    );
  }

  const list = chats[chat] || [];
  if (blocked.includes(chat)) return <button onClick={() => setChat(null)}>← {T("Blocked Accounts")}: {chat}</button>;
  return (
    <>
      <div className="row" style={{ marginBottom: 12 }}>
        <button onClick={() => setChat(null)}>←</button>
        <Avatar name={chat} />
        <b>{chat}</b>
      </div>
      {list.map((m, i) => <div key={i} className={"bubble" + (m.me ? " me" : "")}>{m.text}</div>)}
      <form
        className="row"
        onSubmit={(e) => {
          e.preventDefault();
          if (!text.trim()) return;
          setChats({ ...chats, [chat]: [...list, { me: true, text }] });
          setText("");
        }}
      >
        <input placeholder={T("Type a message...")} value={text} onChange={(e) => setText(e.target.value)} />
        <button className="blue">➤</button>
      </form>
    </>
  );
}

/* ---------- PROFILE ---------- */
function ProfileForm({ user, saveUser, onDone }) {
  const [draft, setDraft] = useState(user);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    setDraft(user);
  }, [user.name, user.bio, user.city]);
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (!draft.name.trim()) return;
        setBusy(true);
        const ok = await saveUser({ name: draft.name.trim(), bio: draft.bio.trim(), city: draft.city.trim() });
        setBusy(false);
        setMessage(T(ok ? "Saved." : "Something went wrong. Try again."));
        if (ok) onDone?.();
      }}
    >
      {[["name", "Name", 60], ["bio", "Bio", 300], ["city", "City", 80]].map(([k, label, max]) => (
        <label key={k} style={{ display: "block", marginBottom: 8 }}>
          <span className="muted">{T(label)}</span>
          <input maxLength={max} required={k === "name"} value={draft[k]} onChange={(e) => setDraft({ ...draft, [k]: e.target.value })} />
        </label>
      ))}
      <button className="blue" disabled={busy} style={{ width: "100%" }}>✔ {T("Save")}</button>
      {message && <p role="status" style={{ marginTop: 8 }}>{message}</p>}
    </form>
  );
}

function Profile({ user, saveUser, openSettings }) {
  const [edit, setEdit] = useState(false);
  return (
    <>
      <div className="cover" />
      <div style={{ padding: 10 }}>
        <Avatar name={user.name} />
        {edit ? (
          <ProfileForm user={user} saveUser={saveUser} onDone={() => setEdit(false)} />
        ) : (
          <>
            <h2>{user.name}</h2>
            <p>{user.bio}</p>
            <p className="muted">📍 {user.city}</p>
          </>
        )}
        <div className="row" style={{ marginTop: 12 }}>
          <button className="blue grow" onClick={() => setEdit(!edit)}>{edit ? T("Close") : "✏️ " + T("Edit Profile")}</button>
          <button onClick={openSettings}>⚙️ {T("Settings")}</button>
        </div>
      </div>
    </>
  );
}

/* ---------- SETTINGS ---------- */
const SECTIONS = [
  ["account", "👤", "Account"],
  ["privacy", "🔒", "Privacy"],
  ["security", "🛡️", "Security"],
  ["notifications", "🔔", "Notifications"],
  ["appearance", "🌙", "Appearance"],
  ["language", "🌐", "Language"],
  ["data", "📶", "Data Saver"],
  ["blocked", "🚫", "Blocked Accounts"],
  ["help", "❓", "Help & Support"],
  ["about", "ℹ️", "About BIDO"],
  ["logout", "🚪", "Log out"],
];

function PasswordForm({ email }) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [again, setAgain] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (next !== again) return setMessage(T("The new passwords do not match."));
    setBusy(true);
    setMessage("");
    try {
      const { data } = await supabase.auth.getSession();
      if (!data.session) throw new Error("expired");
      const check = await supabase.auth.signInWithPassword({ email, password: current });
      if (check.error) {
        setMessage(T(check.error.code === "invalid_credentials" ? "Current password is wrong." : "Something went wrong. Try again."));
      } else {
        const { error } = await supabase.auth.updateUser({ password: next });
        if (error) setMessage(error.message);
        else {
          setMessage(T("Password changed."));
          setCurrent(""); setNext(""); setAgain("");
        }
      }
    } catch (err) {
      setMessage(T(err.message === "expired" ? "Your session has expired. Log in again." : "Something went wrong. Try again."));
    }
    setBusy(false);
  };

  const field = (value, setValue, label, auto) => (
    <input type="password" required minLength={auto === "new-password" ? 6 : undefined} autoComplete={auto} placeholder={T(label)} aria-label={T(label)} value={value} onChange={(e) => setValue(e.target.value)} style={{ marginBottom: 8 }} />
  );
  return (
    <form className="card" onSubmit={submit}>
      <p style={{ marginBottom: 8 }}>{T("Change password")}</p>
      {field(current, setCurrent, "Current password", "current-password")}
      {field(next, setNext, "New password (6+ characters)", "new-password")}
      {field(again, setAgain, "Repeat new password", "new-password")}
      <button className="blue" disabled={busy}>{T(busy ? "Please wait..." : "Save password")}</button>
      {message && <p role="status" style={{ marginTop: 8 }}>{message}</p>}
    </form>
  );
}

function Settings({ settings, set, section, setSection, user, saveUser, onLogout, myId, email, isPrivate, setPrivate, error }) {
  const [blockName, setBlockName] = useState("");
  const blocked = settings.blocked || [];

  const toggle = (on, onClick, label) => (
    <div className="card row">
      <span className="grow">{label}</span>
      <button aria-pressed={on} className={on ? "blue" : ""} onClick={onClick}>{T(on ? "On" : "Off")}</button>
    </div>
  );

  if (!section) {
    return (
      <>
        <h3 style={{ marginBottom: 10 }}>⚙️ {T("Settings")}</h3>
        {SECTIONS.map(([id, icon, label]) => (
          <button key={id} className="set-row" onClick={() => setSection(id)}>
            <span>{icon}</span>
            <span className="grow">{T(label)}</span>
            <span className="muted">›</span>
          </button>
        ))}
      </>
    );
  }

  const help = [
    ["I forgot my password", "Log out, then tap \"Forgot password?\" on the login screen.", null],
    ["Who can see my posts?", "Only followers you approve can see your posts.", "privacy"],
    ["How do I block someone?", "Blocked Accounts", "blocked"],
    ["My photo or video disappeared", "In demo mode, and for Reels and Stories, chosen media is not uploaded and is gone after a reload.", null],
    ["The camera does not work", "Allow camera access in your browser settings.", null],
  ];

  const pages = {
    account: () => (
      <>
        <div className="card">
          <ProfileForm user={user} saveUser={saveUser} />
          <p className="muted" style={{ marginTop: 10 }}>{T("Email")}</p>
          <p>{email || T("Demo mode (no account)")}</p>
        </div>
        <button
          style={{ width: "100%", color: "#f0284a" }}
          onClick={() => {
            if (!window.confirm(T("Delete all BIDO data on this phone?"))) return;
            Object.keys(localStorage).filter((k) => k.startsWith("bido_")).forEach((k) => localStorage.removeItem(k));
            window.location.reload();
          }}
        >
          🗑️ {T("Delete all data on this phone")}
        </button>
      </>
    ),
    privacy: () => myId ? (
      <>
        {toggle(isPrivate, () => setPrivate(!isPrivate), "🔒 " + T("Private account"))}
        <p className="muted" style={{ marginBottom: 12 }}>{T("Only followers you approve can see your posts.")}</p>
        <FollowList myId={myId} />
      </>
    ) : <p className="card">{T("Private accounts need a real account. Demo mode cannot protect content.")}</p>,
    security: () => (email ? <PasswordForm email={email} /> : <p className="card">{T("Log in with an account to change your password.")}</p>),
    notifications: () => toggle(settings.notify, () => set("notify", !settings.notify), "🔔 " + T("Notifications")),
    appearance: () => toggle(settings.dark, () => set("dark", !settings.dark), "🌙 " + T("Dark mode")),
    language: () => [["rn", "Kirundi"], ["en", "English"]].map(([code, name]) => (
      <button key={code} className="set-row" onClick={() => set("language", code)}>
        <span className="grow">{name}</span>
        {getLang() === code && <span>✅</span>}
      </button>
    )),
    data: () => (
      <>
        {toggle(!!settings.dataSaver, () => set("dataSaver", !settings.dataSaver), "📶 " + T("Data Saver"))}
        <p className="muted">{T("Videos do not play by themselves, media loads only when you tap, and messages refresh less often.")}</p>
      </>
    ),
    blocked: () => myId ? <BlockList myId={myId} /> : (
      <>
        <form
          className="row card"
          onSubmit={(e) => {
            e.preventDefault();
            const name = blockName.trim();
            if (name && !blocked.includes(name)) set("blocked", [...blocked, name]);
            setBlockName("");
          }}
        >
          <input placeholder={T("Account name")} value={blockName} onChange={(e) => setBlockName(e.target.value)} />
          <button className="blue">{T("Block")}</button>
        </form>
        {blocked.length === 0 && <p className="muted">{T("No blocked accounts.")}</p>}
        {blocked.map((n) => (
          <div className="card row" key={n}>
            <span className="grow">{n}</span>
            <button onClick={() => set("blocked", blocked.filter((x) => x !== n))}>{T("Unblock")}</button>
          </div>
        ))}
        <p className="muted">{T("In demo mode this only hides matching names on this phone.")}</p>
      </>
    ),
    help: () => help.map(([q, a, link]) => (
      <div className="card" key={q} onClick={() => link && setSection(link)}>
        <b>{T(q)}</b>
        <p>{T(a)} {link && "›"}</p>
      </div>
    )),
    about: () => (
      <div className="card">
        <h2>▶ BIDO</h2>
        <p>{T("A social app to connect, share and discover.")}</p>
        <p className="muted">{T("Version")} {VERSION}</p>
      </div>
    ),
    logout: () => (
      <div className="card">
        <p style={{ marginBottom: 10 }}>{T("Do you want to log out of BIDO?")}</p>
        <button className="blue" style={{ width: "100%" }} onClick={onLogout}>🚪 {T("Log out")}</button>
      </div>
    ),
  };

  return (
    <>
      <div className="row" style={{ marginBottom: 12 }}>
        <button aria-label="Back to Settings" onClick={() => setSection(null)}>←</button>
        <h3>{T(SECTIONS.find(([id]) => id === section)[2])}</h3>
      </div>
      {error && <p className="card">{error}</p>}
      {pages[section]()}
    </>
  );
}

/* ---------- LIVE (camera preview gusa) ---------- */
function Live() {
  const video = useRef(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let stream;
    let closed = false;

    const startCamera = async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          setError("Camera is not supported here or the connection is not secure.");
          return;
        }

        const cameraStream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        });

        if (closed) {
          cameraStream.getTracks().forEach((track) => track.stop());
          return;
        }

        stream = cameraStream;
        if (video.current) video.current.srcObject = cameraStream;
      } catch {
        if (!closed) setError("Allow the camera to use Live.");
      }
    };

    startCamera();

    return () => {
      closed = true;
      stream?.getTracks().forEach((track) => track.stop());
      if (video.current) video.current.srcObject = null;
    };
  }, []);
  return (
    <>
      <h3>🔴 {T("Live")}</h3>
      <p className="muted">{T(error || "Only you can see this.")}</p>
      <video className="media" ref={video} autoPlay muted playsInline />
    </>
  );
}

/* ---------- SEARCH ---------- */
function Search({ go, blocked }) {
  const [q, setQ] = useState("");
  const all = [["reels", "BidoOfficial"], ["reels", "Music Vibes"], ["groups", "BIDO Community"], ["groups", "Burundi Diaspora"], ["groups", "Cape Town Life"], ["groups", "Gaming Zone"], ["market", "Telefone"], ["market", "Helmet ya moto"]];
  return (
    <>
      <input autoFocus placeholder={"🔍 " + T("Search...")} value={q} onChange={(e) => setQ(e.target.value)} />
      {all.filter(([, n]) => !blocked.includes(n) && n.toLowerCase().includes(q.toLowerCase())).map(([p, n]) => (
        <div className="card" style={{ marginTop: 10 }} key={n} onClick={() => go(p)}>{n} <span className="muted">• {T(p[0].toUpperCase() + p.slice(1))}</span></div>
      ))}
    </>
  );
}

/* ---------- APP ---------- */
function Bido({ onLogout, account }) {
  const myId = account?.id;
  const [dots, setDots] = useState(false);
  const [section, setSection] = useState(null);
  const [page, setPage] = useState("home");
  const [chat, setChat] = useState(null);
  const [menu, setMenu] = useState(false);
  const [localUser, setLocalUser] = useSaved("bido_user", { name: "Wewe", bio: "A beautiful community 🌍", city: "Cape Town" });
  const [local, setLocal] = useSaved("bido_settings", { dark: true, notify: true });
  const [cloudUser, setCloudUser] = useState(null);
  const [prefs, setPrefs] = useState(null);
  const [error, setError] = useState("");
  const [seen, setSeen] = useState(false);
  const [, redraw] = useState(0);

  // Load (or create) this account's profile and preferences
  useEffect(() => {
    if (!myId) return;
    const start = async () => {
      const made = await supabase.from("bido_profiles").upsert({ id: myId, name: account.user_metadata?.name || "User" }, { onConflict: "id", ignoreDuplicates: true });
      const madePrefs = await supabase.from("bido_prefs").upsert({ id: myId, language: getLang() }, { onConflict: "id", ignoreDuplicates: true });
      const p = await supabase.from("bido_profiles").select("*").eq("id", myId).single();
      const q = await supabase.from("bido_prefs").select("*").eq("id", myId).single();
      if (made.error || madePrefs.error || p.error || q.error) return setError(T("Something went wrong. Try again."));
      setLang(q.data.language);
      setCloudUser(p.data);
      setPrefs(q.data);
    };
    start();
  }, [myId]);

  const user = myId ? cloudUser || { name: account.user_metadata?.name || "User", bio: "", city: "" } : localUser;
  const settings = myId && prefs ? { ...local, notify: prefs.notify, dataSaver: prefs.data_saver } : local;
  const dataSaver = !!settings.dataSaver;
  const blocked = myId ? [] : local.blocked || [];
  const notices = useNotices(myId, !!settings.notify, page);

  const saveUser = async (changes) => {
    if (!myId) {
      setLocalUser({ ...localUser, ...changes });
      return true;
    }
    const { data, error } = await supabase.from("bido_profiles").update(changes).eq("id", myId).select().single();
    if (!error) setCloudUser(data);
    return !error;
  };

  const set = async (key, value) => {
    if (key === "language") {
      setLang(value);
      redraw((n) => n + 1);
    }
    setLocal((old) => ({ ...old, [key]: value }));
    const column = { language: "language", notify: "notify", dataSaver: "data_saver" }[key];
    if (!myId || !column) return;
    const { data, error } = await supabase.from("bido_prefs").update({ [column]: value }).eq("id", myId).select().single();
    if (!error) setPrefs(data);
    setError(error ? T("Something went wrong. Try again.") : "");
  };

  const setPrivate = async (value) => {
    const ok = await saveUser({ is_private: value });
    setError(ok ? "" : T("Something went wrong. Try again."));
  };

  const demoNotices = [["Zoe", "liked your post"], ["Kevin", "sent you a message"], ["Grace", "joined a group"]]
    .filter(([n]) => !blocked.includes(n))
    .map(([name, kind]) => ({ key: name, name, kind }));
  const alerts = !settings.notify ? [] : myId ? notices : demoNotices;

  const go = (p) => {
    setPage(p);
    setChat(null);
    setMenu(false);
    setDots(false);
    setSection(null);
  };
  const openChat = (name) => {
    setPage("messages");
    setChat(name);
  };

  const tabs = [
    ["home", "home", "Home"],
    ["reels", "reels", "Reels"],
    ["groups", "groups", "Groups"],
    ["market", "market", "Market"],
    ["profile", "profile", "Profile"],
  ];

  return (
    <div className={"app" + (settings.dark || page === "reels" ? "" : " light")}>
      <style>{CSS}</style>
      <header>
        <button className="icon" onClick={() => { setDots(false); setMenu(!menu); }}><Icon n="menu" /></button>
        <b><span className="logo">▶</span> BIDO{page === "reels" && <small> | {T("Reels")}</small>}</b>
        <button className="icon" onClick={() => go("search")}><Icon n="search" /></button>
        <button className="icon" onClick={() => go("messages")}><Icon n="chat" /></button>
        <button className="icon" onClick={() => { setSeen(true); go("notifications"); }}>
          <Icon n="bell" />{!seen && alerts.length > 0 && <span className="badge">{alerts.length}</span>}
        </button>
        <button className="icon" aria-label="More options" aria-expanded={dots} onClick={() => { setMenu(false); setDots(!dots); }}>
          <Icon n="dots" />
        </button>
      </header>

      {dots && (
        <>
          <div className="menu-bg" onClick={() => setDots(false)} />
          <div className="dots-menu">
            <button onClick={() => go("settings")}>⚙️ {T("Settings")}</button>
          </div>
        </>
      )}

      {menu && (
        <div className="chips" style={{ padding: "0 12px 8px" }}>
          <button onClick={() => go("messages")}>💬 {T("Messages")}</button>
          <button onClick={() => go("settings")}>⚙️ {T("Settings")}</button>
          <button onClick={() => go("live")}>🔴 {T("Live")}</button>
        </div>
      )}

      <main className={page === "reels" ? "full" : page === "groups" ? "groups-main" : ""}>
        {page === "home" && <Home user={user} myId={myId} dataSaver={dataSaver} blocked={blocked} openLive={() => go("live")} />}
        {page === "reels" && <Reels dataSaver={dataSaver} blocked={blocked} />}
        {page === "search" && <Search go={go} blocked={blocked} />}
        {page === "groups" && <Groups />}
        {page === "market" && <Market openChat={openChat} blocked={blocked} />}
        {page === "messages" && (myId ? <CloudMessages myId={myId} dataSaver={dataSaver} /> : <Messages chat={chat} setChat={setChat} blocked={blocked} />)}
        {page === "profile" && <Profile user={user} saveUser={saveUser} openSettings={() => go("settings")} />}
        {page === "settings" && (
          <Settings settings={settings} set={set} section={section} setSection={setSection} user={user} saveUser={saveUser}
            onLogout={onLogout} myId={myId} email={account?.email} isPrivate={!!cloudUser?.is_private} setPrivate={setPrivate} error={error} />
        )}
        {page === "live" && <Live />}
        {page === "notifications" && (
          !settings.notify ? <p className="muted">{T("Notifications are off.")}</p>
          : !alerts.length ? <p className="muted">{T("Nothing new.")}</p>
          : alerts.map((n) => <div className="card" key={n.key}>{n.name} {T(n.kind)}</div>)
        )}
      </main>

      <nav>
        {tabs.map(([id, icon, label]) => (
          <button key={id} className={page === id ? "on" : ""} onClick={() => go(id)}>
            <span><Icon n={icon} /></span>
            {T(label)}
          </button>
        ))}
      </nav>
    </div>
  );
}

/* ---------- LOGIN ---------- */
export default function App() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(!!supabase);
  const [demo, setDemo] = useState(false);
  const [recover, setRecover] = useState(false);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });
    const { data } = supabase.auth.onAuthStateChange((event, s) => {
      setSession(s);
      if (event === "PASSWORD_RECOVERY") setRecover(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  // Uwavuye kuri link ya "wibagiye password" ashiramwo password nshasha
  useEffect(() => {
    if (!recover) return;
    const password = window.prompt(T("New password (6+ characters):"));
    if (password) {
      supabase.auth.updateUser({ password }).then(({ error }) => alert(error ? error.message : T("Password changed.")));
    }
    setRecover(false);
  }, [recover]);

  const logout = async () => {
    if (supabase) await supabase.auth.signOut();
    setDemo(false);
  };

  if (loading) return <div style={{ minHeight: "100vh", background: "#070c1c" }} />;
  if (!session && !demo) return <Login onDemo={() => setDemo(true)} />;
  return <Bido key={session?.user.id || "demo"} onLogout={logout} account={session?.user} />;
}
