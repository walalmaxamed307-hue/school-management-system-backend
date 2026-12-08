const mongoose = require('mongoose')

const schoolSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, trim: true },
    address: { type: String, trim: true },
    logoUrl: { type: String, trim: true },
    isActive: { type: Boolean, default: true },
    // Lacagta subscription-ka waxaa lagu xaqiijiyaa bil kasta. Bisha uu
    // paidForMonth ka duwan yahay bisha hadda, school-ku si otomaatig ah
    // wuxuu noqdaa unpaid ilaa Platform Admin dib u bixiyo/ugu calaamadeeyo.
    // Existing schools retain access until the platform admin explicitly
    // starts managing their subscription. Newly-created schools are set to
    // "unpaid" in platformSchoolController.
    subscriptionStatus: { type: String, enum: ['paid', 'unpaid'], default: 'paid' },
    subscriptionPaidMonth: { type: String, default: null, match: /^\d{4}-\d{2}$/ },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
)

module.exports = mongoose.model('School', schoolSchema)
