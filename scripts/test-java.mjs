// Test OnlineCompiler.io Java
const apiKey = process.env.ONLINECOMPILER_API_KEY || "ccb79ad09699924cb025d0ba0b6690ed";
const apiUrl = "https://api.onlinecompiler.io/api/v2/piston/execute";

async function testJava() {
  const javaPayload = {
    language: "java",
    version: "*",
    files: [
      {
        name: "Main.java",
        content: `public class Main {
    public static void main(String[] args) {
        System.out.println("DEBUGGING_JAVA_OK");
    }
}`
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
      body: JSON.stringify(javaPayload)
    });
    console.log("Java Status:", res.status, res.statusText);
    const data = await res.json();
    console.log("Java Response:", JSON.stringify(data, null, 2));
  } catch (err) {
    console.error("Test error:", err);
  }
}

testJava();
