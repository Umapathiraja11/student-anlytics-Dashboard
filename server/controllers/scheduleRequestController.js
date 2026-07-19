import { ScheduleChangeRequest } from '../models/ScheduleChangeRequest.js';

export async function createRequest(req, res, next) {
  try {
    const { title, details } = req.body;
    if (!title?.trim()) {
      return res.status(400).json({ message: 'Title is required' });
    }
    if (req.user.role !== 'faculty' || !req.user.facultyId) {
      return res.status(403).json({ message: 'Only linked faculty can submit timetable requests' });
    }
    const doc = await ScheduleChangeRequest.create({
      requestedBy: req.user.sub,
      faculty: req.user.facultyId,
      title: title.trim(),
      details: details?.trim() ?? '',
      status: 'pending',
    });
    const populated = await ScheduleChangeRequest.findById(doc._id)
      .populate('faculty')
      .populate('requestedBy', 'name email');
    res.status(201).json(populated);
  } catch (e) {
    next(e);
  }
}

export async function listRequests(req, res, next) {
  try {
    if (req.user.role === 'student') {
      return res.status(403).json({ message: 'Not allowed' });
    }
    const filter = {};
    if (req.user.role === 'faculty' && req.user.facultyId) {
      filter.faculty = req.user.facultyId;
    } else if (req.user.role !== 'management') {
      return res.status(403).json({ message: 'Not allowed' });
    }
    const list = await ScheduleChangeRequest.find(filter)
      .sort({ createdAt: -1 })
      .populate('faculty')
      .populate('requestedBy', 'name email');
    res.json(list);
  } catch (e) {
    next(e);
  }
}

export async function updateRequestStatus(req, res, next) {
  try {
    const { status, resolutionNote } = req.body;
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'status must be approved or rejected' });
    }
    const doc = await ScheduleChangeRequest.findByIdAndUpdate(
      req.params.id,
      {
        status,
        resolutionNote: resolutionNote?.trim() ?? '',
      },
      { new: true }
    )
      .populate('faculty')
      .populate('requestedBy', 'name email');
    if (!doc) return res.status(404).json({ message: 'Not found' });
    res.json(doc);
  } catch (e) {
    next(e);
  }
}
