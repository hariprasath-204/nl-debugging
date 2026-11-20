// Test OnlineCompiler.io Java
const apiKey = "a6ed2c1539a350079a242c2c2deecc36";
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
        System.out.println("CODATHAN_JAVA_OK");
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
