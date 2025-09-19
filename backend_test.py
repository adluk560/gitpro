import requests
import sys
import json
from datetime import datetime

class EurojackpotAPITester:
    def __init__(self, base_url="https://jackpot-stats-2.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0

    def run_test(self, name, method, endpoint, expected_status, data=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=30)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=30)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    print(f"   Response keys: {list(response_data.keys()) if isinstance(response_data, dict) else 'List with ' + str(len(response_data)) + ' items'}")
                    return True, response_data
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_detail = response.json()
                    print(f"   Error: {error_detail}")
                except:
                    print(f"   Error: {response.text}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_root_endpoint(self):
        """Test the root API endpoint"""
        success, response = self.run_test(
            "Root API Endpoint",
            "GET",
            "",
            200
        )
        return success

    def test_predictions_endpoint(self):
        """Test predictions endpoint"""
        success, response = self.run_test(
            "Predictions Endpoint",
            "GET",
            "predictions",
            200
        )
        
        if success and response:
            # Validate prediction structure
            required_fields = ['recommended_main_numbers', 'recommended_euro_numbers', 'confidence_score', 'analysis_summary']
            missing_fields = [field for field in required_fields if field not in response]
            
            if missing_fields:
                print(f"   ⚠️  Missing fields: {missing_fields}")
                return False
            
            # Validate number ranges
            main_numbers = response.get('recommended_main_numbers', [])
            euro_numbers = response.get('recommended_euro_numbers', [])
            
            if len(main_numbers) != 5:
                print(f"   ⚠️  Expected 5 main numbers, got {len(main_numbers)}")
                return False
                
            if len(euro_numbers) != 2:
                print(f"   ⚠️  Expected 2 euro numbers, got {len(euro_numbers)}")
                return False
                
            # Check number ranges
            if not all(1 <= num <= 50 for num in main_numbers):
                print(f"   ⚠️  Main numbers out of range (1-50): {main_numbers}")
                return False
                
            if not all(1 <= num <= 12 for num in euro_numbers):
                print(f"   ⚠️  Euro numbers out of range (1-12): {euro_numbers}")
                return False
                
            confidence = response.get('confidence_score', 0)
            if not 0 <= confidence <= 1:
                print(f"   ⚠️  Confidence score out of range (0-1): {confidence}")
                return False
                
            print(f"   ✅ Prediction validation passed")
            print(f"   Main: {main_numbers}, Euro: {euro_numbers}, Confidence: {confidence:.2%}")
            
        return success

    def test_draws_endpoint(self):
        """Test historical draws endpoint"""
        success, response = self.run_test(
            "Historical Draws Endpoint",
            "GET",
            "draws?limit=10",
            200
        )
        
        if success and response:
            if not isinstance(response, list):
                print(f"   ⚠️  Expected list response, got {type(response)}")
                return False
                
            if len(response) == 0:
                print(f"   ⚠️  No draws returned")
                return False
                
            # Validate first draw structure
            first_draw = response[0]
            required_fields = ['draw_date', 'main_numbers', 'euro_numbers']
            missing_fields = [field for field in required_fields if field not in first_draw]
            
            if missing_fields:
                print(f"   ⚠️  Missing fields in draw: {missing_fields}")
                return False
                
            # Validate draw data
            main_numbers = first_draw.get('main_numbers', [])
            euro_numbers = first_draw.get('euro_numbers', [])
            
            if len(main_numbers) != 5 or len(euro_numbers) != 2:
                print(f"   ⚠️  Invalid draw structure: {len(main_numbers)} main, {len(euro_numbers)} euro")
                return False
                
            print(f"   ✅ Draws validation passed - {len(response)} draws returned")
            print(f"   Sample draw: {first_draw['draw_date']} - Main: {main_numbers}, Euro: {euro_numbers}")
            
        return success

    def test_analysis_endpoint(self):
        """Test number analysis endpoint"""
        success, response = self.run_test(
            "Number Analysis Endpoint",
            "GET",
            "analysis",
            200
        )
        
        if success and response:
            required_fields = ['total_draws_analyzed', 'main_numbers_analysis', 'euro_numbers_analysis']
            missing_fields = [field for field in required_fields if field not in response]
            
            if missing_fields:
                print(f"   ⚠️  Missing fields: {missing_fields}")
                return False
                
            main_analysis = response.get('main_numbers_analysis', [])
            euro_analysis = response.get('euro_numbers_analysis', [])
            
            if len(main_analysis) != 50:
                print(f"   ⚠️  Expected 50 main number analyses, got {len(main_analysis)}")
                return False
                
            if len(euro_analysis) != 12:
                print(f"   ⚠️  Expected 12 euro number analyses, got {len(euro_analysis)}")
                return False
                
            # Check first analysis item structure
            if main_analysis:
                first_main = main_analysis[0]
                required_analysis_fields = ['number', 'frequency', 'is_hot', 'is_cold']
                missing_analysis_fields = [field for field in required_analysis_fields if field not in first_main]
                
                if missing_analysis_fields:
                    print(f"   ⚠️  Missing analysis fields: {missing_analysis_fields}")
                    return False
                    
            total_draws = response.get('total_draws_analyzed', 0)
            print(f"   ✅ Analysis validation passed - {total_draws} draws analyzed")
            print(f"   Main numbers: {len(main_analysis)}, Euro numbers: {len(euro_analysis)}")
            
        return success

    def test_refresh_data_endpoint(self):
        """Test data refresh endpoint"""
        success, response = self.run_test(
            "Refresh Data Endpoint",
            "POST",
            "refresh-data",
            200
        )
        
        if success and response:
            if 'message' not in response:
                print(f"   ⚠️  Missing message field in response")
                return False
                
            print(f"   ✅ Refresh validation passed")
            print(f"   Message: {response.get('message', 'N/A')}")
            
        return success

def main():
    print("🚀 Starting Eurojackpot API Testing...")
    print("=" * 60)
    
    # Setup
    tester = EurojackpotAPITester()
    
    # Run all tests
    tests = [
        tester.test_root_endpoint,
        tester.test_predictions_endpoint,
        tester.test_draws_endpoint,
        tester.test_analysis_endpoint,
        tester.test_refresh_data_endpoint
    ]
    
    for test in tests:
        try:
            test()
        except Exception as e:
            print(f"❌ Test failed with exception: {str(e)}")
    
    # Print results
    print("\n" + "=" * 60)
    print(f"📊 FINAL RESULTS: {tester.tests_passed}/{tester.tests_run} tests passed")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All tests passed! Backend API is working correctly.")
        return 0
    else:
        print("⚠️  Some tests failed. Check the details above.")
        return 1

if __name__ == "__main__":
    sys.exit(main())