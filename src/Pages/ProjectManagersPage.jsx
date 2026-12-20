import { useEffect, useState } from "react";
import { Alert, Button, Form, Modal, Stack, Table } from "react-bootstrap";
import { api } from "../Api/Client.jsx";
import AppNavbar from "../Components/AppNavbar.jsx";
import AppFooter from "../Components/AppFooter.jsx";

const managersApi = api("ProjectManagers");
const projectsApi = api("Projects");
const employeesApi = api("Employees");
const emptyForm = { projectId: "", employeeId: "" };

export default function ProjectManagersPage() {
  const [items, setItems] = useState([]);
  const [projects, setProjects] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      setError("");
      const [mgrs, projs, emps] = await Promise.all([
        managersApi.getAll(),
        projectsApi.getAll(),
        employeesApi.getAll(),
      ]);
      setItems(Array.isArray(mgrs) ? mgrs : []);
      setProjects(Array.isArray(projs) ? projs : []);
      setEmployees(Array.isArray(emps) ? emps : []);
    } catch (e) {
      setError(e.message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm({
      projectId: projects[0]?.projectId ?? "",
      employeeId: employees[0]?.employeeId ?? "",
    });
    setShowModal(true);
  };

  const openEdit = (row) => {
    setEditingId(row.projectManagerId);
    setForm({ projectId: row.projectId, employeeId: row.employeeId });
    setShowModal(true);
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...(editingId ? { projectManagerId: editingId } : {}),
      projectId: Number(form.projectId),
      employeeId: Number(form.employeeId),
    };
    try {
      setError("");
      if (editingId) await managersApi.update(editingId, payload);
      else await managersApi.create(payload);
      setShowModal(false);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const onDelete = async (id) => {
    try {
      setError("");
      await managersApi.remove(id);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const projectName = (id) => projects.find((p) => p.projectId === id)?.projectName ?? `#${id}`;
  const employeeName = (id) => employees.find((e) => e.employeeId === id)?.fullName ?? `#${id}`;

  return (
    <>
    <AppNavbar/>
      <Stack direction="horizontal" className="justify-content-between mb-3">
        <h2 className="m-0">Project Managers</h2>
        <Button onClick={openCreate}>Assign Manager</Button>
      </Stack>

      {error && <Alert variant="danger" dismissible onClose={() => setError("")}>{error}</Alert>}

      <Table striped bordered hover responsive>
        <thead>
          <tr>
            <th>ID</th>
            <th>Project</th>
            <th>Employee</th>
            <th style={{ width: 170 }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {items.map((row) => (
            <tr key={row.projectManagerId}>
              <td>{row.projectManagerId}</td>
              <td>{projectName(row.projectId)}</td>
              <td>{employeeName(row.employeeId)}</td>
              <td>
                <Stack direction="horizontal" gap={2}>
                  <Button size="sm" variant="outline-primary" onClick={() => openEdit(row)}>Edit</Button>
                  <Button size="sm" variant="outline-danger" onClick={() => onDelete(row.projectManagerId)}>Delete</Button>
                </Stack>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Form onSubmit={onSubmit}>
          <Modal.Header closeButton>
            <Modal.Title>{editingId ? `Edit Assignment #${editingId}` : "Assign Manager"}</Modal.Title>
          </Modal.Header>
          <Modal.Body className="d-flex flex-column gap-3">
            <Form.Group>
              <Form.Label>Project</Form.Label>
              <Form.Select required value={form.projectId} onChange={(e) => setForm({ ...form, projectId: e.target.value })}>
                <option value="">Select project</option>
                {projects.map((p) => (
                  <option key={p.projectId} value={p.projectId}>{p.projectName}</option>
                ))}
              </Form.Select>
            </Form.Group>
            <Form.Group>
              <Form.Label>Employee</Form.Label>
              <Form.Select required value={form.employeeId} onChange={(e) => setForm({ ...form, employeeId: e.target.value })}>
                <option value="">Select employee</option>
                {employees.map((e) => (
                  <option key={e.employeeId} value={e.employeeId}>{e.fullName}</option>
                ))}
              </Form.Select>
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button type="submit">Save</Button>
          </Modal.Footer>
        </Form>
      </Modal>
      <AppFooter/>
    </>
  );
}