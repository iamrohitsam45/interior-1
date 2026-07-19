import ContactMessage from "../models/ContactMessage.js";

// POST /api/contact
export async function createMessage(req, res, next) {
  try {
    const { name, email, space, message } = req.body;
    const doc = await ContactMessage.create({ name, email, space, message });
    res.status(201).json({ received: true, id: doc._id });
  } catch (err) {
    next(err);
  }
}

// GET /api/contact — simple listing for a future admin view
export async function listMessages(req, res, next) {
  try {
    const messages = await ContactMessage.find().sort({ createdAt: -1 });
    res.json({ total: messages.length, messages });
  } catch (err) {
    next(err);
  }
}
