import { Badge, Button, Container, Nav, Navbar, Stack } from "react-bootstrap";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/authContext.jsx";
import logoratekr from "../assets/Images/RatekrLogo.png";

const NAV_ITEMS = [
  { label: "Projects", href: "/projects" },
  { label: "Employees", href: "/employees" },
  { label: "Project Managers", href: "/project-managers" },
  { label: "Project Members", href: "/project-members" },
];

export default function AppNavbar() {
  const { token, user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  if (!token) return null;

  const displayName = user?.fullName || user?.email || "Signed in";
  const initial = displayName.charAt(0).toUpperCase();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <Navbar
      expand="lg"
      variant="dark"
      sticky="top"
      className="mb-4 py-2 rounded-0 shadow-sm"
      style={{
        width: "100vw",
        marginLeft: "calc(50% - 50vw)",
        backgroundColor: "#0f172a",
        borderBottom: "1px solid rgba(255, 255, 255, 0.1)",
      }}
    >
      <Container fluid="xl">
        <a
          href="/projects"
          className="navbar-brand d-flex align-items-center text-decoration-none me-4 flex-shrink-0"
        >
          <div
            className="rounded-3 overflow-hidden d-flex align-items-center justify-content-center"
            style={{ width: 128, height: 42 }}
          >
            <img
              src={logoratekr}
              alt="RateKr"
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                transform: "scale(1.35)",
              }}
            />
          </div>
        </a>

        <Navbar.Toggle aria-controls="ratekr-nav" className="border-0" />

        <Navbar.Collapse id="ratekr-nav">
          <Nav className="me-auto gap-1 my-2 my-lg-0">
            {NAV_ITEMS.map((item) => {
              const isActive = pathname === item.href;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  className={`text-decoration-none px-3 py-2 rounded-2 small fw-medium ${
                    isActive
                      ? "bg-primary text-white"
                      : "text-light opacity-75"
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </Nav>

          <Stack
            direction="horizontal"
            gap={3}
            className="align-items-center pt-2 pt-lg-0"
          >
            <div className="d-flex align-items-center gap-2">
              <Badge
                pill
                bg="light"
                text="dark"
                className="d-inline-flex align-items-center justify-content-center fw-bold"
                style={{ width: 30, height: 30, fontSize: "0.85rem" }}
              >
                {initial}
              </Badge>
              <span className="text-light small fw-medium">{displayName}</span>
            </div>

            <Button
              variant="outline-light"
              size="sm"
              className="rounded-pill px-3"
              onClick={handleLogout}
            >
              Logout
            </Button>
          </Stack>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}