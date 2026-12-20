import { Col, Container, Row } from "react-bootstrap";
import { useAuth } from "../auth/authContext.jsx";

const FOOTER_LINKS = [
  { label: "Projects", href: "/projects" },
  { label: "Employees", href: "/employees" },
  { label: "Project Managers", href: "/project-managers" },
  { label: "Project Members", href: "/project-members" },
];

export default function AppFooter() {
  const { token } = useAuth();

  if (!token) return null;

  return (
    <footer
      className="mt-5 py-3 text-light"
      style={{
        width: "100vw",
        marginLeft: "calc(50% - 50vw)",
        backgroundColor: "#0f172a",
        borderTop: "1px solid rgba(255, 255, 255, 0.1)",
      }}
    >
      <Container fluid="xl">
        <Row className="align-items-center gy-2">
          <Col xs={12} md={4} className="text-center text-md-start">
            <a
              href="/projects"
              className="d-inline-flex align-items-center gap-2 fw-bold text-decoration-none text-white"
            >
              <span
                className="d-inline-flex align-items-center justify-content-center rounded-2 bg-primary text-white fw-bold"
                style={{ width: 26, height: 26, fontSize: "0.8rem" }}
              >
                R
              </span>
              <span>RateKr</span>
            </a>
            <span className="ms-2 small text-light opacity-50">
              Project Management
            </span>
          </Col>

          <Col xs={12} md={5} className="text-center">
            <div className="d-flex flex-wrap justify-content-center gap-3">
              {FOOTER_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="text-light opacity-75 text-decoration-none small"
                >
                  {item.label}
                </a>
              ))}
            </div>
          </Col>

          <Col
            xs={12}
            md={3}
            className="text-center text-md-end small text-light opacity-50"
          >
            &copy; {new Date().getFullYear()} RateKr
          </Col>
        </Row>
      </Container>
    </footer>
  );
}