import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IPayment extends Document {
  studentId: mongoose.Types.ObjectId;
  usn: string;
  feeCategories: {
    collegeFees: boolean;
    developmentFees: boolean;
    examinationFees: boolean;
    hostelFees: {
      selected: boolean;
      blockType?: 'N-Block' | 'V-Block' | 'PG';
    };
  };
  totalAmount: number;
  paymentMethod: 'crypto' | 'card' | 'upi' | 'netbanking';
  paymentStatus: 'Pending' | 'Completed' | 'Failed';
  
  // Crypto payment fields
  transactionHash?: string;
  walletAddress?: string;
  blockNumber?: number;
  network?: string;
  
  invoiceUrl?: string;
  paidAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const PaymentSchema: Schema = new Schema({
  studentId: {
    type: Schema.Types.ObjectId,
    ref: 'Student',
    required: true,
    index: true
  },
  usn: { 
    type: String, 
    required: true,
    uppercase: true,
    index: true
  },
  feeCategories: {
    collegeFees: { type: Boolean, default: false },
    developmentFees: { type: Boolean, default: false },
    examinationFees: { type: Boolean, default: false },
    hostelFees: {
      selected: { type: Boolean, default: false },
      blockType: {
        type: String,
        enum: ['N-Block', 'V-Block', 'PG']
      }
    }
  },
  totalAmount: { 
    type: Number, 
    required: true,
    min: 0
  },
  paymentMethod: {
    type: String,
    enum: ['crypto', 'card', 'upi', 'netbanking'],
    required: true,
    index: true
  },
  paymentStatus: {
    type: String,
    enum: ['Pending', 'Completed', 'Failed'],
    default: 'Pending',
    index: true
  },
  
  // Crypto payment fields
  transactionHash: { 
    type: String,
    unique: true,
    sparse: true,
    lowercase: true
  },
  walletAddress: { 
    type: String,
    lowercase: true
  },
  blockNumber: { 
    type: Number 
  },
  network: { 
    type: String, 
    default: 'sepolia',
    lowercase: true
  },
  
  invoiceUrl: { type: String },
  paidAt: { type: Date }
}, { 
  timestamps: true,
  collection: 'payments'
});

// Indexes for performance
PaymentSchema.index({ studentId: 1, createdAt: -1 });
PaymentSchema.index({ transactionHash: 1 }, { unique: true, sparse: true });
PaymentSchema.index({ usn: 1, paymentStatus: 1 });

const Payment: Model<IPayment> = mongoose.models.Payment || mongoose.model<IPayment>('Payment', PaymentSchema);

export default Payment;
