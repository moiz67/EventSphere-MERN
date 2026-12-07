import Itinerary from '../models/Itinerary.js';
import Expo from '../models/Expo.js';

export const getMyItinerary = async (req, res, next) => {
  try {
    let items = await Itinerary.find({ userId: req.user._id }).sort({ orderIndex: 1, createdAt: 1 });

    // Seed default starter itinerary if empty
    if (items.length === 0) {
      const firstExpo = await Expo.findOne().sort({ createdAt: 1 }).select('_id');
      if (firstExpo) {
        const defaultItems = [
          { userId: req.user._id, expoId: firstExpo._id, time: '10:00 AM', title: 'Keynote: The Future of Global AI', location: 'Hall A (Arena Main Stage)', category: 'Artificial Intelligence', type: 'keynote', orderIndex: 0 },
          { userId: req.user._id, expoId: firstExpo._id, time: '11:30 AM', title: 'Visit TechCorp Global AI Booth', location: 'Booth A-102 (Sector A)', category: 'Exhibitor', type: 'booth', orderIndex: 1 },
          { userId: req.user._id, expoId: firstExpo._id, time: '01:00 PM', title: 'Executive Networking Lunch', location: 'Executive Cafe & Food Court', category: 'Dining', type: 'meal', orderIndex: 2 },
          { userId: req.user._id, expoId: firstExpo._id, time: '02:30 PM', title: 'Cloud Native Infrastructure Workshop', location: 'Conference Breakout Hall 1', category: 'Cloud Computing', type: 'session', orderIndex: 3 }
        ];
        items = await Itinerary.insertMany(defaultItems);
      }
    }

    res.json(items);
  } catch (err) {
    next(err);
  }
};

export const addItineraryItem = async (req, res, next) => {
  try {
    const { expoId, time, title, location, category, type, notes, orderIndex } = req.body;
    let resolvedExpoId = expoId;
    if (!resolvedExpoId || resolvedExpoId === '660000000000000000000001') {
      const firstExpo = await Expo.findOne().sort({ createdAt: 1 }).select('_id');
      resolvedExpoId = firstExpo?._id;
    }

    const item = await Itinerary.create({
      userId: req.user._id,
      expoId: resolvedExpoId,
      time,
      title,
      location,
      category,
      type,
      notes,
      orderIndex
    });
    res.status(201).json(item);
  } catch (err) {
    next(err);
  }
};

export const updateItineraryItem = async (req, res, next) => {
  try {
    const allowedFields = ['time', 'title', 'location', 'category', 'type', 'notes', 'completed', 'orderIndex'];
    const updates = {};
    for (const key of allowedFields) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }

    const item = await Itinerary.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      updates,
      { new: true, runValidators: true }
    );
    if (!item) return res.status(404).json({ message: 'Itinerary item not found' });
    res.json(item);
  } catch (err) {
    next(err);
  }
};

export const deleteItineraryItem = async (req, res, next) => {
  try {
    const deleted = await Itinerary.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!deleted) return res.status(404).json({ message: 'Itinerary item not found' });
    res.json({ message: 'Itinerary item removed' });
  } catch (err) {
    next(err);
  }
};
