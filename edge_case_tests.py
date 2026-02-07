#!/usr/bin/env python3
"""
Additional Edge Case Tests for MeraLink Backend API
"""

import requests
import json
from backend_test import MeraLinkAPITest

class MeraLinkEdgeCaseTests(MeraLinkAPITest):
    
    def test_api_endpoint_discovery(self):
        """Test if there are any undocumented endpoints or issues"""
        print("\n=== Testing API Endpoint Discovery ===")
        
        # Test various endpoint structures
        endpoints_to_test = [
            "/api/profile/nonexistentuser",
            "/api/public/nonexistentuser", 
            "/api/blocks/invalid_id",
            "/api/folders/invalid_id",
            "/api/auth/logout"
        ]
        
        for endpoint in endpoints_to_test:
            try:
                response = self.session.get(f"{self.base_url.replace('/api', '')}{endpoint}")
                print(f"   {endpoint}: HTTP {response.status_code}")
                if response.status_code not in [200, 401, 404, 405]:
                    print(f"      ⚠️  Unexpected status code: {response.status_code}")
            except Exception as e:
                print(f"   {endpoint}: Exception - {str(e)}")
    
    def test_logout_functionality(self):
        """Test the logout endpoint"""
        print("\n=== Testing Logout Functionality ===")
        
        try:
            # First ensure we're logged in
            me_response = self.session.get(f"{self.base_url}/auth/me")
            if me_response.status_code == 200:
                print("   ✅ User is authenticated")
                
                # Test logout
                logout_response = self.session.post(f"{self.base_url}/auth/logout")
                if logout_response.status_code == 200:
                    print("   ✅ Logout endpoint responds correctly")
                    
                    # Test that we can no longer access protected endpoints
                    me_after_logout = self.session.get(f"{self.base_url}/auth/me")
                    if me_after_logout.status_code == 401:
                        print("   ✅ Session properly invalidated after logout")
                        return True
                    else:
                        print("   ❌ Session not properly invalidated")
                        return False
                else:
                    print(f"   ❌ Logout failed with status {logout_response.status_code}")
                    return False
            else:
                print("   ❌ User not authenticated for logout test")
                return False
                
        except Exception as e:
            print(f"   ❌ Exception during logout test: {str(e)}")
            return False
    
    def test_endpoint_with_wrong_method(self):
        """Test endpoints with wrong HTTP methods"""
        print("\n=== Testing Wrong HTTP Methods ===")
        
        test_cases = [
            ("GET", "/api/auth/register"),
            ("DELETE", "/api/auth/login"),
            ("POST", "/api/auth/me"),
            ("DELETE", "/api/username/check")
        ]
        
        for method, endpoint in test_cases:
            try:
                response = getattr(self.session, method.lower())(f"{self.base_url}{endpoint}")
                if response.status_code == 405:  # Method Not Allowed
                    print(f"   ✅ {method} {endpoint}: Correctly returns 405")
                else:
                    print(f"   ⚠️  {method} {endpoint}: Returns {response.status_code} (expected 405)")
            except Exception as e:
                print(f"   ❌ {method} {endpoint}: Exception - {str(e)}")
    
    def test_malformed_json(self):
        """Test endpoints with malformed JSON"""
        print("\n=== Testing Malformed JSON Handling ===")
        
        try:
            # Test registration with malformed JSON
            response = self.session.post(
                f"{self.base_url}/auth/register",
                data="invalid json",
                headers={"Content-Type": "application/json"}
            )
            
            if response.status_code == 422:  # Unprocessable Entity
                print("   ✅ Malformed JSON properly rejected")
                return True
            else:
                print(f"   ⚠️  Malformed JSON returns {response.status_code} (expected 422)")
                return False
                
        except Exception as e:
            print(f"   ❌ Exception during malformed JSON test: {str(e)}")
            return False
    
    def test_data_validation_edge_cases(self):
        """Test various data validation edge cases"""
        print("\n=== Testing Data Validation Edge Cases ===")
        
        # Test very long username
        long_username_test = self.session.post(f"{self.base_url}/username/check", 
                                             json={"username": "a" * 100})
        
        if long_username_test.status_code == 200:
            data = long_username_test.json()
            if not data.get("available", True):
                print("   ✅ Long username correctly rejected")
            else:
                print("   ❌ Long username should be rejected")
        
        # Test empty username
        empty_username_test = self.session.post(f"{self.base_url}/username/check", 
                                              json={"username": ""})
        
        if empty_username_test.status_code == 200:
            data = empty_username_test.json()
            if not data.get("available", True):
                print("   ✅ Empty username correctly rejected")
            else:
                print("   ❌ Empty username should be rejected")
    
    def run_edge_case_tests(self):
        """Run all edge case tests"""
        print("\n🔍 Running Additional Edge Case Tests")
        print("=" * 60)
        
        self.test_api_endpoint_discovery()
        self.test_logout_functionality() 
        self.test_endpoint_with_wrong_method()
        self.test_malformed_json()
        self.test_data_validation_edge_cases()

if __name__ == "__main__":
    # First run the main test to get authenticated
    main_tester = MeraLinkAPITest()
    main_success = main_tester.run_all_tests()
    
    if main_success:
        print("\n" + "="*60)
        print("✅ Main tests passed - Running edge case tests...")
        
        # Use the same session for edge case tests
        edge_tester = MeraLinkEdgeCaseTests()
        edge_tester.session = main_tester.session  # Use authenticated session
        edge_tester.base_url = main_tester.base_url
        edge_tester.test_username = main_tester.test_username
        
        edge_tester.run_edge_case_tests()
    else:
        print("\n❌ Main tests failed - Skipping edge case tests")