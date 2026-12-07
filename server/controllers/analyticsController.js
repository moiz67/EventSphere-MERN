import Expo from '../models/Expo.js';
import Exhibitor from '../models/Exhibitor.js';
import Booth from '../models/Booth.js';
import Session from '../models/Session.js';
import User from '../models/User.js';
import Registration from '../models/Registration.js';

export const getDashboardAnalytics = async (req, res, next) => {
  try {
    const totalExpos = await Expo.countDocuments();
    const totalExhibitors = await Exhibitor.countDocuments();
    const totalAttendees = await User.countDocuments({ role: 'attendee' });
    const totalBooths = await Booth.countDocuments();

    const occupiedBooths = await Booth.countDocuments({ status: 'OCCUPIED' });
    const reservedBooths = await Booth.countDocuments({ status: 'RESERVED' });
    const availableBooths = await Booth.countDocuments({ status: 'AVAILABLE' });

    const totalRegistrations = await Registration.countDocuments();

    // Booth occupancy percentage
    const occupancyRate = totalBooths > 0 ? Math.round((occupiedBooths / totalBooths) * 100) : 0;

    // Booth distribution by category
    const boothCategories = await Booth.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);

    // Popular sessions by actual attendance count
    const popularSessions = await Session.aggregate([
      {
        $addFields: {
          attendeeCount: { $size: { $ifNull: ['$attendees', []] } }
        }
      },
      { $sort: { attendeeCount: -1, createdAt: -1 } },
      { $limit: 5 },
      {
        $project: {
          title: 1,
          category: 1,
          date: 1,
          startTime: 1,
          location: 1,
          attendees: 1,
          capacity: 1,
          attendeeCount: 1
        }
      }
    ]);

    // Real registration trends aggregated by month (with sensible fallback if DB is fresh)
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const rawTrends = await Registration.aggregate([
      {
        $group: {
          _id: { $month: '$createdAt' },
          registrations: { $sum: 1 },
          checkIns: {
            $sum: { $cond: [{ $eq: ['$status', 'checked-in'] }, 1, 0] }
          }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    const registrationTrends = rawTrends.length > 0
      ? rawTrends.map((t) => ({
          month: monthNames[(t._id || 1) - 1] || 'N/A',
          registrations: t.registrations,
          checkIns: t.checkIns
        }))
      : [
          { month: 'Current', registrations: totalRegistrations, checkIns: 0 }
        ];

    res.json({
      metrics: {
        totalExpos,
        totalExhibitors,
        totalAttendees,
        totalBooths,
        occupiedBooths,
        reservedBooths,
        availableBooths,
        totalRegistrations,
        occupancyRate
      },
      boothCategories: boothCategories.map(c => ({ name: c._id || 'Unassigned', count: c.count })),
      popularSessions,
      registrationTrends
    });
  } catch (error) {
    next(error);
  }
};
