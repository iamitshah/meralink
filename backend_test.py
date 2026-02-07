#!/usr/bin/env python3
"""
MeraLink Backend API Test Suite
Comprehensive testing for all API endpoints as specified in the review request.
"""

import requests
import json
import uuid
from typing import Dict, Optional

class MeraLinkAPITest:
    def __init__(self):
        self.base_url = "https://liinks-launch.preview.emergentagent.com/api"
        self.session = requests.Session()
        self.session_token = None
        self.test_user_email = f"test_{uuid.uuid4().hex[:8]}@meralink.test"
        self.test_user_password = "TestPassword123!"
        self.test_user_name = "Test User"
        self.test_username = f"testuser_{uuid.uuid4().hex[:6]}"
        self.user_id = None
        self.test_results = {}
        
    def log_result(self, test_name: str, success: bool, details: str = "", response: Optional[Dict] = None):
        """Log test results for reporting"""
        self.test_results[test_name] = {
            "success": success,
            "details": details,
            "response": response
        }
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} {test_name}: {details}")
        
    def test_user_registration(self) -> bool:
        """Test POST /api/auth/register with {email, password, name}"""
        print("\n=== Testing User Registration ===")
        
        payload = {
            "email": self.test_user_email,
            "password": self.test_user_password,
            "name": self.test_user_name
        }
        
        try:
            response = self.session.post(f"{self.base_url}/auth/register", json=payload)
            
            if response.status_code == 200:
                data = response.json()
                if "user_id" in data and "email" in data:
                    self.user_id = data["user_id"]
                    # Check for session cookie
                    if 'session_token' in self.session.cookies:
                        self.session_token = self.session.cookies['session_token']
                        self.log_result("user_registration", True, f"User registered successfully with ID: {self.user_id}", data)
                        return True
                    else:
                        self.log_result("user_registration", False, "No session cookie set after registration", data)
                        return False
                else:
                    self.log_result("user_registration", False, "Missing required fields in response", data)
                    return False
            else:
                self.log_result("user_registration", False, f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_result("user_registration", False, f"Exception: {str(e)}")
            return False
    
    def test_duplicate_registration(self) -> bool:
        """Test duplicate email registration (should fail)"""
        print("\n=== Testing Duplicate Registration ===")
        
        payload = {
            "email": self.test_user_email,  # Same email as before
            "password": "DifferentPassword123!",
            "name": "Different User"
        }
        
        try:
            response = self.session.post(f"{self.base_url}/auth/register", json=payload)
            
            if response.status_code == 400:
                data = response.json()
                if "already registered" in data.get("detail", "").lower():
                    self.log_result("duplicate_registration", True, "Correctly rejected duplicate email")
                    return True
                else:
                    self.log_result("duplicate_registration", False, "Wrong error message for duplicate email", data)
                    return False
            else:
                self.log_result("duplicate_registration", False, f"Should return 400 but got {response.status_code}")
                return False
                
        except Exception as e:
            self.log_result("duplicate_registration", False, f"Exception: {str(e)}")
            return False
    
    def test_user_login(self) -> bool:
        """Test POST /api/auth/login with {email, password}"""
        print("\n=== Testing User Login ===")
        
        # Clear existing session first
        self.session.cookies.clear()
        
        payload = {
            "email": self.test_user_email,
            "password": self.test_user_password
        }
        
        try:
            response = self.session.post(f"{self.base_url}/auth/login", json=payload)
            
            if response.status_code == 200:
                data = response.json()
                if "user_id" in data and "email" in data:
                    # Check for session cookie
                    if 'session_token' in self.session.cookies:
                        self.session_token = self.session.cookies['session_token']
                        self.log_result("user_login", True, f"Login successful for user: {data['email']}", data)
                        return True
                    else:
                        self.log_result("user_login", False, "No session cookie set after login", data)
                        return False
                else:
                    self.log_result("user_login", False, "Missing required fields in login response", data)
                    return False
            else:
                self.log_result("user_login", False, f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_result("user_login", False, f"Exception: {str(e)}")
            return False
    
    def test_invalid_login(self) -> bool:
        """Test login with invalid credentials"""
        print("\n=== Testing Invalid Login ===")
        
        payload = {
            "email": self.test_user_email,
            "password": "WrongPassword123!"
        }
        
        try:
            response = self.session.post(f"{self.base_url}/auth/login", json=payload)
            
            if response.status_code == 401:
                data = response.json()
                if "invalid credentials" in data.get("detail", "").lower():
                    self.log_result("invalid_login", True, "Correctly rejected invalid credentials")
                    return True
                else:
                    self.log_result("invalid_login", False, "Wrong error message for invalid credentials", data)
                    return False
            else:
                self.log_result("invalid_login", False, f"Should return 401 but got {response.status_code}")
                return False
                
        except Exception as e:
            self.log_result("invalid_login", False, f"Exception: {str(e)}")
            return False
    
    def test_get_current_user(self) -> bool:
        """Test GET /api/auth/me (with session cookie)"""
        print("\n=== Testing Get Current User ===")
        
        try:
            response = self.session.get(f"{self.base_url}/auth/me")
            
            if response.status_code == 200:
                data = response.json()
                if "user_id" in data and "email" in data and data["email"] == self.test_user_email:
                    self.log_result("get_current_user", True, f"Retrieved user data for: {data['email']}", data)
                    return True
                else:
                    self.log_result("get_current_user", False, "Incorrect user data returned", data)
                    return False
            elif response.status_code == 401:
                self.log_result("get_current_user", False, "Authentication failed - session cookie not working")
                return False
            else:
                self.log_result("get_current_user", False, f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_result("get_current_user", False, f"Exception: {str(e)}")
            return False
    
    def test_unauthenticated_access(self) -> bool:
        """Test accessing protected endpoint without authentication"""
        print("\n=== Testing Unauthenticated Access ===")
        
        # Create a new session without cookies
        temp_session = requests.Session()
        
        try:
            response = temp_session.get(f"{self.base_url}/auth/me")
            
            if response.status_code == 401:
                self.log_result("unauthenticated_access", True, "Correctly rejected unauthenticated request")
                return True
            else:
                self.log_result("unauthenticated_access", False, f"Should return 401 but got {response.status_code}")
                return False
                
        except Exception as e:
            self.log_result("unauthenticated_access", False, f"Exception: {str(e)}")
            return False
    
    def test_username_check(self) -> bool:
        """Test POST /api/username/check with {username}"""
        print("\n=== Testing Username Check ===")
        
        # Test available username
        payload = {"username": self.test_username}
        
        try:
            response = self.session.post(f"{self.base_url}/username/check", json=payload)
            
            if response.status_code == 200:
                data = response.json()
                if data.get("available") == True:
                    self.log_result("username_check_available", True, f"Username {self.test_username} is available", data)
                    
                    # Test invalid username (too short)
                    payload_invalid = {"username": "ab"}
                    response_invalid = self.session.post(f"{self.base_url}/username/check", json=payload_invalid)
                    
                    if response_invalid.status_code == 200:
                        data_invalid = response_invalid.json()
                        if data_invalid.get("available") == False:
                            self.log_result("username_check", True, "Username validation working correctly")
                            return True
                        else:
                            self.log_result("username_check", False, "Should reject short username", data_invalid)
                            return False
                    else:
                        self.log_result("username_check", False, f"Invalid username check failed with {response_invalid.status_code}")
                        return False
                else:
                    self.log_result("username_check", False, "Expected username to be available", data)
                    return False
            else:
                self.log_result("username_check", False, f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_result("username_check", False, f"Exception: {str(e)}")
            return False
    
    def test_username_claim(self) -> bool:
        """Test PUT /api/username/claim with {username} (authenticated)"""
        print("\n=== Testing Username Claim ===")
        
        # Note: The endpoint is POST /api/username/claim based on the backend code
        payload = {"username": self.test_username}
        
        try:
            response = self.session.post(f"{self.base_url}/username/claim", json=payload)
            
            if response.status_code == 200:
                data = response.json()
                if data.get("username") == self.test_username.lower():
                    self.log_result("username_claim", True, f"Successfully claimed username: {self.test_username}", data)
                    return True
                else:
                    self.log_result("username_claim", False, "Username not set correctly", data)
                    return False
            else:
                self.log_result("username_claim", False, f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_result("username_claim", False, f"Exception: {str(e)}")
            return False
    
    def test_profile_update(self) -> bool:
        """Test PUT /api/profile with {name, bio, picture} (authenticated)"""
        print("\n=== Testing Profile Update ===")
        
        payload = {
            "name": "Updated Test User",
            "bio": "This is my test bio for MeraLink",
            "picture": "https://example.com/avatar.jpg"
        }
        
        try:
            response = self.session.put(f"{self.base_url}/profile", json=payload)
            
            if response.status_code == 200:
                data = response.json()
                if (data.get("name") == payload["name"] and 
                    data.get("bio") == payload["bio"] and 
                    data.get("picture") == payload["picture"]):
                    self.log_result("profile_update", True, "Profile updated successfully", data)
                    return True
                else:
                    self.log_result("profile_update", False, "Profile data not updated correctly", data)
                    return False
            else:
                self.log_result("profile_update", False, f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_result("profile_update", False, f"Exception: {str(e)}")
            return False
    
    def test_theme_operations(self) -> bool:
        """Test GET /api/theme and PUT /api/theme (authenticated)"""
        print("\n=== Testing Theme Operations ===")
        
        # First, get current theme
        try:
            response = self.session.get(f"{self.base_url}/theme")
            
            if response.status_code == 200:
                theme_data = response.json()
                if "theme_id" in theme_data and "user_id" in theme_data:
                    self.log_result("theme_get", True, "Retrieved theme successfully", theme_data)
                    
                    # Now update theme
                    update_payload = {
                        "background_color": "#FF0000",
                        "text_color": "#FFFFFF",
                        "button_color": "#00FF00",
                        "font_family": "Arial"
                    }
                    
                    update_response = self.session.put(f"{self.base_url}/theme", json=update_payload)
                    
                    if update_response.status_code == 200:
                        updated_theme = update_response.json()
                        if (updated_theme.get("background_color") == update_payload["background_color"] and
                            updated_theme.get("text_color") == update_payload["text_color"]):
                            self.log_result("theme_operations", True, "Theme operations working correctly")
                            return True
                        else:
                            self.log_result("theme_operations", False, "Theme update not applied correctly", updated_theme)
                            return False
                    else:
                        self.log_result("theme_operations", False, f"Theme update failed with {update_response.status_code}")
                        return False
                else:
                    self.log_result("theme_operations", False, "Invalid theme data structure", theme_data)
                    return False
            else:
                self.log_result("theme_operations", False, f"Get theme failed with {response.status_code}")
                return False
                
        except Exception as e:
            self.log_result("theme_operations", False, f"Exception: {str(e)}")
            return False
    
    def test_blocks_crud(self) -> bool:
        """Test Blocks CRUD operations"""
        print("\n=== Testing Blocks CRUD ===")
        
        # Create block
        create_payload = {
            "type": "link",
            "title": "Test Link Block",
            "content": "This is a test link block",
            "url": "https://example.com"
        }
        
        try:
            # CREATE
            response = self.session.post(f"{self.base_url}/blocks", json=create_payload)
            
            if response.status_code == 200:
                created_block = response.json()
                block_id = created_block.get("block_id")
                
                if block_id and created_block.get("title") == create_payload["title"]:
                    self.log_result("blocks_create", True, f"Block created with ID: {block_id}")
                    
                    # READ (List blocks)
                    list_response = self.session.get(f"{self.base_url}/blocks")
                    
                    if list_response.status_code == 200:
                        blocks_list = list_response.json()
                        if isinstance(blocks_list, list) and len(blocks_list) > 0:
                            self.log_result("blocks_list", True, f"Retrieved {len(blocks_list)} blocks")
                            
                            # UPDATE
                            update_payload = {
                                "title": "Updated Test Link Block",
                                "content": "Updated content"
                            }
                            
                            update_response = self.session.put(f"{self.base_url}/blocks/{block_id}", json=update_payload)
                            
                            if update_response.status_code == 200:
                                updated_block = update_response.json()
                                if updated_block.get("title") == update_payload["title"]:
                                    self.log_result("blocks_update", True, "Block updated successfully")
                                    
                                    # REORDER
                                    reorder_payload = [{"block_id": block_id, "order": 5}]
                                    reorder_response = self.session.post(f"{self.base_url}/blocks/reorder", json=reorder_payload)
                                    
                                    if reorder_response.status_code == 200:
                                        self.log_result("blocks_reorder", True, "Block reordered successfully")
                                        
                                        # DELETE
                                        delete_response = self.session.delete(f"{self.base_url}/blocks/{block_id}")
                                        
                                        if delete_response.status_code == 200:
                                            self.log_result("blocks_crud", True, "Complete CRUD operations successful")
                                            return True
                                        else:
                                            self.log_result("blocks_crud", False, f"Delete failed with {delete_response.status_code}")
                                            return False
                                    else:
                                        self.log_result("blocks_crud", False, f"Reorder failed with {reorder_response.status_code}")
                                        return False
                                else:
                                    self.log_result("blocks_crud", False, "Block update not applied correctly")
                                    return False
                            else:
                                self.log_result("blocks_crud", False, f"Update failed with {update_response.status_code}")
                                return False
                        else:
                            self.log_result("blocks_crud", False, "No blocks returned in list")
                            return False
                    else:
                        self.log_result("blocks_crud", False, f"List blocks failed with {list_response.status_code}")
                        return False
                else:
                    self.log_result("blocks_crud", False, "Block creation response invalid")
                    return False
            else:
                self.log_result("blocks_crud", False, f"Block creation failed with {response.status_code}")
                return False
                
        except Exception as e:
            self.log_result("blocks_crud", False, f"Exception: {str(e)}")
            return False
    
    def test_folders_crud(self) -> bool:
        """Test Folders CRUD operations"""
        print("\n=== Testing Folders CRUD ===")
        
        # Create folder
        create_payload = {"name": "Test Folder"}
        
        try:
            # CREATE
            response = self.session.post(f"{self.base_url}/folders", json=create_payload)
            
            if response.status_code == 200:
                created_folder = response.json()
                folder_id = created_folder.get("folder_id")
                
                if folder_id and created_folder.get("name") == create_payload["name"]:
                    self.log_result("folders_create", True, f"Folder created with ID: {folder_id}")
                    
                    # READ (List folders)
                    list_response = self.session.get(f"{self.base_url}/folders")
                    
                    if list_response.status_code == 200:
                        folders_list = list_response.json()
                        if isinstance(folders_list, list):
                            self.log_result("folders_list", True, f"Retrieved {len(folders_list)} folders")
                            
                            # UPDATE
                            update_payload = {
                                "name": "Updated Test Folder",
                                "is_open": False
                            }
                            
                            update_response = self.session.put(f"{self.base_url}/folders/{folder_id}", json=update_payload)
                            
                            if update_response.status_code == 200:
                                updated_folder = update_response.json()
                                if updated_folder.get("name") == update_payload["name"]:
                                    self.log_result("folders_crud", True, "Complete folder CRUD operations successful")
                                    return True
                                else:
                                    self.log_result("folders_crud", False, "Folder update not applied correctly")
                                    return False
                            else:
                                self.log_result("folders_crud", False, f"Update failed with {update_response.status_code}")
                                return False
                        else:
                            self.log_result("folders_crud", False, "Invalid folders list format")
                            return False
                    else:
                        self.log_result("folders_crud", False, f"List folders failed with {list_response.status_code}")
                        return False
                else:
                    self.log_result("folders_crud", False, "Folder creation response invalid")
                    return False
            else:
                self.log_result("folders_crud", False, f"Folder creation failed with {response.status_code}")
                return False
                
        except Exception as e:
            self.log_result("folders_crud", False, f"Exception: {str(e)}")
            return False
    
    def test_public_profile(self) -> bool:
        """Test GET /api/profile/{username} - View public profile"""
        print("\n=== Testing Public Profile ===")
        
        # Note: The actual endpoint is /api/public/{username} based on backend code
        try:
            response = self.session.get(f"{self.base_url}/public/{self.test_username}")
            
            if response.status_code == 200:
                profile_data = response.json()
                if (profile_data.get("username") == self.test_username.lower() and
                    "theme" in profile_data and
                    "blocks" in profile_data and
                    "folders" in profile_data):
                    self.log_result("public_profile", True, f"Public profile accessible for {self.test_username}", profile_data)
                    return True
                else:
                    self.log_result("public_profile", False, "Invalid public profile structure", profile_data)
                    return False
            elif response.status_code == 404:
                self.log_result("public_profile", False, "Username may not be properly set or profile not found")
                return False
            else:
                self.log_result("public_profile", False, f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_result("public_profile", False, f"Exception: {str(e)}")
            return False

    def run_all_tests(self):
        """Run all API tests in sequence"""
        print("🚀 Starting MeraLink Backend API Test Suite")
        print(f"📍 Testing API at: {self.base_url}")
        print("=" * 60)
        
        # Authentication Flow Tests
        self.test_user_registration()
        self.test_duplicate_registration()
        self.test_user_login()
        self.test_invalid_login()
        self.test_get_current_user()
        self.test_unauthenticated_access()
        
        # Username & Profile Tests
        self.test_username_check()
        self.test_username_claim()
        self.test_profile_update()
        
        # Theme Tests
        self.test_theme_operations()
        
        # CRUD Operations Tests
        self.test_blocks_crud()
        self.test_folders_crud()
        
        # Public Profile Test
        self.test_public_profile()
        
        # Summary
        print("\n" + "=" * 60)
        print("📊 TEST RESULTS SUMMARY")
        print("=" * 60)
        
        passed = sum(1 for result in self.test_results.values() if result["success"])
        total = len(self.test_results)
        
        print(f"✅ Passed: {passed}")
        print(f"❌ Failed: {total - passed}")
        print(f"📈 Success Rate: {(passed/total)*100:.1f}%")
        
        if total - passed > 0:
            print("\n🚨 FAILED TESTS:")
            for test_name, result in self.test_results.items():
                if not result["success"]:
                    print(f"   ❌ {test_name}: {result['details']}")
        
        return passed == total

if __name__ == "__main__":
    tester = MeraLinkAPITest()
    success = tester.run_all_tests()
    exit(0 if success else 1)