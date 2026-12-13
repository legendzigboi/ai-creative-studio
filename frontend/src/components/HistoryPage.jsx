import { useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabase";
import "./HistoryPage.css";

const filters = [
  { id: "all", label: "All activity" },
  { id: "photo", label: "Images" },
  { id: "video", label: "Videos" },
  { id: "voice", label: "Audio" },
  { id: "avatar", label: "Avatars" },
  { id: "fashion", label: "Fashion" },
];

const studioNames = {
  general: "General",
  photo: "AI Photo Studio",
  video: "AI Video Studio",
  voice: "AI Voice Studio",
  avatar: "AI Avatar Studio",
  fashion: "AI Fashion Studio",
  editing: "AI Editing Studio",
};

function formatDate(value) {
  if (!value) return "Date unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function HistoryPage({ userId }) {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    let active = true;

    async function loadHistory() {
      if (!userId) {
        setError("Your account could not be identified. Please sign in again.");
        setLoading(false);
        return;
      }

      const { data, error: fetchError } = await supabase
        .from("generation_history")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

      if (!active) return;

      if (fetchError) {
        console.error("Generation history loading failed:", fetchError);
        setError(fetchError.message);
      } else {
        setError("");
        setRecords(data || []);
      }

      setLoading(false);
    }

    loadHistory();

    return () => {
      active = false;
    };
  }, [userId]);

  const stats = useMemo(() => ({
    total: records.length,
    completed: records.filter((item) => item.status === "completed").length,
    processing: records.filter((item) =>
      ["queued", "processing"].includes(item.status)
    ).length,
    failed: records.filter((item) => item.status === "failed").length,
  }), [records]);

  const filteredRecords = useMemo(() => {
    const term = search.trim().toLowerCase();

    return records.filter((item) => {
      const matchesFilter =
        filter === "all" || item.studio_type === filter;

      const matchesSearch =
        !term ||
        (item.prompt || "").toLowerCase().includes(term) ||
        (studioNames[item.studio_type] || item.studio_type || "")
          .toLowerCase()
          .includes(term);

      return matchesFilter && matchesSearch;
    });
  }, [records, filter, search]);

  async function deleteRecord(record) {
    const confirmed = window.confirm(
      "Delete this generation record? This cannot be undone."
    );

    if (!confirmed) return;

    setBusyId(record.id);
    setError("");

    const { error: deleteError } = await supabase
      .from("generation_history")
      .delete()
      .eq("id", record.id)
      .eq("user_id", userId);

    setBusyId(null);

    if (deleteError) {
      console.error("History deletion failed:", deleteError);
      setError(deleteError.message);
      return;
    }

    setRecords((current) =>
      current.filter((item) => item.id !== record.id)
    );
  }

  function statusLabel(status) {
    const labels = {
      queued: "Queued",
      processing: "Processing",
      completed: "Completed",
      failed: "Failed",
      cancelled: "Cancelled",
    };

    return labels[status] || status || "Unknown";
  }

  return (
    <div className="page-content history-page">
      <section className="history-hero">
        <div>
          <span className="section-kicker">YOUR CREATIVE ACTIVITY</span>
          <h1>Generation <span>History.</span></h1>
          <p>
            Every creation, every experiment, all in one place.
            Track your AI jobs and access your finished results.
          </p>
        </div>
        <div className="history-hero-icon">◷</div>
      </section>

      <section className="history-stats">
        <div className="history-stat">
          <span className="history-stat-icon">▤</span>
          <div>
            <strong>{stats.total}</strong>
            <span>Total generations</span>
          </div>
        </div>

        <div className="history-stat">
          <span className="history-stat-icon completed-icon">✓</span>
          <div>
            <strong>{stats.completed}</strong>
            <span>Completed</span>
          </div>
        </div>

        <div className="history-stat">
          <span className="history-stat-icon processing-icon">◷</span>
          <div>
            <strong>{stats.processing}</strong>
            <span>In progress</span>
          </div>
        </div>

        <div className="history-stat">
          <span className="history-stat-icon failed-icon">!</span>
          <div>
            <strong>{stats.failed}</strong>
            <span>Failed</span>
          </div>
        </div>
      </section>

      <section className="history-toolbar">
        <div>
          <span className="section-kicker">YOUR LIBRARY</span>
          <h2>Recent generations</h2>
          <p>Review and manage your creative output.</p>
        </div>

        <span className="history-total">
          {filteredRecords.length} RECORDS
        </span>
      </section>

      <div className="history-search">
        <span>⌕</span>
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search prompts or studios..."
          aria-label="Search generation history"
        />
        {search && (
          <button onClick={() => setSearch("")} aria-label="Clear search">
            ×
          </button>
        )}
      </div>

      <div className="history-filters">
        {filters.map((item) => (
          <button
            key={item.id}
            className={filter === item.id ? "history-filter active" : "history-filter"}
            onClick={() => setFilter(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="history-message history-error">
          <strong>Something went wrong</strong>
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="history-loading">
          <div className="history-spinner" />
          <span>Loading your generation history...</span>
        </div>
      ) : filteredRecords.length === 0 ? (
        <div className="history-empty">
          <div className="history-empty-icon">◷</div>
          <h3>
            {records.length === 0
              ? "Your creative story starts here."
              : "No matching generations found."}
          </h3>
          <p>
            {records.length === 0
              ? "Your AI generation records will appear here as you create images, videos, audio and more."
              : "Try another category or change your search."}
          </p>
          {(filter !== "all" || search) && (
            <button
              className="history-reset-button"
              onClick={() => {
                setFilter("all");
                setSearch("");
              }}
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <div className="history-list">
          {filteredRecords.map((record) => {
            const preview = record.thumbnail_url || record.result_url;
            const studioName =
              studioNames[record.studio_type] ||
              record.studio_type ||
              "AI Studio";

            return (
              <article className="history-card" key={record.id}>
                <div className="history-preview">
                  {preview ? (
                    <img
                      src={preview}
                      alt="Generation preview"
                      loading="lazy"
                    />
                  ) : (
                    <div className="history-preview-placeholder">
                      {record.studio_type === "video"
                        ? "▶"
                        : record.studio_type === "voice"
                          ? "♫"
                          : "✦"}
                    </div>
                  )}
                </div>

                <div className="history-details">
                  <div className="history-card-top">
                    <span className="history-studio">{studioName}</span>
                    <span className={`history-status status-${record.status}`}>
                      {statusLabel(record.status)}
                    </span>
                  </div>

                  <p className="history-prompt">
                    {record.prompt || "No generation prompt was saved."}
                  </p>

                  <span className="history-date">
                    {formatDate(record.created_at)}
                  </span>

                  {record.error_message && record.status === "failed" && (
                    <p className="history-error-detail">
                      {record.error_message}
                    </p>
                  )}

                  <div className="history-card-actions">
                    {record.result_url && record.status === "completed" && (
                      <>
                        <a
                          className="history-view-button"
                          href={record.result_url}
                          target="_blank"
                          rel="noreferrer"
                        >
                          View result ↗
                        </a>
                        <a
                          className="history-download-button"
                          href={record.result_url}
                          download
                          target="_blank"
                          rel="noreferrer"
                        >
                          Download ↓
                        </a>
                      </>
                    )}

                    <button
                      className="history-delete-button"
                      onClick={() => deleteRecord(record)}
                      disabled={busyId === record.id}
                    >
                      {busyId === record.id ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default HistoryPage;
