import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { CheckCircle, Calendar, MapPin, Clock, ArrowRight } from "lucide-react";
import { Button } from "../components/ui/button";
import axios from "axios";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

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

        // Continue polling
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
    <div className="min-h-screen bg-[#050505] flex items-center justify-center px-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-lg w-full text-center"
      >
        {status === "checking" && (
          <div className="space-y-6">
            <div className="w-16 h-16 border-4 border-[#E5A93C] border-t-transparent rounded-full animate-spin mx-auto" />
            <h1 className="text-2xl font-bold text-white">Verifying Payment...</h1>
            <p className="text-[#A3A3A3]">Please wait while we confirm your booking.</p>
          </div>
        )}

        {status === "success" && (
          <div className="space-y-8">
            <div className="w-20 h-20 bg-[#E5A93C]/10 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle className="w-12 h-12 text-[#E5A93C]" />
            </div>
            
            <div className="space-y-4">
              <h1 className="text-3xl md:text-4xl font-extrabold text-white">
                Booking Confirmed!
              </h1>
              <p className="text-[#A3A3A3]">
                Thank you for registering for the exclusive roundtable session.
              </p>
            </div>

            <div className="p-6 bg-[#121212] border border-[#262626] text-left space-y-4">
              <h2 className="text-lg font-bold text-white mb-4">Event Details</h2>
              
              <div className="flex items-center gap-3 text-white/80">
                <Calendar className="w-5 h-5 text-[#E5A93C]" />
                <span>16th April 2025</span>
              </div>
              <div className="flex items-center gap-3 text-white/80">
                <Clock className="w-5 h-5 text-[#E5A93C]" />
                <span>4:00 PM onwards</span>
              </div>
              <div className="flex items-center gap-3 text-white/80">
                <MapPin className="w-5 h-5 text-[#E5A93C]" />
                <span>Fairfield by Marriott, Ahmedabad</span>
              </div>

              {booking && (
                <div className="pt-4 border-t border-[#262626]">
                  <p className="text-sm text-[#A3A3A3]">
                    Booking ID: <span className="text-white">{booking.booking_id}</span>
                  </p>
                  <p className="text-sm text-[#A3A3A3]">
                    Amount Paid: <span className="text-white">${booking.amount} {booking.currency.toUpperCase()}</span>
                  </p>
                </div>
              )}
            </div>

            <p className="text-[#A3A3A3] text-sm">
              A confirmation email will be sent to your registered email address.
            </p>

            <Link to="/">
              <Button
                data-testid="back-to-home-btn"
                className="bg-[#E5A93C] hover:bg-[#FADB5F] text-[#050505] font-semibold px-8 py-4 rounded-none"
              >
                Back to Home
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
        )}

        {(status === "timeout" || status === "error" || status === "no_session") && (
          <div className="space-y-6">
            <div className="w-20 h-20 bg-yellow-500/10 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle className="w-12 h-12 text-yellow-500" />
            </div>
            
            <h1 className="text-2xl font-bold text-white">
              {status === "no_session" ? "Invalid Session" : "Verification Pending"}
            </h1>
            <p className="text-[#A3A3A3]">
              {status === "no_session" 
                ? "No booking session found. Please try booking again."
                : "We're still confirming your payment. Please check your email for confirmation."}
            </p>

            <Link to="/">
              <Button
                className="bg-[#E5A93C] hover:bg-[#FADB5F] text-[#050505] font-semibold px-8 py-4 rounded-none"
              >
                Back to Home
              </Button>
            </Link>
          </div>
        )}

        {status === "expired" && (
          <div className="space-y-6">
            <h1 className="text-2xl font-bold text-white">Session Expired</h1>
            <p className="text-[#A3A3A3]">
              Your payment session has expired. Please try booking again.
            </p>
            <Link to="/">
              <Button
                className="bg-[#E5A93C] hover:bg-[#FADB5F] text-[#050505] font-semibold px-8 py-4 rounded-none"
              >
                Book Again
              </Button>
            </Link>
          </div>
        )}
      </motion.div>
    </div>
  );
}
