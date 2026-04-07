import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  MapPin, 
  Calendar, 
  Clock, 
  Users, 
  Target, 
  TrendingUp, 
  Globe, 
  Lightbulb,
  CheckCircle,
  CreditCard,
  Building2,
  ArrowRight,
  Sparkles,
  Zap,
  Award,
  GraduationCap,
  Briefcase,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { SiStripe } from "react-icons/si";
import { toast } from "sonner";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../components/ui/dialog";
import axios from "axios";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const LOGO_URL = "https://customer-assets.emergentagent.com/job_sme-futures-literacy/artifacts/3tzepn8i_Capital%20Case_20260407_063023_0000.png";

// Gallery images
const galleryImages = [
  {
    url: "https://customer-assets.emergentagent.com/job_sme-futures-literacy/artifacts/6irh8ney_c4bfaad4138b4baf91696b913363b201.jpg",
    caption: "Parikshit Mukesh - Award Recognition at Startup Expo"
  },
  {
    url: "https://customer-assets.emergentagent.com/job_sme-futures-literacy/artifacts/uo1ns647_IMG-20260127-WA0012.jpg",
    caption: "With Dr. Riel Miller - Father of Futures Literacy"
  },
  {
    url: "https://customer-assets.emergentagent.com/job_sme-futures-literacy/artifacts/2qjqv3xc_WhatsApp%20Image%202026-04-07%20at%2010.26.32%20AM.jpeg",
    caption: "With Dr. Riel Miller - Futures Literacy Session"
  },
  {
    url: "https://customer-assets.emergentagent.com/job_sme-futures-literacy/artifacts/nuv1zb6e_WhatsApp%20Image%202026-04-07%20at%2010.26.32%20AM%20%281%29.jpeg",
    caption: "ASCEND Karnataka - Diaspora Partners & Leaders Panel"
  },
  {
    url: "https://customer-assets.emergentagent.com/job_sme-futures-literacy/artifacts/0zp3vdxa_WhatsApp%20Image%202026-04-07%20at%2010.26.31%20AM%20%281%29.jpeg",
    caption: "Global Business Network Collaboration"
  },
  {
    url: "https://customer-assets.emergentagent.com/job_sme-futures-literacy/artifacts/k34z6syx_WhatsApp%20Image%202026-04-07%20at%2010.19.20%20AM.jpeg",
    caption: "Strategic Workshop Session - SME Transformation"
  },
  {
    url: "https://customer-assets.emergentagent.com/job_sme-futures-literacy/artifacts/0qff8jmv_WhatsApp%20Image%202026-04-07%20at%209.52.22%20AM.jpeg",
    caption: "Futures Literacy Training with Global Experts"
  },
  {
    url: "https://customer-assets.emergentagent.com/job_sme-futures-literacy/artifacts/e34wqe11_WhatsApp%20Image%202026-04-07%20at%209.48.22%20AM.jpeg",
    caption: "Beyond Bengaluru - Mysuru Blue Initiative"
  },
  {
    url: "https://customer-assets.emergentagent.com/job_sme-futures-literacy/artifacts/8vywsx10_WhatsApp%20Image%202026-04-07%20at%209.48.39%20AM.jpeg",
    caption: "Global Business Meet - Executive Network"
  },
  {
    url: "https://customer-assets.emergentagent.com/job_sme-futures-literacy/artifacts/vuez453k_WhatsApp%20Image%202026-04-07%20at%209.49.50%20AM%20%281%29.jpeg",
    caption: "Capital Case - Strategic Partnership Meeting"
  },
  {
    url: "https://customer-assets.emergentagent.com/job_sme-futures-literacy/artifacts/ho6zw25g_WhatsApp%20Image%202026-04-07%20at%209.55.48%20AM.jpeg",
    caption: "Keynote Session - Inspiring Future Entrepreneurs"
  },
  {
    url: "https://customer-assets.emergentagent.com/job_sme-futures-literacy/artifacts/4vzpq3kj_WhatsApp%20Image%202026-04-07%20at%209.59.00%20AM.jpeg",
    caption: "Executive Roundtable - Global Foresight Discussion"
  }
];

