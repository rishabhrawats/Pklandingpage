import { useState } from "react";
import { motion } from "framer-motion";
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
  ArrowRight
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

const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 }
};

const stagger = {
  visible: {
    transition: {
      staggerChildren: 0.1
    }
  }
};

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
        
        // Redirect to Stripe checkout
        window.location.href = response.data.checkout_url;
      } else if (method === "razorpay") {
        try {
          const response = await axios.post(`${API}/booking/razorpay`, formData);
          
          const options = {
            key: response.data.key_id,
            amount: response.data.amount,
            currency: response.data.currency,
            name: "Parikshit Mukesh Roundtable",
            description: "Exclusive Session - Futures Literacy & Foresight",
            order_id: response.data.order_id,
            handler: async function (razorpayResponse) {
              await axios.post(`${API}/booking/razorpay/verify`, {
                razorpay_order_id: razorpayResponse.razorpay_order_id,
                razorpay_payment_id: razorpayResponse.razorpay_payment_id,
                razorpay_signature: razorpayResponse.razorpay_signature,
                booking_id: response.data.booking_id
              });
              window.location.href = "/booking/success";
            },
            prefill: {
              name: formData.name,
              email: formData.email,
              contact: formData.phone
            },
            theme: {
              color: "#E5A93C"
            }
          };
          
          const rzp = new window.Razorpay(options);
          rzp.open();
        } catch (error) {
          if (error.response?.status === 503) {
            toast.error("Razorpay is not configured yet. Please use Stripe for now.");
          } else {
            throw error;
          }
        }
      }
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.detail || "Something went wrong. Please try again.");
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
      title: "Bandwidth for Survival",
      description: "Create operational bandwidth to navigate uncertainties and emerge stronger from challenges."
    },
    {
      icon: <Globe className="w-8 h-8" />,
      title: "Global SME Research",
      description: "Be part of an exclusive global research program studying futures literacy across SMEs worldwide."
    },
    {
      icon: <Lightbulb className="w-8 h-8" />,
      title: "Futures Literacy",
      description: "Master the art of anticipating and preparing for multiple future scenarios with proven frameworks."
    }
  ];

  const benefits = [
    "Direct interaction with a 4th Generation Entrepreneur",
    "Actionable frameworks for business resilience",
    "Network with like-minded business leaders",
    "Certificate of participation in Global SME Research",
    "Post-session resources and materials",
    "Access to exclusive follow-up webinars"
  ];

  return (
    <div className="min-h-screen bg-[#050505]">
      {/* Hero Section */}
      <section 
        data-testid="hero-section"
        className="relative min-h-screen flex items-center justify-center overflow-hidden"
      >
        {/* Background Image with Overlay */}
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1753751375630-73dbb5c62306?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjAzMjV8MHwxfHNlYXJjaHwxfHxsdXh1cnklMjBtb2Rlcm4lMjBjb25mZXJlbmNlJTIwcm9vbSUyMGRhcmt8ZW58MHx8fHwxNzc1NTIxNjQ3fDA&ixlib=rb-4.1.0&q=85')`
          }}
        />
        <div className="absolute inset-0 bg-black/85" />
        <div className="absolute inset-0 bg-gradient-radial from-[#E5A93C]/5 via-transparent to-transparent" />

        <div className="relative z-10 max-w-7xl mx-auto px-6 py-24 text-center">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={stagger}
            className="space-y-8"
          >
            {/* Overline */}
            <motion.p 
              variants={fadeInUp}
              className="text-[#E5A93C] text-sm md:text-base tracking-[0.3em] uppercase font-medium"
            >
              Exclusive Roundtable Session
            </motion.p>

            {/* Main Heading */}
            <motion.h1 
              variants={fadeInUp}
              className="text-4xl sm:text-5xl lg:text-7xl font-extrabold leading-tight tracking-tight"
            >
              <span className="text-white">Futures Literacy</span>
              <br />
              <span className="text-gold-gradient">&amp; Foresight</span>
            </motion.h1>

            {/* Subtitle */}
            <motion.p 
              variants={fadeInUp}
              className="text-[#A3A3A3] text-base md:text-lg max-w-2xl mx-auto leading-relaxed"
            >
              A transformative session for business owners, company executives, and startups 
              who want to scale with sustainable solutions in uncertain times.
            </motion.p>

            {/* Event Details Bar */}
            <motion.div 
              variants={fadeInUp}
              className="flex flex-wrap justify-center gap-6 md:gap-10 py-6"
            >
              <div className="flex items-center gap-2 text-white/80">
                <Calendar className="w-5 h-5 text-[#E5A93C]" />
                <span>16th April 2025</span>
              </div>
              <div className="flex items-center gap-2 text-white/80">
                <Clock className="w-5 h-5 text-[#E5A93C]" />
                <span>4:00 PM onwards</span>
              </div>
              <div className="flex items-center gap-2 text-white/80">
                <MapPin className="w-5 h-5 text-[#E5A93C]" />
                <span>Fairfield by Marriott, Ahmedabad</span>
              </div>
            </motion.div>

            {/* Price & CTA */}
            <motion.div variants={fadeInUp} className="space-y-6">
              <div className="flex items-baseline justify-center gap-2">
                <span className="text-5xl md:text-6xl font-extrabold text-white">$99</span>
                <span className="text-[#A3A3A3] text-lg">per seat</span>
              </div>
              
              <Button
                data-testid="hero-book-seat-btn"
                onClick={() => setBookingOpen(true)}
                className="bg-[#E5A93C] hover:bg-[#FADB5F] text-[#050505] font-semibold text-lg px-10 py-6 rounded-none transition-all duration-300 hover:-translate-y-0.5 active:scale-95"
              >
                Book Your Seat Now
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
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
          <div className="w-6 h-10 border-2 border-white/30 rounded-full flex justify-center pt-2">
            <motion.div 
              animate={{ y: [0, 8, 0] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
              className="w-1.5 h-1.5 bg-[#E5A93C] rounded-full"
            />
          </div>
        </motion.div>
      </section>

      {/* Speaker Section */}
      <section data-testid="speaker-section" className="py-24 md:py-32 bg-[#050505]">
        <div className="max-w-7xl mx-auto px-6">
          {/* Main Speaker Grid */}
          <div className="grid md:grid-cols-2 gap-12 md:gap-16 items-start">
            {/* Speaker Images */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="space-y-6"
            >
              {/* Main Image */}
              <div className="relative aspect-[4/3] border border-[#262626] overflow-hidden">
                <img 
                  src="https://customer-assets.emergentagent.com/job_sme-futures-literacy/artifacts/6irh8ney_c4bfaad4138b4baf91696b913363b201.jpg"
                  alt="Parikshit Mukesh"
                  className="w-full h-full object-cover object-top"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-transparent" />
              </div>
              
              {/* Image with Dr. Riel Miller */}
              <div className="relative border border-[#262626] overflow-hidden">
                <img 
                  src="https://customer-assets.emergentagent.com/job_sme-futures-literacy/artifacts/uo1ns647_IMG-20260127-WA0012.jpg"
                  alt="Parikshit Mukesh with Dr. Riel Miller"
                  className="w-full h-auto object-cover"
                />
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-[#050505] to-transparent p-4">
                  <p className="text-sm text-white font-medium">With Dr. Riel Miller</p>
                  <p className="text-xs text-[#E5A93C]">Father of Futures Literacy</p>
                </div>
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
              <div className="inline-block px-4 py-2 border border-[#E5A93C] text-[#E5A93C] text-sm tracking-wider uppercase">
                4th Generation Entrepreneur
              </div>
              
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white">
                Parikshit Mukesh
              </h2>
              
              <p className="text-[#A3A3A3] text-base leading-relaxed">
                A foresight-driven SME strategist who specializes in transforming founder-led 
                businesses into institution-ready, capital-accessible enterprises with global 
                scale potential. Mentored by <span className="text-white font-medium">Dr. Riel Miller</span>, 
                the Father of Futures Literacy.
              </p>

              {/* Education */}
              <div className="space-y-2">
                <h3 className="text-white font-semibold text-sm uppercase tracking-wider">Education</h3>
                <div className="text-[#A3A3A3] text-sm space-y-1">
                  <p><span className="text-white">DBA Candidate</span> — École des Ponts Business School (Foresight & SME Scaling)</p>
                  <p><span className="text-white">MBA Innovation</span> — Hult International Business School</p>
                  <p><span className="text-white">MSc Finance</span> — Hult International Business School</p>
                </div>
              </div>

              {/* Current Roles */}
              <div className="space-y-2">
                <h3 className="text-white font-semibold text-sm uppercase tracking-wider">Current Leadership</h3>
                <div className="text-[#A3A3A3] text-sm space-y-1">
                  <p><span className="text-white">Co-Founder & CSO</span> — Capital Case LLC FZ (100+ SMEs, 120 Startups)</p>
                  <p><span className="text-white">Co-Founder & Director</span> — &Co.ae</p>
                  <p><span className="text-white">CGO</span> — 1 Million Teachers (Canada)</p>
                </div>
              </div>

              {/* Expertise */}
              <div className="pt-2 space-y-3">
                <div className="flex items-center gap-3 text-white/80">
                  <CheckCircle className="w-5 h-5 text-[#E5A93C]" />
                  <span>Certified Innovation Foresight — Dubai Future Academy</span>
                </div>
                <div className="flex items-center gap-3 text-white/80">
                  <CheckCircle className="w-5 h-5 text-[#E5A93C]" />
                  <span>Lean Six Sigma Black Belt (IASSC)</span>
                </div>
                <div className="flex items-center gap-3 text-white/80">
                  <CheckCircle className="w-5 h-5 text-[#E5A93C]" />
                  <span>Executive Certifications — Harvard Business Publishing</span>
                </div>
                <div className="flex items-center gap-3 text-white/80">
                  <CheckCircle className="w-5 h-5 text-[#E5A93C]" />
                  <span>Strategic Management — IIM Bangalore</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Highlights Section - Bento Grid */}
      <section data-testid="highlights-section" className="py-24 md:py-32 bg-[#0A0A0A]">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <p className="text-[#E5A93C] text-sm tracking-[0.3em] uppercase mb-4">What You'll Gain</p>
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
                className={`group p-8 bg-[#121212] border border-[#262626] hover-border-gold transition-all duration-300 ${
                  index === 0 ? 'md:row-span-2' : ''
                }`}
              >
                <div className="text-[#E5A93C] mb-4 group-hover:scale-110 transition-transform duration-300">
                  {item.icon}
                </div>
                <h3 className="text-xl md:text-2xl font-bold text-white mb-3">
                  {item.title}
                </h3>
                <p className="text-[#A3A3A3] leading-relaxed">
                  {item.description}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Benefits Section */}
      <section data-testid="benefits-section" className="py-24 md:py-32 bg-[#050505]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="space-y-6"
            >
              <p className="text-[#E5A93C] text-sm tracking-[0.3em] uppercase">Why Attend</p>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white">
                An Investment in Your Future
              </h2>
              <p className="text-[#A3A3A3] text-base leading-relaxed">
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
                <div 
                  key={index}
                  className="flex items-center gap-4 p-4 bg-[#121212] border border-[#262626] hover-border-gold transition-all duration-300"
                >
                  <CheckCircle className="w-5 h-5 text-[#E5A93C] flex-shrink-0" />
                  <span className="text-white">{benefit}</span>
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Venue Section */}
      <section data-testid="venue-section" className="py-24 md:py-32 bg-[#0A0A0A]">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <p className="text-[#E5A93C] text-sm tracking-[0.3em] uppercase mb-4">Location</p>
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
            <div className="p-8 bg-[#121212] border border-[#262626]">
              <Building2 className="w-10 h-10 text-[#E5A93C] mb-6" />
              <h3 className="text-2xl font-bold text-white mb-4">
                Fairfield by Marriott
              </h3>
              <p className="text-[#A3A3A3] mb-6">
                Experience this transformative session at one of Ahmedabad's premier 
                business hotels, offering world-class amenities and the perfect 
                environment for executive learning.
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
            </div>

            <div className="p-8 bg-[#121212] border border-[#262626]">
              <Users className="w-10 h-10 text-[#E5A93C] mb-6" />
              <h3 className="text-2xl font-bold text-white mb-4">
                Who Should Attend
              </h3>
              <ul className="space-y-3 text-[#A3A3A3]">
                <li className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-[#E5A93C] flex-shrink-0 mt-0.5" />
                  <span>Business Owners looking to future-proof their companies</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-[#E5A93C] flex-shrink-0 mt-0.5" />
                  <span>Company Executives seeking strategic foresight skills</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-[#E5A93C] flex-shrink-0 mt-0.5" />
                  <span>Startup Founders wanting sustainable scaling strategies</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-[#E5A93C] flex-shrink-0 mt-0.5" />
                  <span>SME Leaders interested in global research participation</span>
                </li>
              </ul>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section data-testid="booking-section" className="py-24 md:py-32 bg-[#050505] relative overflow-hidden">
        {/* Background accent */}
        <div className="absolute inset-0 bg-gradient-radial from-[#E5A93C]/5 via-transparent to-transparent" />
        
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
            <p className="text-[#A3A3A3] text-base md:text-lg max-w-2xl mx-auto">
              Join the exclusive roundtable and be part of the Global SME Research Program 
              on Futures Literacy and Foresight.
            </p>

            <div className="flex items-baseline justify-center gap-2 py-4">
              <span className="text-5xl md:text-6xl font-extrabold text-white">$99</span>
              <span className="text-[#A3A3A3] text-lg">per seat</span>
            </div>

            <Button
              data-testid="footer-book-seat-btn"
              onClick={() => setBookingOpen(true)}
              className="bg-[#E5A93C] hover:bg-[#FADB5F] text-[#050505] font-semibold text-lg px-12 py-6 rounded-none transition-all duration-300 hover:-translate-y-0.5 active:scale-95 animate-pulse-gold"
            >
              Book Your Seat Now
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>

            <p className="text-[#A3A3A3] text-sm pt-4">
              Secure payment via Stripe or Razorpay
            </p>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 bg-[#050505] border-t border-[#262626]">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <p className="text-[#A3A3A3] text-sm">
            © 2025 Parikshit Mukesh Roundtable. All rights reserved.
          </p>
        </div>
      </footer>

      {/* Booking Dialog */}
      <Dialog open={bookingOpen} onOpenChange={setBookingOpen}>
        <DialogContent className="bg-[#121212] border-[#262626] text-white max-w-md rounded-none">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold">Book Your Seat</DialogTitle>
            <DialogDescription className="text-[#A3A3A3]">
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
                className="bg-[#1A1A1A] border-[#262626] text-white placeholder:text-[#A3A3A3] rounded-none focus:border-[#E5A93C] focus:ring-[#E5A93C]"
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
                className="bg-[#1A1A1A] border-[#262626] text-white placeholder:text-[#A3A3A3] rounded-none focus:border-[#E5A93C] focus:ring-[#E5A93C]"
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
                className="bg-[#1A1A1A] border-[#262626] text-white placeholder:text-[#A3A3A3] rounded-none focus:border-[#E5A93C] focus:ring-[#E5A93C]"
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
                className="bg-[#1A1A1A] border-[#262626] text-white placeholder:text-[#A3A3A3] rounded-none focus:border-[#E5A93C] focus:ring-[#E5A93C]"
              />
            </div>

            <div className="pt-4 border-t border-[#262626]">
              <div className="flex items-center justify-between mb-4">
                <span className="text-[#A3A3A3]">Session Fee</span>
                <span className="text-2xl font-bold text-white">$99</span>
              </div>

              <p className="text-sm text-[#A3A3A3] mb-4">Choose your payment method:</p>

              <div className="grid grid-cols-2 gap-3">
                <Button
                  data-testid="stripe-payment-button"
                  onClick={() => handleBooking("stripe")}
                  disabled={loading}
                  className="bg-[#635BFF] hover:bg-[#7A73FF] text-white font-semibold py-6 rounded-none transition-all duration-300 flex items-center justify-center gap-2"
                >
                  <SiStripe className="w-5 h-5" />
                  {loading && paymentMethod === "stripe" ? "Processing..." : "Stripe"}
                </Button>

                <Button
                  data-testid="razorpay-payment-button"
                  onClick={() => handleBooking("razorpay")}
                  disabled={loading}
                  className="bg-[#072654] hover:bg-[#0A3570] text-white font-semibold py-6 rounded-none transition-all duration-300 flex items-center justify-center gap-2"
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
