const express = require('express');
const TimeOffRequest = require('../models/TimeOffRequest');
const User = require('../models/User');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Create a new time-off request
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { leaveType, startDate, endDate, days, reason } = req.body;

    // Validate input
    if (!leaveType || !startDate || !endDate || !days) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    // Check if user has enough leave balance
    const balance = await User.getLeaveBalance(req.user.userId);
    const availableDays = leaveType === 'annual' ? balance.annualLeaveDays : balance.sickLeaveDays;
    
    if (days > availableDays) {
      return res.status(400).json({ 
        error: `Insufficient leave balance. You have ${availableDays} ${leaveType} days remaining.` 
      });
    }

    // Create request
    const requestId = await TimeOffRequest.create({
      userId: req.user.userId,
      leaveType,
      startDate,
      endDate,
      days,
      reason
    });

    res.status(201).json({ 
      message: 'Time-off request submitted successfully', 
      requestId 
    });
  } catch (error) {
    console.error('Error creating request:', error);
    res.status(500).json({ error: 'Failed to create time-off request' });
  }
});

// Get all requests (manager sees all, employee sees their own)
router.get('/', authenticateToken, async (req, res) => {
  try {
    let requests;
    
    if (req.user.role === 'manager') {
      requests = await TimeOffRequest.getAll();
    } else {
      requests = await TimeOffRequest.getByUserId(req.user.userId);
    }

    res.json(requests);
  } catch (error) {
    console.error('Error fetching requests:', error);
    res.status(500).json({ error: 'Failed to fetch time-off requests' });
  }
});

// Get pending requests (manager only)
router.get('/pending', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'manager') {
      return res.status(403).json({ error: 'Manager access required' });
    }

    const requests = await TimeOffRequest.getPending();
    res.json(requests);
  } catch (error) {
    console.error('Error fetching pending requests:', error);
    res.status(500).json({ error: 'Failed to fetch pending requests' });
  }
});

// Get request by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const request = await TimeOffRequest.findById(req.params.id);
    
    if (!request) {
      return res.status(404).json({ error: 'Request not found' });
    }

    // Check if user has permission to view this request
    if (req.user.role !== 'manager' && request.userId !== req.user.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json(request);
  } catch (error) {
    console.error('Error fetching request:', error);
    res.status(500).json({ error: 'Failed to fetch request' });
  }
});

// Approve or reject a request (manager only)
router.patch('/:id/review', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'manager') {
      return res.status(403).json({ error: 'Manager access required' });
    }

    const { status, reviewComment } = req.body;
    const requestId = req.params.id;

    // Validate status
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status. Must be "approved" or "rejected"' });
    }

    // Get the request details
    const request = await TimeOffRequest.findById(requestId);
    if (!request) {
      return res.status(404).json({ error: 'Request not found' });
    }

    if (request.status !== 'pending') {
      return res.status(400).json({ error: 'Request has already been reviewed' });
    }

    // Update request status
    await TimeOffRequest.updateStatus(requestId, status, req.user.userId, reviewComment);

    // If approved, deduct from user's leave balance
    if (status === 'approved') {
      await User.updateLeaveBalance(request.userId, request.leaveType, request.days);
    }

    res.json({ 
      message: `Request ${status} successfully`,
      status 
    });
  } catch (error) {
    console.error('Error reviewing request:', error);
    res.status(500).json({ error: 'Failed to review request' });
  }
});

// Get statistics
router.get('/stats/summary', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.role === 'employee' ? req.user.userId : null;
    const stats = await TimeOffRequest.getStats(userId);
    
    res.json(stats);
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
});

module.exports = router;
