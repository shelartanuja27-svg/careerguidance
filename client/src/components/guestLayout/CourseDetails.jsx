import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useUserData } from '../../utils/Cookies';
import { getMessages, sendMessage } from '../../utils/api';
import { Button, Card, Col, Container, Form, Modal, Row } from 'react-bootstrap';

const CourseDetails = () => {
    const { user: userData } = useUserData();
    const location = useLocation();
    const navigate = useNavigate();

    const { answer } = location.state || {}; // Default to {} if no state is provided
    const [showChatModal, setShowChatModal] = useState(false);
    const [chatTechnology, setChatTechnology] = useState(answer?.course?.id || '');
    const [chatErrorType, setChatErrorType] = useState(answer?.stream?.id || '');
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [techExperts, setTechExperts] = useState([]);
    const [users, setUsers] = useState([]);
    const [showVideoModal, setShowVideoModal] = useState(false);
    const [selectedAnswer, setSelectedAnswer] = useState(answer || null);
    const [errorTypes, setErrorTypes] = useState([]);
    const intervalRef = useRef(null);

    useEffect(() => {
        if (showChatModal && userData?._id) {
            fetchMessages();
            intervalRef.current = setInterval(fetchMessages, 4000); // Poll every 4 seconds
        }

        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        };
    }, [showChatModal, chatTechnology, chatErrorType, userData?._id]);

    const fetchMessages = async () => {
        try {
            const messagesResponse = await getMessages(userData._id, chatTechnology, chatErrorType);
            if (messagesResponse.ok) {
                const messagesData = await messagesResponse.json();
                setMessages(messagesData.message || []); // Ensure messages is always an array
            } else {
                console.error('Failed to fetch messages');
            }
        } catch (error) {
            console.error('Error fetching messages:', error);
        }
    };

    const handleSendMessage = async () => {
        if (newMessage.trim()) {
            try {
                const today = new Date();
                const formattedDate = today.toISOString().split('T')[0]; // Format as YYYY-MM-DD

                const newMessageObject = {
                    user_id: userData._id,
                    message: newMessage,
                    expert_id: null,
                    date: formattedDate
                };

                await sendMessage({
                    user_id: userData._id,
                    expert_id: null,
                    course: chatTechnology,
                    stream: chatErrorType,
                    message: [newMessageObject]
                });

                setMessages(prevMessages => [...prevMessages, newMessageObject]);
                setNewMessage('');
            } catch (error) {
                console.error("Error While Sending message: ", error);
            }
        }
    };

    const getYouTubeEmbedURL = (url) => {
        if (url) {
            if(url.split('v=')){
                const videoId = url.split('v=')[1];
                const ampersandPosition = videoId.indexOf('&');
                if (ampersandPosition !== -1) {
                    return `https://www.youtube.com/embed/${videoId.substring(0, ampersandPosition)}`;
                }
                return `https://www.youtube.com/embed/${videoId}`;
            } 
        }
    };

    const renderMessages = () => {
        // Ensure messages is an array and group them by date
        const groupedMessages = messages.reduce((acc, msg) => {
            const date = new Date(msg.date).toISOString().split('T')[0]; // Use msg.date for date grouping
            if (!acc[date]) acc[date] = [];
            acc[date].push(msg);
            return acc;
        }, {});

        return Object.entries(groupedMessages).map(([date, msgs], index) => (
            <div className='pt-4' key={`date-${index}`}>
                <div style={{ textAlign: 'center', margin: '10px 0', fontSize: '14px', color: '#888' }}>
                    <small>{date}</small>
                </div>
                {msgs.map((msg, msgIndex) => (
                    <div
                        key={`msg-${msgIndex}-${msg._id}`}
                        className={`mb-3 d-flex ${msg.user_id === userData._id ? 'justify-content-end' : 'justify-content-start'}`}
                    >
                        <div
                            className={`p-3 rounded ${msg.user_id === userData._id ? 'bg-primary text-white' : 'bg-white text-dark'}`}
                            style={{ maxWidth: '80%', borderRadius: '20px', position: 'relative', marginBottom: '10px' }}
                        >
                            <div style={{ fontSize: '16px', marginBottom: '5px' }}>
                                <strong>{msg.user_id === userData._id ? 'You' : 'Expert'}</strong>
                            </div>
                            <p>{msg.message}</p>
                            <small>
                                {msg.time ? new Date(`${date}T${msg.time}`).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : 'Unknown time'}
                            </small>
                        </div>
                    </div>
                ))}
            </div>
        ));
    };


    const messagesEndRef = useRef(null);

    useEffect(() => {
        if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages]);

    const openChatModal = () => setShowChatModal(true);
    const closeChatModal = () => {
        setShowChatModal(false);
        setChatTechnology('');
        setChatErrorType('');
        setMessages([]);
        setNewMessage('');
    };

    const handleVideoClick = (answer) => {
        setSelectedAnswer(answer);
        setShowVideoModal(true);
    };

    const handleVideoModalClose = () => {
        setShowVideoModal(false);
        setSelectedAnswer(null);
    };

    const handleChatTechnologyChange = (e) => setChatTechnology(e.target.value);
    const handleChatErrorTypeChange = (e) => setChatErrorType(e.target.value);

    return (
        <div>
            <Container className='container-2'>
                <div className='form-3'>

                    <Row>
                        <Col xs={6}>

                            <Row className='pt-3'>
                                <Col xs={4}>
                                    <h2>Details:</h2>
                                </Col>
                            </Row>

                            <Row className='pt-3'>
                                <Col xs={5}>
                                    <h4>Title:</h4>
                                </Col>
                                <Col xs={7}>
                                    <h4><b>{answer.title}</b></h4>
                                </Col>
                            </Row>

                            <Row className='pt-3'>
                                <Col xs={5}>
                                    <b>Course :</b>
                                </Col>
                                <Col xs={7}>
                                    {answer.course.name}
                                </Col>
                            </Row>

                            <Row className='pt-3'>
                                <Col xs={5}>
                                    <b>Stream :</b>
                                </Col>
                                <Col xs={7}>
                                    {answer.stream.name}
                                </Col>
                            </Row>


                            <Row className='pt-3'>
                                <Col xs={5}>
                                    <b>Sector :</b>
                                </Col>
                                <Col xs={7}>
                                    {answer.sector.name}
                                </Col>
                            </Row>

                            <Row className='pt-3'>
                                <Col xs={5}>
                                    <b>Role :</b>
                                </Col>
                                <Col xs={7}>
                                    {answer.role.name}
                                </Col>
                            </Row>

                            <Row className='pt-3'>
                                <Col xs={5}>
                                    <b>Details :</b>
                                </Col>
                                <Col xs={7}>
                                    {answer.details}
                                </Col>
                            </Row>

                            <Row className='pt-3'>
                                <Col xs={5}>
                                    <b>Career Options :</b>
                                </Col>
                                <Col xs={7}>
                                    {answer.careerOptions}
                                </Col>
                            </Row>

                            <Row className='pt-3'>
                                <Col xs={5}>
                                    <b>Skills Gained :</b>
                                </Col>
                                <Col xs={7}>
                                    {answer.careerOptions}
                                </Col>
                            </Row>
                        </Col>
                        <Col xs={6}>
                            <Card style={{ cursor: 'pointer' }} onClick={handleVideoClick}>
                                {answer.video.split('v=')[1] &&
                                <Card.Img variant="top" src={`https://img.youtube.com/vi/${answer.video.split('v=')[1].split('&')[0]}/hqdefault.jpg`} />

                                }
                                <Card.Body>
                                    <Card.Title>Watch Video</Card.Title>
                                    <Card.Text>
                                        Click to play video
                                    </Card.Text>
                                </Card.Body>
                            </Card>
                        </Col>
                    </Row>

                    <Row>

                        <Col xs={8}>
                            <Button variant='success' onClick={openChatModal}>
                                Have Any Doubts? Ask Mentor!!!
                            </Button>
                        </Col>
                    </Row>
                </div>
            </Container>

            <Modal
                show={showChatModal}
                onHide={closeChatModal}
                size="lg"
                dialogClassName="modal-90w"
                aria-labelledby="chat-modal"
            >
                <Modal.Header closeButton>
                    <Modal.Title>Chat with Mentor</Modal.Title>
                </Modal.Header>
                <Modal.Body style={{ padding: '0' }}>
                    <div style={{ height: '300px', overflowY: 'scroll', padding: '10px', backgroundColor: '#f0f0f0' }}>
                        {renderMessages()}
                        <div ref={messagesEndRef} />
                    </div>
                </Modal.Body>
                <Modal.Footer style={{ borderTop: 'none', padding: '10px' }}>
                    <Form.Control
                        type="text"
                        placeholder="Type a message..."
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        style={{ borderRadius: '20px', border: '1px solid #ddd', marginRight: '10px' }}
                    />
                    <Button
                        variant="primary"
                        onClick={handleSendMessage}
                        style={{ borderRadius: '20px' }}
                    >
                        Send
                    </Button>
                </Modal.Footer>
            </Modal>

            <Modal show={showVideoModal} onHide={handleVideoModalClose} size="xl">
                <Modal.Header closeButton>
                    <Modal.Title>Play Video</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    {answer && (
                        <div className="embed-responsive embed-responsive-16by9">
                            <iframe
                                className="embed-responsive-item"
                                src={getYouTubeEmbedURL(answer.video)}
                                allowFullScreen
                                style={{ height: '500px', width: '100%' }}
                            ></iframe>
                        </div>
                    )}
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={handleVideoModalClose}>
                        Close
                    </Button>
                </Modal.Footer>
            </Modal>
        </div>
    );
};

export default CourseDetails;
