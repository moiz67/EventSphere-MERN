import Expo from '../models/Expo.js';

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const getExpos = async (req, res, next) => {
  try {
    const { status, category, search } = req.query;
    let query = {};

    if (status) query.status = status;
    if (category) query.category = category;
    if (search) {
      const safeSearch = escapeRegex(search.trim());
      query.$or = [
        { title: { $regex: safeSearch, $options: 'i' } },
        { description: { $regex: safeSearch, $options: 'i' } },
        { location: { $regex: safeSearch, $options: 'i' } }
      ];
    }

    const expos = await Expo.find(query).populate('organizer', 'name email').sort({ startDate: 1 });
    res.json(expos);
  } catch (error) {
    next(error);
  }
};

export const getExpoById = async (req, res, next) => {
  try {
    const expo = await Expo.findById(req.params.id).populate('organizer', 'name email');
    if (!expo) return res.status(404).json({ message: 'Expo not found' });
    res.json(expo);
  } catch (error) {
    next(error);
  }
};

export const createExpo = async (req, res, next) => {
  try {
    const { title, description, theme, location, startDate, endDate, image, capacity, category } = req.body;
    if (!title || !title.trim()) {
      return res.status(400).json({ message: 'Expo title is required' });
    }
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') + '-' + Date.now();

    const expo = await Expo.create({
      title,
      slug,
      description,
      theme,
      location,
      startDate,
      endDate,
      image,
      capacity,
      category,
      organizer: req.user._id
    });

    res.status(201).json(expo);
  } catch (error) {
    next(error);
  }
};

export const updateExpo = async (req, res, next) => {
  try {
    const expo = await Expo.findById(req.params.id);
    if (!expo) return res.status(404).json({ message: 'Expo not found' });

    Object.assign(expo, req.body);
    await expo.save();
    res.json(expo);
  } catch (error) {
    next(error);
  }
};

export const deleteExpo = async (req, res, next) => {
  try {
    const expo = await Expo.findById(req.params.id);
    if (!expo) return res.status(404).json({ message: 'Expo not found' });

    await expo.deleteOne();
    res.json({ message: 'Expo deleted successfully' });
  } catch (error) {
    next(error);
  }
};
