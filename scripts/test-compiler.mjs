// Test OnlineCompiler.io API endpoint
const apiKey = process.env.ONLINECOMPILER_API_KEY || "ccb79ad09699924cb025d0ba0b6690ed";
const apiUrl = "https://api.onlinecompiler.io/api/v2/piston/execute";

async function testCompiler() {
  console.log("Testing OnlineCompiler API at:", apiUrl);
  
  // Test C++
  const cppPayload = {
    language: "cpp",
    version: "*",
    files: [
      {
        name: "main.cpp",
        content: `#include <iostream>\nusing namespace std;\nint main() { cout << "DEBUGGING_CPP_OK" << endl; return 0; }`
      }
    ],
    stdin: ""
  };

  try {
    const res = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": apiKey,
        "x-api-key": apiKey
      },
      body: JSON.stringify(cppPayload)
    });
    console.log("Status:", res.status, res.statusText);
    const data = await res.json();
    console.log("Response:", JSON.stringify(data, null, 2));
  } catch (err) {
    console.error("Test error:", err);
  }
}

testCompiler();
