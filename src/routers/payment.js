import express from "express";
import {
  createPayment,
  getAllPayments,
  getPaymentById,
  getPaymentsByUpiId,
  updatePaymentById,
  deletePayment,
  getTotalAmountByUpiId,
  getTotalAmountAll,
  getPaymentsByDateRange
} from "../controllers/payment.js";

const router = express.Router();

// Create payment
router.post("/create/:id", createPayment);

// Get all payments
router.get("/all", getAllPayments);

// Get total amount across all payments
router.get("/total/all", getTotalAmountAll);

// Get payments by date range (query params: startDate, endDate)
router.get("/date-range", getPaymentsByDateRange);

// Get payments by UPI ID
router.get("/upi/:upiId", getPaymentsByUpiId);

// Get total amount by UPI ID
router.get("/upi/:upiId/total", getTotalAmountByUpiId);

// Get payment by ID
router.get("/:id", getPaymentById);

// Update payment by ID
router.put("/update/:id", updatePaymentById);

// Delete payment by ID
router.delete("/del/:id", deletePayment);

export default router;