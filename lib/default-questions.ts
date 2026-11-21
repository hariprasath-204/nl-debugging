import { Question, Round } from "@/types";

export const DEFAULT_ROUNDS: Round[] = [
  {
    id: "round-1",
    name: "Round 1",
    order: 1,
    questionsTarget: 3,
    description: "Level 1 – Easy initiation trials testing arithmetic, conditional branching, and basic comparisons.",
    createdAt: 1700000000001,
    updatedAt: 1700000000001,
  },
  {
    id: "round-2",
    name: "Round 2",
    order: 2,
    questionsTarget: 3,
    description: "Level 2 – Medium intermediate trials testing number reversal, palindromic symmetry, and string vowel analysis.",
    createdAt: 1700000000002,
    updatedAt: 1700000000002,
  },
  {
    id: "round-3",
    name: "Round 3",
    order: 3,
    questionsTarget: 3,
    description: "Level 3 – Hard championship trials testing primality testing, array deduplication, and order statistics.",
    createdAt: 1700000000003,
    updatedAt: 1700000000003,
  },
];

export const DEFAULT_QUESTIONS: Question[] = [
  // =========================================================================
  // LEVEL 1 – EASY (ROUND 1)
  // =========================================================================

  // 1. Check whether a number is Even or Odd
  {
    id: "q-101-even-odd",
    title: "Check Even or Odd Number",
    roundId: "round-1",
    roundName: "Round 1",
    difficulty: "Easy",
    points: 10,
    description: `In computational mathematics and digital electronics, parity is the fundamental mathematical property of an integer that indicates whether it is even or odd. An even integer is divisible by two with zero remainder, while an odd integer leaves a remainder of one upon division by two. Parity checks form the foundation of binary computing, error detection algorithms, and parity-bit verification across digital networks.

For this challenge, you are supplied with a single integer value N. Your task is to construct an algorithmic routine that evaluates N and determines its parity. The input integer may be positive, negative, or zero. In standard arithmetic theory, zero is classified as an even number because 0 divided by 2 produces a remainder of 0. Your solution must accurately handle zero and negative integers without errors.

Output the exact word "Even" if the supplied integer is even, or "Odd" if the number is odd. Ensure that your output matches the expected casing exactly, without extra characters or trailing spaces.`,
    constraints: [
      "-10^9 <= N <= 10^9",
      "Time Limit: 2.0 seconds",
      "Memory Limit: 256 MB",
    ],
    inputFormat: "A single line containing an integer N.",
    outputFormat: 'Print "Even" if N is even, otherwise print "Odd".',
    sampleTestCases: [
      {
        id: "q1-s1",
        input: "4",
        expectedOutput: "Even",
        isHidden: false,
        explanation: "4 divided by 2 yields remainder 0, so 4 is Even.",
      },
    ],
    hiddenTestCases: [
      {
        id: "q1-h1",
        input: "7",
        expectedOutput: "Odd",
        isHidden: true,
        weight: 33,
      },
      {
        id: "q1-h2",
        input: "0",
        expectedOutput: "Even",
        isHidden: true,
        weight: 33,
      },
      {
        id: "q1-h3",
        input: "-15",
        expectedOutput: "Odd",
        isHidden: true,
        weight: 34,
      },
    ],
    timeLimitSec: 2,
    memoryLimitMb: 256,
    supportedLanguages: ["cpp", "java"],
    starterCode: {
      cpp: `#include <iostream>

using namespace std;

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);

    // Enter your code here. Read input from STDIN. Print output to STDOUT

    return 0;
}
`,
      java: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);

        // Enter your code here. Read input from STDIN. Print output to STDOUT

        sc.close();
    }
}
`,
    },
    published: true,
    createdAt: 1700000000010,
    updatedAt: 1700000000010,
  },

  // 2. Find the sum of two numbers
  {
    id: "q-102-sum-two-numbers",
    title: "Sum of Two Numbers",
    roundId: "round-1",
    roundName: "Round 1",
    difficulty: "Easy",
    points: 10,
    description: `Addition is the foundational binary arithmetic operation that combines two numbers to produce an aggregated sum. In computer science, high-precision integer addition is crucial across financial ledgers, scientific computing, graphics engines, and real-time telemetry processing pipelines.

