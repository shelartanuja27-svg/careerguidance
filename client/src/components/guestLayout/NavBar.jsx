import React from 'react'
import { NavLink } from 'react-router-dom'
import { Navbar, Container, Nav, NavDropdown, Col, Button, Dropdown } from 'react-bootstrap'
import { useNavigate } from 'react-router-dom';
import { useUserData } from '../../utils/Cookies';
import { MdLogout } from 'react-icons/md';
import Cookies from 'js-cookie';
import { CgProfile } from 'react-icons/cg';
import logo from '../../utils/KSRTC.avif'
import { FaUserEdit } from 'react-icons/fa';
import { PiPasswordLight } from 'react-icons/pi';

const NavBar = () => {
    const { user: userData } = useUserData();
    const history = useNavigate();

    const navigate = useNavigate();

    const handleSelect = (eventKey) => {
        switch (eventKey) {
            case 'edit-profile':
                navigate('/edit-profile');
                break;
            case 'change-password':
                navigate('/changePassword');
                break;
            case 'logout':
                // Clear cookies
                Cookies.remove('userData');
                // Clear session storage
                sessionStorage.clear();
                // Clear local storage if needed
                localStorage.clear();
                // Navigate to login and replace history
                navigate('/', { replace: true });
                // Use window.location.replace to ensure no back navigation
                window.location.replace('/');
                break;
            default:
                break;
        }
    };

    return (
        <div>
            <Navbar collapseOnSelect expand="lg" variant="light">
                <Container>
                    <Navbar.Brand href="/home">
                        <img
                            src={logo}
                            height="30"
                            className="d-inline-block align-top"
                            alt="Logo"
                        /> Career Guidance</Navbar.Brand>
                    <Navbar.Toggle aria-controls="responsive-navbar-nav" />
                    <Navbar.Collapse id="responsive-navbar-nav">
                        <Nav className="me-auto">
                            <Nav.Link as={NavLink} to="/home">Home</Nav.Link>
                            <Nav.Link as={NavLink} to="/about">About</Nav.Link>
                            <Nav.Link as={NavLink} to="/contact">Contact</Nav.Link>
                            <NavDropdown title="Register" id="collasible-nav-dropdown">
                                <NavDropdown.Item as={NavLink} to="/guestLayout/user">User Register</NavDropdown.Item>
                                <NavDropdown.Item as={NavLink} to="/guestLayout/techExpert">Expert Register</NavDropdown.Item>
                            </NavDropdown>

                            <NavDropdown title="Login" id="collasible-nav-dropdown">
                                <NavDropdown.Item as={NavLink} to="/guestLayout/UserLogin">User Login</NavDropdown.Item>
                                <NavDropdown.Item as={NavLink} to="/guestLayout/adminlogin">Admin Login</NavDropdown.Item>
                                <NavDropdown.Item as={NavLink} to="/guestLayout/techExpertLogin">Expert Login</NavDropdown.Item>
                            </NavDropdown>
                            <Nav.Link as={NavLink} to="/codeStack">Careers</Nav.Link>

                        </Nav>
                    </Navbar.Collapse>

                    {userData._id &&
                        <Dropdown onSelect={handleSelect}>
                            <Dropdown.Toggle variant=''>
                                {userData.firstName} {userData.lastName} <CgProfile />
                            </Dropdown.Toggle>

                            <Dropdown.Menu variant=''>
                                <Dropdown.Item eventKey="edit-profile">
                                    Edit Profile <FaUserEdit />
                                </Dropdown.Item>
                                <Dropdown.Item eventKey="change-password">
                                    Change Password <PiPasswordLight />
                                </Dropdown.Item>
                                <Dropdown.Item eventKey="logout">
                                    Logout <MdLogout />
                                </Dropdown.Item>
                            </Dropdown.Menu>
                        </Dropdown>
                    }

                </Container>
            </Navbar >

        </div >
    )
}

export default NavBar
