import { useState } from "react";
import { supabase } from "../lib/supabase";
import "./Auth.css";

export default function AuthScreen({ isRecovery, onRecoveryComplete }) {
  const [mode, setMode] = useState("signin");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const activeMode = isRecovery ? "reset" : mode;

  const changeMode = (nextMode) => {
    setMode(nextMode);
    setMessage("");
    setError("");
    setPassword("");
    setConfirmPassword("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");

    try {
      if (activeMode === "signup") {
        if (password.length < 8) {
          throw new Error("Your password must contain at least 8 characters.");
        }

        if (!fullName.trim()) {
          throw new Error("Please enter your full name.");
        }

        const { data, error: signupError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              full_name: fullName.trim(),
            },
            emailRedirectTo: window.location.origin,
          },
        });

        if (signupError) throw signupError;

        if (data.session) {
          setMessage("Your account has been created. Welcome to AI Creative Studio!");
        } else {
          setMessage(
            "Registration successful! Please check your email and click the confirmation link to activate your account."
          );
        }
      } else if (activeMode === "signin") {
        const { error: loginError } =
          await supabase.auth.signInWithPassword({
            email: email.trim(),
            password,
          });

        if (loginError) throw loginError;
      } else if (activeMode === "forgot") {
        const { error: resetError } =
          await supabase.auth.resetPasswordForEmail(email.trim(), {
            redirectTo: window.location.origin,
          });

        if (resetError) throw resetError;

        setMessage(
          "If an account exists for that email, a password-reset link will be sent to its inbox."
        );
      } else if (activeMode === "reset") {
        if (password.length < 8) {
          throw new Error("Your new password must contain at least 8 characters.");
        }

        if (password !== confirmPassword) {
          throw new Error("Your passwords do not match.");
        }

        const { error: updateError } = await supabase.auth.updateUser({
          password,
        });

        if (updateError) throw updateError;

        setMessage("Your password has been updated successfully.");
        setPassword("");
        setConfirmPassword("");
        onRecoveryComplete();
      }
    } catch (submitError) {
      setError(
        submitError.message || "Something went wrong. Please try again."
      );
    } finally {
      setBusy(false);
    }
  };

  const titles = {
    signin: {
      eyebrow: "WELCOME BACK",
      title: "Your creative world awaits.",
      description: "Sign in to continue creating something extraordinary.",
      button: "Sign in to your workspace",
    },
    signup: {
      eyebrow: "CREATE YOUR ACCOUNT",
      title: "Bring your imagination to life.",
      description: "Create your free account and explore your creative possibilities.",
      button: "Create my account",
    },
    forgot: {
      eyebrow: "ACCOUNT RECOVERY",
      title: "Let's get you back in.",
      description: "Enter your account email and we'll send you a recovery link.",
      button: "Send recovery link",
    },
    reset: {
      eyebrow: "NEW PASSWORD",
      title: "Secure your creative space.",
      description: "Choose a new password for your account.",
      button: "Update password",
    },
  };

  const current = titles[activeMode];

  return (
    <div className="auth-screen">
      <div className="auth-background-glow auth-glow-one" />
      <div className="auth-background-glow auth-glow-two" />

      <div className="auth-layout">
        <section className="auth-showcase">
          <div className="auth-brand">
            <div className="auth-brand-symbol">A</div>
            <div>
              <strong>AI CREATIVE</strong>
              <span>STUDIO</span>
            </div>
          </div>

          <div className="auth-showcase-content">
            <span className="auth-kicker">
              <i /> YOUR IDEAS. YOUR WORLD.
            </span>
            <h1>
              Create beyond
              <br />
              <span>imagination.</span>
            </h1>
            <p>
              One creative destination for images, videos, voices, avatars,
              fashion and intelligent editing.
            </p>

            <div className="auth-feature-list">
              <div><span>✦</span> Explore powerful creative studios</div>
              <div><span>◈</span> Keep your creative work together</div>
              <div><span>↗</span> Turn ideas into something extraordinary</div>
            </div>
          </div>

          <div className="auth-showcase-footer">
            © 2026 AI Creative Studio
            <span>MADE FOR CREATORS</span>
          </div>
        </section>

        <section className="auth-form-side">
          <div className="auth-form-card">
            <div className="auth-mobile-brand">
              <div className="auth-brand-symbol">A</div>
              <strong>AI CREATIVE STUDIO</strong>
            </div>

            <span className="auth-form-kicker">{current.eyebrow}</span>
            <h2>{current.title}</h2>
            <p className="auth-form-description">{current.description}</p>

            <div className="auth-mode-tabs">
              <button
                type="button"
                className={activeMode === "signin" ? "selected" : ""}
                onClick={() => changeMode("signin")}
              >
                Sign in
              </button>
              <button
                type="button"
                className={activeMode === "signup" ? "selected" : ""}
                onClick={() => changeMode("signup")}
              >
                Create account
              </button>
            </div>

            <form className="auth-form" onSubmit={handleSubmit}>
              {activeMode === "signup" && (
                <label>
                  Full name
                  <input
                    type="text"
                    value={fullName}
                    onChange={(event) => setFullName(event.target.value)}
                    placeholder="Your full name"
                    autoComplete="name"
                    required
                  />
                </label>
              )}

              {activeMode !== "reset" && (
                <label>
                  Email address
                  <input
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="you@example.com"
                    autoComplete="email"
                    required
                  />
                </label>
              )}

              {activeMode !== "forgot" && (
                <label>
                  {activeMode === "reset" ? "New password" : "Password"}
                  <div className="auth-password-wrap">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder={
                        activeMode === "reset"
                          ? "Enter your new password"
                          : "At least 8 characters"
                      }
                      autoComplete={
                        activeMode === "signin"
                          ? "current-password"
                          : "new-password"
                      }
                      minLength={8}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? "HIDE" : "SHOW"}
                    </button>
                  </div>
                </label>
              )}

              {activeMode === "reset" && (
                <label>
                  Confirm new password
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    placeholder="Enter your new password again"
                    autoComplete="new-password"
                    minLength={8}
                    required
                  />
                </label>
              )}

              {activeMode === "signin" && (
                <div className="auth-forgot-row">
                  <button type="button" onClick={() => changeMode("forgot")}>
                    Forgot password?
                  </button>
                </div>
              )}

              {error && <div className="auth-alert auth-error">{error}</div>}
              {message && <div className="auth-alert auth-success">{message}</div>}

              <button className="auth-submit" type="submit" disabled={busy}>
                {busy ? "PLEASE WAIT..." : current.button}
                {!busy && <span>↗</span>}
              </button>
            </form>

            {activeMode === "forgot" && (
              <button
                className="auth-back-link"
                type="button"
                onClick={() => changeMode("signin")}
              >
                ← Back to sign in
              </button>
            )}

            {activeMode === "reset" && (
              <p className="auth-security-note">
                Use at least 8 characters for your new password.
              </p>
            )}

            {activeMode !== "reset" && (
              <p className="auth-switch-note">
                {activeMode === "signin"
                  ? "New to AI Creative Studio?"
                  : "Already have an account?"}{" "}
                <button
                  type="button"
                  onClick={() =>
                    changeMode(activeMode === "signin" ? "signup" : "signin")
                  }
                >
                  {activeMode === "signin" ? "Create an account" : "Sign in"}
                </button>
              </p>
            )}

            <div className="auth-terms">
              By continuing, you agree to use the platform responsibly and
              respect the rights and consent of others.
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