In this mission, you are provided with two space-separated integers, denoted as A and B. Your objective is to read these two integers from standard input, compute their exact arithmetic sum, and display the result. The numbers provided can be positive, negative, or zero.

Output the calculated sum A + B as a single integer on its own line. Ensure your program handles negative values correctly, where adding a negative number mathematically decreases the total.`,
    constraints: [
      "-10^9 <= A, B <= 10^9",
      "Time Limit: 2.0 seconds",
      "Memory Limit: 256 MB",
    ],
    inputFormat: "A single line containing two space-separated integers A and B.",
    outputFormat: "Print a single integer representing the sum A + B.",
    sampleTestCases: [
      {
        id: "q2-s1",
        input: "12 8",
        expectedOutput: "20",
        isHidden: false,
        explanation: "12 + 8 = 20.",
      },
    ],
    hiddenTestCases: [
      {
        id: "q2-h1",
        input: "-5 14",
        expectedOutput: "9",
        isHidden: true,
        weight: 33,
      },
      {
        id: "q2-h2",
        input: "0 -25",
        expectedOutput: "-25",
        isHidden: true,
        weight: 33,
      },
      {
        id: "q2-h3",
        input: "1000 2500",
        expectedOutput: "3500",
        isHidden: true,
        weight: 34,
      },
    ],
    timeLimitSec: 2,
    memoryLimitMb: 256,
    supportedLanguages: ["cpp", "java"],
    starterCode: {
      cpp: `#include <iostream>

using namespace std;

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);

    // Enter your code here. Read input from STDIN. Print output to STDOUT

    return 0;
}
`,
      java: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);

        // Enter your code here. Read input from STDIN. Print output to STDOUT

        sc.close();
    }
}
`,
    },
    published: true,
    createdAt: 1700000000020,
    updatedAt: 1700000000020,
  },

  // 3. Find the largest among three numbers
  {
    id: "q-103-largest-three-numbers",
    title: "Largest Among Three Numbers",
    roundId: "round-1",
    roundName: "Round 1",
    difficulty: "Easy",
    points: 10,
    description: `Comparative analysis is a core building block in software design and automated decision-making. Determining the maximum element within a given set of values is a fundamental operation in sorting networks, greedy selection algorithms, priority scheduling, and threshold monitoring.

You are given three integers A, B, and C on a single line. Your task is to evaluate all three integers and determine which one holds the greatest numerical value. The integers may be positive, negative, or zero, and multiple integers may have identical values.

Output the largest integer among the three values. Your solution must accurately resolve ties and negative numbers in constant O(1) time complexity.`,
    constraints: [
      "-10^9 <= A, B, C <= 10^9",
      "Time Limit: 2.0 seconds",
      "Memory Limit: 256 MB",
    ],
    inputFormat: "A single line containing three space-separated integers A, B, and C.",
    outputFormat: "Print the largest integer among A, B, and C.",
    sampleTestCases: [
      {
        id: "q3-s1",
        input: "15 42 27",
        expectedOutput: "42",
        isHidden: false,
        explanation: "Among 15, 42, and 27, 42 is the greatest.",
      },
    ],
    hiddenTestCases: [
      {
        id: "q3-h1",
        input: "-10 -3 -25",
        expectedOutput: "-3",
        isHidden: true,
        weight: 33,
      },
      {
        id: "q3-h2",
        input: "100 100 50",
        expectedOutput: "100",
        isHidden: true,
        weight: 33,
      },
      {
        id: "q3-h3",
        input: "99 99 99",
        expectedOutput: "99",
        isHidden: true,
        weight: 34,
      },
    ],
    timeLimitSec: 2,
    memoryLimitMb: 256,
    supportedLanguages: ["cpp", "java"],
    starterCode: {
      cpp: `#include <iostream>
#include <algorithm>

using namespace std;

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);

    // Enter your code here. Read input from STDIN. Print output to STDOUT

    return 0;
}
`,
      java: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);

        // Enter your code here. Read input from STDIN. Print output to STDOUT

        sc.close();
    }
}
`,
    },
    published: true,
    createdAt: 1700000000030,
    updatedAt: 1700000000030,
  },

  // =========================================================================
  // LEVEL 2 – MEDIUM (ROUND 2)
  // =========================================================================

  // 4. Reverse a number
  {
    id: "q-201-reverse-number",
    title: "Reverse a Number",
    roundId: "round-2",
    roundName: "Round 2",
    difficulty: "Medium",
    points: 20,
    description: `Digit manipulation and positional extraction are classical algorithmic paradigms. Extracting digits using modulo arithmetic and integer division is central to number representation conversion, check-digit calculations in barcodes, and mathematical symmetry validation.

