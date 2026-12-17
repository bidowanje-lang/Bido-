import React, { useEffect, useRef, useState } from "react";
import Login, { supabase } from "./Login";

// ===== BIDO - App.js imwe (amakuru ni demo; abikwa muri telefone yawe gusa) =====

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
            alert("Iyi browser ntishigikira gufungura iyo file.");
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
};
const Icon = ({ n, size = 26, fill = "none" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke="currentColor" strokeWidth={n === "more" ? 3.5 : 1.8} strokeLinecap="round" strokeLinejoin="round">
    <path d={P[n]} />
  </svg>
);

/* ---------- HOME ---------- */
function Home({ user, openLive }) {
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
    else alert("Gusangiza ntibikunda muri iyi browser.");
  };

  return (
    <>
      <div className="chips">
        <button className="blue">
          <FilePick label="➕ Story" accept="image/*,video/*" onPick={(m) => setStories([m, ...stories])} />
        </button>
        {stories.map((s, i) => (
          <button key={s.url} onClick={() => setViewing(s)}>Story {stories.length - i}</button>
        ))}
        <button onClick={openLive}>🔴 Live</button>
      </div>

      {viewing && (
        <div className="card">
          <button onClick={() => setViewing(null)}>✖ Ugara</button>
          <Media m={viewing} />
        </div>
      )}

      <div className="card">
        <div className="row">
          <Avatar name={user.name} />
          <input placeholder="What's on your mind?" value={text} onChange={(e) => setText(e.target.value)} />
        </div>
        <Media m={media} />
        <div className="row" style={{ marginTop: 10, justifyContent: "space-between" }}>
          <FilePick label="📷 Photo" accept="image/*" onPick={setMedia} />
          <FilePick label="🎬 Video" accept="video/*" onPick={setMedia} />
          <button onClick={() => setText(text + " 😊")}>😊 Feeling</button>
          <button className="blue" onClick={publish}>Post</button>
        </div>
      </div>

      {posts.map((p) => (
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
            <button onClick={() => share(p)}>↗ Share</button>
            <button onClick={() => change(p.id, (x) => ({ ...x, saved: !x.saved }))}>{p.saved ? "✅ Saved" : "🔖"}</button>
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
                <input placeholder="Andika comment..." value={comment} onChange={(e) => setComment(e.target.value)} />
                <button className="blue">➤</button>
              </form>
            </div>
          )}
        </div>
      ))}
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

