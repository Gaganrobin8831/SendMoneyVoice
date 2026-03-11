import Pay from "../models/paymentModel.js";
import User from "../models/User.js";


// Create a new payment/transaction
export async function createPayment(req, res) {
  try {
    const { upiId, Amount } = req.body;
    const {id} = req.params;
    console.log(req.body);

    // Validate input
    if (!upiId || !Amount) {
      return res.status(400).json({ message: "UPI ID and Amount are required" });
    }
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    user.Amount = (user.Amount || 0) - Amount;
    await user.save();

    // Create new payment record
    const payment = new Pay({
      upiId,
      Amount,
      userId: id
    });

    await payment.save();

    return res.status(201).json({
      message: "Payment created successfully",
      data: payment
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: error.message });
  }
}

// Get all payments
export const getAllPayments = async (req, res) => {
  try {
    const payments = await Pay.find().sort({ createdAt: -1 }); // Sort by newest first
    
    if (payments.length === 0) {
      return res.status(404).json({ message: "No payments found" });
    }
    
    return res.status(200).json({
      message: "Payments retrieved successfully",
      data: payments
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

// Get payment by ID
export const getPaymentById = async (req, res) => {
  try {
    const payment = await Pay.findById(req.params.id);
    
    if (!payment) {
      return res.status(404).json({ message: "Payment not found" });
    }
    
    return res.status(200).json({
      message: "Payment retrieved successfully",
      data: payment
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

// Get payments by UPI ID
export const getPaymentsByUpiId = async (req, res) => {
  try {
    const { upiId } = req.params;
    
    const payments = await Pay.find({ upiId }).sort({ createdAt: -1 });
    
    if (payments.length === 0) {
      return res.status(404).json({ message: "No payments found for this UPI ID" });
    }
    
    return res.status(200).json({
      message: "Payments retrieved successfully",
      data: payments
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

// Update payment by ID
export const updatePaymentById = async (req, res) => {
  try {
    const payment = await Pay.findByIdAndUpdate(
      { _id: req.params.id }, 
      req.body, 
      { returnDocument: "after" }
    );
    
    if (!payment) {
      return res.status(404).json({ message: "Payment not found" });
    }
    
    console.log(payment);
    return res.status(200).json({
      message: "Payment updated successfully",
      data: payment
    });
    
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

// Delete payment by ID
export async function deletePayment(req, res) {
  const { id } = req.params;
  
  try {
    const payment = await Pay.findByIdAndDelete(id);
    
    if (!payment) {
      return res.status(404).json({ message: "Payment not found" });
    }
    
    return res.status(200).json({ 
      message: "Payment deleted successfully", 
      data: payment 
    });
    
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
}

// Get total amount by UPI ID (aggregation)
export const getTotalAmountByUpiId = async (req, res) => {
  try {
    const { upiId } = req.params;
    
    const result = await Pay.aggregate([
      { $match: { upiId: upiId } },
      { $group: {
        _id: "$upiId",
        totalAmount: { $sum: "$Amount" },
        count: { $sum: 1 }
      }}
    ]);
    
    if (result.length === 0) {
      return res.status(404).json({ message: "No payments found for this UPI ID" });
    }
    
    return res.status(200).json({
      message: "Total amount retrieved successfully",
      data: {
        upiId: result[0]._id,
        totalAmount: result[0].totalAmount,
        transactionCount: result[0].count
      }
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

// Get total amount across all payments
export const getTotalAmountAll = async (req, res) => {
  try {
    const result = await Pay.aggregate([
      { $group: {
        _id: null,
        totalAmount: { $sum: "$Amount" },
        totalTransactions: { $sum: 1 }
      }}
    ]);
    
    return res.status(200).json({
      message: "Total amount retrieved successfully",
      data: {
        totalAmount: result[0]?.totalAmount || 0,
        totalTransactions: result[0]?.totalTransactions || 0
      }
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

// Get payments within date range
export const getPaymentsByDateRange = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    const payments = await Pay.find({
      createdAt: {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      }
    }).sort({ createdAt: -1 });
    
    return res.status(200).json({
      message: "Payments retrieved successfully",
      data: payments
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};