You are provided with an integer N. Your goal is to invert the order of its decimal digits such that the least significant digit becomes the most significant digit. When trailing zeros exist in the input (such as 1500), they should become leading zeros in the reversed number and must not appear in the final printed value (e.g. 51).

If the input integer is negative, preserve the negative sign at the front of the reversed value (for instance, -987 becomes -789). Print the resulting reversed integer on a single line.`,
    constraints: [
      "-10^9 <= N <= 10^9",
      "Time Limit: 2.0 seconds",
      "Memory Limit: 256 MB",
    ],
    inputFormat: "A single line containing an integer N.",
    outputFormat: "Print the reversed integer.",
    sampleTestCases: [
      {
        id: "q4-s1",
        input: "1234",
        expectedOutput: "4321",
        isHidden: false,
        explanation: "Reversing the digits of 1234 results in 4321.",
      },
    ],
    hiddenTestCases: [
      {
        id: "q4-h1",
        input: "1500",
        expectedOutput: "51",
        isHidden: true,
        weight: 33,
      },
      {
        id: "q4-h2",
        input: "-987",
        expectedOutput: "-789",
        isHidden: true,
        weight: 33,
      },
      {
        id: "q4-h3",
        input: "7",
        expectedOutput: "7",
        isHidden: true,
        weight: 34,
      },
    ],
    timeLimitSec: 2,
    memoryLimitMb: 256,
    supportedLanguages: ["cpp", "java"],
    starterCode: {
      cpp: `#include <iostream>

