import React, { useState, useEffect, useRef } from 'react';
import { Alert, Button, Col, Container, Form, Row } from 'react-bootstrap';
import { MdEdit, MdDelete } from 'react-icons/md';
import { createRole, createSector, createTechnology, deleteRoleById, deleteSectorById, deleteTechnologyById, getAllRoles, getAllSectors, getAllTechnologies, updateRoleById, updateSectorById, updateTechnologyById } from '../../utils/api';

const Roles = () => {
    const [technologies, setTechnologies] = useState([]);
    const [technologyData, setDepartmentData] = useState({
        name: '',
        description: ''
    });
    const [technologyErrors, setDepartmentErrors] = useState({});
    const [showSuccessAlert, setShowSuccessAlert] = useState(false);
    const [showUpdateAlert, setShowUpdateAlert] = useState(false);
    const [showErrorAlert, setShowErrorAlert] = useState(false);
    const [isEditMode, setIsEditMode] = useState(false);
    const [technologyId, setDepartmentId] = useState(null);
    const [searchQuery, setSearchQuery] = useState(''); // State for search query

    const formRef = useRef(null);

    useEffect(() => {
        fetchTechnologies();
    }, []);

    const fetchTechnologies = async () => {
        try {
            const response = await getAllRoles();
            if (response.ok) {
                const data = await response.json();
                if (Array.isArray(data)) {
                    const sortedTechnologies = data.sort((a, b) => a.name.localeCompare(b.name));
                    setTechnologies(sortedTechnologies);
                } else {
                    console.error('Expected an array but got:', data);
                    setTechnologies([]); // Set technologies to empty array if response is not an array
                }
            } else {
                console.error('Failed to fetch technologies');
            }
        } catch (error) {
            console.error('Error fetching technologies:', error);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setDepartmentData({ ...technologyData, [name]: value });
    };

    const handleSearchChange = (e) => {
        setSearchQuery(e.target.value);
    };

    const validateDepartment = () => {
        const errors = {};
        if (!technologyData.name) errors.name = 'Role is required';
        if (!technologyData.description) errors.description = 'Role description is required';
        return errors;
    };

    const handleSubmit = async (e) => {
        console.log("Entered")
        e.preventDefault();
        const errors = validateDepartment();

        if (Object.keys(errors).length > 0) {
            setDepartmentErrors(errors);
            return;
        }

        setDepartmentErrors({});
        try {
            let response;
            if (isEditMode) {
                response = await updateRoleById(technologyId, technologyData);
            } else {
                response = await createRole(technologyData);
            }

            const responseData = await response.json();

            if (response.ok) {

                if (isEditMode) {
                    setShowUpdateAlert(true);
                    setShowSuccessAlert(false);
                } else {
                    setShowUpdateAlert(false);
                    setShowSuccessAlert(true);
                }

                setDepartmentData({
                    name: '',
                    description: ''
                });
                setDepartmentId(null);
                fetchTechnologies(); // Fetch technologies again to update the list after adding/updating a name
                setIsEditMode(false);
            } else {
                console.error('Error:', responseData);
                setShowErrorAlert(true);
                setDepartmentErrors({ server: responseData.message });
            }
        } catch (err) {
            console.error('Error in try block:', err);
            setShowErrorAlert(true);
            setDepartmentErrors({ server: `An error occurred. Please try again. ${err.message}` });
        }
    };

    const handleEdit = (name) => {
        setDepartmentData({
            name: name.name,
            description: name.description
        });
        setIsEditMode(true);
        setDepartmentId(name._id);
        window.scrollTo({ top: 0, behavior: 'smooth' }); // Scroll to the top of the page
    };

    const handleDelete = async (name) => {
        try {
            const response = await deleteRoleById(name._id);
            if (response.ok) {
                alert("Role Deleted Successfully");
                fetchTechnologies();
            } else {
                console.error('Failed to delete name');
            }
        } catch (error) {
            console.error('Error deleting name:', error);
        }
    };

    // Filtered technologies based on search query
    const filteredTechnologies = technologies.filter((name) =>
        name.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div>
            <Container className="container-1" ref={formRef}>
                <div className="form form-2">
                    <h2 className="text-center mb-4">{isEditMode ? 'Edit Role' : 'Add Role'}</h2>
                    {showSuccessAlert && (
                        <Alert variant="success" onClose={() => setShowSuccessAlert(false)} dismissible>
                            Role added successfully!
                        </Alert>
                    )}
                    {showUpdateAlert && (
                        <Alert variant="success" onClose={() => setShowUpdateAlert(false)} dismissible>
                            Role updated successfully!
                        </Alert>
                    )}
                    {showErrorAlert && (
                        <Alert variant="danger" onClose={() => setShowErrorAlert(false)} dismissible>
                            Failed to {isEditMode ? 'update' : 'add'} course. {technologyErrors.server}
                        </Alert>
                    )}

                    <Form onSubmit={handleSubmit}>
                        <Row>
                            <Col xs={12} sm={6}>
                                <Form.Group controlId="name" className="pb-4">
                                    <Form.Control
                                        className="large-input text-center"
                                        type="text"
                                        name="name"
                                        value={technologyData.name}
                                        onChange={handleChange}
                                        isInvalid={!!technologyErrors.name}
                                        placeholder="Role"
                                    />
                                    <Form.Control.Feedback type="invalid">
                                        {technologyErrors.name}
                                    </Form.Control.Feedback>
                                </Form.Group>
                            </Col>
                            <Col xs={12} sm={6}>
                                <Form.Group controlId="description" className="pb-4">
                                    <Form.Control
                                        className="large-input text-center"
                                        type="text"
                                        name="description"
                                        value={technologyData.description}
                                        onChange={handleChange}
                                        isInvalid={!!technologyErrors.description}
                                        placeholder="Description"
                                    />
                                    <Form.Control.Feedback type="invalid">
                                        {technologyErrors.description}
                                    </Form.Control.Feedback>
                                </Form.Group>
                            </Col>
                        </Row>
                        <Button variant="primary" type="submit" className="mt-2 signup-button">
                            {isEditMode ? 'Update' : 'Add'}
                        </Button>
                    </Form>
                </div>
            </Container>

            <Container className="container-1">
                <div className="list-container scrollable-list">
                    <Row>
                        <Col xs={12} sm={8}>
                            <h2 className="mb-4">List of Role</h2>
                        </Col>
                        <Col xs={12} sm={4}>
                            <Form.Group controlId="search" >
                                <Form.Control
                                    type="text"
                                    placeholder="Search by Role"
                                    value={searchQuery}
                                    onChange={handleSearchChange}
                                />
                            </Form.Group>
                        </Col>
                    </Row>

                    <Row className="table-header pb-2 pt-2 GuestHeader">
                        <Col xs={12} sm={1} className="text-center">
                            Sl. No.
                        </Col>
                        <Col xs={12} sm={4} className="text-center">
                            Role Name
                        </Col>
                        <Col xs={12} sm={5} className="text-center">
                            Description
                        </Col>
                        <Col xs={12} sm={2} className="text-center">
                            Actions
                        </Col>
                    </Row>

                    {filteredTechnologies.map((name, index) => (
                        <Row key={index} className="table-row" onMouseEnter={(e) => e.currentTarget.classList.add('hovered')} onMouseLeave={(e) => e.currentTarget.classList.remove('hovered')}>
                            <Col xs={12} sm={1} className="text-center">
                                {index + 1}
                            </Col>
                            <Col xs={12} sm={4} className="text-center">
                                {name.name}
                            </Col>
                            <Col xs={12} sm={5} className="text-center">
                                {name.description}
                            </Col>
                            <Col xs={6} sm={1} className="text-center">
                                <Button variant="primary" type="button" className="mt-2 signup-button" onClick={() => handleEdit(name)}>
                                    <MdEdit />
                                </Button>
                            </Col>
                            <Col xs={6} sm={1} className="text-center">
                                <Button variant="primary" type="button" className="mt-2 signup-button" onClick={() => handleDelete(name)}>
                                    <MdDelete />
                                </Button>
                            </Col>
                        </Row>
                    ))}
                </div>
            </Container>
        </div>
    );
};

export default Roles;
