import requests
import sys
import json
from datetime import datetime

class EventAPITester:
    def __init__(self, base_url="https://sme-futures-literacy.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        default_headers = {'Content-Type': 'application/json'}
        if headers:
            default_headers.update(headers)

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=default_headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=default_headers, timeout=10)

            success = response.status_code == expected_status
            response_data = {}
            
            try:
                response_data = response.json() if response.text else {}
            except:
                response_data = {"raw_response": response.text}

            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                if response_data:
                    print(f"   Response: {json.dumps(response_data, indent=2)[:200]}...")
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                print(f"   Response: {response.text[:200]}...")

            self.test_results.append({
                "test": name,
                "endpoint": endpoint,
                "method": method,
                "expected_status": expected_status,
                "actual_status": response.status_code,
                "success": success,
                "response_data": response_data
            })

            return success, response_data

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            self.test_results.append({
                "test": name,
                "endpoint": endpoint,
                "method": method,
                "expected_status": expected_status,
                "actual_status": "ERROR",
                "success": False,
                "error": str(e)
            })
            return False, {}

    def test_api_root(self):
        """Test API root endpoint"""
        return self.run_test("API Root", "GET", "", 200)

    def test_event_details(self):
        """Test event details endpoint"""
        success, response = self.run_test("Event Details", "GET", "event", 200)
        
        if success:
            # Validate required fields
            required_fields = ["name", "price", "currency", "date", "time", "venue", "speaker", "speaker_title"]
            missing_fields = [field for field in required_fields if field not in response]
            
            if missing_fields:
                print(f"⚠️  Missing required fields: {missing_fields}")
                return False
            
            # Validate specific values
            if response.get("price") != 99.0:
                print(f"⚠️  Expected price $99, got ${response.get('price')}")
                return False
                
            if "4th Generation Entrepreneur" not in response.get("speaker_title", ""):
                print(f"⚠️  Expected '4th Generation Entrepreneur' in speaker_title")
                return False
                
            print("✅ Event details validation passed")
        
        return success

    def test_stripe_booking_valid(self):
        """Test Stripe booking with valid data"""
        booking_data = {
            "name": "Test User",
            "email": "test@example.com",
            "phone": "+1234567890",
            "company": "Test Company",
            "origin_url": "https://sme-futures-literacy.preview.emergentagent.com"
        }
        
        success, response = self.run_test(
            "Stripe Booking (Valid)", 
            "POST", 
            "booking/stripe", 
            200, 
            booking_data
        )
        
        if success:
            required_fields = ["booking_id", "checkout_url", "session_id"]
            missing_fields = [field for field in required_fields if field not in response]
            
            if missing_fields:
                print(f"⚠️  Missing required fields in booking response: {missing_fields}")
                return False
                
            if not response.get("checkout_url", "").startswith("https://checkout.stripe.com"):
                print(f"⚠️  Invalid Stripe checkout URL: {response.get('checkout_url')}")
                return False
                
            print("✅ Stripe booking validation passed")
        
        return success

    def test_stripe_booking_invalid(self):
        """Test Stripe booking with invalid data"""
        booking_data = {
            "name": "",  # Empty name
            "email": "invalid-email",  # Invalid email
            "origin_url": "https://sme-futures-literacy.preview.emergentagent.com"
        }
        
        # This should still work as backend doesn't validate email format
        success, response = self.run_test(
            "Stripe Booking (Invalid Data)", 
            "POST", 
            "booking/stripe", 
            200, 
            booking_data
        )
        
        return success

    def test_razorpay_booking_unconfigured(self):
        """Test Razorpay booking when not configured"""
        booking_data = {
            "name": "Test User",
            "email": "test@example.com",
            "phone": "+1234567890",
            "company": "Test Company"
        }
        
        success, response = self.run_test(
            "Razorpay Booking (Unconfigured)", 
            "POST", 
            "booking/razorpay", 
            503,  # Service Unavailable
            booking_data
        )
        
        if success and "not configured" in response.get("detail", "").lower():
            print("✅ Razorpay properly returns 503 when not configured")
            return True
        
        return success

    def test_payment_status_invalid_session(self):
        """Test payment status with invalid session ID"""
        return self.run_test(
            "Payment Status (Invalid Session)", 
            "GET", 
            "booking/status/invalid_session_id", 
            404
        )

    def test_bookings_list(self):
        """Test getting all bookings"""
        success, response = self.run_test("Get All Bookings", "GET", "bookings", 200)
        
        if success and isinstance(response, list):
            print(f"✅ Bookings endpoint returned list with {len(response)} items")
            return True
        
        return success

def main():
    print("🚀 Starting Event Landing Page API Tests")
    print("=" * 50)
    
    tester = EventAPITester()
    
    # Run all tests
    test_methods = [
        tester.test_api_root,
        tester.test_event_details,
        tester.test_stripe_booking_valid,
        tester.test_stripe_booking_invalid,
        tester.test_razorpay_booking_unconfigured,
        tester.test_payment_status_invalid_session,
        tester.test_bookings_list
    ]
    
    for test_method in test_methods:
        try:
            test_method()
        except Exception as e:
            print(f"❌ Test {test_method.__name__} failed with exception: {str(e)}")
    
    # Print summary
    print("\n" + "=" * 50)
    print(f"📊 Test Summary: {tester.tests_passed}/{tester.tests_run} tests passed")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All tests passed!")
        return 0
    else:
        print("⚠️  Some tests failed. Check the details above.")
        return 1

if __name__ == "__main__":
    sys.exit(main())