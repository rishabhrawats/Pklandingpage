import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { XCircle, ArrowRight } from "lucide-react";
import { Button } from "../components/ui/button";

export default function BookingCancel() {
  return (
    <div className="min-h-screen bg-[#050505] flex items-center justify-center px-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-lg w-full text-center space-y-8"
      >
        <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center mx-auto">
          <XCircle className="w-12 h-12 text-red-500" />
        </div>
        
        <div className="space-y-4">
          <h1 className="text-3xl md:text-4xl font-extrabold text-white">
            Booking Cancelled
          </h1>
          <p className="text-[#A3A3A3]">
            Your payment was not completed. No charges have been made to your account.
          </p>
        </div>

        <div className="p-6 bg-[#121212] border border-[#262626] text-left">
          <p className="text-white font-medium mb-2">Changed your mind?</p>
          <p className="text-[#A3A3A3] text-sm">
            The exclusive roundtable session with Parikshit Mukesh is a unique opportunity 
            to gain insights on Futures Literacy and Foresight. Seats are limited!
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link to="/">
            <Button
              data-testid="try-again-btn"
              className="bg-[#E5A93C] hover:bg-[#FADB5F] text-[#050505] font-semibold px-8 py-4 rounded-none w-full sm:w-auto"
            >
              Try Again
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
          
          <Link to="/">
            <Button
              variant="outline"
              className="border-[#262626] text-white hover:bg-[#1A1A1A] px-8 py-4 rounded-none w-full sm:w-auto"
            >
              Back to Home
            </Button>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