using namespace std;

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);

    // Enter your code here. Read input from STDIN. Print output to STDOUT

    return 0;
}
`,
      java: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);

        // Enter your code here. Read input from STDIN. Print output to STDOUT

        sc.close();
    }
}
`,
    },
    published: true,
    createdAt: 1700000000040,
    updatedAt: 1700000000040,
  },

  // 5. Check whether a number is Palindrome or not
  {
    id: "q-202-palindrome-number",
    title: "Palindrome Number Check",
    roundId: "round-2",
    roundName: "Round 2",
    difficulty: "Medium",
    points: 20,
    description: `A palindrome is any sequence that remains identical when read forward or backward. Palindromic patterns occur frequently in string matching theory, computational biology for DNA restriction enzyme sites, and data integrity verification algorithms.

You are given an integer N. Your program must determine whether N reads the exact same from left to right as it does from right to left. By standard mathematical convention, negative numbers are never palindromes because the leading minus sign has no corresponding symbol at the end (e.g. -121 reversed is 121-, which does not equal -121).

Print "YES" if the number is a palindrome, and "NO" if it is not. The output must strictly match uppercase letters without trailing whitespace or punctuation.`,
    constraints: [
      "-10^9 <= N <= 10^9",
      "Time Limit: 2.0 seconds",
      "Memory Limit: 256 MB",
    ],
    inputFormat: "A single line containing an integer N.",
    outputFormat: 'Print "YES" if N is a palindrome, otherwise print "NO".',
    sampleTestCases: [
      {
        id: "q5-s1",
        input: "1221",
        expectedOutput: "YES",
        isHidden: false,
        explanation: "1221 read from right to left is 1221, which matches the original.",
      },
    ],
    hiddenTestCases: [
      {
        id: "q5-h1",
        input: "12345",
        expectedOutput: "NO",
        isHidden: true,
        weight: 33,
      },
      {
        id: "q5-h2",
        input: "-121",
        expectedOutput: "NO",
        isHidden: true,
        weight: 33,
      },
      {
        id: "q5-h3",
        input: "808",
        expectedOutput: "YES",
        isHidden: true,
        weight: 34,
      },
    ],
    timeLimitSec: 2,
    memoryLimitMb: 256,
    supportedLanguages: ["cpp", "java"],
    starterCode: {
      cpp: `#include <iostream>

using namespace std;

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);

    // Enter your code here. Read input from STDIN. Print output to STDOUT

    return 0;
}
`,
      java: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);

        // Enter your code here. Read input from STDIN. Print output to STDOUT

        sc.close();
    }
}
`,
    },
    published: true,
    createdAt: 1700000000050,
    updatedAt: 1700000000050,
  },

  // 6. Count vowels in a given string
  {
    id: "q-203-count-vowels",
    title: "Count Vowels in a String",
    roundId: "round-2",
    roundName: "Round 2",
    difficulty: "Medium",
    points: 20,
    description: `Text processing and lexical analysis are fundamental areas in modern computational linguistics and compiler construction. Tokenizing character streams and counting specific subsets—such as vowels, consonants, or whitespace—serves as the primary stage in text analytics, search engine parsing, and readability indexing.

In this mission, you are provided with a string of text S containing alphanumeric characters, spaces, and punctuation. Your objective is to iterate across the string and compute the total number of English vowels. The vowels to consider are 'a', 'e', 'i', 'o', 'u', along with their uppercase forms 'A', 'E', 'I', 'O', 'U'.

All non-vowel characters (including consonants, numbers, and symbols) must be ignored during counting. Output the final total vowel count as a single integer on its own line.`,
    constraints: [
      "1 <= length(S) <= 10^5",
      "Time Limit: 2.0 seconds",
      "Memory Limit: 256 MB",
    ],
    inputFormat: "A single line containing the string S.",
    outputFormat: "Print an integer representing the total count of vowels in S.",
    sampleTestCases: [
      {
        id: "q6-s1",
        input: "Hello World",
        expectedOutput: "3",
        isHidden: false,
        explanation: "The vowels are 'e', 'o', 'o'. Total = 3.",
      },
    ],
    hiddenTestCases: [
      {
        id: "q6-h1",
        input: "CODATHAN 2026 ARENA",
        expectedOutput: "7",
        isHidden: true,
        weight: 33,
      },
      {
        id: "q6-h2",
        input: "Rhythm Crypt",
        expectedOutput: "0",
        isHidden: true,
        weight: 33,
      },
      {
        id: "q6-h3",
        input: "AEIOU aeiou",
        expectedOutput: "10",
        isHidden: true,
        weight: 34,
      },
    ],
    timeLimitSec: 2,
    memoryLimitMb: 256,
    supportedLanguages: ["cpp", "java"],
    starterCode: {
      cpp: `#include <iostream>
#include <string>

