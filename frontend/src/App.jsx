import { useEffect, useState } from "react";
import "./App.css";
import { supabase } from "./lib/supabase";
import AuthScreen from "./components/AuthScreen";

const studios = [
  {
    id: "photo",
    name: "AI Photo Studio",
    description: "Create, transform and enhance stunning images.",
    icon: "◈",
    color: "pink",
    tools: ["Background Remover", "Object Removal", "Photo Enhancement", "Image Generator"],
  },
  {
    id: "video",
    name: "AI Video Studio",
    description: "Turn ideas and images into incredible videos.",
    icon: "▶",
    color: "purple",
    tools: ["Text to Video", "Image to Video", "Video Enhancement", "Scene Transformation"],
  },
  {
    id: "voice",
    name: "AI Voice Studio",
    description: "Create realistic speech, narration and audio.",
    icon: "♫",
    color: "blue",
    tools: ["Text to Speech", "Voice Conversion", "Voice Cloning", "Audio Enhancement"],
  },
  {
    id: "avatar",
    name: "AI Avatar Studio",
    description: "Bring portraits and digital characters to life.",
    icon: "◎",
    color: "orange",
    tools: ["Talking Photos", "AI Presenters", "Lip Sync", "Avatar Creation"],
  },
  {
    id: "fashion",
    name: "AI Fashion Studio",
    description: "Explore outfits and virtual fashion transformations.",
    icon: "✧",
    color: "green",
    tools: ["Virtual Try-On", "Outfit Changer", "Fashion Models", "Style Transformation"],
  },
  {
    id: "editing",
    name: "AI Editing Studio",
    description: "Polish your content with intelligent editing tools.",
    icon: "⌘",
    color: "yellow",
    tools: ["Auto Subtitles", "Noise Removal", "Video Resizing", "Smart Editing"],
  },
];

const extraTools = [
  { icon: "✎", name: "AI Script Writer", text: "Write scripts for your next creation." },
  { icon: "▧", name: "Thumbnail Maker", text: "Create eye-catching thumbnails." },
  { icon: "↗", name: "Image Upscaler", text: "Improve image resolution and detail." },
  { icon: "◖", name: "Sound Effects", text: "Create sounds for your projects." },
];

