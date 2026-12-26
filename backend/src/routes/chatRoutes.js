const express = require('express');
const {
  getConversations,
  postConversation,
} = require('../controllers/chatController');
const { requireVisitor } = require('../middleware/visitor');

const router = express.Router();

router.use(requireVisitor);

// Chat history fetch and prompt submission endpoints.
router.get('/conversations', getConversations);
router.post('/conversations', postConversation);

module.exports = router;