using namespace std;

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);

    // Enter your code here. Read input from STDIN. Print output to STDOUT

    return 0;
}
`,
      java: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);

        // Enter your code here. Read input from STDIN. Print output to STDOUT

        sc.close();
    }
}
`,
    },
    published: true,
    createdAt: 1700000000060,
    updatedAt: 1700000000060,
  },

  // =========================================================================
  // LEVEL 3 – HARD (ROUND 3)
  // =========================================================================

  // 7. Check whether a number is Prime or not
  {
    id: "q-301-prime-number",
    title: "Check Prime Number",
    roundId: "round-3",
    roundName: "Round 3",
    difficulty: "Hard",
    points: 30,
    description: `A prime number is a natural number strictly greater than 1 that has no positive divisors other than 1 and itself. In modern information security, prime numbers form the cryptographic backbone for asymmetric encryption systems such as RSA, Diffie-Hellman key exchanges, and elliptic curve cryptography.

You will be given an integer N. Your task is to write an optimal algorithm to determine whether N is a prime number. Integers less than or equal to 1 (such as 0, 1, and negative numbers) are not prime numbers. The number 2 is the smallest prime number and the only even prime.

Because N can reach up to 10^9, a naive trial division checking every number from 2 to N will exceed the execution time limit. Your algorithm should optimize by checking divisors only up to floor(sqrt(N)), maintaining O(sqrt(N)) time complexity. Print "YES" if N is prime, or "NO" otherwise.`,
    constraints: [
      "-10^9 <= N <= 10^9",
      "Time Limit: 2.0 seconds",
      "Memory Limit: 256 MB",
    ],
    inputFormat: "A single line containing an integer N.",
    outputFormat: 'Print "YES" if N is prime, otherwise print "NO".',
    sampleTestCases: [
      {
        id: "q7-s1",
        input: "29",
        expectedOutput: "YES",
        isHidden: false,
        explanation: "29 has no divisors other than 1 and 29.",
      },
    ],
    hiddenTestCases: [
      {
        id: "q7-h1",
        input: "1",
        expectedOutput: "NO",
        isHidden: true,
        weight: 33,
      },
      {
        id: "q7-h2",
        input: "97",
        expectedOutput: "YES",
        isHidden: true,
        weight: 33,
      },
      {
        id: "q7-h3",
        input: "1000000000",
        expectedOutput: "NO",
        isHidden: true,
        weight: 34,
      },
    ],
    timeLimitSec: 2,
    memoryLimitMb: 256,
    supportedLanguages: ["cpp", "java"],
    starterCode: {
      cpp: `#include <iostream>

using namespace std;

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);

    // Enter your code here. Read input from STDIN. Print output to STDOUT

    return 0;
}
`,
      java: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);

        // Enter your code here. Read input from STDIN. Print output to STDOUT

        sc.close();
    }
}
`,
    },
    published: true,
    createdAt: 1700000000070,
    updatedAt: 1700000000070,
  },

  // 8. Remove duplicate elements from an array
  {
    id: "q-302-remove-duplicates",
    title: "Remove Duplicate Elements from Array",
    roundId: "round-3",
    roundName: "Round 3",
    difficulty: "Hard",
    points: 30,
    description: `Data deduplication is a critical operational requirement in relational databases, log consolidation frameworks, and big data streaming platforms. Removing redundant records preserves storage capacity, maintains relational consistency, and substantially speeds up query execution.

In this problem, you will be given an array of N integers. Your task is to filter the array so that each distinct integer appears exactly once, strictly preserving the original order of their first occurrences.