function App() {
  const [activePage, setActivePage] = useState("home");
  const [activeStudio, setActiveStudio] = useState(null);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [notification, setNotification] = useState(false);
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isRecovery, setIsRecovery] = useState(false);

  useEffect(() => {
    let active = true;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!active) return;

      setSession(nextSession);

      if (event === "PASSWORD_RECOVERY") {
        setIsRecovery(true);
      }

      if (event === "SIGNED_OUT") {
        setIsRecovery(false);
      }
    });

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!active) return;

        if (error) {
          console.error("Could not restore authentication session:", error);
        }

        setSession(data?.session ?? null);

        if (window.location.hash.includes("type=recovery")) {
          setIsRecovery(true);
        }

        setAuthLoading(false);
      })
      .catch((error) => {
        console.error("Authentication initialization failed:", error);

        if (active) {
          setAuthLoading(false);
        }
      });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const openStudio = (studio) => {
    setActiveStudio(studio);
    setActivePage("studio");
    setMobileMenu(false);
  };

  const goHome = () => {
    setActivePage("home");
    setActiveStudio(null);
    setMobileMenu(false);
  };

  const selectPage = (page) => {
    setActivePage(page);
    setActiveStudio(null);
    setMobileMenu(false);
  };

  const selectedStudio = studios.find((studio) => studio.id === activeStudio);
  const user = session?.user;
  const userName =
    user?.user_metadata?.full_name ||
    user?.email?.split("@")[0] ||
    "Creator";
  const userInitial = userName.trim().charAt(0).toUpperCase() || "U";

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      window.alert(error.message);
      return;
    }

    setActivePage("home");
    setActiveStudio(null);
    setMobileMenu(false);
  };

  if (authLoading) {
    return <div className="auth-loading">PREPARING YOUR CREATIVE SPACE...</div>;
  }

  if (!session || isRecovery) {
    return (
      <AuthScreen
        isRecovery={isRecovery}
        onRecoveryComplete={() => {
          setIsRecovery(false);
          window.history.replaceState(
            {},
            document.title,
            window.location.pathname + window.location.search
          );
        }}
      />
    );
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenu ? "sidebar-open" : ""}`}>
        <div className="brand" onClick={goHome}>
          <div className="brand-symbol">A</div>
          <div>
            <h2>AI CREATIVE</h2>
            <span>STUDIO</span>
          </div>
        </div>

        <div className="sidebar-label">WORKSPACE</div>

        <nav className="navigation">
          <button className={activePage === "home" ? "nav-item active" : "nav-item"} onClick={goHome}>
            <span>⌂</span> Dashboard
          </button>
          <button className={activePage === "projects" ? "nav-item active" : "nav-item"} onClick={() => selectPage("projects")}>
            <span>▣</span> My Projects
          </button>
          <button className={activePage === "history" ? "nav-item active" : "nav-item"} onClick={() => selectPage("history")}>
            <span>◷</span> Generation History
          </button>
        </nav>

        <div className="sidebar-label">AI STUDIOS</div>

        <nav className="navigation">
          {studios.map((studio) => (
            <button
              key={studio.id}
              className={activeStudio === studio.id ? "nav-item active" : "nav-item"}
              onClick={() => openStudio(studio.id)}
            >
              <span>{studio.icon}</span>
              {studio.name.replace("AI ", "").replace(" Studio", "")}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="upgrade-card">
            <div className="upgrade-icon">✦</div>
            <strong>Your creative journey starts here.</strong>
            <p>Explore your AI-powered workspace.</p>
            <button onClick={goHome}>Explore Studio <span>→</span></button>
          </div>

          <button className="profile-button" onClick={() => selectPage("profile")}>
            <div className="avatar">{userInitial}</div>
            <div className="profile-info">
              <strong>{userName}</strong>
              <span>Free workspace</span>
            </div>
            <span className="profile-more">•••</span>
          </button>
        </div>
      </aside>

      {mobileMenu && (
        <div className="mobile-overlay" onClick={() => setMobileMenu(false)} />
      )}

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button className="mobile-menu-button" onClick={() => setMobileMenu(!mobileMenu)}>
              ☰
            </button>
            <div className="breadcrumb">
              <span>AI Creative Studio</span>
              <b>/</b>
              <strong>
                {activePage === "studio"
                  ? selectedStudio?.name
                  : activePage === "home"
                    ? "Dashboard"
                    : activePage === "projects"
                      ? "My Projects"
                      : activePage === "history"
                        ? "Generation History"
                        : "My Account"}
              </strong>
            </div>
          </div>

          <div className="topbar-actions">
            <button className="notification-button" onClick={() => setNotification(!notification)}>
              ♧
              <i />
            </button>
            <div className="top-avatar">{userInitial}</div>
          </div>

          {notification && (
            <div className="notification-panel">
              <strong>Notifications</strong>
              <p>Welcome to AI Creative Studio!</p>
              <span>Your creative workspace is ready to explore.</span>
            </div>
          )}
        </header>

        {activePage === "home" && (
          <div className="page-content">
            <section className="welcome-section">
              <div>
                <div className="eyebrow"><span /> YOUR CREATIVE WORLD</div>
                <h1>Imagine it.<br /><span>Create it with AI.</span></h1>
                <p>
                  Your all-in-one creative workspace. Transform ideas into
                  incredible images, videos, voices and more.
                </p>
                <button className="primary-button" onClick={() => openStudio("photo")}>
                  Start creating <span>↗</span>
                </button>
              </div>
              <div className="hero-art">
                <div className="hero-orbit orbit-one" />
                <div className="hero-orbit orbit-two" />
                <div className="hero-core">AI</div>
                <div className="floating-chip chip-one">✦ Image AI</div>
                <div className="floating-chip chip-two">▶ Video AI</div>
                <div className="floating-chip chip-three">♫ Voice AI</div>
                <div className="hero-glow" />
              </div>
            </section>

            <section className="stats-grid">
              <div className="stat-card">
                <span className="stat-icon">▣</span>
                <div><strong>0</strong><span>My Projects</span></div>
              </div>
              <div className="stat-card">
                <span className="stat-icon">✦</span>
                <div><strong>6</strong><span>Creative Studios</span></div>
              </div>
              <div className="stat-card">
                <span className="stat-icon">◷</span>
                <div><strong>0</strong><span>Generations</span></div>
              </div>
              <div className="stat-card">
                <span className="stat-icon">∞</span>
                <div><strong>∞</strong><span>Ideas to explore</span></div>
              </div>
            </section>

            <section className="section-block">
              <div className="section-heading">
                <div>
                  <span className="section-kicker">YOUR TOOLBOX</span>
                  <h2>Explore AI Studios</h2>
                  <p>Everything you need to bring your creativity to life.</p>
                </div>
                <span className="section-count">06 STUDIOS</span>
              </div>

              <div className="studio-grid">
                {studios.map((studio) => (
                  <button className="studio-card" key={studio.id} onClick={() => openStudio(studio.id)}>
                    <div className={`studio-icon ${studio.color}`}>{studio.icon}</div>
                    <div className="studio-card-arrow">↗</div>
                    <h3>{studio.name}</h3>
                    <p>{studio.description}</p>
                    <div className="studio-card-footer">
                      <span>Explore tools</span><b>→</b>
                    </div>
                  </button>
                ))}
              </div>
            </section>

            <section className="section-block extra-section">
              <div className="section-heading">
                <div>
                  <span className="section-kicker">MORE POSSIBILITIES</span>
                  <h2>Creative Tools</h2>
                  <p>More tools to support your content creation workflow.</p>
                </div>
              </div>
              <div className="extra-grid">
                {extraTools.map((tool) => (
                  <div className="extra-card" key={tool.name}>
                    <div className="extra-icon">{tool.icon}</div>
                    <div><strong>{tool.name}</strong><p>{tool.text}</p></div>
                    <span>Coming soon</span>
                  </div>
                ))}
              </div>
            </section>

            <footer className="footer">
              <span>© 2026 AI Creative Studio</span>
              <span>Made for creators, powered by imagination.</span>
            </footer>
          </div>
        )}

        {activePage === "studio" && selectedStudio && (
          <div className="page-content">
            <button className="back-button" onClick={goHome}>← Back to dashboard</button>
            <section className="studio-welcome">
              <div className={`studio-icon large ${selectedStudio.color}`}>{selectedStudio.icon}</div>
              <span className="section-kicker">CREATIVE WORKSPACE</span>
              <h1>{selectedStudio.name}</h1>
              <p>{selectedStudio.description}</p>
            </section>

            <section className="workspace-panel">
              <div className="workspace-heading">
                <div><span className="section-kicker">CREATE SOMETHING AMAZING</span><h2>Start a new creation</h2></div>
                <span className="coming-label">ENGINE IN DEVELOPMENT</span>
              </div>
              <label className="prompt-label">Describe what you want to create</label>
              <textarea
                value={prompt}
                onChange={(event) => setPrompt(event.target.value)}
                placeholder="Describe your creative idea here..."
              />
              <div className="workspace-bottom">
                <span>AI generation will be connected in a later milestone.</span>
                <button className="primary-button" onClick={() => alert("The AI generation engine is coming in a future development milestone.")}>
                  Create <span>✦</span>
                </button>
              </div>
            </section>

            <section className="section-block">
              <div className="section-heading">
                <div><span className="section-kicker">AVAILABLE TOOLS</span><h2>Explore {selectedStudio.name}</h2></div>
              </div>
              <div className="tool-grid">
                {selectedStudio.tools.map((tool, index) => (
                  <div className="tool-card" key={tool}>
                    <div className="tool-number">0{index + 1}</div>
                    <strong>{tool}</strong>
                    <span>Coming soon ↗</span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {activePage === "projects" && (
          <div className="page-content simple-page">
            <span className="section-kicker">YOUR WORKSPACE</span>
            <h1>My Projects</h1>
            <p>Your creations will be organised here when you start generating content.</p>
            <div className="empty-state"><div>▣</div><h2>No projects yet</h2><p>Your saved AI creations will appear here.</p><button className="primary-button" onClick={goHome}>Explore studios →</button></div>
          </div>
        )}

        {activePage === "history" && (
          <div className="page-content simple-page">
            <span className="section-kicker">YOUR ACTIVITY</span>
            <h1>Generation History</h1>
            <p>Keep track of your creative activity.</p>
            <div className="empty-state"><div>◷</div><h2>No generation history</h2><p>Your completed AI tasks will appear here.</p><button className="primary-button" onClick={goHome}>Start creating →</button></div>
          </div>
        )}

        {activePage === "profile" && (
          <div className="page-content simple-page">
            <span className="section-kicker">ACCOUNT SETTINGS</span>
            <h1>My Account</h1>
            <p>Manage your AI Creative Studio account.</p>

            <div className="account-card">
              <h2>Account information</h2>

              <div className="account-detail">
                <span>Full name</span>
                <strong>{userName}</strong>
              </div>

              <div className="account-detail">
                <span>Email address</span>
                <strong>{user?.email || "Not available"}</strong>
              </div>

              <div className="account-detail">
                <span>Account status</span>
                <strong>
                  {user?.email_confirmed_at ? "Email verified" : "Email confirmation pending"}
                </strong>
              </div>

              <button className="account-logout" onClick={handleLogout}>
                Sign out of your account
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
