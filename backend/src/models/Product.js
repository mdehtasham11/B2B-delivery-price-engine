const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    productId: {
      type: String,
      required: [true, 'Product ID is required'],
      unique: true,
      trim: true,
    },
    sellerId: {
      type: String,
      required: [true, 'Seller ID is required'],
      ref: 'Seller',
    },
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    category: {
      type: String,
      trim: true,
      enum: ['Groceries', 'Beverages', 'Snacks', 'Dairy', 'Staples', 'Other'],
      default: 'Other',
    },
    sellingPrice: {
      type: Number,
      required: [true, 'Selling price is required'],
      min: [0, 'Price cannot be negative'],
    },
    attributes: {
      weight: {
        type: Number,
        required: [true, 'Product weight is required'],
        min: [0.001, 'Weight must be greater than 0'],
      },
      dimensions: {
        length: { type: Number, required: true, min: 0 },
        width:  { type: Number, required: true, min: 0 },
        height: { type: Number, required: true, min: 0 },
      },
    },
    stockQuantity: {
      type: Number,
      default: 0,
      min: 0,
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

productSchema.virtual('volumetricWeight').get(function () {
  const { length, width, height } = this.attributes.dimensions;
  return (length * width * height) / 5000;
});

productSchema.methods.getChargeableWeight = function () {
  return Math.max(this.attributes.weight, this.volumetricWeight);
};

module.exports = mongoose.model('Product', productSchema);
