import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Badge,
  Button,
  Card,
  Col,
  Container,
  Form,
  Modal,
  Row,
  Spinner,
  Stack,
} from "react-bootstrap";
import { api } from "../Api/Client.jsx";
import { useAuth } from "../auth/authContext.jsx";
import AppNavbar from "../Components/AppNavbar.jsx";
import AppFooter from "../Components/AppFooter.jsx";

const projectsApi = api("Projects");
const employeesApi = api("Employees");
const membersApi = api("ProjectMembers");
const managersApi = api("ProjectManagers");

const BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:5041/api";

function getAuthHeader() {
  try {
    const token = JSON.parse(localStorage.getItem("auth"))?.token;
    return token ? { Authorization: `Bearer ${token}` } : {};
  } catch {
    return {};
  }
}

// Optional nested endpoints from the sequence diagram (falls back to ProjectMembers CRUD if 404/405)
async function assignMembersToProject(projectId, userIds) {
  const res = await fetch(`${BASE_URL}/projects/${projectId}/members`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...getAuthHeader() },
    body: JSON.stringify({ userIds }),
  });

  if (res.status === 404 || res.status === 405) {
    for (const employeeId of userIds) {
      await membersApi.create({ projectId: Number(projectId), employeeId: Number(employeeId) });
    }
    return;
  }

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Failed to assign members (${res.status})`);
  }
}

async function removeMemberFromProject(projectId, employeeId, membershipRowId) {
  const res = await fetch(`${BASE_URL}/projects/${projectId}/members/${employeeId}`, {
    method: "DELETE",
    headers: { ...getAuthHeader() },
  });

  if (res.status === 404 || res.status === 405) {
    if (membershipRowId != null) {
      await membersApi.remove(membershipRowId);
    }
    return;
  }

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Failed to remove member (${res.status})`);
  }
}

const emptyProjectForm = {
  projectName: "",
  description: "",
  startDate: "",
  targetEndDate: "",
};

