import { useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabase";
import "./ProjectsPage.css";

const projectStudios = [
  { id: "general", name: "General Project", icon: "▣" },
  { id: "photo", name: "AI Photo Studio", icon: "◈" },
  { id: "video", name: "AI Video Studio", icon: "▶" },
  { id: "voice", name: "AI Voice Studio", icon: "♫" },
  { id: "avatar", name: "AI Avatar Studio", icon: "◎" },
  { id: "fashion", name: "AI Fashion Studio", icon: "✧" },
  { id: "editing", name: "AI Editing Studio", icon: "⌘" },
];

function formatDate(value) {
  if (!value) return "Recently created";

  return new Intl.DateTimeFormat(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

function ProjectsPage({ userId, onOpenStudio }) {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [projectName, setProjectName] = useState("");
  const [studioType, setStudioType] = useState("general");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [busyProject, setBusyProject] = useState(null);

  useEffect(() => {
    let active = true;

    async function fetchProjects() {
      if (!userId) {
        setError("Your account could not be identified. Please sign in again.");
        setLoading(false);
        return;
      }

      try {
        const { data, error: fetchError } = await supabase
          .from("projects")
          .select("*")
          .eq("user_id", userId)
          .order("updated_at", { ascending: false });

        if (!active) return;

        if (fetchError) {
          console.error("Project loading failed:", fetchError);
          setError(fetchError.message);
        } else {
          setError("");
          setProjects(data || []);
        }
      } catch (err) {
        if (!active) return;
        console.error("Unexpected project loading error:", err);
        setError(err.message || "Unable to load your projects.");
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchProjects();

    return () => {
      active = false;
    };
  }, [userId]);

  const filteredProjects = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) return projects;

    return projects.filter((project) => {
      const studio = projectStudios.find(
        (item) => item.id === project.studio_type
      );

      return (
        project.name.toLowerCase().includes(term) ||
        (studio?.name || "").toLowerCase().includes(term) ||
        (project.description || "").toLowerCase().includes(term)
      );
    });
  }, [projects, search]);

  async function createProject(event) {
    event.preventDefault();

    const cleanName = projectName.trim();

    if (!cleanName) {
      setError("Please enter a name for your project.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    const { data, error: createError } = await supabase
      .from("projects")
      .insert({
        user_id: userId,
        name: cleanName,
        studio_type: studioType,
        description: "",
        project_data: {},
        status: "draft",
      })
      .select("*")
      .single();

    setSaving(false);

    if (createError) {
      console.error("Project creation failed:", createError);
      setError(createError.message);
      return;
    }

    setProjects((current) => [data, ...current]);
    setProjectName("");
    setStudioType("general");
    setShowCreateForm(false);
    setSuccess("Your project has been created successfully.");
  }

  async function renameProject(project) {
    const nextName = window.prompt(
      "Enter a new project name:",
      project.name
    );

    if (nextName === null) return;

    const cleanName = nextName.trim();

    if (!cleanName) {
      setError("Project name cannot be empty.");
      return;
    }

    if (cleanName === project.name) return;

    setBusyProject(project.id);
    setError("");
    setSuccess("");

    const { data, error: updateError } = await supabase
      .from("projects")
      .update({ name: cleanName })
      .eq("id", project.id)
      .eq("user_id", userId)
      .select("*")
      .single();

    setBusyProject(null);

    if (updateError) {
      console.error("Project rename failed:", updateError);
      setError(updateError.message);
      return;
    }

    setProjects((current) =>
      current.map((item) => item.id === project.id ? data : item)
    );

    setSuccess("Project renamed successfully.");
  }

  async function deleteProject(project) {
    const confirmed = window.confirm(
      `Delete "${project.name}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    setBusyProject(project.id);
    setError("");
    setSuccess("");

    const { error: deleteError } = await supabase
      .from("projects")
      .delete()
      .eq("id", project.id)
      .eq("user_id", userId);

    setBusyProject(null);

    if (deleteError) {
      console.error("Project deletion failed:", deleteError);
      setError(deleteError.message);
      return;
    }

    setProjects((current) =>
      current.filter((item) => item.id !== project.id)
    );

    setSuccess("Project deleted successfully.");
  }

  async function openProject(project) {
    setBusyProject(project.id);

    const { error: openError } = await supabase
      .from("projects")
      .update({ last_opened_at: new Date().toISOString() })
      .eq("id", project.id)
      .eq("user_id", userId);

    setBusyProject(null);

    if (openError) {
      setError(openError.message);
      return;
    }

    const studio = projectStudios.some(
      (item) => item.id === project.studio_type
    ) && project.studio_type !== "general"
      ? project.studio_type
      : "photo";

    onOpenStudio(studio);
  }

  return (
    <div className="page-content projects-page">
      <section className="projects-hero">
        <div>
          <span className="section-kicker">YOUR CREATIVE WORKSPACE</span>
          <h1>My Projects<span>.</span></h1>
          <p>
            All your creative ideas and saved projects, organised in one place.
          </p>
        </div>

        <div className="projects-hero-icon">▣</div>
      </section>

      <div className="projects-toolbar">
        <div className="projects-count">
          <strong>{projects.length}</strong>
          <span>{projects.length === 1 ? "Saved project" : "Saved projects"}</span>
        </div>

        <button
          className="primary-button"
          onClick={() => {
            setShowCreateForm((current) => !current);
            setError("");
            setSuccess("");
          }}
        >
          {showCreateForm ? "Close form" : "+ New project"}
        </button>
      </div>

      {error && (
        <div className="projects-message projects-error" role="alert">
          <strong>Something went wrong</strong>
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="projects-message projects-success" role="status">
          {success}
        </div>
      )}

      {showCreateForm && (
        <form className="create-project-form" onSubmit={createProject}>
          <div>
            <span className="section-kicker">NEW WORKSPACE</span>
            <h2>Create a project</h2>
            <p>Give your new creative project a name and choose its studio.</p>
          </div>

          <label>
            Project name
            <input
              value={projectName}
              onChange={(event) => setProjectName(event.target.value)}
              placeholder="e.g. My first creative project"
              maxLength={100}
              autoFocus
            />
          </label>

          <label>
            Project studio
            <select
              value={studioType}
              onChange={(event) => setStudioType(event.target.value)}
            >
              {projectStudios.map((studio) => (
                <option key={studio.id} value={studio.id}>
                  {studio.name}
                </option>
              ))}
            </select>
          </label>

          <button
            className="primary-button"
            type="submit"
            disabled={saving}
          >
            {saving ? "Creating project..." : "Create project →"}
          </button>
        </form>
      )}

      <div className="projects-search">
        <span>⌕</span>
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search your projects..."
          aria-label="Search projects"
        />
        {search && (
          <button onClick={() => setSearch("")} aria-label="Clear search">
            ×
          </button>
        )}
      </div>

      {loading ? (
        <div className="projects-loading">
          <div className="projects-spinner" />
          <p>Loading your creative projects...</p>
        </div>
      ) : filteredProjects.length > 0 ? (
        <div className="projects-grid">
          {filteredProjects.map((project) => {
            const studio = projectStudios.find(
              (item) => item.id === project.studio_type
            ) || projectStudios[0];

            const isBusy = busyProject === project.id;

            return (
              <article className="project-card" key={project.id}>
                <div className="project-preview">
                  {project.thumbnail_url ? (
                    <img src={project.thumbnail_url} alt="" />
                  ) : (
                    <div className="project-placeholder">
                      <span>{studio.icon}</span>
                      <small>YOUR CREATIVE SPACE</small>
                    </div>
                  )}

                  <span className="project-status">
                    {project.status || "draft"}
                  </span>
                </div>

                <div className="project-card-content">
                  <div className="project-studio-label">{studio.name}</div>
                  <h3>{project.name}</h3>

                  {project.description && (
                    <p className="project-description">
                      {project.description}
                    </p>
                  )}

                  <div className="project-dates">
                    <span>Created {formatDate(project.created_at)}</span>
                    <span>Updated {formatDate(project.updated_at)}</span>
                  </div>

                  <div className="project-card-actions">
                    <button
                      className="project-open-button"
                      disabled={isBusy}
                      onClick={() => openProject(project)}
                    >
                      {isBusy ? "Please wait..." : "Open studio →"}
                    </button>

                    <button
                      className="project-icon-button"
                      title="Rename project"
                      aria-label={`Rename ${project.name}`}
                      disabled={isBusy}
                      onClick={() => renameProject(project)}
                    >
                      ✎
                    </button>

                    <button
                      className="project-icon-button delete"
                      title="Delete project"
                      aria-label={`Delete ${project.name}`}
                      disabled={isBusy}
                      onClick={() => deleteProject(project)}
                    >
                      ×
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="projects-empty">
          <div className="projects-empty-icon">
            {search ? "⌕" : "▣"}
          </div>

          <h2>
            {search
              ? "No matching projects"
              : "Your creative journey starts here"}
          </h2>

          <p>
            {search
              ? "Try another search term."
              : "Create your first project to start organising your creative work."}
          </p>

          {search ? (
            <button
              className="primary-button"
              onClick={() => setSearch("")}
            >
              Clear search
            </button>
          ) : (
            <button
              className="primary-button"
              onClick={() => setShowCreateForm(true)}
            >
              + Create your first project
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default ProjectsPage;
