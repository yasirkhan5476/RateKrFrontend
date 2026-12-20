import { useState } from "react";
import {
  Alert,
  Button,
  Card,
  Col,
  Container,
  Form,
  InputGroup,
  Row,
  Spinner,
} from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/authContext.jsx";
import PasswordToggleButton from "../Components/PasswordToggleButton.jsx";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await login(email.trim(), password);
      navigate("/projects", { replace: true });
    } catch (err) {
      setError(err.message || "Login failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-light min-vh-100 d-flex align-items-center py-5">
      <Container>
        <Row className="justify-content-center">
          <Col xs={12} sm={10} md={7} lg={5} xl={4}>
            <Card className="border-0 shadow-sm">
              <Card.Body className="p-4 p-sm-5">
                <div className="text-center mb-4">
                  <h2 className="fw-bold mb-1">RateKr</h2>
                  <p className="text-muted small mb-0">Project Management</p>
                </div>

                {error && (
                  <Alert
                    variant="danger"
                    dismissible
                    onClose={() => setError("")}
                    className="py-2 small"
                  >
                    {error}
                  </Alert>
                )}

                <Form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
                  <Form.Group controlId="loginEmail">
                    <Form.Label className="small fw-semibold">Email</Form.Label>
                    <Form.Control
                      type="email"
                      required
                      placeholder="ali@ratekr.local"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      autoComplete="email"
                    />
                  </Form.Group>

                  <Form.Group controlId="loginPassword">
                    <Form.Label className="small fw-semibold">Password</Form.Label>
                    <InputGroup>
                      <Form.Control
                        type={showPassword ? "text" : "password"}
                        required
                        placeholder="Enter password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        autoComplete="current-password"
                      />
                      <PasswordToggleButton
                        visible={showPassword}
                        onToggle={() => setShowPassword((p) => !p)}
                      />
                    </InputGroup>
                  </Form.Group>

                  <div className="text-end">
                    <Link to="/forgotpassword" className="small text-decoration-none">
                      Forgot password?
                    </Link>
                  </div>

                  <Button type="submit" disabled={submitting} className="w-100 mt-1">
                    {submitting ? (
                      <>
                        <Spinner size="sm" className="me-2" />
                        Signing in...
                      </>
                    ) : (
                      "Login"
                    )}
                  </Button>
                </Form>

                <div className="text-center mt-4 small text-muted">
                  Don&apos;t have an account?{" "}
                  <Link to="/signup" className="text-decoration-none fw-semibold">
                    Sign Up
                  </Link>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
}