export default function ProjectsPage() {
  const { user } = useAuth();

  const [projects, setProjects] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [memberships, setMemberships] = useState([]);
  const [managers, setManagers] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  // Create / Edit Project modal
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [editingProjectId, setEditingProjectId] = useState(null);
  const [projectForm, setProjectForm] = useState(emptyProjectForm);

  // Assign Multiple Users modal
  const [assignProject, setAssignProject] = useState(null);
  const [selectedUserIds, setSelectedUserIds] = useState([]);
  const [userSearch, setUserSearch] = useState("");
  const [assigning, setAssigning] = useState(false);

  // Track in-flight badge removals
  const [removingKey, setRemovingKey] = useState("");

  const loadAll = async () => {
    try {
      setError("");
      setLoading(true);
      const [projs, emps, mems, mgrs] = await Promise.all([
        projectsApi.getAll(),
        employeesApi.getAll(),
        membersApi.getAll(),
        managersApi.getAll().catch(() => []),
      ]);
      setProjects(Array.isArray(projs) ? projs : []);
      setEmployees(Array.isArray(emps) ? emps : []);
      setMemberships(Array.isArray(mems) ? mems : []);
      setManagers(Array.isArray(mgrs) ? mgrs : []);
    } catch (e) {
      setError(e.message || "Failed to load workspace data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const employeeById = useMemo(() => {
    const map = new Map();
    for (const e of employees) map.set(e.employeeId, e);
    return map;
  }, [employees]);

  const membershipsByProject = useMemo(() => {
    const map = new Map();
    for (const m of memberships) {
      const list = map.get(m.projectId) ?? [];
      list.push(m);
      map.set(m.projectId, list);
    }
    return map;
  }, [memberships]);

  const isCurrentUserOwnerOrManager = (projectId) => {
    const currentId = user?.employeeId ?? user?.id;
    if (!currentId) return true; // fallback if token payload omits id
    const project = projects.find((p) => p.projectId === projectId);
    if (project?.ownerId != null) return Number(project.ownerId) === Number(currentId);
    const mgrRows = managers.filter((m) => m.projectId === projectId);
    if (mgrRows.length === 0) return true;
    return mgrRows.some((m) => Number(m.employeeId) === Number(currentId));
  };

  const openCreateProject = () => {
    setEditingProjectId(null);
    setProjectForm(emptyProjectForm);
    setShowProjectModal(true);
  };

  const openEditProject = (project) => {
    setEditingProjectId(project.projectId);
    setProjectForm({
      projectName: project.projectName ?? "",
      description: project.description ?? "",
      startDate: project.startDate ? String(project.startDate).slice(0, 10) : "",
      targetEndDate: project.targetEndDate ? String(project.targetEndDate).slice(0, 10) : "",
    });
    setShowProjectModal(true);
  };

  const saveProject = async (e) => {
    e.preventDefault();
    try {
      setError("");
      setNotice("");
      const payload = {
        ...(editingProjectId ? { projectId: editingProjectId } : {}),
        projectName: projectForm.projectName.trim(),
        description: projectForm.description.trim() || null,
        startDate: projectForm.startDate || null,
        targetEndDate: projectForm.targetEndDate || null,
      };
      if (editingProjectId) {
        await projectsApi.update(editingProjectId, payload);
        setNotice("Project updated.");
      } else {
        await projectsApi.create(payload);
        setNotice("Project created.");
      }
      setShowProjectModal(false);
      await loadAll();
    } catch (e) {
      setError(e.message || "Failed to save project.");
    }
  };

  const deleteProject = async (projectId) => {
    try {
      setError("");
      setNotice("");
      await projectsApi.remove(projectId);
      setNotice("Project deleted.");
      await loadAll();
    } catch (e) {
      setError(e.message || "Failed to delete project.");
    }
  };

  const openAssignModal = (project) => {
    const existingIds = (membershipsByProject.get(project.projectId) ?? []).map(
      (m) => m.employeeId
    );
    setAssignProject(project);
    setSelectedUserIds(existingIds);
    setUserSearch("");
  };

  const toggleUserSelection = (employeeId) => {
    setSelectedUserIds((prev) =>
      prev.includes(employeeId)
        ? prev.filter((id) => id !== employeeId)
        : [...prev, employeeId]
    );
  };

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    if (!assignProject) return;

    const projectId = assignProject.projectId;
    const existingRows = membershipsByProject.get(projectId) ?? [];
    const existingIds = new Set(existingRows.map((m) => m.employeeId));
    const toAdd = selectedUserIds.filter((id) => !existingIds.has(id));

    try {
      setError("");
      setNotice("");
      setAssigning(true);

      if (toAdd.length > 0) {
        await assignMembersToProject(projectId, toAdd);
      }

      setAssignProject(null);
      setNotice(`Updated members for "${assignProject.projectName}".`);
      await loadAll();
    } catch (e) {
      setError(e.message || "Failed to assign users.");
    } finally {
      setAssigning(false);
    }
  };

  const handleRemoveMember = async (projectId, membership) => {
    const key = `${projectId}-${membership.employeeId}`;
    try {
      setError("");
      setNotice("");
      setRemovingKey(key);

      await removeMemberFromProject(
        projectId,
        membership.employeeId,
        membership.projectMemberId
      );

      setMemberships((prev) =>
        prev.filter(
          (m) =>
            !(
              m.projectId === projectId &&
              m.employeeId === membership.employeeId
            )
        )
      );
      setNotice("Member removed from project.");
    } catch (e) {
      setError(e.message || "Failed to remove member.");
    } finally {
      setRemovingKey("");
    }
  };

  const filteredEmployees = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return employees;
    return employees.filter(
      (emp) =>
        (emp.fullName ?? "").toLowerCase().includes(q) ||
        (emp.email ?? "").toLowerCase().includes(q) ||
        (emp.title ?? "").toLowerCase().includes(q)
    );
  }, [employees, userSearch]);

  return (
    <div className="d-flex flex-column min-vh-100 bg-body-tertiary">
      <AppNavbar />

      <Container fluid="xl" className="flex-grow-1 pb-5">
        <Stack
          direction="horizontal"
          className="justify-content-between align-items-center mb-4 flex-wrap gap-2"
        >
          <div>
            <h2 className="fw-bold mb-0">Projects</h2>
            <div className="text-muted small">
              Assign multiple team members or remove chips directly from each card
            </div>
          </div>
          <Button onClick={openCreateProject}>Add Project</Button>
        </Stack>

        {error && (
          <Alert variant="danger" dismissible onClose={() => setError("")}>
            {error}
          </Alert>
        )}
        {notice && (
          <Alert variant="success" dismissible onClose={() => setNotice("")}>
            {notice}
          </Alert>
        )}

        {loading ? (
          <div className="text-center py-5">
            <Spinner animation="border" />
          </div>
        ) : projects.length === 0 ? (
          <Card className="border-0 shadow-sm text-center py-5">
            <Card.Body>
              <h5 className="fw-semibold">No projects yet</h5>
              <p className="text-muted small mb-3">
                Create a project card to start assigning employees.
              </p>
              <Button onClick={openCreateProject}>Create First Project</Button>
            </Card.Body>
          </Card>
        ) : (
          <Row xs={1} md={2} xl={3} className="g-4">
            {projects.map((project) => {
              const projectMembers = membershipsByProject.get(project.projectId) ?? [];
              const canManageMembers = isCurrentUserOwnerOrManager(project.projectId);

              return (
                <Col key={project.projectId}>
                  <Card className="h-100 border-0 shadow-sm">
                    <Card.Body className="d-flex flex-column">
                      <Stack
                        direction="horizontal"
                        className="justify-content-between align-items-start gap-2 mb-2"
                      >
                        <div>
                          <Badge bg="secondary" className="mb-1">
                            #{project.projectId}
                          </Badge>
                          <h5 className="fw-bold mb-1">{project.projectName}</h5>
                        </div>

                        <Stack direction="horizontal" gap={1}>
                          <Button
                            size="sm"
                            variant="outline-secondary"
                            onClick={() => openEditProject(project)}
                          >
                            Edit
                          </Button>
                          <Button
                            size="sm"
                            variant="outline-danger"
                            onClick={() => deleteProject(project.projectId)}
                          >
                            Delete
                          </Button>
                        </Stack>
                      </Stack>

                      <p className="text-muted small mb-3">
                        {project.description || "No description provided."}
                      </p>

                      <div className="small text-muted mb-3">
                        <strong>Timeline:</strong>{" "}
                        {project.startDate ? String(project.startDate).slice(0, 10) : "—"} →{" "}
                        {project.targetEndDate
                          ? String(project.targetEndDate).slice(0, 10)
                          : "—"}
                      </div>

                      <div className="mt-auto pt-3 border-top">
                        <Stack
                          direction="horizontal"
                          className="justify-content-between align-items-center mb-2"
                        >
                          <span className="small fw-semibold">
                            Assigned Members ({projectMembers.length})
                          </span>
                          <Button
                            size="sm"
                            variant="primary"
                            disabled={!canManageMembers}
                            onClick={() => openAssignModal(project)}
                          >
                            Assign
                          </Button>
                        </Stack>

                        {projectMembers.length === 0 ? (
                          <div className="text-muted small fst-italic">
                            No members assigned yet.
                          </div>
                        ) : (
                          <div className="d-flex flex-wrap gap-2">
                            {projectMembers.map((m) => {
                              const emp = employeeById.get(m.employeeId);
                              const label = emp?.fullName || emp?.email || `User #${m.employeeId}`;
                              const key = `${project.projectId}-${m.employeeId}`;
                              const isRemoving = removingKey === key;

                              return (
                                <span
                                  key={m.projectMemberId ?? key}
                                  className="badge rounded-pill text-bg-light border d-inline-flex align-items-center gap-2 px-3 py-2 fw-normal"
                                >
                                  <span>{label}</span>
                                  {canManageMembers && (
                                    <button
                                      type="button"
                                      aria-label={`Remove ${label}`}
                                      disabled={isRemoving}
                                      onClick={() => handleRemoveMember(project.projectId, m)}
                                      className="btn-close"
                                      style={{ width: "0.55rem", height: "0.55rem" }}
                                    />
                                  )}
                                </span>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
              );
            })}
          </Row>
        )}
      </Container>

      <AppFooter />

      {/* Assign Multiple Users Modal */}
      <Modal
        show={Boolean(assignProject)}
        onHide={() => setAssignProject(null)}
        centered
      >
        <Form onSubmit={handleAssignSubmit}>
          <Modal.Header closeButton>
            <Modal.Title>
              Assign Users — {assignProject?.projectName}
            </Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form.Control
              className="mb-3"
              placeholder="Search employees by name, email, or title..."
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
            />

            <div
              className="border rounded p-2 d-flex flex-column gap-2"
              style={{ maxHeight: 280, overflowY: "auto" }}
            >
              {filteredEmployees.length === 0 ? (
                <div className="text-muted small text-center py-3">
                  No matching employees.
                </div>
              ) : (
                filteredEmployees.map((emp) => {
                  const checked = selectedUserIds.includes(emp.employeeId);
                  return (
                    <Form.Check
                      key={emp.employeeId}
                      type="checkbox"
                      id={`assign-emp-${emp.employeeId}`}
                      checked={checked}
                      onChange={() => toggleUserSelection(emp.employeeId)}
                      label={
                        <span>
                          <strong>{emp.fullName}</strong>{" "}
                          <span className="text-muted small">
                            ({emp.email}
                            {emp.title ? ` · ${emp.title}` : ""})
                          </span>
                        </span>
                      }
                    />
                  );
                })
              )}
            </div>
          </Modal.Body>
          <Modal.Footer>
            <Button
              variant="secondary"
              onClick={() => setAssignProject(null)}
              disabled={assigning}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={assigning}>
              {assigning ? (
                <>
                  <Spinner size="sm" className="me-2" />
                  Assigning...
                </>
              ) : (
                `Assign (${selectedUserIds.length})`
              )}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Create / Edit Project Modal */}
      <Modal
        show={showProjectModal}
        onHide={() => setShowProjectModal(false)}
        centered
      >
        <Form onSubmit={saveProject}>
          <Modal.Header closeButton>
            <Modal.Title>
              {editingProjectId ? `Edit Project #${editingProjectId}` : "New Project"}
            </Modal.Title>
          </Modal.Header>
          <Modal.Body className="d-flex flex-column gap-3">
            <Form.Group>
              <Form.Label>Project Name</Form.Label>
              <Form.Control
                required
                value={projectForm.projectName}
                onChange={(e) =>
                  setProjectForm({ ...projectForm, projectName: e.target.value })
                }
              />
            </Form.Group>
            <Form.Group>
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={projectForm.description}
                onChange={(e) =>
                  setProjectForm({ ...projectForm, description: e.target.value })
                }
              />
            </Form.Group>
            <Row className="g-2">
              <Col sm={6}>
                <Form.Group>
                  <Form.Label>Start Date</Form.Label>
                  <Form.Control
                    type="date"
                    value={projectForm.startDate}
                    onChange={(e) =>
                      setProjectForm({ ...projectForm, startDate: e.target.value })
                    }
                  />
                </Form.Group>
              </Col>
              <Col sm={6}>
                <Form.Group>
                  <Form.Label>Target End Date</Form.Label>
                  <Form.Control
                    type="date"
                    value={projectForm.targetEndDate}
                    onChange={(e) =>
                      setProjectForm({
                        ...projectForm,
                        targetEndDate: e.target.value,
                      })
                    }
                  />
                </Form.Group>
              </Col>
            </Row>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowProjectModal(false)}>
              Cancel
            </Button>
            <Button type="submit">Save</Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
}