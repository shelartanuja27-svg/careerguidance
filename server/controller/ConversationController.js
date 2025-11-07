// controllers/conversationController.js
import mongoose from "mongoose";
import Conversation from "../models/Converstaion.js";

const getCurrentTime = () => {
    const now = new Date();
    const hours = now.getHours().toString().padStart(2, '0');
    const minutes = now.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
};

export const createOrUpdateConversation = async (req, res) => {
    const { user_id, expert_id, course, stream, message } = req.body;

    // Validate ObjectId fields
    // if (!mongoose.Types.ObjectId.isValid(user_id) ||
    //     (expert_id && !mongoose.Types.ObjectId.isValid(expert_id)) ||
    //     !mongoose.Types.ObjectId.isValid(course) ||
    //     !mongoose.Types.ObjectId.isValid(stream)) {
    //     return res.status(400).json({ error: 'Invalid ObjectId format.' });
    // }

    // Add current time and date to each message
    const messageWithTime = message.map(msg => ({
        ...msg,
        time: msg.time || getCurrentTime(), // Use existing time or add current time
        date: msg.date || new Date(), // Use existing date or add current date
        user_id: msg.user_id,
        expert_id: msg.expert_id // Use provided expert_id or fallback to default
    }));

    try {
        // Check if a conversation already exists with the same user_id, expert_id, course, and stream
        let conversation = await Conversation.findOne({ user_id, course, stream });

        if (conversation) {
            // Append new messages to the existing conversation
            conversation.message = [...conversation.message, ...messageWithTime];
            conversation.course = course;
            conversation.stream = stream;

            // Save the updated conversation
            await conversation.save();
            return res.status(200).json(conversation);
        } else {
            // Create a new conversation if it doesn't exist
            const newConversation = new Conversation({
                user_id,
                expert_id: expert_id || null, // Default to null if not provided
                course,
                stream,
                message: messageWithTime,
            });

            await newConversation.save();
            return res.status(201).json(newConversation);
        }
    } catch (error) {
        console.log(error);
        res.status(400).json({ error: error.message });
    }
};

// Get a conversation by ID
export const getConversationById = async (req, res) => {
    try {
        const conversation = await Conversation.findById(req.params.id);
        if (!conversation) return res.status(404).json({ error: 'Conversation not found' });
        return res.status(200).json(conversation);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};


export const getConversationByUserAndDepartmentAndSubDepartment = async (req, res) => {
    const { user_id, course, stream } = req.params;
    try {

        let conversation = await Conversation.findOne({ user_id, course, stream });

        if (!conversation) return res.status(404).json({ error: 'Conversation not found' });
        return res.status(200).json(conversation);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

export const findByDepartmentAndSubDepartment = async (req, res) => {
    const { course, stream } = req.params;
    console.log(course, stream)
    try {

        let conversation = await Conversation.find({ course, stream });

        console.log(conversation)
        if (!conversation) return res.status(404).json({ error: 'Conversation not found' });
        return res.status(200).json(conversation);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
}

// Update a conversation
export const updateConversation = async (req, res) => {
    const { id } = req.params;
    const { user_id, expert_id, course, subdepartment, conversation } = req.body;

    try {
        const updatedConversation = await Conversation.findByIdAndUpdate(
            id,
            { user_id, expert_id, course, subdepartment, conversation },
            { new: true }
        );
        if (!updatedConversation) return res.status(404).json({ error: 'Conversation not found' });
        res.json(updatedConversation);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// Delete a conversation
export const deleteConversation = async (req, res) => {
    try {
        const deletedConversation = await Conversation.findByIdAndDelete(req.params.id);
        if (!deletedConversation) return res.status(404).json({ error: 'Conversation not found' });
        res.json({ message: 'Conversation deleted successfully' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};
