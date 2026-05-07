#!/usr/bin/env node

/**
 * Test script for LiteLLM integration
 * Tests connectivity and basic operations
 */

require('dotenv').config();
const { LiteLLMClient } = require('./src/lib/litellm-client.ts');

async function testLiteLLMIntegration() {
  console.log('🧪 Testing LiteLLM Integration...\n');

  // Check environment variables
  console.log('1. Checking environment variables...');
  const apiUrl = process.env.LITELLM_API_URL;
  const masterKey = process.env.LITELLM_MASTER_KEY;

  if (!apiUrl || !masterKey) {
    console.error('❌ Missing environment variables!');
    console.error('   LITELLM_API_URL:', apiUrl ? '✓' : '✗');
    console.error('   LITELLM_MASTER_KEY:', masterKey ? '✓' : '✗');
    process.exit(1);
  }

  console.log('✅ Environment variables configured');
  console.log(`   API URL: ${apiUrl}`);
  console.log(`   Master Key: ${masterKey.substring(0, 10)}...`);
  console.log('');

  // Create client
  console.log('2. Creating LiteLLM client...');
  const litellm = new LiteLLMClient({
    baseURL: apiUrl,
    masterKey: masterKey,
  });
  console.log('✅ Client created\n');

  // Test: List customers
  console.log('3. Testing customer list...');
  try {
    const customers = await litellm.customers.list();
    console.log(`✅ Successfully fetched ${customers.length} customers`);

    if (customers.length > 0) {
      console.log('   Sample customer:');
      const sample = customers[0];
      console.log(`   - user_id: ${sample.user_id}`);
      console.log(`   - alias: ${sample.alias}`);
      console.log(`   - max_budget: ${sample.max_budget}`);
      console.log(`   - spend: ${sample.spend}`);
      console.log(`   - blocked: ${sample.blocked}`);
    }
  } catch (error) {
    console.error('❌ Failed to list customers:', error.message);
    if (error.response) {
      console.error('   Status:', error.response.status);
      console.error('   Data:', error.response.data);
    }
    process.exit(1);
  }
  console.log('');

  // Test: Create a test customer
  console.log('4. Testing customer creation...');
  const testUserId = `test_${Date.now()}`;
  try {
    const newCustomer = await litellm.customers.create({
      user_id: testUserId,
      alias: 'test@example.com',
      max_budget: 5.0,
      budget_duration: '30d',
    });
    console.log('✅ Successfully created test customer');
    console.log(`   user_id: ${newCustomer.user_id}`);
    console.log(`   max_budget: ${newCustomer.max_budget}`);
  } catch (error) {
    console.error('❌ Failed to create customer:', error.message);
    if (error.response) {
      console.error('   Status:', error.response.status);
      console.error('   Data:', error.response.data);
    }
  }
  console.log('');

  // Test: Get customer
  console.log('5. Testing customer retrieval...');
  try {
    const customer = await litellm.customers.get(testUserId);
    console.log('✅ Successfully retrieved customer');
    console.log(`   user_id: ${customer.user_id}`);
    console.log(`   spend: ${customer.spend}`);
  } catch (error) {
    console.error('❌ Failed to get customer:', error.message);
  }
  console.log('');

  // Test: Delete test customer
  console.log('6. Cleaning up test customer...');
  try {
    await litellm.customers.delete(testUserId);
    console.log('✅ Successfully deleted test customer');
  } catch (error) {
    console.error('❌ Failed to delete customer:', error.message);
  }
  console.log('');

  console.log('🎉 All tests completed!');
}

testLiteLLMIntegration().catch((error) => {
  console.error('💥 Test failed:', error);
  process.exit(1);
});
