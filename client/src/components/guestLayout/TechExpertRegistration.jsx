import React, { useEffect, useState } from 'react';
import { Form, Button, Col, Container, Row, Alert } from 'react-bootstrap';
import { signUp, techExpertRegister, getAllTechnologies, getAllErrorTypes } from '../../utils/api';

const TechExpertRegistration = () => {
    const [signupData, setSignupData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        address: '',
        gender: '',
        password: '',
        confirmPassword: '',
        dateOfBirth: '',
        qualification: '',
        experience: '',
        course: { id: '', name: '' },
        stream: { id: '', name: '' }
    });


    const [signupErrors, setSignupErrors] = useState({});
    const [showSuccessAlert, setShowSuccessAlert] = useState(false);
    const [showErrorAlert, setShowErrorAlert] = useState(false);
    const [departments, setDepartments] = useState([]);
    const [subDepartments, setSubDepartments] = useState([]);
    const [filteredSubDepartments, setFilteredSubDepartments] = useState([]);
    const [selectedDepartment, setSelectedDepartment] = useState('');

    useEffect(() => {
        fetchDepartments();
        fetchSubDepartments();
    }, []);

    useEffect(() => {
        console.log(selectedDepartment)
        if (selectedDepartment) {
            setFilteredSubDepartments(subDepartments.filter(sd => sd.course === selectedDepartment));
        } else {
            setFilteredSubDepartments([]);
        }
    }, [selectedDepartment, subDepartments]);

    const fetchDepartments = async () => {
        try {
            const response = await getAllTechnologies();
            if (response.ok) {
                const data = await response.json();
                if (Array.isArray(data)) {
                    const sortedTechnologies = data.sort((a, b) => a.name.localeCompare(b.name));
                    setDepartments(sortedTechnologies);
                } else {
                    console.error('Expected an array but got:', data);
                    setDepartments([]); // Set technologies to empty array if response is not an array
                }
            } else {
                console.error('Failed to fetch technologies');
            }
        } catch (error) {
            console.error('Error fetching technologies:', error);
        }
    };

    const fetchSubDepartments = async () => {
        try {
            const response = await getAllErrorTypes();
            if (response.ok) {
                const data = await response.json();
                if (Array.isArray(data)) {
                    const sortedErrorTypes = data.sort((a, b) => a.stream.localeCompare(b.stream));
                    setSubDepartments(sortedErrorTypes);
                } else {
                    console.error('Expected an array but got:', data);
                    setSubDepartments([]); // Set errorTypes to empty array if response is not an array
                }
            } else {
                console.error('Failed to fetch errorTypes');
            }
        } catch (error) {
            console.error('Error fetching errorTypes:', error);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;

        // Helper function to handle fields with ID and name
        const handleFieldChange = (name, value, list) => {
            const selectedItem = list.find(item => item._id === value);
            return {
                id: value,
                name: selectedItem ? selectedItem.name || selectedItem.stream : ''
            };
        };

        // Handle different fields
        if (name === 'course') {
            setSignupData({
                ...signupData,
                [name]: handleFieldChange(name, value, departments)
            });
            setSelectedDepartment(value);
        } else if (name === 'stream') {
            setSignupData({
                ...signupData,
                [name]: handleFieldChange(name, value, filteredSubDepartments)
            });
        } else {
            setSignupData({
                ...signupData,
                [name]: value
            });
        }
    };


    const validateSignup = () => {
        const errors = {};
        if (!signupData.firstName) errors.firstName = 'First name is required';
        if (!signupData.email) errors.email = 'Email is required';
        if (!signupData.password) {
            errors.password = 'Password is required';
        } else {
            // Regular expression for password validation
            const passwordRegex = /^(?=.*[A-Z])(?=.*[!@#$%^&*]).{8,}$/;

            // Validate password length, uppercase letter, and special character
            if (!passwordRegex.test(signupData.password)) {
                errors.password = 'Password must be at least 8 characters long, include at least one uppercase letter, and one special character.';
            }
        }
        
        if (!signupData.confirmPassword) errors.confirmPassword = 'Enter Confirm Password';
        if (signupData.password !== signupData.confirmPassword) {
            errors.confirmPassword = 'Entered password and confirm password do not match';
        }
        return errors;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const errors = validateSignup();

        if (Object.keys(errors).length > 0) {
            setSignupErrors(errors);
            return;
        }

        setSignupErrors({});
        try {
            const response = await techExpertRegister(signupData);
            if (response.ok) {
                setShowSuccessAlert(true);
                setSignupData({
                    firstName: '',
                    lastName: '',
                    email: '',
                    address: '',
                    gender: '',
                    password: '',
                    confirmPassword: '',
                    dateOfBirth: '',
                    qualification: '',
                    experience: '',
                    course: { id: '', name: '' },
                    stream: { id: '', name: '' }
                });
                setSelectedDepartment('');
                setFilteredSubDepartments([]);
            } else {
                setShowErrorAlert(true);
                const errorData = await response.json();
                setSignupErrors({ server: errorData.message });
            }
        } catch (err) {
            setShowErrorAlert(true);
            setSignupErrors({ server: `An error occurred. Please try again. ${err.message}` });
        }
    };

    return (
        <Container className="container-2">
            <div className="form form-2">
                <h2 className="text-center mb-4">Expert Sign Up</h2>
                {showSuccessAlert && (
                    <Alert variant="success" onClose={() => setShowSuccessAlert(false)} dismissible>
                        Sign-up successful!
                    </Alert>
                )}
                {showErrorAlert && (
                    <Alert variant="danger" onClose={() => setShowErrorAlert(false)} dismissible>
                        {signupErrors.server}
                    </Alert>
                )}
                <Form onSubmit={handleSubmit}>
                    <Row>
                        <Col xs={12} sm={6}>
                            <Form.Group controlId="firstName" className="pb-4">
                                <Form.Control
                                    className="large-input"
                                    type="text"
                                    name="firstName"
                                    value={signupData.firstName}
                                    onChange={handleChange}
                                    minLength="3"
                                    isInvalid={!!signupErrors.firstName}
                                    placeholder="First Name"
                                />
                                <Form.Control.Feedback type="invalid">
                                    {signupErrors.firstName}
                                </Form.Control.Feedback>
                            </Form.Group>
                        </Col>
                        <Col xs={12} sm={6}>
                            <Form.Group controlId="lastName" className='pb-4'>
                                <Form.Control
                                    className="large-input"
                                    type="text"
                                    name="lastName"
                                    value={signupData.lastName}
                                    onChange={handleChange}
                                    isInvalid={!!signupErrors.lastName}
                                    placeholder="Last Name"
                                />
                                <Form.Control.Feedback type="invalid">
                                    {signupErrors.lastName}
                                </Form.Control.Feedback>
                            </Form.Group>
                        </Col>
                    </Row>
                    <Form.Group controlId="email" className="pb-4">
                        <Form.Control
                            className="large-input"
                            type="email"
                            name='email'
                            value={signupData.email}
                            onChange={handleChange}
                            isInvalid={!!signupErrors.email}
                            placeholder="Email"
                        />
                        <Form.Control.Feedback type="invalid">
                            {signupErrors.email}
                        </Form.Control.Feedback>
                    </Form.Group>
                    <Form.Group controlId="address" className="pb-4">
                        <Form.Control
                            className="large-input"
                            type="text"
                            name="address"
                            value={signupData.address}
                            onChange={handleChange}
                            isInvalid={!!signupErrors.address}
                            placeholder="Address"
                        />
                        <Form.Control.Feedback type="invalid">
                            {signupErrors.address}
                        </Form.Control.Feedback>
                    </Form.Group>
                    <Row>
                        <Col xs={12} sm={6}>
                            <Form.Group controlId="dateOfBirth" className="pb-4">
                                <Row>
                                    <Col xs={4} className="d-flex align-items-center">
                                        <Form.Label>Birth Date</Form.Label>
                                    </Col>
                                    <Col xs={8}>
                                        <Form.Control
                                            type="date"
                                            name="dateOfBirth"
                                            value={signupData.dateOfBirth}
                                            onChange={handleChange}
                                            isInvalid={!!signupErrors.dateOfBirth}
                                            className="large-input"
                                            placeholder='Date of Birth'
                                        />
                                        <Form.Control.Feedback type="invalid">
                                            {signupErrors.dateOfBirth}
                                        </Form.Control.Feedback>
                                    </Col>
                                </Row>
                            </Form.Group>
                        </Col>
                        <Col xs={12} sm={6}>
                            <Form.Group controlId="gender" className="pb-4">
                                <Form.Control
                                    className="large-input"
                                    as="select"
                                    name="gender"
                                    value={signupData.gender}
                                    onChange={handleChange}
                                    isInvalid={!!signupErrors.gender}
                                >
                                    <option value="">Select Gender</option>
                                    <option value="Male">Male</option>
                                    <option value="Female">Female</option>
                                    <option value="Other">Other</option>
                                </Form.Control>
                                <Form.Control.Feedback type="invalid">
                                    {signupErrors.gender}
                                </Form.Control.Feedback>
                            </Form.Group>
                        </Col>
                    </Row>
                    <Row>
                        <Col xs={12} sm={6}>
                            <Form.Group controlId="course" className="pb-4">
                                <Form.Control
                                    className="large-input"
                                    as="select"
                                    name="course"
                                    value={signupData.course.id}
                                    onChange={handleChange}
                                    isInvalid={!!signupErrors.course}
                                >
                                    <option value="">Select Course</option>
                                    {departments.map(dept => (
                                        <option key={dept._id} value={dept._id}>{dept.name}</option>
                                    ))}
                                </Form.Control>
                                <Form.Control.Feedback type="invalid">
                                    {signupErrors.course}
                                </Form.Control.Feedback>
                            </Form.Group>
                        </Col>
                        <Col xs={12} sm={6}>
                            <Form.Group controlId="stream" className="pb-4">
                                <Form.Control
                                    className="large-input"
                                    as="select"
                                    name="stream"
                                    value={signupData.stream.id}
                                    onChange={handleChange}
                                    isInvalid={!!signupErrors.stream}
                                >
                                    <option value="">Select Stream</option>
                                    {filteredSubDepartments.map(subDept => (
                                        <option key={subDept._id} value={subDept._id}>{subDept.stream}</option>
                                    ))}
                                </Form.Control>
                                <Form.Control.Feedback type="invalid">
                                    {signupErrors.stream}
                                </Form.Control.Feedback>
                            </Form.Group>

                        </Col>
                    </Row>
                    <Row>
                        <Col xs={12} sm={6}>
                            <Form.Group controlId="qualification" className="pb-4">
                                <Form.Control
                                    className="large-input"
                                    type="text"
                                    name="qualification"
                                    value={signupData.qualification}
                                    onChange={handleChange}
                                    minLength="3"
                                    isInvalid={!!signupErrors.qualification}
                                    placeholder="Qualification"
                                />
                                <Form.Control.Feedback type="invalid">
                                    {signupErrors.qualification}
                                </Form.Control.Feedback>
                            </Form.Group>
                        </Col>
                        <Col xs={12} sm={6}>
                            <Form.Group controlId="experience" className='pb-4'>
                                <Form.Control
                                    className="large-input"
                                    type="text"
                                    name="experience"
                                    value={signupData.experience}
                                    onChange={handleChange}
                                    isInvalid={!!signupErrors.experience}
                                    placeholder="Experience"
                                />
                                <Form.Control.Feedback type="invalid">
                                    {signupErrors.experience}
                                </Form.Control.Feedback>
                            </Form.Group>
                        </Col>
                    </Row>
                    <Row>
                        <Col xs={12} sm={6}>
                            <Form.Group controlId="password" className="pb-4">
                                <Form.Control
                                    className="large-input"
                                    type="password"
                                    name="password"
                                    //pattern='[a-z]{2,9}'
                                    value={signupData.password}
                                    onChange={handleChange}
                                    isInvalid={!!signupErrors.password}
                                    placeholder="Password"
                                />
                                <Form.Control.Feedback type="invalid">
                                    {signupErrors.password}
                                </Form.Control.Feedback>
                            </Form.Group>
                        </Col>
                        <Col xs={12} sm={6}>
                            <Form.Group controlId="confirmPassword" className="pb-4">
                                <Form.Control
                                    className="large-input"
                                    type="password"
                                    name="confirmPassword"
                                    value={signupData.confirmPassword}
                                    onChange={handleChange}
                                    isInvalid={!!signupErrors.confirmPassword}
                                    placeholder="Confirm Password"
                                />
                                <Form.Control.Feedback type="invalid">
                                    {signupErrors.confirmPassword}
                                </Form.Control.Feedback>
                            </Form.Group>
                        </Col>
                    </Row>
                    <Button variant="primary" type="submit" className="mt-2 signup-button">
                        Sign Up
                    </Button>
                </Form>
            </div>
        </Container>
    );
}

export default TechExpertRegistration;
