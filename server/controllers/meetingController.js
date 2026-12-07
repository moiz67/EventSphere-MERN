import Meeting from '../models/Meeting.js';
import Exhibitor from '../models/Exhibitor.js';
import Expo from '../models/Expo.js';

export const getMeetings = async (req, res, next) => {
  try {
    let query = {};
    if (req.user.role === 'attendee') {
      query.attendeeId = req.user._id;
    } else if (req.user.role === 'exhibitor') {
      const exhibitors = await Exhibitor.find({ userId: req.user._id }).select('_id');
      const exhibitorIds = exhibitors.map((e) => e._id);
      if (exhibitorIds.length === 0) {
        return res.json([]);
      }
      query.exhibitorId = { $in: exhibitorIds };
    }

    const meetings = await Meeting.find(query)
      .populate('attendeeId', 'name email company avatar')
      .populate('exhibitorId', 'companyName logo category boothNumber')
      .populate('expoId', 'title location')
      .sort({ createdAt: -1 });

    res.json(meetings);
  } catch (err) {
    next(err);
  }
};

export const createMeeting = async (req, res, next) => {
  try {
    const { exhibitorId, expoId, date, time, purpose, boothNumber, location } = req.body;
    let resolvedExpoId = expoId;
    if (!resolvedExpoId) {
      const firstExpo = await Expo.findOne().sort({ createdAt: 1 }).select('_id');
      resolvedExpoId = firstExpo?._id;
    }

    const meeting = await Meeting.create({
      attendeeId: req.user._id,
      exhibitorId,
      ...(resolvedExpoId && { expoId: resolvedExpoId }),
      date,
      time,
      purpose,
      boothNumber: boothNumber || 'Assigned Booth',
      location: location || 'Exhibitor Booth',
      status: 'pending'
    });

    const populated = await Meeting.findById(meeting._id)
      .populate('attendeeId', 'name email company')
      .populate('exhibitorId', 'companyName logo')
      .populate('expoId', 'title location');

    res.status(201).json(populated);
  } catch (err) {
    next(err);
  }
};

export const updateMeetingStatus = async (req, res, next) => {
  try {
    const { status, notes } = req.body;
    const existing = await Meeting.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ message: 'Meeting not found' });
    }

    const isAttendee = existing.attendeeId?.toString() === req.user._id.toString();
    const exhibitorProfiles = await Exhibitor.find({ userId: req.user._id }).select('_id');
    const isExhibitor = exhibitorProfiles.some((e) => e._id.toString() === existing.exhibitorId?.toString());

    if (req.user.role !== 'admin' && !isAttendee && !isExhibitor) {
      return res.status(403).json({ message: 'Not authorized to update this meeting' });
    }

    const meeting = await Meeting.findByIdAndUpdate(
      req.params.id,
      { status, ...(notes !== undefined && { notes }) },
      { new: true, runValidators: true }
    )
      .populate('attendeeId', 'name email company')
      .populate('exhibitorId', 'companyName logo')
      .populate('expoId', 'title location');

    res.json(meeting);
  } catch (err) {
    next(err);
  }
};
