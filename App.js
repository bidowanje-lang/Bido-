import React, { useEffect, useRef, useState } from "react";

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
body{background:#000;font-family:system-ui,sans-serif}
.app{--bg:#070c1c;--card:#131a2e;--text:#fff;--muted:#9aa5c3;
  max-width:480px;margin:0 auto;height:100vh;height:100dvh;display:flex;flex-direction:column;background:var(--bg);color:var(--text)}
.app.light{--bg:#f2f4fa;--card:#fff;--text:#0d1326;--muted:#5d6785}
header,nav{display:flex;align-items:center;padding:10px 12px;gap:10px;background:var(--bg)}
header b{font-size:22px;flex:1}
nav{justify-content:space-around;border-top:1px solid #8884}
main{flex:1;overflow-y:auto;padding:10px}
button{border:0;border-radius:20px;padding:9px 14px;background:var(--card);color:var(--text);font-size:14px;cursor:pointer}
button.blue{background:#0a6cff;color:#fff}
button.icon{background:none;font-size:20px;padding:4px;position:relative}
nav button{background:none;font-size:12px;color:var(--muted);padding:2px}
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
.reel{height:100%;border-radius:16px;position:relative;scroll-snap-align:start;margin-bottom:10px;overflow:hidden;color:#fff;background:linear-gradient(160deg,#0a6cff,#6a11cb)}
.reel video{width:100%;height:100%;object-fit:cover}
.side{position:absolute;right:10px;bottom:90px;display:flex;flex-direction:column;gap:10px}
.cap{position:absolute;left:12px;bottom:14px}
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
        if (f) onPick({ url: URL.createObjectURL(f), video: f.type.startsWith("video") });
        e.target.value = "";
      }}
    />
    <span style={{ cursor: "pointer" }}>{label}</span>
  </label>
);

const Media = ({ m }) =>
  !m ? null : m.video ? <video className="media" src={m.url} controls /> : <img className="media" src={m.url} alt="" />;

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
function Reels() {
  const [reels, setReels] = useState([
    { id: 1, name: "BidoOfficial", text: "Beautiful Cape Town 🇿🇦 #BIDO" },
    { id: 2, name: "Music Vibes", text: "Amapiano 🎵" },
  ]);
  const [liked, setLiked] = useState({});
  const [follow, setFollow] = useState({});

  return (
    <div style={{ height: "100%", overflowY: "auto", scrollSnapType: "y mandatory" }}>
      <button className="blue" style={{ marginBottom: 8 }}>
        <FilePick
          label="🎬 Shiramwo Reel"
          accept="video/*"
          onPick={(m) => setReels([{ id: Date.now(), name: "Wewe", text: "Reel nshasha", url: m.url }, ...reels])}
        />
      </button>
      {reels.map((r) => (
        <div className="reel" key={r.id}>
          {r.url && <video src={r.url} controls loop playsInline />}
          <div className="side">
            <button onClick={() => setLiked({ ...liked, [r.id]: !liked[r.id] })}>{liked[r.id] ? "❤️" : "🤍"}</button>
            <button onClick={() => navigator.share?.({ text: r.text }).catch(() => {})}>↗</button>
          </div>
          <div className="cap">
            <b>{r.name}</b>{" "}
            <button onClick={() => setFollow({ ...follow, [r.name]: !follow[r.name] })}>
              {follow[r.name] ? "Following" : "Follow"}
            </button>
            <p>{r.text}</p>
          </div>
        </div>
      ))}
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
    <>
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
    </>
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
    navigator.mediaDevices
      ?.getUserMedia({ video: true, audio: false })
      .then((s) => {
        if (closed) return s.getTracks().forEach((t) => t.stop());
        stream = s;
        video.current.srcObject = s;
      })
      .catch(() => setError("Emerera camera kugira ikore."));
    return () => {
      closed = true;
      stream?.getTracks().forEach((t) => t.stop());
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

/* ---------- APP ---------- */
export default function App() {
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
    ["home", "🏠", "Home"],
    ["reels", "🎬", "Reels"],
    ["groups", "👥", "Groups"],
    ["market", "🏪", "Market"],
    ["profile", "👤", "Profile"],
  ];

  return (
    <div className={"app" + (settings.dark ? "" : " light")}>
      <style>{CSS}</style>
      <header>
        <button className="icon" onClick={() => setMenu(!menu)}>☰</button>
        <b>▶️ BIDO</b>
        <button className="icon" onClick={() => go("messages")}>💬</button>
        <button className="icon" onClick={() => { setSeen(true); go("notifications"); }}>
          🔔{settings.notify && !seen && <span className="badge">3</span>}
        </button>
      </header>

      {menu && (
        <div className="chips" style={{ padding: "0 12px 8px" }}>
          <button onClick={() => go("messages")}>💬 Messages</button>
          <button onClick={() => go("settings")}>⚙️ Settings</button>
          <button onClick={() => go("live")}>🔴 Live</button>
        </div>
      )}

      <main>
        {page === "home" && <Home user={user} openLive={() => go("live")} />}
        {page === "reels" && <Reels />}
        {page === "groups" && <Groups />}
        {page === "market" && <Market openChat={openChat} />}
        {page === "messages" && <Messages chat={chat} setChat={setChat} />}
        {page === "profile" && <Profile user={user} setUser={setUser} openSettings={() => go("settings")} />}
        {page === "settings" && <Settings settings={settings} setSettings={setSettings} />}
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
            <span>{icon}</span>
            {label}
          </button>
        ))}
      </nav>
    </div>
  );
}
