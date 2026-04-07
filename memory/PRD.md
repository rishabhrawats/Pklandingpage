# Parikshit Mukesh Roundtable - Landing Page PRD

## Original Problem Statement
Create a landing page for Parikshit Mukesh, a roundtable special session for business owners, company executives and startups for SMEs who want to scale the company with sustainable solutions that create bandwidth to survive the uncertain environment. Be a Part of Global SMEs Research program about Futures Literacy and Foresight with Parikshit Mukesh's Exclusive Knowledge as he is 4th Generation Entrepreneur - 16th April 4pm onwards per seat $99 book your seat now.

## User Choices
- **Payment Integration**: Stripe + Razorpay (both)
- **Location**: Fairfield by Marriott Hotel, Ahmedabad
- **Design Style**: Bold and Executive
- **Photos/Logo**: To be added later by user

## Architecture
- **Frontend**: React with Tailwind CSS, Framer Motion, Shadcn UI
- **Backend**: FastAPI with MongoDB
- **Payments**: Stripe (configured), Razorpay (keys pending)

## What's Been Implemented (Dec 2025)
1. ✅ Hero section with event details, venue, date, time, price
2. ✅ Speaker profile section (Parikshit Mukesh - 4th Gen Entrepreneur)
3. ✅ Event highlights bento grid (Sustainable Solutions, Bandwidth for Survival, Global SME Research, Futures Literacy)
4. ✅ Benefits section with reasons to attend
5. ✅ Venue section (Fairfield by Marriott, Ahmedabad)
6. ✅ Booking modal with dual payment options
7. ✅ Stripe payment integration (test mode)
8. ✅ Razorpay integration (ready, awaiting keys)
9. ✅ Success/Cancel booking pages
10. ✅ Responsive design (mobile-friendly)
11. ✅ Bold executive dark theme with gold accents

## Payment Transactions Collection
- Stores all booking attempts with status tracking
- Fields: booking_id, name, email, phone, company, amount, currency, payment_method, payment_status, status, session_id, created_at

## Prioritized Backlog
### P0 (Critical)
- None remaining

### P1 (High Priority)
- Add Razorpay credentials when user provides them
- Add speaker photo (user to upload)
- Add logo (user to upload)

### P2 (Nice to Have)
- Email confirmation on successful booking
- Admin dashboard for managing bookings
- Seat counter/availability display
- Social share buttons

## Next Tasks
1. User to provide Razorpay API keys
2. User to upload speaker photo and logo
3. Consider adding email notification on booking
