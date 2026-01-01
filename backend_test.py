import requests
import sys
import json
from datetime import datetime

class SonicMP3APITester:
    def __init__(self, base_url="https://sonic-mp3.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
        
        result = {
            "test": name,
            "status": "PASS" if success else "FAIL",
            "details": details,
            "timestamp": datetime.now().isoformat()
        }
        self.test_results.append(result)
        
        status_icon = "✅" if success else "❌"
        print(f"{status_icon} {name}: {details}")

    def test_api_root(self):
        """Test API root endpoint"""
        try:
            response = requests.get(f"{self.api_url}/", timeout=10)
            success = response.status_code == 200
            
            if success:
                data = response.json()
                expected_message = "Sonic MP3 Converter API - Gotta Go Fast!"
                if data.get("message") == expected_message:
                    self.log_test("API Root", True, f"Status: {response.status_code}, Message: {data.get('message')}")
                else:
                    self.log_test("API Root", False, f"Unexpected message: {data.get('message')}")
            else:
                self.log_test("API Root", False, f"Status: {response.status_code}")
                
        except Exception as e:
            self.log_test("API Root", False, f"Error: {str(e)}")

    def test_convert_valid_url(self):
        """Test conversion with valid YouTube URL"""
        test_url = "https://youtube.com/watch?v=dQw4w9WgXcQ"
        
        try:
            response = requests.post(
                f"{self.api_url}/convert",
                json={"youtube_url": test_url},
                timeout=15
            )
            
            success = response.status_code == 200
            if success:
                data = response.json()
                required_fields = ["id", "video_id", "title", "thumbnail", "duration", "file_size", "download_url", "status"]
                missing_fields = [field for field in required_fields if field not in data]
                
                if not missing_fields:
                    self.log_test("Convert Valid URL", True, f"Title: {data.get('title')}, Duration: {data.get('duration')}")
                    return data
                else:
                    self.log_test("Convert Valid URL", False, f"Missing fields: {missing_fields}")
            else:
                self.log_test("Convert Valid URL", False, f"Status: {response.status_code}, Response: {response.text}")
                
        except Exception as e:
            self.log_test("Convert Valid URL", False, f"Error: {str(e)}")
        
        return None

    def test_convert_invalid_url(self):
        """Test conversion with invalid URL"""
        test_url = "https://invalid-url.com/video"
        
        try:
            response = requests.post(
                f"{self.api_url}/convert",
                json={"youtube_url": test_url},
                timeout=10
            )
            
            success = response.status_code == 400
            if success:
                data = response.json()
                self.log_test("Convert Invalid URL", True, f"Correctly rejected: {data.get('detail')}")
            else:
                self.log_test("Convert Invalid URL", False, f"Expected 400, got {response.status_code}")
                
        except Exception as e:
            self.log_test("Convert Invalid URL", False, f"Error: {str(e)}")

    def test_convert_empty_url(self):
        """Test conversion with empty URL"""
        try:
            response = requests.post(
                f"{self.api_url}/convert",
                json={"youtube_url": ""},
                timeout=10
            )
            
            success = response.status_code == 400
            if success:
                self.log_test("Convert Empty URL", True, f"Status: {response.status_code}")
            else:
                self.log_test("Convert Empty URL", False, f"Expected 400, got {response.status_code}")
                
        except Exception as e:
            self.log_test("Convert Empty URL", False, f"Error: {str(e)}")

    def test_add_to_history(self):
        """Test adding item to history"""
        test_item = {
            "video_id": "test123",
            "title": "Test Video - Sonic Theme",
            "thumbnail": "https://img.youtube.com/vi/test123/maxresdefault.jpg",
            "duration": "3:30",
            "file_size": "4.2 MB"
        }
        
        try:
            response = requests.post(
                f"{self.api_url}/history",
                json=test_item,
                timeout=10
            )
            
            success = response.status_code == 200
            if success:
                data = response.json()
                self.log_test("Add to History", True, f"Added: {data.get('title')}")
                return data.get('id')
            else:
                self.log_test("Add to History", False, f"Status: {response.status_code}, Response: {response.text}")
                
        except Exception as e:
            self.log_test("Add to History", False, f"Error: {str(e)}")
        
        return None

    def test_get_history(self):
        """Test getting history"""
        try:
            response = requests.get(f"{self.api_url}/history", timeout=10)
            
            success = response.status_code == 200
            if success:
                data = response.json()
                self.log_test("Get History", True, f"Retrieved {len(data)} items")
                return data
            else:
                self.log_test("Get History", False, f"Status: {response.status_code}")
                
        except Exception as e:
            self.log_test("Get History", False, f"Error: {str(e)}")
        
        return []

    def test_clear_history(self):
        """Test clearing history"""
        try:
            response = requests.delete(f"{self.api_url}/history", timeout=10)
            
            success = response.status_code == 200
            if success:
                data = response.json()
                self.log_test("Clear History", True, f"Message: {data.get('message')}")
            else:
                self.log_test("Clear History", False, f"Status: {response.status_code}")
                
        except Exception as e:
            self.log_test("Clear History", False, f"Error: {str(e)}")

    def test_download_endpoint(self):
        """Test download endpoint"""
        test_filename = "test_song.mp3"
        
        try:
            response = requests.get(f"{self.api_url}/download/{test_filename}", timeout=10)
            
            success = response.status_code == 200
            if success:
                data = response.json()
                self.log_test("Download Endpoint", True, f"Status: {data.get('status')}, File: {data.get('filename')}")
            else:
                self.log_test("Download Endpoint", False, f"Status: {response.status_code}")
                
        except Exception as e:
            self.log_test("Download Endpoint", False, f"Error: {str(e)}")

    def test_youtube_music_url(self):
        """Test YouTube Music URL support"""
        test_url = "https://music.youtube.com/watch?v=dQw4w9WgXcQ"
        
        try:
            response = requests.post(
                f"{self.api_url}/convert",
                json={"youtube_url": test_url},
                timeout=15
            )
            
            success = response.status_code == 200
            if success:
                data = response.json()
                self.log_test("YouTube Music URL", True, f"Title: {data.get('title')}")
            else:
                self.log_test("YouTube Music URL", False, f"Status: {response.status_code}")
                
        except Exception as e:
            self.log_test("YouTube Music URL", False, f"Error: {str(e)}")

    def test_youtu_be_url(self):
        """Test youtu.be short URL support"""
        test_url = "https://youtu.be/dQw4w9WgXcQ"
        
        try:
            response = requests.post(
                f"{self.api_url}/convert",
                json={"youtube_url": test_url},
                timeout=15
            )
            
            success = response.status_code == 200
            if success:
                data = response.json()
                self.log_test("Youtu.be URL", True, f"Title: {data.get('title')}")
            else:
                self.log_test("Youtu.be URL", False, f"Status: {response.status_code}")
                
        except Exception as e:
            self.log_test("Youtu.be URL", False, f"Error: {str(e)}")

    def run_all_tests(self):
        """Run all API tests"""
        print("🎮 Starting Sonic MP3 Converter API Tests...")
        print(f"🌐 Testing against: {self.base_url}")
        print("=" * 60)
        
        # Basic API tests
        self.test_api_root()
        
        # Conversion tests
        self.test_convert_valid_url()
        self.test_convert_invalid_url()
        self.test_convert_empty_url()
        self.test_youtube_music_url()
        self.test_youtu_be_url()
        
        # History tests
        self.test_add_to_history()
        self.test_get_history()
        self.test_clear_history()
        
        # Download test
        self.test_download_endpoint()
        
        # Print summary
        print("=" * 60)
        print(f"📊 Test Summary:")
        print(f"   Tests Run: {self.tests_run}")
        print(f"   Tests Passed: {self.tests_passed}")
        print(f"   Tests Failed: {self.tests_run - self.tests_passed}")
        print(f"   Success Rate: {(self.tests_passed/self.tests_run)*100:.1f}%")
        
        return self.tests_passed == self.tests_run

def main():
    tester = SonicMP3APITester()
    success = tester.run_all_tests()
    
    # Save test results
    with open('/app/test_reports/backend_api_results.json', 'w') as f:
        json.dump({
            "timestamp": datetime.now().isoformat(),
            "total_tests": tester.tests_run,
            "passed_tests": tester.tests_passed,
            "success_rate": (tester.tests_passed/tester.tests_run)*100 if tester.tests_run > 0 else 0,
            "results": tester.test_results
        }, f, indent=2)
    
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())