import { JWTValidator } from './utils/JWTValidator.js';

// Test JWT token (örnek)
const testToken = "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6ImFjY2Vzcy1rZXktMSJ9.eyJpZCI6MSwidXNlcm5hbWUiOiJ0ZXN0dXNlciIsInJvbGUiOiJ1c2VyIiwiaWF0IjoxNjM0NTY3ODkwLCJleHAiOjE2MzQ1NzE0OTAsImlzcyI6ImZ0X3RyYW5zY2VuZGVuY2UiLCJhdWQiOiJmdF90cmFuc2NlbmRlbmNlX3VzZXJzIn0.test_signature";

async function testJWTValidation() {
  console.log('Testing JWT validation...');
  
  const validator = new JWTValidator();
  
  try {
    // Test token validation
    const result = await validator.validateToken(testToken);
    
    if (result.valid) {
      console.log('✅ Token validation successful');
      console.log('Decoded token:', result.decoded);
    } else {
      console.log('❌ Token validation failed:', result.error);
    }
  } catch (error) {
    console.error('❌ Error during validation:', error);
  }
}

// Test'i çalıştır
testJWTValidation();
