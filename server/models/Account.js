const mongoose = require('mongoose');

const accountSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    externalId: {
      type: String, // id from the banking source (dummy JSON or TrueLayer), used to avoid duplicate imports
      required: true,
    },
    bankName: {
      type: String,
      required: true,
    },
    accountNumber: {
      type: String,
      required: true,
    },
    accountType: {
      type: String,
      enum: ['Current', 'Savings', 'Credit', 'ISA', 'Other'],
      default: 'Current',
    },
    currency: {
      type: String,
      default: 'GBP',
    },
    balance: {
      type: Number,
      required: true,
      default: 0,
    },
    source: {
      type: String,
      enum: ['dummy', 'truelayer'],
      default: 'dummy',
    },
  },
  { timestamps: true }
);

accountSchema.index({ userId: 1, externalId: 1 }, { unique: true });

module.exports = mongoose.model('Account', accountSchema);
