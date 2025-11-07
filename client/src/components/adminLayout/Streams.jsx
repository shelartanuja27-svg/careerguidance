import React, { useState, useEffect, useRef } from 'react';
import { Alert, Button, Col, Container, Form, Row } from 'react-bootstrap';
import { MdEdit, MdDelete } from 'react-icons/md';
import { createErrorType, deleteErrorTypeById, getAllErrorTypes, getAllTechnologies, updateErrorTypeById } from '../../utils/api';

const Streams = () => {
    const [errorTypes, setErrorTypes] = useState([]);
    const [errorTypeData, setErrorTypeData] = useState({
        course: '',
        stream: '',
        description: ''
    });
    const [errorTypeErrors, setErrorTypeErrors] = useState({});
    const [showSuccessAlert, setShowSuccessAlert] = useState(false);
    const [showUpdateAlert, setShowUpdateAlert] = useState(false);
    const [showErrorAlert, setShowErrorAlert] = useState(false);
    const [isEditMode, setIsEditMode] = useState(false);
    const [errorTypeId, setErrorTypeId] = useState(null);
    const [searchQuery, setSearchQuery] = useState(''); // State for search query
    const [departments, setDepartments] = useState([]);

    const formRef = useRef(null);

    useEffect(() => {
        fetchErrorTypes();
        fetchTechnologies();
    }, []);

    const fetchErrorTypes = async () => {
        try {
            const response = await getAllErrorTypes();
            if (response.ok) {
                const data = await response.json();
                if (Array.isArray(data)) {
                    const sortedErrorTypes = data.sort((a, b) => a.stream.localeCompare(b.stream));
                    setErrorTypes(sortedErrorTypes);
                } else {
                    console.error('Expected an array but got:', data);
                    setErrorTypes([]); // Set errorTypes to empty array if response is not an array
                }
            } else {
                console.error('Failed to fetch errorTypes');
            }
        } catch (error) {
            console.error('Error fetching errorTypes:', error);
        }
    };


    const fetchTechnologies = async () => {
        try {
            const response = await getAllTechnologies();
            if (response.ok) {
                const data = await response.json();
                if (Array.isArray(data)) {
                    const sortedTechnologies = data.sort((a, b) => a.name.localeCompare(b.name));
                    setDepartments(sortedTechnologies);
                } else {
                    console.error('Expected an array but got:', data);
                    setDepartments([]); // Set courses to empty array if response is not an array
                }
            } else {
                console.error('Failed to fetch courses');
            }
        } catch (error) {
            console.error('Error fetching courses:', error);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setErrorTypeData({ ...errorTypeData, [name]: value });
    };

    const handleSearchChange = (e) => {
        setSearchQuery(e.target.value);
    };

    const validateErrorType = () => {
        const errors = {};
        if (!errorTypeData.course) errors.course = 'Course is required';
        if (!errorTypeData.stream) errors.stream = 'Stream is required';
        if (!errorTypeData.description) errors.description = 'description is required';
        return errors;
    };

    const handleSubmit = async (e) => {
        console.log("Entered")
        e.preventDefault();
        const errors = validateErrorType();

        if (Object.keys(errors).length > 0) {
            setErrorTypeErrors(errors);
            return;
        }

        setErrorTypeErrors({});
        try {
            let response;
            if (isEditMode) {
                response = await updateErrorTypeById(errorTypeId, errorTypeData);
            } else {
                response = await createErrorType(errorTypeData);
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

                setErrorTypeData({
                    course: '',
                    stream: '',
                    description: ''
                });
                setErrorTypeId(null);
                fetchErrorTypes(); // Fetch errorTypes again to update the list after adding/updating a stream
                setIsEditMode(false);
            } else {
                console.error('Error:', responseData);
                setShowErrorAlert(true);
                setErrorTypeErrors({ server: responseData.message });
            }
        } catch (err) {
            console.error('Error in try block:', err);
            setShowErrorAlert(true);
            setErrorTypeErrors({ server: `An error occurred. Please try again. ${err.message}` });
        }
    };

    const handleEdit = (stream) => {
        console.log(stream)
        setErrorTypeData({
            course: stream.course,
            stream: stream.stream,
            description: stream.description
        });
        setIsEditMode(true);
        setErrorTypeId(stream._id);
        window.scrollTo({ top: 0, behavior: 'smooth' }); // Scroll to the top of the page
    };

    const handleDelete = async (stream) => {
        try {
            const response = await deleteErrorTypeById(stream._id);
            if (response.ok) {
                alert("Stream Deleted Successfully");
                fetchErrorTypes();
            } else {
                console.error('Failed to delete stream');
            }
        } catch (error) {
            console.error('Error deleting stream:', error);
        }
    };

    // Filtered errorTypes based on search query
    const filteredErrorTypes = errorTypes.filter((stream) =>
        stream.stream.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const getDepartmentName = (id) => {
        const course = departments.find(dep => dep._id === id);
        return course ? course.name : 'Unknown Course';
    };

    return (
        <div>
            <Container className="container-1" ref={formRef}>
                <div className="form form-2">
                    <h2 className="text-center mb-4">{isEditMode ? 'Edit Stream' : 'Add Stream'}</h2>
                    {showSuccessAlert && (
                        <Alert variant="success" onClose={() => setShowSuccessAlert(false)} dismissible>
                            Stream added successfully!
                        </Alert>
                    )}
                    {showUpdateAlert && (
                        <Alert variant="success" onClose={() => setShowUpdateAlert(false)} dismissible>
                            Stream updated successfully!
                        </Alert>
                    )}
                    {showErrorAlert && (
                        <Alert variant="danger" onClose={() => setShowErrorAlert(false)} dismissible>
                            Failed to {isEditMode ? 'update' : 'add'} Stream. {errorTypeErrors.server}
                        </Alert>
                    )}

                    <Form onSubmit={handleSubmit}>
                        <Row>
                            <Col sm={6}>
                                <Form.Group controlId="stream" className="pb-4">
                                    <Form.Control
                                        className="large-input"
                                        as="select"
                                        name="course"
                                        value={errorTypeData.course}
                                        onChange={handleChange}
                                        minLength="3"
                                        isInvalid={!!errorTypeErrors.course}
                                        placeholder="Stream"
                                    >

                                        <option value={""}>Select Course</option>
                                        {departments.map((dep) => (
                                            <option key={dep._id} value={dep._id}>
                                                {dep.name}
                                            </option>
                                        ))}
                                    </Form.Control>
                                    <Form.Control.Feedback type="invalid">
                                        {errorTypeErrors.course}
                                    </Form.Control.Feedback>
                                </Form.Group>
                            </Col>
                            <Col xs={12} sm={6}>
                                <Form.Group controlId="stream" className="pb-4">
                                    <Form.Control
                                        className="large-input text-center"
                                        type="text"
                                        name="stream"
                                        value={errorTypeData.stream}
                                        onChange={handleChange}
                                        minLength="3"
                                        isInvalid={!!errorTypeErrors.stream}
                                        placeholder="Stream"
                                    />
                                    <Form.Control.Feedback type="invalid">
                                        {errorTypeErrors.stream}
                                    </Form.Control.Feedback>
                                </Form.Group>
                            </Col>
                        </Row>
                        <Form.Group controlId="description" className="pb-4">
                            <Form.Control
                                className="large-input text-center"
                                type="text"
                                name="description"
                                value={errorTypeData.description}
                                onChange={handleChange}
                                isInvalid={!!errorTypeErrors.description}
                                placeholder="Description"
                            />
                            <Form.Control.Feedback type="invalid">
                                {errorTypeErrors.description}
                            </Form.Control.Feedback>
                        </Form.Group>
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
                            <h2 className="mb-4">List of Sub Departments</h2>
                        </Col>
                        <Col xs={12} sm={4}>
                            <Form.Group controlId="search" >
                                <Form.Control
                                    type="text"
                                    placeholder="Search by Stream"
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
                        <Col sm={3}>
                            Course
                        </Col>
                        <Col xs={12} sm={3} className="text-center">
                            Stream
                        </Col>
                        <Col xs={12} sm={3} className="text-center">
                            Description
                        </Col>
                        <Col xs={12} sm={2} className="text-center">
                            Actions
                        </Col>
                    </Row>

                    {filteredErrorTypes.map((stream, index) => (
                        <Row key={index} className="table-row" onMouseEnter={(e) => e.currentTarget.classList.add('hovered')} onMouseLeave={(e) => e.currentTarget.classList.remove('hovered')}>
                            <Col xs={12} sm={1} className="text-center">
                                {index + 1}
                            </Col>
                            <Col xs={12} sm={3} className="text-center">
                                {getDepartmentName(stream.course)}
                            </Col>
                            <Col xs={12} sm={3} className="text-center">
                                {stream.stream}
                            </Col>
                            <Col xs={12} sm={3} className="text-center">
                                {stream.description}
                            </Col>
                            <Col xs={6} sm={1} className="text-center">
                                <Button variant="primary" type="button" className="mt-2 signup-button" onClick={() => handleEdit(stream)}>
                                    <MdEdit />
                                </Button>
                            </Col>
                            <Col xs={6} sm={1} className="text-center">
                                <Button variant="primary" type="button" className="mt-2 signup-button" onClick={() => handleDelete(stream)}>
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

export default Streams;
