import React, { useEffect, useRef, useState } from 'react';
import { Button, Col, Form, Modal, Row } from 'react-bootstrap';
import { getAllErrorTypes, getMessages, sendMessage } from '../../utils/api';
import { useUserData } from '../../utils/Cookies';

const ChatModal = ({ show, onClose, answer }) => {
    const { user: userData } = useUserData();
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [chatTechnology, setChatTechnology] = useState(answer.course._id);
    const [chatErrorType, setChatErrorType] = useState(answer.stream._id);
    const [filteredSubDepartments, setFilteredSubDepartments] = useState([]);
    const messagesEndRef = useRef(null);

    useEffect(() => {
        fetchMessages();
    }, [show]);

    useEffect(() => {
        fetchSubDepartments();
    }, [chatTechnology]);

    const fetchMessages = async () => {
        try {
            const response = await getMessages(chatTechnology, chatErrorType);
            if (response.ok) {
                const data = await response.json();
                setMessages(data);
            }
        } catch (error) {
            console.error('Error fetching messages:', error);
        }
    };

    const fetchSubDepartments = async () => {
        try {
            const response = await getAllErrorTypes();
            if (response.ok) {
                const data = await response.json();
                setFilteredSubDepartments(data.filter(sd => sd.course === chatTechnology));
            }
        } catch (error) {
            console.error('Error fetching sub departments:', error);
        }
    };

    const handleSendMessage = async () => {
        if (newMessage.trim()) {
            try {
                const response = await sendMessage(newMessage, chatTechnology, chatErrorType);
                if (response.ok) {
                    setNewMessage('');
                    fetchMessages();
                }
            } catch (error) {
                console.error('Error sending message:', error);
            }
        }
    };

    useEffect(() => {
        if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages]);

    return (
        <Modal
            show={show}
            onHide={onClose}
            size="lg"
            dialogClassName="modal-90w"
            aria-labelledby="chat-modal"
        >
            <Modal.Header closeButton>
                <Modal.Title>Chat with Mentor</Modal.Title>
            </Modal.Header>
            <Modal.Body style={{ padding: '0' }}>
                <Row className='pt-3'>
                    <Col xs={12} sm={6}>
                        <Form.Group controlId="chatTechnology">
                            <Form.Label>Department</Form.Label>
                            <Form.Control
                                as="select"
                                value={chatTechnology}
                                onChange={(e) => setChatTechnology(e.target.value)}
                            >
                                <option value="">Select Department</option>
                                {answer.course && (
                                    <option key={answer.course._id} value={answer.course._id}>
                                        {answer.course.name}
                                    </option>
                                )}
                            </Form.Control>
                        </Form.Group>
                    </Col>
                    <Col xs={12} sm={6}>
                        <Form.Group controlId="chatErrorType">
                            <Form.Label>Sub Department</Form.Label>
                            <Form.Control
                                as="select"
                                value={chatErrorType}
                                onChange={(e) => setChatErrorType(e.target.value)}
                            >
                                <option value="">Select Sub Department</option>
                                {filteredSubDepartments.map((stream) => (
                                    <option key={stream._id} value={stream._id}>
                                        {stream.stream}
                                    </option>
                                ))}
                            </Form.Control>
                        </Form.Group>
                    </Col>
                </Row>
                <div style={{ height: '300px', overflowY: 'scroll', padding: '10px', backgroundColor: '#f0f0f0' }}>
                    {messages.map((message, index) => (
                        <div key={index} className={message.userId === userData?._id ? 'message-sent' : 'message-received'}>
                            <strong>{message.userId === userData?._id ? 'You' : 'Mentor'}:</strong>
                            <p>{message.text}</p>
                        </div>
                    ))}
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
    );
};

export default ChatModal;
