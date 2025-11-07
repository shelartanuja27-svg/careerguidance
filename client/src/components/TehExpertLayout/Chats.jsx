import React, { useEffect, useState, useRef } from 'react';
import { useTechExpertData } from '../../utils/Cookies';
import { getChatById, getMessagesByDepartmentAndSubDepartment, getUsers, sendMessage, getAllErrorTypes } from '../../utils/api';
import { Button, Col, Container, Row, Form, Modal } from 'react-bootstrap';

const Chats = () => {
    const { techExpert: expertData } = useTechExpertData();
    const [chats, setChats] = useState([]);
    const [users, setUsers] = useState([]);
    const [showChatModal, setShowChatModal] = useState(false);
    const [selectedChat, setSelectedChat] = useState(null);
    const [newMessage, setNewMessage] = useState('');
    const [messages, setMessages] = useState([]);
    const [streams, setStreams] = useState([]);
    const [selectedStream, setSelectedStream] = useState({});

    const messagesEndRef = useRef(null);
    const intervalRef = useRef(null);

    useEffect(() => {
        fetchStreams();
        fetchUsers();
    }, []);

    useEffect(() => {
        if (selectedStream) {
            if (selectedStream._id) {
                fetchChats();
            }
        }
    }, [selectedStream]);

    useEffect(() => {
        if (showChatModal && selectedChat) {
            fetchMessages(selectedChat._id);

            intervalRef.current = setInterval(() => {
                fetchMessages(selectedChat._id);
            }, 4000);
        }

        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        };
    }, [showChatModal, selectedChat]);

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

    const fetchChats = async () => {
        try {
            if (selectedStream._id) {
                const response = await getMessagesByDepartmentAndSubDepartment(expertData.course.id, selectedStream._id);
                if (response.ok) {
                    const data = await response.json();
                    setChats(data);
                }
            }
        } catch (error) {
            console.error("Error while fetching chats: ", error);
        }
    };

    const fetchUsers = async () => {
        try {
            const response = await getUsers();
            if (response.ok) {
                const data = await response.json();
                setUsers(Array.isArray(data) ? data : []);
            }
        } catch (error) {
            console.error("Error while fetching users: ", error);
        }
    };

    const fetchMessages = async (chatId) => {
        try {
            const response = await getChatById(chatId);
            if (response.ok) {
                const data = await response.json();
                setMessages(data.message || []);
            }
        } catch (error) {
            console.error("Error while fetching messages: ", error);
        }
    };

    const openChatModal = async (chat) => {
        try {
            const response = await getChatById(chat._id);
            if (response.ok) {
                setSelectedChat(chat);
                fetchMessages(chat._id);
            }
        } catch (err) {
            console.log("Failed to load chat after selecting", err);
        }
        setShowChatModal(true);
    };

    const closeChatModal = () => {
        setShowChatModal(false);
        setSelectedChat(null);
        setNewMessage('');
        setMessages([]);
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
        }
    };

    const handleSendMessage = async () => {
        if (newMessage.trim() && selectedChat) {
            const today = new Date();
            const formattedDate = today.toISOString().split('T')[0];

            const newMessageObject = {
                user_id: expertData._id,
                message: newMessage,
                expert_id: expertData._id,
                date: formattedDate
            };

            try {
                const response = await sendMessage({
                    user_id: selectedChat.user_id,
                    expert_id: expertData._id,
                    course: expertData.course.id,
                    stream: selectedChat.stream,
                    message: [newMessageObject]
                });

                if (response.ok) {
                    setMessages(prevMessages => [...prevMessages, newMessageObject]);
                    setNewMessage('');
                    if (messagesEndRef.current) {
                        messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
                    }
                } else {
                    console.error("Failed to send message");
                }
            } catch (error) {
                console.error("Error while sending message: ", error);
            }
        }
    };

    const groupMessagesByDate = () => {
        return messages.reduce((acc, msg) => {
            let date;

            if (msg.date) {
                if (typeof msg.date === 'string') {
                    date = new Date(msg.date);
                    if (isNaN(date.getTime())) {
                        console.error("Invalid date string:", msg.date);
                        date = new Date();
                    }
                } else if (msg.date instanceof Date) {
                    date = msg.date;
                } else {
                    console.error("Unsupported date type:", msg.date);
                    date = new Date();
                }
            } else {
                console.error("Date is undefined for message:", msg);
                date = new Date();
            }

            const dateStr = date.toISOString().split('T')[0];

            if (!acc[dateStr]) {
                acc[dateStr] = [];
            }
            acc[dateStr].push(msg);
            return acc;
        }, {});
    };

    const renderMessages = () => {
        const groupedMessages = groupMessagesByDate();
        return Object.entries(groupedMessages).map(([date, chat], dateIndex) => (
            <div className='pt-4' key={`date-${dateIndex}`}>
                <div style={{ textAlign: 'center', margin: '10px 0', fontSize: '14px', color: '#888' }}>
                    <small>{date}</small>
                </div>
                {chat.map((msg, msgIndex) => {
                    const { _id, time, message, user_id } = msg;
                    const user = users.find(u => u._id === user_id);
                    const userName = user ? `${user.firstName} ${user.lastName}` : 'Unknown User';
                    const isUserMessage = user_id === selectedChat?.user_id;
                    return (
                        <div
                            key={`msg-${msgIndex}-${_id}`}
                            className={`mb-3 d-flex ${!isUserMessage ? 'justify-content-end' : 'justify-content-start'}`}
                        >
                            <div
                                className={`p-3 rounded ${isUserMessage ? 'bg-primary text-white' : 'bg-light text-dark'}`}
                                style={{ maxWidth: '80%', borderRadius: '20px', position: 'relative', marginBottom: '10px' }}
                            >
                                <div style={{ fontSize: '16px', marginBottom: '5px' }}>
                                    <strong>{!isUserMessage ? 'You' : `${userName}`}</strong>
                                </div>
                                <p>{message}</p>
                                <small>{time}</small>
                            </div>
                        </div>
                    );
                })}
            </div>
        ));
    };

    useEffect(() => {
        if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages]);

    const handleStreamSelect = (stream) => {
        setSelectedStream(stream);
        fetchChats(); // Fetch chats for the selected stream
    };

    return (
        <div>
            <Container className='container-1'>
                <div className='form-2'>
                    <Row>
                        <Col sm={6}>
                            <h2>Select Stream</h2>
                        </Col>
                        <Col xs={6}>
                            <Form.Control as="select" onChange={(e) => handleStreamSelect(streams.find(s => s._id === e.target.value))}>
                                <option value="">Select a stream</option>
                                {streams.map(stream => (
                                    <option key={stream._id} value={stream._id}>{stream.stream}</option>
                                ))}
                            </Form.Control>
                        </Col>
                    </Row>

                    <Row className='pt-5'>
                        {chats.map(chat => {
                            const user = users.find(u => u._id === chat.user_id);
                            const userName = user ? `${user.firstName} ${user.lastName}` : 'Unknown User';
                            return (
                                <Row key={chat._id} className="mb-3">
                                    <Col sm={6}>
                                        Chat with <b>{userName}</b>
                                    </Col>
                                    <Col sm={4}>
                                        <Button variant="link" onClick={() => openChatModal(chat)}>Open Chat</Button>
                                    </Col>
                                </Row>
                            );
                        })}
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
                    <Modal.Title>Chat with {selectedChat ? `${users.find(u => u._id === selectedChat.user_id)?.firstName} ${users.find(u => u._id === selectedChat.user_id)?.lastName}` : 'Mentor'}</Modal.Title>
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
        </div>
    );
};

export default Chats;
