// Simple test script to verify chassis lookup on local system
async function testChassisLookup() {
  const tenantId = '7f90e3a2-c7b7-4113-9ac9-d3a4d4d49f5c';
  const testChassis = ['WDH1234567890', 'WDH1234567891', 'WDH9999999999'];
  
  console.log('Testing chassis lookup on local system...\n');
  
  for (const chassis of testChassis) {
    try {
      console.log(`Testing chassis: ${chassis}`);
      const response = await fetch(`http://localhost:5000/api/lookup-customer/${tenantId}/${chassis}`);
      
      if (response.ok) {
        const data = await response.json();
        console.log(`Result:`, data);
        console.log(`Customer found: ${data.customerName ? 'YES' : 'NO'}`);
      } else {
        console.log(`HTTP Error: ${response.status} - ${response.statusText}`);
      }
      console.log('---');
    } catch (error) {
      console.log(`Network Error: ${error.message}`);
      console.log('---');
    }
  }
}

testChassisLookup();