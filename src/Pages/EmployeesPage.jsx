import { useEffect, useState } from "react";
import { Alert, Button, Container, Form, Modal, Stack, Table } from "react-bootstrap";
import { api } from "../Api/Client.jsx";
import AppFooter from "../Components/AppFooter.jsx";
import AppNavbar from "../Components/AppNavbar.jsx";

const employeesApi = api("Employees");
const emptyForm = { employeeId: 0, fullName: "", email: "", password: "", title: "" };

export default function EmployeesPage() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState("");
  const [lookupId, setLookupId] = useState("");
  const [lookedUp, setLookedUp] = useState(null);

  const load = async () => {
    try {
      setError("");
      const data = await employeesApi.getAll();
      setItems(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e.message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEdit = (row) => {
    setEditingId(row.employeeId);
    setForm({
      employeeId: row.employeeId,
      fullName: row.fullName ?? "",
      email: row.email ?? "",
      password: "",
      title: row.title ?? "",
    });
    setShowModal(true);
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    try {
      setError("");
      if (editingId) {
        await employeesApi.update(editingId, {
          employeeId: editingId,
          fullName: form.fullName,
          email: form.email,
          title: form.title || null,
        });
      } else {
        await employeesApi.create({
          fullName: form.fullName,
          email: form.email,
          password: form.password,
          title: form.title || null,
        });
      }
      setShowModal(false);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const onDelete = async (id) => {
    try {
      setError("");
      await employeesApi.remove(id);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const onLookup = async (e) => {
    e.preventDefault();
    if (!lookupId) return;
    try {
      setError("");
      setLookedUp(await employeesApi.getById(lookupId));
    } catch (err) {
      setLookedUp(null);
      setError(err.message);
    }
  };

  return (
    <>
    <AppNavbar/>
    <Container fluid="xl" className="flex-grow-1 pb-5">
        <Stack direction="horizontal" className="justify-content-between mb-3">
        <h2 className="m-0">Employees</h2>
        <Button onClick={openCreate}>Add Employee</Button>
      </Stack>

      {error && <Alert variant="danger" dismissible onClose={() => setError("")}>{error}</Alert>}

      <Form onSubmit={onLookup} className="d-flex gap-2 mb-3" style={{ maxWidth: 360 }}>
        <Form.Control
          type="number"
          placeholder="GET by ID"
          value={lookupId}
          onChange={(e) => setLookupId(e.target.value)}
        />
        <Button type="submit" variant="outline-secondary">Fetch</Button>
      </Form>

      {lookedUp && (
        <Alert variant="info" dismissible onClose={() => setLookedUp(null)}>
          #{lookedUp.employeeId} — <strong>{lookedUp.fullName}</strong> ({lookedUp.email}) · {lookedUp.title}
        </Alert>
      )}

      <Table striped bordered hover responsive>
        <thead>
          <tr>
            <th>ID</th>
            <th>Full Name</th>
            <th>Email</th>
            <th>Title</th>
            <th style={{ width: 170 }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {items.map((row) => (
            <tr key={row.employeeId}>
              <td>{row.employeeId}</td>
              <td>{row.fullName}</td>
              <td>{row.email}</td>
              <td>{row.title}</td>
              <td>
                <Stack direction="horizontal" gap={2}>
                  <Button size="sm" variant="outline-primary" onClick={() => openEdit(row)}>Edit</Button>
                  <Button size="sm" variant="outline-danger" onClick={() => onDelete(row.employeeId)}>Delete</Button>
                </Stack>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Form onSubmit={onSubmit}>
          <Modal.Header closeButton>
            <Modal.Title>{editingId ? `Edit Employee #${editingId}` : "New Employee"}</Modal.Title>
          </Modal.Header>
          <Modal.Body className="d-flex flex-column gap-3">
            <Form.Group>
              <Form.Label>Full Name</Form.Label>
              <Form.Control required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
            </Form.Group>
            <Form.Group>
              <Form.Label>Email</Form.Label>
              <Form.Control type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </Form.Group>
            {!editingId && (
              <Form.Group>
                <Form.Label>Password</Form.Label>
                <Form.Control type="password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
              </Form.Group>
            )}
            <Form.Group>
              <Form.Label>Title</Form.Label>
              <Form.Control value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button type="submit">Save</Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
    
      <AppFooter/>
    </>
  );
}