// Government Initiatives for ticker
const initiatives = [
  "Viksit Bharat Mission 2047",
  "Make in India",
  "₹10,000 Cr MSME Growth Fund",
  "India to Global MSMEs",
  "Startup India",
  "PM Vishwakarma Yojana",
  "MSME Champions Scheme",
  "Self-Reliant India (SRI) Fund",
  "Credit Guarantee Scheme",
  "Digital India for MSMEs",
  "₹50,000 Cr SRI Fund Corpus",
  "Udyam Registration Portal",
  "MSME to IPO"
];

const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
};

const stagger = {
  visible: {
    transition: {
      staggerChildren: 0.15
    }
  }
};

const glowPulse = {
  animate: {
    boxShadow: [
      "0 0 20px rgba(78, 121, 167, 0.3)",
      "0 0 40px rgba(78, 121, 167, 0.5)",
      "0 0 20px rgba(78, 121, 167, 0.3)"
    ],
    transition: { duration: 2, repeat: Infinity }
  }
};

// Gallery Carousel Component
function GalleryCarousel() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(0);

  const slideVariants = {
    enter: (direction) => ({
      x: direction > 0 ? 1000 : -1000,
      opacity: 0
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1
    },
    exit: (direction) => ({
      zIndex: 0,
      x: direction < 0 ? 1000 : -1000,
      opacity: 0
    })
  };

  const swipeConfidenceThreshold = 10000;
  const swipePower = (offset, velocity) => {
    return Math.abs(offset) * velocity;
  };

  const paginate = (newDirection) => {
    setDirection(newDirection);
    setCurrentIndex((prevIndex) => {
      let nextIndex = prevIndex + newDirection;
      if (nextIndex < 0) nextIndex = galleryImages.length - 1;
      if (nextIndex >= galleryImages.length) nextIndex = 0;
      return nextIndex;
    });
  };

  // Auto-advance carousel
  useEffect(() => {
    const timer = setInterval(() => {
      paginate(1);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section data-testid="gallery-section" className="py-24 md:py-32 bg-[#0D1E33]">
      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <p className="text-[#4E79A7] text-sm tracking-[0.3em] uppercase mb-4">Global Presence</p>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white">
            Leadership in Action
          </h2>
        </motion.div>

        <div className="relative h-[600px] md:h-[700px] overflow-hidden rounded-sm bg-[#0A1628]">
          <AnimatePresence initial={false} custom={direction}>
            <motion.div
              key={currentIndex}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{
                x: { type: "spring", stiffness: 300, damping: 30 },
                opacity: { duration: 0.2 }
              }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={1}
              onDragEnd={(e, { offset, velocity }) => {
                const swipe = swipePower(offset.x, velocity.x);
                if (swipe < -swipeConfidenceThreshold) {
                  paginate(1);
                } else if (swipe > swipeConfidenceThreshold) {
                  paginate(-1);
                }
              }}
              className="absolute inset-0 flex items-center justify-center"
            >
              <img
                src={galleryImages[currentIndex].url}
                alt={galleryImages[currentIndex].caption}
                className="max-w-full max-h-full object-contain"
              />
            </motion.div>
          </AnimatePresence>

          {/* Navigation Buttons */}
          <button
            className="absolute left-4 top-1/2 -translate-y-1/2 z-10 w-12 h-12 bg-[#1E3A5F]/80 hover:bg-[#4E79A7] rounded-full flex items-center justify-center transition-all duration-300 border border-[#4E79A7]/50"
            onClick={() => paginate(-1)}
            data-testid="carousel-prev-btn"
          >
            <ChevronLeft className="w-6 h-6 text-white" />
          </button>
          <button
            className="absolute right-4 top-1/2 -translate-y-1/2 z-10 w-12 h-12 bg-[#1E3A5F]/80 hover:bg-[#4E79A7] rounded-full flex items-center justify-center transition-all duration-300 border border-[#4E79A7]/50"
            onClick={() => paginate(1)}
            data-testid="carousel-next-btn"
          >
            <ChevronRight className="w-6 h-6 text-white" />
          </button>

          {/* Dots Indicator */}
          <div className="absolute bottom-24 left-1/2 -translate-x-1/2 flex gap-2 z-10">
            {galleryImages.map((_, index) => (
              <button
                key={index}
                onClick={() => {
                  setDirection(index > currentIndex ? 1 : -1);
                  setCurrentIndex(index);
                }}
                className={`w-3 h-3 rounded-full transition-all duration-300 ${
                  index === currentIndex 
                    ? 'bg-[#E5A93C] w-8' 
                    : 'bg-white/30 hover:bg-white/50'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default function LandingPage() {
  const [bookingOpen, setBookingOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("");
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    company: ""
  });

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleBooking = async (method) => {
    if (!formData.name || !formData.email) {
      toast.error("Please fill in your name and email");
      return;
    }

    setLoading(true);
    setPaymentMethod(method);

    try {
      if (method === "stripe") {
        const response = await axios.post(`${API}/booking/stripe`, {
          ...formData,
          origin_url: window.location.origin
        });
        window.location.href = response.data.checkout_url;
      } else if (method === "razorpay") {
        try {
          const response = await axios.post(`${API}/booking/razorpay`, formData);
          const options = {
            key: response.data.key_id,
            amount: response.data.amount,
            currency: response.data.currency,
            name: "Capital Case - Roundtable",
            description: "Futures Literacy & Foresight Session",
            order_id: response.data.order_id,
            handler: async (res) => {
              await axios.post(`${API}/booking/razorpay/verify`, {
                razorpay_order_id: res.razorpay_order_id,
                razorpay_payment_id: res.razorpay_payment_id,
                razorpay_signature: res.razorpay_signature,
                booking_id: response.data.booking_id
              });
              window.location.href = "/booking/success";
            },
            prefill: {
              name: formData.name,
              email: formData.email,
              contact: formData.phone
            },
            theme: { color: "#4E79A7" }
          };
          const rzp = new window.Razorpay(options);
          rzp.open();
        } catch (error) {
          if (error.response?.status === 503) {
            toast.error("Razorpay is not configured yet. Please use Stripe.");
          } else {
            throw error;
          }
        }
      }
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.detail || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const highlights = [
    {
      icon: <Target className="w-8 h-8" />,
      title: "Sustainable Solutions",
      description: "Learn proven strategies to build a sustainable business model that thrives in any economic climate."
    },
    {
      icon: <TrendingUp className="w-8 h-8" />,
      title: "MSME to IPO",
      description: "Create operational bandwidth to navigate uncertainties and transform your MSME into an IPO-ready enterprise."
    },
    {
      icon: <Globe className="w-8 h-8" />,
      title: "MSME 5.0 Insights",
      description: "Exclusive insights on MSME 5.0 and future trends shaping the next generation of enterprises."
    },
    {
      icon: <Lightbulb className="w-8 h-8" />,
      title: "Strategic Foresight",
      description: "Master the art of anticipating and preparing for multiple future scenarios with proven frameworks."
    }
  ];

  const benefits = [
    "Direct interaction with a 4th Generation Entrepreneur",
    "Actionable frameworks for business resilience",
    "Network with like-minded business leaders",
    "Exclusive insights on MSME 5.0 and future trends",
    "Post-session resources and materials",
    "Access to exclusive follow-up webinars"
  ];

  const govInitiatives = [
    {
      name: "Viksit Bharat 2047",
      description: "India's vision to become a developed nation by 2047 with MSMEs as growth engines"
    },
    {
      name: "₹10,000 Cr MSME Growth Fund",
      description: "Equity support and liquidity for export-oriented MSMEs in Tier II/III cities"
    },
    {
      name: "Make in India",
      description: "Manufacturing champions initiative for textiles, auto, electronics sectors"
    },
    {
      name: "Self-Reliant India Fund",
      description: "₹50,000 Cr corpus for scaling micro to large enterprises"
    },
    {
      name: "Credit Guarantee Scheme",
      description: "Collateral-free loans up to ₹5 Cr for first-time entrepreneurs"
    },
    {
      name: "MSME to IPO",
      description: "Transform your MSME into an IPO-ready enterprise with strategic foresight"
    }
  ];

  return (
    <div className="min-h-screen bg-[#0A1628]">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 glass-navy border-b border-[#4E79A7]/20">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-3"
          >
            <img src={LOGO_URL} alt="Capital Case" className="h-12 w-auto" />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <Button
              data-testid="header-book-btn"
              onClick={() => setBookingOpen(true)}
              className="bg-[#4E79A7] hover:bg-[#5A8BBF] text-white font-semibold px-6 py-2 rounded-sm transition-all duration-300 hover:shadow-[0_0_20px_rgba(78,121,167,0.5)]"
            >
              Book Your Seat
            </Button>
          </motion.div>
        </div>
      </header>

      {/* Initiative Ticker */}
      <div className="fixed top-[72px] left-0 right-0 z-40 bg-[#1E3A5F] overflow-hidden py-2">
        <motion.div
          animate={{ x: [0, -2000] }}
          transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
          className="flex gap-8 whitespace-nowrap"
        >
          {[...initiatives, ...initiatives].map((item, index) => (
            <span key={index} className="flex items-center gap-2 text-[#B8D4E8] text-sm font-medium">
              <Sparkles className="w-4 h-4 text-[#E5A93C]" />
              {item}
            </span>
          ))}
        </motion.div>
      </div>

      {/* Hero Section */}
      <section 
        data-testid="hero-section"
        className="relative min-h-screen flex items-center justify-center overflow-hidden pt-28"
      >
        {/* Animated Background */}
        <div className="absolute inset-0">
          <div 
            className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-20"
            style={{
              backgroundImage: `url('https://images.unsplash.com/photo-1753751375630-73dbb5c62306?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjAzMjV8MHwxfHNlYXJjaHwxfHxsdXh1cnklMjBtb2Rlcm4lMjBjb25mZXJlbmNlJTIwcm9vbSUyMGRhcmt8ZW58MHx8fHwxNzc1NTIxNjQ3fDA&ixlib=rb-4.1.0&q=85')`
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0A1628] via-[#0A1628]/90 to-[#0A1628]" />
          
          {/* Animated grid lines */}
          <div className="absolute inset-0 opacity-10">
            <div className="absolute inset-0" style={{
              backgroundImage: `linear-gradient(rgba(78,121,167,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(78,121,167,0.3) 1px, transparent 1px)`,
              backgroundSize: '50px 50px'
            }} />
          </div>
          
          {/* Glowing orbs */}
          <motion.div 
            animate={{ 
              scale: [1, 1.2, 1],
              opacity: [0.3, 0.5, 0.3]
            }}
            transition={{ duration: 4, repeat: Infinity }}
            className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#4E79A7]/20 rounded-full blur-3xl"
          />
          <motion.div 
            animate={{ 
              scale: [1.2, 1, 1.2],
              opacity: [0.2, 0.4, 0.2]
            }}
            transition={{ duration: 5, repeat: Infinity }}
            className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-[#E5A93C]/10 rounded-full blur-3xl"
          />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 py-24 text-center">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={stagger}
            className="space-y-8"
          >
            {/* Overline */}
            <motion.div variants={fadeInUp} className="flex items-center justify-center gap-2">
              <div className="h-px w-12 bg-gradient-to-r from-transparent to-[#4E79A7]" />
              <p className="text-[#4E79A7] text-sm md:text-base tracking-[0.3em] uppercase font-medium">
                MSME to IPO — Exclusive Roundtable Session
              </p>
              <div className="h-px w-12 bg-gradient-to-l from-transparent to-[#4E79A7]" />
            </motion.div>

            {/* Logo above heading */}
            <motion.div variants={fadeInUp}>
              <img src={LOGO_URL} alt="Capital Case" className="h-20 md:h-24 w-auto mx-auto mb-4" />
            </motion.div>

            {/* Main Heading */}
            <motion.h1 
              variants={fadeInUp}
              className="text-4xl sm:text-5xl lg:text-7xl font-extrabold leading-tight tracking-tight"
            >
              <span className="text-white">Futures Literacy</span>
              <br />
              <span className="bg-gradient-to-r from-[#4E79A7] via-[#E5A93C] to-[#4E79A7] bg-clip-text text-transparent">&amp; Strategic Foresight</span>
            </motion.h1>

            {/* Subtitle */}
            <motion.p 
              variants={fadeInUp}
              className="text-[#B8D4E8] text-base md:text-lg max-w-2xl mx-auto leading-relaxed"
            >
              A transformative session for business owners, company executives, and startups 
              who want to take their MSME to IPO with sustainable solutions in uncertain times.
            </motion.p>

            {/* Event Details Bar */}
            <motion.div 
              variants={fadeInUp}
              className="flex flex-wrap justify-center gap-6 md:gap-10 py-6"
            >
              <motion.div 
                whileHover={{ scale: 1.05 }}
                className="flex items-center gap-2 text-white/90 bg-[#1E3A5F]/50 px-4 py-2 rounded-sm border border-[#4E79A7]/30"
              >
                <Calendar className="w-5 h-5 text-[#E5A93C]" />
                <span>16th April 2025</span>
              </motion.div>
              <motion.div 
                whileHover={{ scale: 1.05 }}
                className="flex items-center gap-2 text-white/90 bg-[#1E3A5F]/50 px-4 py-2 rounded-sm border border-[#4E79A7]/30"
              >
                <Clock className="w-5 h-5 text-[#E5A93C]" />
                <span>4:00 PM onwards</span>
              </motion.div>
              <motion.div 
                whileHover={{ scale: 1.05 }}
                className="flex items-center gap-2 text-white/90 bg-[#1E3A5F]/50 px-4 py-2 rounded-sm border border-[#4E79A7]/30"
              >
                <MapPin className="w-5 h-5 text-[#E5A93C]" />
                <span>Fairfield by Marriott, Ahmedabad</span>
              </motion.div>
            </motion.div>

            {/* Price & CTA */}
            <motion.div variants={fadeInUp} className="space-y-6">
              <div className="flex items-baseline justify-center gap-2">
                <motion.span 
                  animate={{ scale: [1, 1.02, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="text-5xl md:text-7xl font-extrabold text-white"
                >
                  $99
                </motion.span>
                <span className="text-[#B8D4E8] text-lg">per seat</span>
              </div>
              
              <motion.div {...glowPulse}>
                <Button
                  data-testid="hero-book-seat-btn"
                  onClick={() => setBookingOpen(true)}
                  className="bg-gradient-to-r from-[#4E79A7] to-[#1E3A5F] hover:from-[#5A8BBF] hover:to-[#2A4A6F] text-white font-bold text-lg px-12 py-7 rounded-sm transition-all duration-300 border border-[#4E79A7]/50"
                >
                  <Zap className="w-5 h-5 mr-2" />
                  Book Your Seat Now
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </motion.div>
            </motion.div>
          </motion.div>
        </div>

        {/* Scroll Indicator */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
        >
          <motion.div 
            animate={{ y: [0, 8, 0] }}
            transition={{ repeat: Infinity, duration: 1.5 }}
            className="w-6 h-10 border-2 border-[#4E79A7]/50 rounded-full flex justify-center pt-2"
          >
            <div className="w-1.5 h-1.5 bg-[#E5A93C] rounded-full" />
          </motion.div>
        </motion.div>
      </section>

      {/* Speaker Section */}
      <section data-testid="speaker-section" className="py-24 md:py-32 bg-[#0D1E33]">
        <div className="max-w-6xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <p className="text-[#4E79A7] text-sm tracking-[0.3em] uppercase mb-4">Your Host</p>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white">
              Meet The Speaker
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-12 items-center">
            {/* Speaker Image */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="flex justify-center"
            >
              <div className="relative">
                <img 
                  src="https://customer-assets.emergentagent.com/job_sme-futures-literacy/artifacts/aq79tkrl_Gemini_Generated_Image_df99vcdf99vcdf99.png"
                  alt="Parikshit Mukesh"
                  className="w-full max-w-md rounded-sm border border-[#4E79A7]/30"
                />
                <div className="absolute -bottom-3 -right-3 w-full h-full border border-[#E5A93C]/30 rounded-sm -z-10" />
              </div>
            </motion.div>

            {/* Speaker Info */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="space-y-6"
            >
              <motion.div 
                whileHover={{ scale: 1.02 }}
                className="inline-block px-4 py-2 bg-gradient-to-r from-[#4E79A7]/20 to-transparent border border-[#4E79A7] text-[#E5A93C] text-sm tracking-wider uppercase rounded-sm"
              >
                4th Generation Entrepreneur
              </motion.div>
              
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white">
                Parikshit Mukesh
              </h2>
              
              <p className="text-[#B8D4E8] text-base leading-relaxed">
                A foresight-driven MSME strategist who specializes in transforming founder-led 
                businesses into institution-ready, capital-accessible enterprises with global 
                scale potential. Mentored by <span className="text-white font-medium">Dr. Riel Miller</span> — 
                globally renowned economist, UNESCO's Head of Futures Literacy, and the Father of Futures Literacy.
              </p>

              {/* Education */}
              <div className="space-y-2 p-4 bg-[#1E3A5F]/30 border border-[#4E79A7]/20 rounded-sm">
                <div className="flex items-center gap-2 text-[#E5A93C] font-semibold text-sm uppercase tracking-wider">
                  <GraduationCap className="w-4 h-4" />
                  Education
                </div>
                <div className="text-[#B8D4E8] text-sm space-y-1">
                  <p><span className="text-white">DBA Candidate</span> — École des Ponts Business School</p>
                  <p><span className="text-white">MBA Innovation</span> — Hult International Business School</p>
                  <p><span className="text-white">MSc Finance (STEM)</span> — Hult International Business School</p>
                </div>
              </div>

              {/* Current Roles */}
              <div className="space-y-2 p-4 bg-[#1E3A5F]/30 border border-[#4E79A7]/20 rounded-sm">
                <div className="flex items-center gap-2 text-[#E5A93C] font-semibold text-sm uppercase tracking-wider">
                  <Briefcase className="w-4 h-4" />
                  Current Leadership
                </div>
                <div className="text-[#B8D4E8] text-sm space-y-1">
                  <p><span className="text-white">Founder & Managing Director</span> — Capital Case</p>
                  <p><span className="text-white">Co-Founder & CSO</span> — Capital Case LLC FZ (300+ MSMEs)</p>
                  <p><span className="text-white">Fellow</span> — Retech Center Paris</p>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Certifications - Full Width */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-12"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                "Certified Foresight Strategist — Dubai Future Academy",
                "Certified Harvard Business Impact & Strategic Thinking",
                "Fellow — Retech Center Paris",
                "Lean Six Sigma Black Belt (IASSC)"
              ].map((cert, index) => (
                <motion.div 
                  key={index}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center gap-3 text-white/80 bg-[#0A1628]/50 p-3 rounded-sm"
                >
                  <Award className="w-5 h-5 text-[#E5A93C] flex-shrink-0" />
                  <span className="text-sm">{cert}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Highlights Section - Bento Grid */}
      <section data-testid="highlights-section" className="py-24 md:py-32 bg-[#0A1628]">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <p className="text-[#4E79A7] text-sm tracking-[0.3em] uppercase mb-4">What You'll Gain</p>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white">
              Session Highlights
            </h2>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={stagger}
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            {highlights.map((item, index) => (
              <motion.div
                key={index}
                variants={fadeInUp}
                whileHover={{ scale: 1.02, borderColor: "rgba(78,121,167,0.5)" }}
                className={`group p-8 bg-[#0D1E33] border border-[#1E3A5F] rounded-sm transition-all duration-300 ${
                  index === 0 ? 'md:row-span-2' : ''
                }`}
              >
                <motion.div 
                  whileHover={{ rotate: 360, scale: 1.1 }}
                  transition={{ duration: 0.5 }}
                  className="text-[#4E79A7] mb-4"
                >
                  {item.icon}
                </motion.div>
                <h3 className="text-xl md:text-2xl font-bold text-white mb-3">
                  {item.title}
                </h3>
                <p className="text-[#B8D4E8] leading-relaxed">
                  {item.description}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Gallery Carousel Section */}
      <GalleryCarousel />

      {/* Benefits Section */}
      <section data-testid="benefits-section" className="py-24 md:py-32 bg-[#0D1E33]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="space-y-6"
            >
              <p className="text-[#4E79A7] text-sm tracking-[0.3em] uppercase">Why Attend</p>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white">
                An Investment in Your Future
              </h2>
              <p className="text-[#B8D4E8] text-base leading-relaxed">
                This exclusive roundtable is limited to ensure meaningful interactions 
                and personalized insights for every participant.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="space-y-4"
            >
              {benefits.map((benefit, index) => (
                <motion.div 
                  key={index}
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ x: 5, borderColor: "rgba(78,121,167,0.5)" }}
                  className="flex items-center gap-4 p-4 bg-[#0A1628] border border-[#1E3A5F] rounded-sm transition-all duration-300"
                >
                  <CheckCircle className="w-5 h-5 text-[#E5A93C] flex-shrink-0" />
                  <span className="text-white">{benefit}</span>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Venue Section */}
      <section data-testid="venue-section" className="py-24 md:py-32 bg-[#0A1628]">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <p className="text-[#4E79A7] text-sm tracking-[0.3em] uppercase mb-4">Location</p>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white">
              Venue Details
            </h2>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="grid md:grid-cols-2 gap-8"
          >
            <motion.div 
              whileHover={{ scale: 1.02 }}
              className="p-8 bg-[#0D1E33] border border-[#1E3A5F] rounded-sm"
            >
              <Building2 className="w-10 h-10 text-[#4E79A7] mb-6" />
              <h3 className="text-2xl font-bold text-white mb-4">
                Fairfield by Marriott
              </h3>
              <p className="text-[#B8D4E8] mb-6">
                Experience this transformative session at one of Ahmedabad's premier 
                business hotels, offering world-class amenities.
              </p>
              <div className="space-y-3 text-white/80">
                <div className="flex items-center gap-3">
                  <MapPin className="w-5 h-5 text-[#E5A93C]" />
                  <span>Ahmedabad, Gujarat, India</span>
                </div>
                <div className="flex items-center gap-3">
                  <Calendar className="w-5 h-5 text-[#E5A93C]" />
                  <span>16th April 2025</span>
                </div>
                <div className="flex items-center gap-3">
                  <Clock className="w-5 h-5 text-[#E5A93C]" />
                  <span>4:00 PM onwards</span>
                </div>
              </div>
            </motion.div>

            <motion.div 
              whileHover={{ scale: 1.02 }}
              className="p-8 bg-[#0D1E33] border border-[#1E3A5F] rounded-sm"
            >
              <Users className="w-10 h-10 text-[#4E79A7] mb-6" />
              <h3 className="text-2xl font-bold text-white mb-4">
                Who Should Attend
              </h3>
              <ul className="space-y-3 text-[#B8D4E8]">
                {[
                  "Business Owners looking to take their MSME to IPO",
                  "Company Executives seeking strategic foresight skills",
                  "Startup Founders wanting sustainable scaling strategies",
                  "MSME Leaders ready to transform their business"
                ].map((item, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-[#E5A93C] flex-shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Government Initiatives Section */}
      <section data-testid="initiatives-section" className="py-24 md:py-32 bg-[#0D1E33]">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <p className="text-[#4E79A7] text-sm tracking-[0.3em] uppercase mb-4">Aligned With National Vision</p>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white">
              Government of India MSME Initiatives
            </h2>
            <p className="text-[#B8D4E8] mt-4 max-w-2xl mx-auto">
              This session aligns with India's vision to empower MSMEs as the backbone of Viksit Bharat 2047
            </p>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={stagger}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {govInitiatives.map((initiative, index) => (
              <motion.div
                key={index}
                variants={fadeInUp}
                whileHover={{ scale: 1.03, y: -5 }}
                className="p-6 bg-gradient-to-br from-[#1E3A5F]/50 to-[#0A1628] border border-[#4E79A7]/30 rounded-sm"
              >
                <div className="flex items-center gap-2 mb-3">
                  <Sparkles className="w-5 h-5 text-[#E5A93C]" />
                  <h3 className="text-lg font-bold text-white">{initiative.name}</h3>
                </div>
                <p className="text-[#B8D4E8] text-sm">{initiative.description}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section data-testid="booking-section" className="py-24 md:py-32 bg-[#0A1628] relative overflow-hidden">
        {/* Animated background */}
        <div className="absolute inset-0">
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] opacity-10"
            style={{
              background: `conic-gradient(from 0deg, transparent, #4E79A7, transparent, #E5A93C, transparent)`
            }}
          />
        </div>
        
        <div className="relative z-10 max-w-4xl mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="space-y-8"
          >
            <p className="text-[#E5A93C] text-sm tracking-[0.3em] uppercase">Limited Seats Available</p>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white">
              Secure Your Seat Today
            </h2>
            <p className="text-[#B8D4E8] text-base md:text-lg max-w-2xl mx-auto">
              Join the exclusive roundtable and be part of the Global SME Research Program 
              on Futures Literacy and Foresight.
            </p>

            <motion.div 
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="flex items-baseline justify-center gap-2 py-4"
            >
              <span className="text-5xl md:text-7xl font-extrabold text-white">$99</span>
              <span className="text-[#B8D4E8] text-lg">per seat</span>
            </motion.div>

            <motion.div {...glowPulse}>
              <Button
                data-testid="footer-book-seat-btn"
                onClick={() => setBookingOpen(true)}
                className="bg-gradient-to-r from-[#4E79A7] to-[#1E3A5F] hover:from-[#5A8BBF] hover:to-[#2A4A6F] text-white font-bold text-lg px-14 py-7 rounded-sm transition-all duration-300 border border-[#4E79A7]/50"
              >
                <Zap className="w-5 h-5 mr-2" />
                Book Your Seat Now
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </motion.div>

            <p className="text-[#B8D4E8] text-sm pt-4">
              Secure payment via Stripe or Razorpay
            </p>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 bg-[#0D1E33] border-t border-[#1E3A5F]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <img src={LOGO_URL} alt="Capital Case" className="h-10 w-auto" />
            </div>
            <p className="text-[#B8D4E8] text-sm text-center">
              © 2025 Capital Case LLC FZ. All rights reserved. Building Legacies.
            </p>
            <div className="flex items-center gap-4 text-[#B8D4E8] text-xs">
              <span>Aligned with Viksit Bharat 2047</span>
              <span>•</span>
              <span>Make in India</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Booking Dialog */}
      <Dialog open={bookingOpen} onOpenChange={setBookingOpen}>
        <DialogContent className="bg-[#0D1E33] border-[#4E79A7]/30 text-white max-w-md rounded-sm">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold">Book Your Seat</DialogTitle>
            <DialogDescription className="text-[#B8D4E8]">
              Complete your registration for the exclusive roundtable session.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-white">Full Name *</Label>
              <Input
                id="name"
                name="name"
                data-testid="booking-name-input"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="Enter your full name"
                className="bg-[#1E3A5F]/50 border-[#4E79A7]/30 text-white placeholder:text-[#B8D4E8]/50 rounded-sm focus:border-[#4E79A7] focus:ring-[#4E79A7]"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="text-white">Email Address *</Label>
              <Input
                id="email"
                name="email"
                type="email"
                data-testid="booking-email-input"
                value={formData.email}
                onChange={handleInputChange}
                placeholder="Enter your email"
                className="bg-[#1E3A5F]/50 border-[#4E79A7]/30 text-white placeholder:text-[#B8D4E8]/50 rounded-sm focus:border-[#4E79A7] focus:ring-[#4E79A7]"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone" className="text-white">Phone Number</Label>
              <Input
                id="phone"
                name="phone"
                data-testid="booking-phone-input"
                value={formData.phone}
                onChange={handleInputChange}
                placeholder="Enter your phone number"
                className="bg-[#1E3A5F]/50 border-[#4E79A7]/30 text-white placeholder:text-[#B8D4E8]/50 rounded-sm focus:border-[#4E79A7] focus:ring-[#4E79A7]"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="company" className="text-white">Company Name</Label>
              <Input
                id="company"
                name="company"
                data-testid="booking-company-input"
                value={formData.company}
                onChange={handleInputChange}
                placeholder="Enter your company name"
                className="bg-[#1E3A5F]/50 border-[#4E79A7]/30 text-white placeholder:text-[#B8D4E8]/50 rounded-sm focus:border-[#4E79A7] focus:ring-[#4E79A7]"
              />
            </div>

            <div className="pt-4 border-t border-[#4E79A7]/30">
              <div className="flex items-center justify-between mb-4">
                <span className="text-[#B8D4E8]">Session Fee</span>
                <span className="text-2xl font-bold text-white">$99</span>
              </div>

              <p className="text-sm text-[#B8D4E8] mb-4">Choose your payment method:</p>

              <div className="grid grid-cols-2 gap-3">
                <Button
                  data-testid="stripe-payment-button"
                  onClick={() => handleBooking("stripe")}
                  disabled={loading}
                  className="bg-[#635BFF] hover:bg-[#7A73FF] text-white font-semibold py-6 rounded-sm transition-all duration-300 flex items-center justify-center gap-2"
                >
                  <SiStripe className="w-5 h-5" />
                  {loading && paymentMethod === "stripe" ? "Processing..." : "Stripe"}
                </Button>

                <Button
                  data-testid="razorpay-payment-button"
                  onClick={() => handleBooking("razorpay")}
                  disabled={loading}
                  className="bg-[#1E3A5F] hover:bg-[#2A4A6F] text-white font-semibold py-6 rounded-sm transition-all duration-300 flex items-center justify-center gap-2 border border-[#4E79A7]/50"
                >
                  <CreditCard className="w-5 h-5" />
                  {loading && paymentMethod === "razorpay" ? "Processing..." : "Razorpay"}
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
