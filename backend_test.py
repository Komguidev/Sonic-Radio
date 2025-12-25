import requests
import sys
import json
from datetime import datetime

class RadioStationAPITester:
    def __init__(self, base_url="https://world-tunes-17.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def run_test(self, name, method, endpoint, expected_status, data=None, params=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, params=params, timeout=30)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=30)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=30)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json() if response.content else {}
                    if isinstance(response_data, list):
                        print(f"   Response: List with {len(response_data)} items")
                    elif isinstance(response_data, dict):
                        print(f"   Response keys: {list(response_data.keys())}")
                except:
                    print(f"   Response: {response.text[:100]}...")
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                print(f"   Response: {response.text[:200]}...")

            self.test_results.append({
                "test": name,
                "method": method,
                "endpoint": endpoint,
                "expected_status": expected_status,
                "actual_status": response.status_code,
                "success": success,
                "response_size": len(response.content) if response.content else 0
            })

            return success, response.json() if success and response.content else {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            self.test_results.append({
                "test": name,
                "method": method,
                "endpoint": endpoint,
                "expected_status": expected_status,
                "actual_status": "ERROR",
                "success": False,
                "error": str(e)
            })
            return False, {}

    def test_root_endpoint(self):
        """Test root API endpoint"""
        success, response = self.run_test(
            "Root API Endpoint",
            "GET",
            "",
            200
        )
        return success

    def test_popular_stations(self):
        """Test fetching popular stations"""
        success, response = self.run_test(
            "Popular Stations",
            "GET",
            "stations/popular",
            200,
            params={"limit": 10}
        )
        if success and isinstance(response, list) and len(response) > 0:
            print(f"   Found {len(response)} popular stations")
            station = response[0]
            required_fields = ['stationuuid', 'name', 'url_resolved']
            missing_fields = [field for field in required_fields if field not in station]
            if missing_fields:
                print(f"   ⚠️  Missing required fields: {missing_fields}")
            else:
                print(f"   ✅ Station structure looks good")
        return success

    def test_search_stations(self):
        """Test station search functionality"""
        # Test search by name
        success1, response1 = self.run_test(
            "Search Stations by Name",
            "GET",
            "stations/search",
            200,
            params={"name": "BBC", "limit": 5}
        )
        
        # Test search by country
        success2, response2 = self.run_test(
            "Search Stations by Country",
            "GET",
            "stations/search",
            200,
            params={"country": "United States", "limit": 5}
        )
        
        # Test search by tag
        success3, response3 = self.run_test(
            "Search Stations by Tag",
            "GET",
            "stations/search",
            200,
            params={"tag": "rock", "limit": 5}
        )
        
        return success1 and success2 and success3

    def test_countries_endpoint(self):
        """Test countries endpoint"""
        success, response = self.run_test(
            "Countries List",
            "GET",
            "countries",
            200
        )
        if success and isinstance(response, list) and len(response) > 0:
            print(f"   Found {len(response)} countries")
            country = response[0]
            if 'name' in country and 'stationcount' in country:
                print(f"   ✅ Country structure looks good")
            else:
                print(f"   ⚠️  Missing required fields in country data")
        return success

    def test_tags_endpoint(self):
        """Test tags/genres endpoint"""
        success, response = self.run_test(
            "Tags/Genres List",
            "GET",
            "tags",
            200
        )
        if success and isinstance(response, list) and len(response) > 0:
            print(f"   Found {len(response)} tags/genres")
            tag = response[0]
            if 'name' in tag and 'stationcount' in tag:
                print(f"   ✅ Tag structure looks good")
            else:
                print(f"   ⚠️  Missing required fields in tag data")
        return success

    def test_favorites_workflow(self):
        """Test complete favorites workflow"""
        # First get a station to work with
        success, stations = self.run_test(
            "Get Station for Favorites Test",
            "GET",
            "stations/popular",
            200,
            params={"limit": 1}
        )
        
        if not success or not stations:
            print("❌ Cannot test favorites - no stations available")
            return False
        
        station = stations[0]
        station_uuid = station['stationuuid']
        
        # Test adding to favorites
        favorite_data = {
            "stationuuid": station_uuid,
            "name": station['name'],
            "url": station.get('url_resolved', station.get('url', '')),
            "favicon": station.get('favicon'),
            "country": station.get('country'),
            "tags": station.get('tags')
        }
        
        success1, response1 = self.run_test(
            "Add Station to Favorites",
            "POST",
            "favorites",
            200,
            data=favorite_data
        )
        
        # Test getting favorites
        success2, response2 = self.run_test(
            "Get Favorites List",
            "GET",
            "favorites",
            200
        )
        
        # Test removing from favorites
        success3, response3 = self.run_test(
            "Remove Station from Favorites",
            "DELETE",
            f"favorites/{station_uuid}",
            200
        )
        
        return success1 and success2 and success3

    def test_history_workflow(self):
        """Test history functionality"""
        # First get a station to work with
        success, stations = self.run_test(
            "Get Station for History Test",
            "GET",
            "stations/popular",
            200,
            params={"limit": 1}
        )
        
        if not success or not stations:
            print("❌ Cannot test history - no stations available")
            return False
        
        station = stations[0]
        
        # Test adding to history
        history_data = {
            "stationuuid": station['stationuuid'],
            "name": station['name'],
            "url": station.get('url_resolved', station.get('url', '')),
            "favicon": station.get('favicon'),
            "country": station.get('country'),
            "tags": station.get('tags')
        }
        
        success1, response1 = self.run_test(
            "Add Station to History",
            "POST",
            "history",
            200,
            data=history_data
        )
        
        # Test getting history
        success2, response2 = self.run_test(
            "Get History List",
            "GET",
            "history",
            200,
            params={"limit": 10}
        )
        
        return success1 and success2

def main():
    print("🎵 Starting Radio Station API Tests...")
    print("=" * 50)
    
    tester = RadioStationAPITester()
    
    # Run all tests
    tests = [
        ("Root Endpoint", tester.test_root_endpoint),
        ("Popular Stations", tester.test_popular_stations),
        ("Search Functionality", tester.test_search_stations),
        ("Countries Endpoint", tester.test_countries_endpoint),
        ("Tags Endpoint", tester.test_tags_endpoint),
        ("Favorites Workflow", tester.test_favorites_workflow),
        ("History Workflow", tester.test_history_workflow),
    ]
    
    for test_name, test_func in tests:
        print(f"\n{'='*20} {test_name} {'='*20}")
        try:
            test_func()
        except Exception as e:
            print(f"❌ Test {test_name} failed with exception: {str(e)}")
    
    # Print final results
    print(f"\n{'='*50}")
    print(f"📊 Final Results:")
    print(f"   Tests Run: {tester.tests_run}")
    print(f"   Tests Passed: {tester.tests_passed}")
    print(f"   Success Rate: {(tester.tests_passed/tester.tests_run*100):.1f}%" if tester.tests_run > 0 else "0%")
    
    # Print detailed results
    print(f"\n📋 Detailed Results:")
    for result in tester.test_results:
        status = "✅" if result['success'] else "❌"
        print(f"   {status} {result['test']} - {result['actual_status']}")
    
    return 0 if tester.tests_passed == tester.tests_run else 1

if __name__ == "__main__":
    sys.exit(main())