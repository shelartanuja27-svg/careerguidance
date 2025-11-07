import React, { useEffect, useState } from 'react'
import { createAnswers, getAllErrorTypes, getAllRoles, getAllSectors, getAllTechnologies } from '../../utils/api';
import { Alert, Button, Col, Container, Form, Row } from 'react-bootstrap';
import { useTechExpertData } from '../../utils/Cookies';

const Answers = () => {

    const { techExpert: expertData } = useTechExpertData();

    const [technologies, setTechnologies] = useState([]);
    const [errorTypes, setErrorTypes] = useState([]);
    const [errors, setErrors] = useState({});
    const [showSuccessAlert, setShowSuccessAlert] = useState(false);
    const [showErrorAlert, setShowErrorAlert] = useState(false);
    const [sectors, setSectors] = useState([]);
    const [roles, setRoles] = useState([]);
    const [streams, setStreams] = useState([]);

    const [data, setData] = useState({
        title: '',
        course: expertData.course,
        stream: { id: '', name: '' },
        sector: { id: '', name: '' },
        role: { id: '', name: '' },
        details: '',
        careerOptions: '',
        skillsGained: '',
        video: '',
        amount: ''
    });

    useEffect(() => {
        fetchTechnologies();
        fetchErrorTypes();
        fetchSectors();
        fetchRoles();
        fetchStreams();
    }, []);

    const fetchTechnologies = async () => {
        try {
            const response = await getAllTechnologies();
            if (response.ok) {
                const data = await response.json();
                if (Array.isArray(data)) {
                    const sortedTechnologies = data.sort((a, b) => a.name.localeCompare(b.name));
                    setTechnologies(sortedTechnologies);
                } else {
                    console.error('Expected an array but got:', data);
                    setTechnologies([]); // Set techExperts to empty array if response is not an array
                }
            } else {
                console.error('Failed to fetch techExperts');
            }
        } catch (error) {
            console.error('Error fetching techExperts:', error);
        }
    };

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
                    setErrorTypes([]); // Set techExperts to empty array if response is not an array
                }
            } else {
                console.error('Failed to fetch techExperts');
            }
        } catch (error) {
            console.error('Error fetching techExperts:', error);
        }
    };

    const fetchSectors = async () => {
        try {
            const response = await getAllSectors();
            if (response.ok) {
                const data = await response.json();
                if (Array.isArray(data)) {
                    const sortedTechnologies = data.sort((a, b) => a.name.localeCompare(b.name));
                    setSectors(sortedTechnologies);
                } else {
                    console.error('Expected an array but got:', data);
                    setSectors([]); // Set technologies to empty array if response is not an array
                }
            } else {
                console.error('Failed to fetch technologies');
            }
        } catch (error) {
            console.error('Error fetching technologies:', error);
        }
    }

    const fetchRoles = async () => {
        try {
            const response = await getAllRoles();
            if (response.ok) {
                const data = await response.json();
                if (Array.isArray(data)) {
                    const sortedTechnologies = data.sort((a, b) => a.name.localeCompare(b.name));
                    setRoles(sortedTechnologies);
                } else {
                    console.error('Expected an array but got:', data);
                    setRoles([]); // Set technologies to empty array if response is not an array
                }
            } else {
                console.error('Failed to fetch technologies');
            }
        } catch (error) {
            console.error('Error fetching technologies:', error);
        }
    }

    const fetchStreams = async () => {
        try {
            const response = await getAllErrorTypes();
            if (response.ok) {
                const data = await response.json();
                if (Array.isArray(data)) {
                    // Filter streams based on expertData.course
                    const filteredStreams = data
                        .filter(stream => stream.course === expertData.course.id)
                        .sort((a, b) => a.stream.localeCompare(b.stream));
                    setStreams(filteredStreams);
                }
            } else {
                console.error('Failed to fetch streams');
            }
        } catch (error) {
            console.error('Error fetching streams:', error);
        }
    };


    const handleChange = (e) => {
        const { name, value } = e.target;

        // Helper function to handle fields with ID and name
        const handleFieldChange = (list) => {
            const selectedItem = list.find(item => item._id === value);
            return {
                id: value,
                name: selectedItem ? selectedItem.name || selectedItem.stream : ''
            };
        };

        // Handle different fields
        if (name === 'sector') {
            setData({
                ...data,
                sector: handleFieldChange(sectors)
            });
        } else if (name === 'role') {
            setData({
                ...data,
                role: handleFieldChange(roles)
            });
        } else if (name === 'stream') {
            setData({
                ...data,
                stream: handleFieldChange(streams)
            });
        } else {
            setData({
                ...data,
                [name]: value
            });
        }

        console.log(data);
    };


    const validateAnswer = () => {
        const errors = {};
        if (!data.title) errors.title = 'Title is required';
        if (!data.course) errors.course = 'Course is required';
        if (!data.stream) errors.stream = 'Error Type is required';
        if (!data.sector.id || data.sector.id === '') errors.sector = 'Sector is required';
        if (!data.role.id || data.role.id === '') errors.role = 'Role is required';

        if (!data.details) errors.details = 'Description is required';
        return errors;
    };

    const handleSubmit = async (e) => {
        console.log("Entered")
        e.preventDefault();
        const errors = validateAnswer();

        console.log(errors);
        if (Object.keys(errors).length > 0) {
            setErrors(errors);
            return;
        }

        setErrors({});
        try {
            const response = await createAnswers(data);
            if (response.ok) {
                setShowSuccessAlert(true);
                setData({
                    title: '',
                    course: expertData.course,
                    stream: { id: '', name: '' },
                    sector: { id: '', name: '' },
                    role: { id: '', name: '' },
                    details: '',
                    careerOptions: '',
                    skillsGained: '',
                    video: '',
                    amount: ''
                });
                console.log("Data reset:", data); // Logging the reset state
            } else {
                const error = await response.json();
                console.error('Error:', error);
                setShowErrorAlert(true);
                setErrors({ server: error });
            }
        } catch (err) {
            console.error('Error in try block:', err);
            setShowErrorAlert(true);
            setErrors({ server: `An error occurred. Please try again. ${err.message}` });
        }
    };

    return (
        <div>
            <Container className='container-1'>
                <Form onSubmit={handleSubmit}>
                    <div className='form-2'>
                        <Row>
                            <h1>Answers</h1>
                            {showSuccessAlert && (
                                <Alert variant="success" onClose={() => setShowSuccessAlert(false)} dismissible>
                                    Answer added successfully!
                                </Alert>
                            )}
                        </Row>

                        <Row>
                            <Col xs={1}>
                                <b>Course:</b>
                            </Col>
                            <Col xs={3}>
                                {expertData.course.name}
                            </Col>
                            <Col xs={3}>
                                <b>Slect Stream:</b>
                            </Col>
                            <Col xs={5}>
                                <Form.Group controlId="sector" className="pb-4">
                                    <Form.Control
                                        className="large-input"
                                        as="select"
                                        name="stream"
                                        value={data.stream.id || ''}
                                        onChange={handleChange}
                                        isInvalid={!!errors.stream}
                                    >
                                        <option value="">Select Sector</option>
                                        {streams.map(stream => (
                                            <option key={stream._id} value={stream._id}>{stream.stream}</option>
                                        ))}
                                    </Form.Control>
                                    <Form.Control.Feedback type="invalid">
                                        {errors.stream}
                                    </Form.Control.Feedback>
                                </Form.Group>                            </Col>
                        </Row>

                        <Row className='pt-4'>
                            <Col xs={2} className='pt-3'>
                                Title
                            </Col>
                            <Col xs={10}>
                                <Form.Group controlId="title" className="pb-4">
                                    <Form.Control
                                        className="large-input text-center"
                                        type="text"
                                        name="title"
                                        value={data.title}
                                        onChange={handleChange}
                                        isInvalid={!!errors.title}
                                        placeholder="Title"
                                    />
                                    <Form.Control.Feedback type="invalid">
                                        {errors.title}
                                    </Form.Control.Feedback>
                                </Form.Group>
                            </Col>
                        </Row>

                        <Row className='pt-3'>
                            <Col xs={12} sm={6}>
                                <Form.Group controlId="sector" className="pb-4">
                                    <Form.Label>Sector</Form.Label>
                                    <Form.Control
                                        className="large-input"
                                        as="select"
                                        name="sector"
                                        value={data.sector.id || ''}
                                        onChange={handleChange}
                                        isInvalid={!!errors.sector}
                                    >
                                        <option value="">Select Sector</option>
                                        {sectors.map(sector => (
                                            <option key={sector._id} value={sector._id}>{sector.name}</option>
                                        ))}
                                    </Form.Control>
                                    <Form.Control.Feedback type="invalid">
                                        {errors.sector}
                                    </Form.Control.Feedback>
                                </Form.Group>
                            </Col>

                            <Col xs={12} sm={6}>
                                <Form.Group controlId="role" className="pb-4">
                                    <Form.Label>Role</Form.Label>
                                    <Form.Control
                                        className="large-input"
                                        as="select"
                                        name="role"
                                        value={data.role.id}
                                        onChange={handleChange}
                                        isInvalid={!!errors.role}
                                    >
                                        <option value="">Select Role</option>
                                        {roles.map(role => (
                                            <option key={role._id} value={role._id}>{role.name}</option>
                                        ))}
                                    </Form.Control>
                                    <Form.Control.Feedback type="invalid">
                                        {errors.role}
                                    </Form.Control.Feedback>
                                </Form.Group>
                            </Col>
                        </Row>

                        <Row className='pt-2'>
                            <Col xs={2} className='pt-3'>
                                Details
                            </Col>
                            <Col xs={10}>
                                <Form.Group controlId="details" className="pb-4">
                                    <Form.Control
                                        className="large-input text-center"
                                        as="textarea"
                                        name="details"
                                        value={data.details}
                                        onChange={handleChange}
                                        isInvalid={!!errors.details}
                                        placeholder="Details"
                                    />
                                    <Form.Control.Feedback type="invalid">
                                        {errors.details}
                                    </Form.Control.Feedback>
                                </Form.Group>
                            </Col>
                        </Row>

                        <Row>
                            <Col xs={2} className='pt-3'>
                                Career Options
                            </Col>
                            <Col xs={10}>
                                <Form.Group controlId="careerOptions" className="pb-4">
                                    <Form.Control
                                        className="large-input text-center"
                                        as="textarea"
                                        name="careerOptions"
                                        value={data.careerOptions}
                                        onChange={handleChange}
                                        isInvalid={!!errors.careerOptions}
                                        placeholder="Career Options"
                                    />
                                    <Form.Control.Feedback type="invalid">
                                        {errors.careerOptions}
                                    </Form.Control.Feedback>
                                </Form.Group>
                            </Col>
                        </Row>

                        <Row>
                            <Col xs={2} className='pt-3'>
                                Skills Gained
                            </Col>
                            <Col xs={10}>
                                <Form.Group controlId="skillsGained" className="pb-4">
                                    <Form.Control
                                        className="large-input text-center"
                                        as="textarea"
                                        name="skillsGained"
                                        value={data.skillsGained}
                                        onChange={handleChange}
                                        isInvalid={!!errors.skillsGained}
                                        placeholder="Skills Gained"
                                    />
                                    <Form.Control.Feedback type="invalid">
                                        {errors.skillsGained}
                                    </Form.Control.Feedback>
                                </Form.Group>
                            </Col>
                        </Row>

                        <Row>
                            <Col xs={2} className='pt-1'>
                                Video Link
                            </Col>
                            <Col xs={10}>
                                <Form.Group controlId="video" className="pb-4">
                                    <Form.Control
                                        className="large-input text-center"
                                        type="text"
                                        name="video"
                                        value={data.video}
                                        onChange={handleChange}
                                        isInvalid={!!errors.video}
                                        placeholder="Video Link"
                                    />
                                    <Form.Control.Feedback type="invalid">
                                        {errors.video}
                                    </Form.Control.Feedback>
                                </Form.Group>
                            </Col>
                        </Row>

                        <Row>
                            <Col xs={2} className='pt-1'>
                                Amount
                            </Col>
                            <Col xs={10}>
                                <Form.Group controlId="amount" className="pb-4">
                                    <Form.Control
                                        className="large-input text-center"
                                        type="text"
                                        name="amount"
                                        value={data.amount}
                                        onChange={handleChange}
                                        isInvalid={!!errors.amount}
                                        placeholder="Amount"
                                    />
                                    <Form.Control.Feedback type="invalid">
                                        {errors.amount}
                                    </Form.Control.Feedback>
                                </Form.Group>
                            </Col>
                        </Row>

                        {/* <Row>
                            <Col xs={2} className='pt-3'>
                                Books
                            </Col>
                            <Col xs={10}>
                                <Form.Group controlId="books" className="pb-4">
                                    <Form.Control
                                        className="large-input text-center"
                                        as="textarea"
                                        name="books"
                                        value={data.books}
                                        onChange={handleChange}
                                        isInvalid={!!errors.books}
                                        placeholder="Books"
                                    />
                                    <Form.Control.Feedback type="invalid">
                                        {errors.books}
                                    </Form.Control.Feedback>
                                </Form.Group>
                            </Col>
                        </Row> */}
                        <Row>
                            <Col>
                                {showErrorAlert && (
                                    <Alert variant="danger" onClose={() => setShowErrorAlert(false)} dismissible>
                                        Failed to add Answer. {errors.server}
                                    </Alert>
                                )}
                                <Button variant='primary' type='submit'> Add</Button>
                            </Col>
                        </Row>
                    </div>
                </Form>
            </Container>
        </div>
    );
}

export default Answers;