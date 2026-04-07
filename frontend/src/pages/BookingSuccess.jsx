import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { CheckCircle, Calendar, MapPin, Clock, ArrowRight, Sparkles } from "lucide-react";
import { Button } from "../components/ui/button";
import axios from "axios";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const LOGO_URL = "https://customer-assets.emergentagent.com/job_sme-futures-literacy/artifacts/3tzepn8i_Capital%20Case_20260407_063023_0000.png";

export default function BookingSuccess() {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState("checking");
  const [booking, setBooking] = useState(null);
  const sessionId = searchParams.get("session_id");

  useEffect(() => {
    const pollPaymentStatus = async (attempts = 0) => {
      const maxAttempts = 5;
      const pollInterval = 2000;

      if (attempts >= maxAttempts) {
        setStatus("timeout");
        return;
      }

      try {
        const response = await axios.get(`${API}/booking/status/${sessionId}`);
        const data = response.data;

        if (data.payment_status === "paid") {
          setStatus("success");
          setBooking(data);
          return;
        } else if (data.status === "expired") {
          setStatus("expired");
          return;
        }

        setTimeout(() => pollPaymentStatus(attempts + 1), pollInterval);
      } catch (error) {
        console.error("Error checking payment status:", error);
        if (attempts >= maxAttempts - 1) {
          setStatus("error");
        } else {
          setTimeout(() => pollPaymentStatus(attempts + 1), pollInterval);
        }
      }
    };

    if (sessionId) {
      pollPaymentStatus();
    } else {
      setStatus("no_session");
    }
  }, [sessionId]);

  return (
    <div className="min-h-screen bg-[#0A1628] flex items-center justify-center px-6">
      {/* Background effects */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div 
          animate={{ scale: [1, 1.2, 1], opacity: [0.2, 0.3, 0.2] }}
          transition={{ duration: 4, repeat: Infinity }}
          className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#4E79A7]/20 rounded-full blur-3xl"
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 max-w-lg w-full text-center"
      >
        {/* Logo */}
        <div className="mb-8">
          <img src={LOGO_URL} alt="Capital Case" className="h-16 w-auto mx-auto" />
        </div>

        {status === "checking" && (
          <div className="space-y-6">
            <div className="w-16 h-16 border-4 border-[#4E79A7] border-t-transparent rounded-full animate-spin mx-auto" />
            <h1 className="text-2xl font-bold text-white">Verifying Payment...</h1>
            <p className="text-[#B8D4E8]">Please wait while we confirm your booking.</p>
          </div>
        )}

        {status === "success" && (
          <div className="space-y-8">
            <motion.div 
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="w-20 h-20 bg-gradient-to-br from-[#4E79A7]/30 to-[#1E3A5F]/30 rounded-full flex items-center justify-center mx-auto border border-[#4E79A7]/50"
            >
              <CheckCircle className="w-12 h-12 text-[#4E79A7]" />
            </motion.div>
            
            <div className="space-y-4">
              <h1 className="text-3xl md:text-4xl font-extrabold text-white">
                Booking Confirmed!
              </h1>
              <p className="text-[#B8D4E8]">
                Thank you for registering for the exclusive roundtable session.
              </p>
            </div>

            <div className="p-6 bg-[#0D1E33] border border-[#4E79A7]/30 rounded-sm text-left space-y-4">
              <div className="flex items-center gap-2 text-[#E5A93C] font-semibold">
                <Sparkles className="w-5 h-5" />
                Event Details
              </div>
              
              <div className="flex items-center gap-3 text-white/80">
                <Calendar className="w-5 h-5 text-[#4E79A7]" />
                <span>16th April 2025</span>
              </div>
              <div className="flex items-center gap-3 text-white/80">
                <Clock className="w-5 h-5 text-[#4E79A7]" />
                <span>4:00 PM onwards</span>
              </div>
              <div className="flex items-center gap-3 text-white/80">
                <MapPin className="w-5 h-5 text-[#4E79A7]" />
                <span>Fairfield by Marriott, Ahmedabad</span>
              </div>

              {booking && (
                <div className="pt-4 border-t border-[#4E79A7]/30">
                  <p className="text-sm text-[#B8D4E8]">
                    Booking ID: <span className="text-white font-mono">{booking.booking_id}</span>
                  </p>
                  <p className="text-sm text-[#B8D4E8]">
                    Amount Paid: <span className="text-white">${booking.amount} {booking.currency.toUpperCase()}</span>
                  </p>
                </div>
              )}
            </div>

            <p className="text-[#B8D4E8] text-sm">
              A confirmation email will be sent to your registered email address.
            </p>

            <Link to="/">
              <Button
                data-testid="back-to-home-btn"
                className="bg-gradient-to-r from-[#4E79A7] to-[#1E3A5F] hover:from-[#5A8BBF] hover:to-[#2A4A6F] text-white font-semibold px-8 py-4 rounded-sm"
              >
                Back to Home
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
        )}

        {(status === "timeout" || status === "error" || status === "no_session") && (
          <div className="space-y-6">
            <div className="w-20 h-20 bg-yellow-500/10 rounded-full flex items-center justify-center mx-auto border border-yellow-500/30">
              <CheckCircle className="w-12 h-12 text-yellow-500" />
            </div>
            
            <h1 className="text-2xl font-bold text-white">
              {status === "no_session" ? "Invalid Session" : "Verification Pending"}
            </h1>
            <p className="text-[#B8D4E8]">
              {status === "no_session" 
                ? "No booking session found. Please try booking again."
                : "We're still confirming your payment. Please check your email for confirmation."}
            </p>

            <Link to="/">
              <Button className="bg-gradient-to-r from-[#4E79A7] to-[#1E3A5F] text-white font-semibold px-8 py-4 rounded-sm">
                Back to Home
              </Button>
            </Link>
          </div>
        )}

        {status === "expired" && (
          <div className="space-y-6">
            <h1 className="text-2xl font-bold text-white">Session Expired</h1>
            <p className="text-[#B8D4E8]">
              Your payment session has expired. Please try booking again.
            </p>
            <Link to="/">
              <Button className="bg-gradient-to-r from-[#4E79A7] to-[#1E3A5F] text-white font-semibold px-8 py-4 rounded-sm">
                Book Again
              </Button>
            </Link>
          </div>
        )}
      </motion.div>
    </div>
  );
}