function Reel({ r, data, update, muted, setMuted }) {
  const video = useRef(null);
  const [paused, setPaused] = useState(true);
  const [broken, setBroken] = useState(false);
  const [panel, setPanel] = useState("");
  const [text, setText] = useState("");
  const comments = data.comments || [];

  // Video iri kuri screen niyo yonyene ikina
  useEffect(() => {
    const v = video.current;
    const watch = new IntersectionObserver(
      ([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()),
      { threshold: 0.7 }
    );
    watch.observe(v);
    return () => watch.disconnect();
  }, []);

  const share = () => {
    if (!navigator.share) return alert("Gusangiza ntibikunda muri iyi browser.");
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
        ref={video} src={r.url} loop playsInline muted={muted}
        onClick={() => (video.current.paused ? video.current.play().catch(() => {}) : video.current.pause())}
        onPlay={() => setPaused(false)} onPause={() => setPaused(true)}
        onError={() => setBroken(true)}
      />
      {paused && (
        <div className="play">{broken ? <small>Nta video irimwo.<br />Kanda ＋ Reel.</small> : "▶"}</div>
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
          <button className="follow" onClick={() => update({ follow: !data.follow })}>{data.follow ? "Following" : "Follow"}</button>
        </div>
        <p>{r.text}</p>
        <p>{r.tags}</p>
        <p onClick={() => setMuted(!muted)}>{muted ? "🔇 Kanda wumve ijwi" : "🎵 Original Sound"} - {r.name}</p>
      </div>
      {panel && (
        <div className="sheet">
          <button onClick={() => setPanel("")}>✖</button>
          {panel === "m" ? (
            <button onClick={() => { alert("Murakoze, twabibonye."); setPanel(""); }}>🚩 Report</button>
          ) : (
            <>
              {comments.map((c, i) => <div className="bubble" key={i}>{c}</div>)}
              <form className="row" onSubmit={(e) => {
                e.preventDefault();
                if (!text.trim()) return;
                update({ comments: [...comments, text] });
                setText("");
              }}>
                <input placeholder="Andika comment..." value={text} onChange={(e) => setText(e.target.value)} />
                <button className="blue">➤</button>
              </form>
            </>
          )}
        </div>
      )}
    </div>
  );
}

function Reels() {
  const [reels, setReels] = useState(START);
  const [data, setData] = useSaved("bido_reels", {});
  const [muted, setMuted] = useState(true);
  return (
    <div className="reels">
      <button className="add">
        <FilePick label="＋ Reel" accept="video/*" onPick={(m) =>
          setReels((old) => [{ id: Date.now(), name: "Wewe", text: "Reel nshasha", tags: "#BIDO", url: m.url, likes: 0, shares: 0, saves: 0 }, ...old])
        } />
      </button>
      <div className="feed">
        {reels.map((r) => (
          <Reel key={r.id} r={r} muted={muted} setMuted={setMuted} data={data[r.id] || {}}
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
    const name = window.prompt("Izina rya group:");
    if (name?.trim()) setGroups([{ id: Date.now(), name, about: "Group nshasha", joined: true }, ...groups]);
  };

  return (
    <section className="groups-page">
      <div className="chips">
        <button className={mine ? "" : "blue"} onClick={() => setMine(false)}>All Groups</button>
        <button className={mine ? "blue" : ""} onClick={() => setMine(true)}>Your Groups</button>
        <button className="blue" onClick={create}>＋ Create Group</button>
      </div>
      {groups.filter((g) => !mine || g.joined).map((g) => (
        <div className="card row" key={g.id}>
          <Avatar name={g.name} />
          <div className="grow">
            <b>{g.name}</b>
            <div className="muted">{g.about}</div>
          </div>
          <button
            className={g.joined ? "" : "blue"}
            onClick={() => setGroups(groups.map((x) => (x.id === g.id ? { ...x, joined: !x.joined } : x)))}
          >
            {g.joined ? "Joined" : "Join"}
          </button>
        </div>
      ))}
    </section>
  );
}

/* ---------- MARKET ---------- */
function Market({ openChat }) {
  const [items, setItems] = useSaved("bido_items", [
    { id: 1, name: "Telefone", price: "1500", seller: "Kevin" },
    { id: 2, name: "Helmet ya moto", price: "350", seller: "Grace" },
  ]);
  const [q, setQ] = useState("");
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");

  return (
    <>
      <input placeholder="🔍 Rondera mu isoko..." value={q} onChange={(e) => setQ(e.target.value)} />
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
        <input placeholder="Ico ugurisha" value={name} onChange={(e) => setName(e.target.value)} />
        <input placeholder="R" type="number" value={price} onChange={(e) => setPrice(e.target.value)} />
        <button className="blue">Sell</button>
      </form>
      {items.filter((i) => i.name.toLowerCase().includes(q.toLowerCase())).map((i) => (
        <div className="card row" key={i.id}>
          <div className="grow">
            <b>{i.name}</b>
            <div className="muted">R{i.price} • {i.seller}</div>
          </div>
          {i.seller !== "Wewe" && <button className="blue" onClick={() => openChat(i.seller)}>💬 Baza</button>}
        </div>
      ))}
    </>
  );
}

/* ---------- MESSAGES ---------- */
function Messages({ chat, setChat }) {
  const [chats, setChats] = useSaved("bido_chats", {
    Zoe: [{ me: false, text: "Amakuru? 👋" }],
    Kevin: [{ me: false, text: "Bite?" }],
  });
  const [text, setText] = useState("");

  if (!chat) {
    const names = Object.keys(chats);
    return (
      <>
        <h3 style={{ marginBottom: 10 }}>Messages</h3>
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
        <input placeholder="Andika ubutumwa..." value={text} onChange={(e) => setText(e.target.value)} />
        <button className="blue">➤</button>
      </form>
    </>
  );
}

/* ---------- PROFILE ---------- */
function Profile({ user, setUser, openSettings }) {
  const [edit, setEdit] = useState(false);
  return (
    <>
      <div className="cover" />
      <div style={{ padding: 10 }}>
        <Avatar name={user.name} />
        {edit ? (
          <>
            <input value={user.name} onChange={(e) => setUser({ ...user, name: e.target.value })} />
            <textarea value={user.bio} onChange={(e) => setUser({ ...user, bio: e.target.value })} />
          </>
        ) : (
          <>
            <h2>{user.name}</h2>
            <p>{user.bio}</p>
            <p className="muted">📍 {user.city}</p>
          </>
        )}
        <div className="row" style={{ marginTop: 12 }}>
          <button className="blue grow" onClick={() => setEdit(!edit)}>{edit ? "✔ Bika" : "✏️ Edit Profile"}</button>
          <button onClick={openSettings}>⚙️ Settings</button>
        </div>
      </div>
    </>
  );
}

/* ---------- SETTINGS ---------- */
function Settings({ settings, setSettings }) {
  const toggle = (k) => setSettings({ ...settings, [k]: !settings[k] });
  const Item = ({ k, label }) => (
    <div className="card row">
      <span className="grow">{label}</span>
      <button className={settings[k] ? "blue" : ""} onClick={() => toggle(k)}>{settings[k] ? "ON" : "OFF"}</button>
    </div>
  );
  return (
    <>
      <h3 style={{ marginBottom: 10 }}>⚙️ Settings</h3>
      <Item k="dark" label="🌙 Dark mode" />
      <Item k="notify" label="🔔 Notifications" />
      <button
        style={{ width: "100%", color: "#f0284a" }}
        onClick={() => {
          if (!window.confirm("Usibe amakuru yose ya BIDO muri iyi telefone?")) return;
          Object.keys(localStorage).filter((k) => k.startsWith("bido_")).forEach((k) => localStorage.removeItem(k));
          window.location.reload();
        }}
      >
        🗑️ Siba amakuru yose
      </button>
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
          setError("Camera ntishigikiwe n'iyi browser canke connection si secure.");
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
        if (!closed) setError("Emerera camera kugira ikore.");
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
      <h3>🔴 Live (preview)</h3>
      <p className="muted">{error || "Ni wewe wenyene ubibona ubu."}</p>
      <video className="media" ref={video} autoPlay muted playsInline />
    </>
  );
}

/* ---------- SEARCH ---------- */
function Search({ go }) {
  const [q, setQ] = useState("");
  const all = [["reels", "BidoOfficial"], ["reels", "Music Vibes"], ["groups", "BIDO Community"], ["groups", "Burundi Diaspora"], ["groups", "Cape Town Life"], ["groups", "Gaming Zone"], ["market", "Telefone"], ["market", "Helmet ya moto"]];
  return (
    <>
      <input autoFocus placeholder="🔍 Rondera..." value={q} onChange={(e) => setQ(e.target.value)} />
      {all.filter(([, n]) => n.toLowerCase().includes(q.toLowerCase())).map(([p, n]) => (
        <div className="card" style={{ marginTop: 10 }} key={n} onClick={() => go(p)}>{n} <span className="muted">• {p}</span></div>
      ))}
    </>
  );
}

/* ---------- APP ---------- */
function Bido({ onLogout }) {
  const [page, setPage] = useState("home");
  const [chat, setChat] = useState(null);
  const [menu, setMenu] = useState(false);
  const [user, setUser] = useSaved("bido_user", { name: "Wewe", bio: "A beautiful community 🌍", city: "Cape Town" });
  const [settings, setSettings] = useSaved("bido_settings", { dark: true, notify: true });
  const [seen, setSeen] = useState(false);

  const go = (p) => {
    setPage(p);
    setChat(null);
    setMenu(false);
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
        <button className="icon" onClick={() => setMenu(!menu)}><Icon n="menu" /></button>
        <b><span className="logo">▶</span> BIDO{page === "reels" && <small> | Reels</small>}</b>
        <button className="icon" onClick={() => go("search")}><Icon n="search" /></button>
        <button className="icon" onClick={() => go("messages")}><Icon n="chat" /></button>
        <button className="icon" onClick={() => { setSeen(true); go("notifications"); }}>
          <Icon n="bell" />{settings.notify && !seen && <span className="badge">3</span>}
        </button>
        <button className="icon" onClick={() => go("profile")}><Avatar name={user.name} /></button>
      </header>

      {menu && (
        <div className="chips" style={{ padding: "0 12px 8px" }}>
          <button onClick={() => go("messages")}>💬 Messages</button>
          <button onClick={() => go("settings")}>⚙️ Settings</button>
          <button onClick={() => go("live")}>🔴 Live</button>
        </div>
      )}

      <main className={page === "reels" ? "full" : page === "groups" ? "groups-main" : ""}>
        {page === "home" && <Home user={user} openLive={() => go("live")} />}
        {page === "reels" && <Reels />}
        {page === "search" && <Search go={go} />}
        {page === "groups" && <Groups />}
        {page === "market" && <Market openChat={openChat} />}
        {page === "messages" && <Messages chat={chat} setChat={setChat} />}
        {page === "profile" && <Profile user={user} setUser={setUser} openSettings={() => go("settings")} />}
        {page === "settings" && <Settings settings={settings} setSettings={setSettings} />}
        {page === "settings" && (
          <button className="blue" style={{ width: "100%", marginTop: 10 }} onClick={onLogout}>🚪 Sohoka (Logout)</button>
        )}
        {page === "live" && <Live />}
        {page === "notifications" &&
          (settings.notify ? (
            ["Zoe yakunze post yawe ❤️", "Kevin yakurungikiye ubutumwa 💬", "Grace yinjiye muri group 👥"].map((n) => (
              <div className="card" key={n}>{n}</div>
            ))
          ) : (
            <p className="muted">Notifications zirazimije.</p>
          ))}
      </main>

      <nav>
        {tabs.map(([id, icon, label]) => (
          <button key={id} className={page === id ? "on" : ""} onClick={() => go(id)}>
            <span><Icon n={icon} /></span>
            {label}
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
    const password = window.prompt("Andika password nshasha (nibura inyuguti 6):");
    if (password) {
      supabase.auth.updateUser({ password }).then(({ error }) => alert(error ? error.message : "Password yahindutse."));
    }
    setRecover(false);
  }, [recover]);

  const logout = async () => {
    if (supabase) await supabase.auth.signOut();
    setDemo(false);
  };

  if (loading) return <div style={{ minHeight: "100vh", background: "#070c1c" }} />;
  if (!session && !demo) return <Login onDemo={() => setDemo(true)} />;
  return <Bido onLogout={logout} />;
}
