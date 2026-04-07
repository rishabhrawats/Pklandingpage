import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { XCircle, ArrowRight } from "lucide-react";
import { Button } from "../components/ui/button";

const LOGO_URL = "https://customer-assets.emergentagent.com/job_sme-futures-literacy/artifacts/3tzepn8i_Capital%20Case_20260407_063023_0000.png";

export default function BookingCancel() {
  return (
    <div className="min-h-screen bg-[#0A1628] flex items-center justify-center px-6">
      {/* Background effects */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div 
          animate={{ scale: [1, 1.2, 1], opacity: [0.1, 0.2, 0.1] }}
          transition={{ duration: 4, repeat: Infinity }}
          className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-red-500/10 rounded-full blur-3xl"
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 max-w-lg w-full text-center space-y-8"
      >
        {/* Logo */}
        <div className="mb-8">
          <img src={LOGO_URL} alt="Capital Case" className="h-16 w-auto mx-auto" />
        </div>

        <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center mx-auto border border-red-500/30">
          <XCircle className="w-12 h-12 text-red-500" />
        </div>
        
        <div className="space-y-4">
          <h1 className="text-3xl md:text-4xl font-extrabold text-white">
            Booking Cancelled
          </h1>
          <p className="text-[#B8D4E8]">
            Your payment was not completed. No charges have been made to your account.
          </p>
        </div>

        <div className="p-6 bg-[#0D1E33] border border-[#4E79A7]/30 rounded-sm text-left">
          <p className="text-white font-medium mb-2">Changed your mind?</p>
          <p className="text-[#B8D4E8] text-sm">
            The exclusive roundtable session with Parikshit Mukesh is a unique opportunity 
            to gain insights on Futures Literacy and Foresight. Seats are limited!
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link to="/">
            <Button
              data-testid="try-again-btn"
              className="bg-gradient-to-r from-[#4E79A7] to-[#1E3A5F] hover:from-[#5A8BBF] hover:to-[#2A4A6F] text-white font-semibold px-8 py-4 rounded-sm w-full sm:w-auto"
            >
              Try Again
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
          
          <Link to="/">
            <Button
              variant="outline"
              className="border-[#4E79A7]/50 text-white hover:bg-[#1E3A5F] px-8 py-4 rounded-sm w-full sm:w-auto"
            >
              Back to Home
            </Button>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
