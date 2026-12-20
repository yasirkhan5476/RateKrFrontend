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

export default function SignupPage() {
  const { signup } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [title, setTitle] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      await signup({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
        title: title.trim() || null,
      });
      navigate("/projects", { replace: true });
    } catch (err) {
      setError(err.message || "Sign up failed.");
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
                  <p className="text-muted small mb-0">Create your employee account</p>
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
                  <Form.Group controlId="signupFullName">
                    <Form.Label className="small fw-semibold">Full Name</Form.Label>
                    <Form.Control
                      required
                      placeholder="Ali Raza"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      autoComplete="name"
                    />
                  </Form.Group>

                  <Form.Group controlId="signupTitle">
                    <Form.Label className="small fw-semibold">
                      Title <span className="text-muted fw-normal">(Optional)</span>
                    </Form.Label>
                    <Form.Control
                      placeholder="Developer"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                    />
                  </Form.Group>

                  <Form.Group controlId="signupEmail">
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

                  <Form.Group controlId="signupPassword">
                    <Form.Label className="small fw-semibold">Password</Form.Label>
                    <InputGroup>
                      <Form.Control
                        type={showPassword ? "text" : "password"}
                        required
                        minLength={6}
                        placeholder="Create a password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        autoComplete="new-password"
                      />
                      <PasswordToggleButton
                        visible={showPassword}
                        onToggle={() => setShowPassword((prev) => !prev)}
                      />
                    </InputGroup>
                  </Form.Group>

                  <Form.Group controlId="signupConfirmPassword">
                    <Form.Label className="small fw-semibold">Confirm Password</Form.Label>
                    <InputGroup>
                      <Form.Control
                        type={showConfirmPassword ? "text" : "password"}
                        required
                        placeholder="Re-enter password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        autoComplete="new-password"
                      />
                      <PasswordToggleButton
                        visible={showConfirmPassword}
                        onToggle={() => setShowConfirmPassword((prev) => !prev)}
                      />
                    </InputGroup>
                  </Form.Group>

                  <Button type="submit" disabled={submitting} className="w-100 mt-1">
                    {submitting ? (
                      <>
                        <Spinner size="sm" className="me-2" />
                        Creating account...
                      </>
                    ) : (
                      "Sign Up"
                    )}
                  </Button>
                </Form>

                <div className="text-center mt-4 small text-muted">
                  Already have an account? <Link to="/login">Login</Link>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
}