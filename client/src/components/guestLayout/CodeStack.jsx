import React, { useEffect, useState } from 'react';
import { getAllAnswers, getAllErrorTypes, getAllInteractions, getAllRoles, getAllSectors, getAllTechnologies, getUsers, postInteraction } from '../../utils/api';
import { Button, Col, Container, Row, Form, Card, Modal } from 'react-bootstrap';
import { AiOutlineLike, AiOutlineDislike, AiOutlineComment } from 'react-icons/ai';
import { useUserData } from '../../utils/Cookies';
import { useNavigate } from 'react-router-dom';

const CodeStack = () => {
    const { user: userData } = useUserData();
    const navigate = useNavigate();
    const [answers, setAnswers] = useState([]);
    const [technologies, setTechnologies] = useState([]);
    const [errorTypes, setErrorTypes] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedTechnology, setSelectedTechnology] = useState('');
    const [selectedErrorType, setSelectedErrorType] = useState('');
    const [likes, setLikes] = useState({});
    const [unlikes, setUnlikes] = useState({});
    const [currentComments, setCurrentComments] = useState({});
    const [newComment, setNewComment] = useState('');
    const [selectedAnswerId, setSelectedAnswerId] = useState(null);
    const [showLoginModal, setShowLoginModal] = useState(false);
    const [showCommentsModal, setShowCommentsModal] = useState(false);
    const [users, setUsers] = useState([]);
    const [sectorFilter, setSectorFilter] = useState('');
    const [roleFilter, setRoleFilter] = useState('');
    const [sectors, setSectors] = useState([]);
    const [roles, setRoles] = useState([]);


    useEffect(() => {
        fetchData();
        fetchUsers();
        fetchSectors();
        fetchRoles();;
        const intervalId = setInterval(() => fetchInteractions(), 3000); // Fetch interactions every 3 seconds

        return () => clearInterval(intervalId); // Clear interval on component unmount
    }, [selectedTechnology, selectedErrorType]);

    const fetchData = async () => {
        try {
            const [answersResponse, technologiesResponse, errorTypesResponse] = await Promise.all([
                getAllAnswers(selectedTechnology, selectedErrorType),
                getAllTechnologies(),
                getAllErrorTypes()
            ]);

            if (answersResponse.ok && technologiesResponse.ok && errorTypesResponse.ok) {
                const answersData = await answersResponse.json();
                const technologiesData = await technologiesResponse.json();
                const errorTypesData = await errorTypesResponse.json();

                setAnswers(answersData);
                setTechnologies(technologiesData);
                setErrorTypes(errorTypesData);

                const initialLikes = {};
                const initialUnlikes = {};
                const initialComments = {};

                answersData.forEach(answer => {
                    initialLikes[answer._id] = answer.likes || 0;
                    initialUnlikes[answer._id] = answer.unlikes || 0;
                    initialComments[answer._id] = Array.isArray(answer.comments) ? answer.comments : []; // Ensure it's an array
                });

                setLikes(initialLikes);
                setUnlikes(initialUnlikes);
                setCurrentComments(initialComments);
            } else {
                console.error('Failed to fetch data');
            }
        } catch (error) {
            console.error('Error fetching data:', error);
        }
    };


    const fetchUsers = async () => {
        try {
            const response = await getUsers();
            if (response.ok) {
                const data = await response.json();
                setUsers(data);
            } else {
                console.error('Failed to fetch users');
            }
        } catch (error) {
            console.error('Error fetching users:', error);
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

    const fetchInteractions = async () => {
        try {
            const response = await getAllInteractions(selectedTechnology, selectedErrorType);
            if (response.ok) {
                const interactionsData = await response.json();
                const updatedLikes = { ...likes };
                const updatedUnlikes = { ...unlikes };
                const updatedComments = { ...currentComments };

                interactionsData.forEach(interaction => {
                    if (interaction.liked) {
                        updatedLikes[interaction.answer_id] = (updatedLikes[interaction.answer_id] || 0) + 1;
                    }
                    if (interaction.unliked) {
                        updatedUnlikes[interaction.answer_id] = (updatedUnlikes[interaction.answer_id] || 0) + 1;
                    }
                    if (interaction.comments) {
                        if (!Array.isArray(updatedComments[interaction.answer_id])) {
                            updatedComments[interaction.answer_id] = []; // Initialize as an array if not present
                        }
                        updatedComments[interaction.answer_id] = updatedComments[interaction.answer_id].concat(interaction.comments);
                    }
                });

                setLikes(updatedLikes);
                setUnlikes(updatedUnlikes);
                setCurrentComments(updatedComments);
            } else {
                console.error('Failed to fetch interactions');
            }
        } catch (error) {
            console.error('Error fetching interactions:', error);
        }
    };

    const getTechnologyName = (id) => {
        const tech = technologies.find(t => t._id === id);
        return tech ? tech.name : 'Unknown';
    };

    const getErrorTypeName = (id) => {
        const errorType = errorTypes.find(e => e._id === id);
        return errorType ? errorType.stream : 'Unknown';
    };

    const filteredAnswers = answers.filter(answer => {
        const technologyName = getTechnologyName(answer.course.id).toLowerCase();
        const errorTypeName = getErrorTypeName(answer.stream.id).toLowerCase();
        const title = answer.title.toLowerCase();

        return (
            (technologyName.includes(searchQuery.toLowerCase()) ||
                errorTypeName.includes(searchQuery.toLowerCase()) ||
                title.includes(searchQuery.toLowerCase())) &&
            (selectedTechnology ? answer.course.id === selectedTechnology : true) &&
            (selectedErrorType ? answer.stream.id === selectedErrorType : true) &&
            (sectorFilter ? answer.sector.id === sectorFilter : true) &&
            (roleFilter ? answer.role.id === roleFilter : true)
        );
    });

    const handleSearchChange = (e) => setSearchQuery(e.target.value);

    const handleTechnologyChange = (e) => setSelectedTechnology(e.target.value);

    const handleErrorTypeChange = (e) => setSelectedErrorType(e.target.value);

    const handleLike = async (answerId) => {
        if (userData?._id) {
            try {
                const response = await postInteraction({ user_id: userData._id, answer_id: answerId, liked: true });
                if (response.ok) {
                    setLikes(prevLikes => ({
                        ...prevLikes,
                        [answerId]: (prevLikes[answerId] || 0) + 1
                    }));
                } else {
                    console.error('Error posting like:', await response.text());
                }
            } catch (error) {
                console.error('Error posting like:', error);
            }
        } else {
            setShowLoginModal(true);
        }
    };

    const handleDislike = async (answerId) => {
        if (userData?._id) {
            try {
                const response = await postInteraction({ user_id: userData._id, answer_id: answerId, unliked: true });
                if (response.ok) {
                    setUnlikes(prevUnlikes => ({
                        ...prevUnlikes,
                        [answerId]: (prevUnlikes[answerId] || 0) + 1
                    }));
                } else {
                    console.error('Error posting dislike:', await response.text());
                }
            } catch (error) {
                console.error('Error posting dislike:', error);
            }
        } else {
            setShowLoginModal(true);
        }
    };

    const handleComment = async () => {
        if (userData?._id && selectedAnswerId && newComment.trim()) {
            try {
                const response = await postInteraction({ user_id: userData._id, answer_id: selectedAnswerId, comment: newComment });
                if (response.ok) {
                    setCurrentComments(prevComments => {
                        const updatedComments = { ...prevComments };
                        if (!Array.isArray(updatedComments[selectedAnswerId])) {
                            updatedComments[selectedAnswerId] = []; // Ensure it's an array
                        }
                        updatedComments[selectedAnswerId] = [...updatedComments[selectedAnswerId], newComment];
                        return updatedComments;
                    });
                    setNewComment('');
                } else {
                    console.error('Error posting comment:', await response.text());
                }
            } catch (error) {
                console.error('Error posting comment:', error);
            }
        }
    };


    const handleToggleCommentInput = (answerId) => {
        setSelectedAnswerId(answerId);
        setShowCommentsModal(true);
    };

    const handleViewDetails = (answer) => {
        navigate('/courseDetails', { state: { answer } });
    };

    const handleLoginModalClose = () => {
        setShowLoginModal(false);
        setSelectedAnswerId(null);
    };

    const handleLoginModalLogin = () => {
        navigate('/guestLayout/UserLogin');
        handleLoginModalClose();
    };

    const handleCommentsModalClose = () => setShowCommentsModal(false);

    const handleNewCommentChange = (e) => setNewComment(e.target.value);

    const handleSubmitComment = () => handleComment();

    const handleClearFilters = () => {
        setSearchQuery('');
        setSelectedTechnology('');
        setSelectedErrorType('');
        setSectorFilter('');
        setRoleFilter('');
    };


    return (
        <div>
            <Container className='pt-4'>
                <Row>
                    <Col xs={2}>Courses</Col>
                    <Col xs={2}>
                        <Form.Group controlId="name" className="pb-4">
                            <Form.Control
                                className="large-input text-center right-align-options"
                                as="select"
                                value={selectedTechnology}
                                onChange={handleTechnologyChange}
                            >
                                <option value="">Select Course</option>
                                {technologies.map((tech) => (
                                    <option key={tech._id} value={tech._id}>
                                        {tech.name}
                                    </option>
                                ))}
                            </Form.Control>
                        </Form.Group>
                    </Col>
                    <Col xs={2} className='pt-1'>Streams</Col>
                    <Col xs={2}>
                        <Form.Group controlId="stream" className="pb-4">
                            <Form.Control
                                className="large-input text-center right-align-options"
                                as="select"
                                value={selectedErrorType}
                                onChange={handleErrorTypeChange}
                            >
                                <option value="">Select Stream</option>
                                {errorTypes.filter(stream => stream.course === selectedTechnology).map((stream) => (
                                    <option key={stream._id} value={stream._id}>
                                        {stream.stream}
                                    </option>
                                ))}
                            </Form.Control>
                        </Form.Group>
                    </Col>
                    <Col xs={2} className='pt-1'>Streams</Col>

                    <Col xs={2}>
                        <Form.Group controlId="sector">
                            <Form.Control
                                className="large-input text-center right-align-options"
                                as="select"
                                value={sectorFilter}
                                onChange={(e) => setSectorFilter(e.target.value)}
                            >
                                <option value="">Select Sector</option>
                                {sectors.map((sector) => (
                                    <option key={sector._id} value={sector._id}>
                                        {sector.name}
                                    </option>
                                ))}
                            </Form.Control>
                        </Form.Group>
                    </Col>

                    <Col xs={2} className='pt-1'>Roles</Col>

                    <Col xs={2}>
                        <Form.Group controlId="role">
                            <Form.Control
                                className="large-input text-center right-align-options"
                                as="select"
                                value={roleFilter}
                                onChange={(e) => setRoleFilter(e.target.value)}
                            >
                                <option value="">Select Role</option>
                                {roles.map((role) => (
                                    <option key={role._id} value={role._id}>
                                        {role.name}
                                    </option>
                                ))}
                            </Form.Control>
                        </Form.Group>
                    </Col>
                    <Col xs={2} className='pt-1'>Search by Title</Col>
                    <Col xs={2}>
                        <Form.Group controlId="search">
                            <Form.Control
                                type="text"
                                placeholder="Search by Title"
                                value={searchQuery}
                                onChange={handleSearchChange}
                            />
                        </Form.Group>
                    </Col>

                    <Col xs={4} className="">
                        <Button variant="secondary" onClick={handleClearFilters}>
                            Clear Filters
                        </Button>
                    </Col>
                </Row>


            </Container>

            <Container className='pt-4'>
                <Row>
                    {filteredAnswers.map((answer) => (
                        <Col key={answer._id} md={4} className="mb-4">
                            <Card style={{ width: '100%' }}>
                                <Card.Body style={{ textAlign: 'left' }}>
                                    <h3 style={{ textAlign: 'center' }}>{answer.title}</h3>
                                    <hr />
                                    <Card.Title>
                                        <Row>
                                            <Col xs={3}>Course :</Col>
                                            <Col xs={9}>{answer.course.name}</Col>
                                        </Row>
                                    </Card.Title>
                                    <Card.Subtitle className="mb-2 text-muted">
                                        <Row>
                                            <Col xs={3}>Stream :</Col>
                                            <Col xs={9}>{answer.stream.name}</Col>
                                        </Row>
                                    </Card.Subtitle>
                                    <Card.Text>
                                        <Row>
                                            <Col xs={3}>Sector :</Col>
                                            <Col xs={9}>{answer.sector.name}</Col>
                                        </Row>
                                        <Row>
                                            <Col xs={3}>Role :</Col>
                                            <Col xs={9}>{answer.role.name}</Col>
                                        </Row>
                                    </Card.Text>

                                    <Row>
                                        <Col className="d-flex justify-content-end">
                                            <Button
                                                variant="outline-primary"
                                                onClick={() => handleViewDetails(answer)}
                                            >
                                                View Details
                                            </Button>
                                        </Col>
                                    </Row>
                                    <hr />

                                    {userData?._id && (
                                        <Row className="mt-3">
                                            <Col xs={2}>
                                                <Button variant="" onClick={() => handleLike(answer._id)}>
                                                    <AiOutlineLike /> {likes[answer._id] || 0}
                                                </Button>
                                            </Col>
                                            <Col xs={2}>
                                                <Button variant="" onClick={() => handleDislike(answer._id)}>
                                                    <AiOutlineDislike /> {unlikes[answer._id] || 0}
                                                </Button>
                                            </Col>
                                            <Col xs={2}>
                                                <Button
                                                    variant=""
                                                    onClick={() => handleToggleCommentInput(answer._id)}
                                                >
                                                    {/* <AiOutlineComment /> {currentComments[answer._id].length || 0} */}
                                                </Button>
                                            </Col>
                                        </Row>
                                    )}
                                </Card.Body>
                            </Card>
                        </Col>
                    ))}
                </Row>
            </Container>

            {/* Comments Modal */}
            <Modal show={showCommentsModal} onHide={handleCommentsModalClose} size="lg">
                <Modal.Header closeButton>
                    <Modal.Title>Comments</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <ul>
                        {(Array.isArray(currentComments[selectedAnswerId]) ? currentComments[selectedAnswerId] : []).map((comment, index) => (
                            <li key={index}>{comment}</li>
                        ))}
                    </ul>
                    {userData?._id && (
                        <Form.Group controlId="newComment">
                            <Form.Control
                                as="textarea"
                                rows={3}
                                placeholder="Add a comment..."
                                value={newComment}
                                onChange={handleNewCommentChange}
                            />
                            <Button
                                variant="primary"
                                className="mt-2"
                                onClick={handleSubmitComment}
                            >
                                Submit
                            </Button>
                        </Form.Group>
                    )}
                </Modal.Body>


                <Modal.Footer>
                    <Button variant="secondary" onClick={handleCommentsModalClose}>
                        Close
                    </Button>
                </Modal.Footer>
            </Modal>

            {/* Login Modal */}
            <Modal show={showLoginModal} onHide={handleLoginModalClose}>
                <Modal.Header closeButton>
                    <Modal.Title>Login Required</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    You need to be logged in to like, dislike, or comment.
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={handleLoginModalClose}>
                        Close
                    </Button>
                    <Button variant="primary" onClick={handleLoginModalLogin}>
                        Login
                    </Button>
                </Modal.Footer>
            </Modal>
        </div>
    );
};

export default CodeStack;