Print the unique elements on a single line separated by a space. Your algorithm should be designed to handle large arrays efficiently without degrading to quadratic time complexity.`,
    constraints: [
      "1 <= N <= 10^5",
      "-10^9 <= arr[i] <= 10^9",
      "Time Limit: 2.0 seconds",
      "Memory Limit: 256 MB",
    ],
    inputFormat: "The first line contains an integer N representing the array size.\nThe second line contains N space-separated integers.",
    outputFormat: "Print the unique integers in order of their first appearance, separated by a single space.",
    sampleTestCases: [
      {
        id: "q8-s1",
        input: "7\n4 5 4 2 5 8 2",
        expectedOutput: "4 5 2 8",
        isHidden: false,
        explanation: "The unique elements in order of first appearance are 4, 5, 2, and 8.",
      },
    ],
    hiddenTestCases: [
      {
        id: "q8-h1",
        input: "5\n1 1 1 1 1",
        expectedOutput: "1",
        isHidden: true,
        weight: 33,
      },
      {
        id: "q8-h2",
        input: "6\n10 20 30 40 50 60",
        expectedOutput: "10 20 30 40 50 60",
        isHidden: true,
        weight: 33,
      },
      {
        id: "q8-h3",
        input: "8\n-3 5 -3 0 12 0 5 -9",
        expectedOutput: "-3 5 0 12 -9",
        isHidden: true,
        weight: 34,
      },
    ],
    timeLimitSec: 2,
    memoryLimitMb: 256,
    supportedLanguages: ["cpp", "java"],
    starterCode: {
      cpp: `#include <iostream>
#include <vector>
#include <unordered_set>

using namespace std;

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);

    // Enter your code here. Read input from STDIN. Print output to STDOUT

    return 0;
}
`,
      java: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);

        // Enter your code here. Read input from STDIN. Print output to STDOUT

        sc.close();
    }
}
`,
    },
    published: true,
    createdAt: 1700000000080,
    updatedAt: 1700000000080,
  },

  // 9. Find the second largest number in an array
  {
    id: "q-303-second-largest",
    title: "Find Second Largest Number in Array",
    roundId: "round-3",
    roundName: "Round 3",
    difficulty: "Hard",
    points: 30,
    description: `Order statistics and runner-up calculations are prominent in competitive programming and real-world system analytics. Identifying the second highest metric occurs regularly in leaderboard ranking systems, auction winner-pay-second-price engines, and anomaly detection filters.

You are given an array of N integers. Your goal is to find and print the second largest distinct value in the array. If all elements in the array are identical, or if the array lacks at least two distinct values, then no second largest value exists.

If a second largest distinct value exists, print it as a single integer. Otherwise, if no second largest distinct value exists, print -1. Your solution should ideally perform in a single linear pass O(N) using constant auxiliary space O(1).`,
    constraints: [
      "2 <= N <= 10^5",
      "-10^9 <= arr[i] <= 10^9",
      "Time Limit: 2.0 seconds",
      "Memory Limit: 256 MB",
    ],
    inputFormat: "The first line contains an integer N representing the size of the array.\nThe second line contains N space-separated integers.",
    outputFormat: "Print the second largest distinct integer in the array, or -1 if none exists.",
    sampleTestCases: [
      {
        id: "q9-s1",
        input: "5\n12 35 1 10 34",
        expectedOutput: "34",
        isHidden: false,
        explanation: "35 is the largest number, and 34 is the second largest distinct number.",
      },
    ],
    hiddenTestCases: [
      {
        id: "q9-h1",
        input: "4\n10 10 10 10",
        expectedOutput: "-1",
        isHidden: true,
        weight: 33,
      },
      {
        id: "q9-h2",
        input: "6\n-5 -10 -2 -50 -1 -8",
        expectedOutput: "-2",
        isHidden: true,
        weight: 33,
      },
      {
        id: "q9-h3",
        input: "7\n100 50 100 25 75 50 10",
        expectedOutput: "75",
        isHidden: true,
        weight: 34,
      },
    ],
    timeLimitSec: 2,
    memoryLimitMb: 256,
    supportedLanguages: ["cpp", "java"],
    starterCode: {
      cpp: `#include <iostream>
#include <vector>

using namespace std;

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);

    // Enter your code here. Read input from STDIN. Print output to STDOUT

    return 0;
}
`,
      java: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);

        // Enter your code here. Read input from STDIN. Print output to STDOUT

        sc.close();
    }
}
`,
    },
    published: true,
    createdAt: 1700000000090,
    updatedAt: 1700000000090,
  },
];
