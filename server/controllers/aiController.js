const ChatHistory = require('../models/ChatHistory');

// Smart AI knowledge base
const knowledgeBase = {
  bca: {
    keywords: ['bca', 'os', 'operating system', 'dbms', 'database', 'computer network', 'networking', 'data communication', 'system software', 'compiler', 'maths', 'discrete mathematics'],
    responses: [
      "**BCA (Bachelor of Computer Applications)** covers: OS, DBMS, Computer Networks, Data Structures, Web Tech, Java, Software Engineering. Focus on understanding core concepts rather than memorizing.",
      "For **Operating Systems**: Key topics are Process Management, Memory Management (paging, segmentation), File Systems, Deadlocks (Banker's algorithm), Semaphores, Scheduling algorithms (FCFS, SJF, Round Robin).",
      "**DBMS Key Concepts**: ER Diagrams, Normalization (1NF, 2NF, 3NF, BCNF), SQL queries (JOIN, GROUP BY, HAVING), Transactions (ACID), Indexing, Views.",
      "**Computer Networks**: OSI Model (7 layers), TCP/IP, Protocols (HTTP, FTP, SMTP, DNS), IP Addressing, Subnetting, Routing algorithms (Dijkstra, Bellman-Ford).",
    ]
  },
  dsa: {
    keywords: ['dsa', 'data structure', 'algorithm', 'array', 'linked list', 'stack', 'queue', 'tree', 'graph', 'sorting', 'searching', 'dynamic programming', 'recursion', 'binary search', 'hash', 'heap', 'trie'],
    responses: [
      "**DSA Roadmap**: Arrays → Strings → Linked Lists → Stacks & Queues → Trees → Graphs → Dynamic Programming → Greedy Algorithms. Practice on LeetCode/CodeChef.",
      "**Array Tricks**: Two Pointer, Sliding Window, Prefix Sum, Kadane's Algorithm (max subarray). These patterns solve 60% of array problems!",
      "**Binary Search**: Works on sorted arrays. Time O(log n). Remember: `mid = low + (high-low)/2` to avoid overflow. Variants: lower bound, upper bound.",
      "**Dynamic Programming**: Identify overlapping subproblems. Start with recursion → add memoization → convert to tabulation. Classic problems: Fibonacci, 0/1 Knapsack, LCS, LIS, Coin Change.",
      "**Trees**: BFS (level order, queue), DFS (inorder, preorder, postorder). Important: BST properties, Height-balanced trees (AVL), Segment Trees for range queries.",
      "**Graphs**: BFS for shortest path (unweighted), DFS for cycle detection, Dijkstra for weighted, Floyd-Warshall for all-pairs shortest path. Union-Find for MST (Kruskal).",
    ]
  },
  webdev: {
    keywords: ['html', 'css', 'javascript', 'js', 'react', 'node', 'express', 'mongodb', 'mern', 'api', 'rest', 'frontend', 'backend', 'web development', 'web dev', 'hooks', 'useState', 'useEffect', 'tailwind', 'dom'],
    responses: [
      "**Web Dev Roadmap**: HTML → CSS → JavaScript → ES6+ → React → Node.js+Express → MongoDB → Full Stack (MERN). Each step builds on the previous.",
      "**React Hooks**: `useState` (local state), `useEffect` (side effects/API calls), `useContext` (global state), `useRef` (DOM refs), `useMemo`/`useCallback` (performance). They replaced class components!",
      "**REST API Design**: GET (read), POST (create), PUT/PATCH (update), DELETE (remove). Status codes: 200 OK, 201 Created, 400 Bad Request, 401 Unauthorized, 404 Not Found, 500 Server Error.",
      "**MERN Stack**: MongoDB (NoSQL database) → Express (backend framework) → React (frontend UI) → Node.js (JavaScript runtime). These work together to build full-stack JS apps.",
      "**CSS Flexbox vs Grid**: Flexbox = one direction (row/column), great for navbars and centering. Grid = two dimensions, great for page layouts. Master both with flexboxfroggy.com and cssgridgarden.com.",
      "**JavaScript Promises vs Async/Await**: Both handle async code. Async/await is cleaner, reads like sync code. Use try/catch for error handling.",
    ]
  },
  aiml: {
    keywords: ['ai', 'ml', 'machine learning', 'deep learning', 'neural network', 'python', 'tensorflow', 'pytorch', 'numpy', 'pandas', 'sklearn', 'nlp', 'computer vision', 'regression', 'classification'],
    responses: [
      "**AI/ML Roadmap**: Python → NumPy/Pandas → Matplotlib → Scikit-learn → ML Algorithms → Neural Networks → Deep Learning (TensorFlow/PyTorch) → Specialization (NLP/CV).",
      "**ML Algorithm Types**: Supervised (Linear Regression, SVM, Decision Trees, Random Forest), Unsupervised (K-Means, PCA, DBSCAN), Reinforcement Learning (Q-Learning). Start with supervised!",
      "**Neural Networks**: Input Layer → Hidden Layers → Output Layer. Activation functions: ReLU (hidden layers), Sigmoid (binary), Softmax (multiclass). Backpropagation adjusts weights via gradient descent.",
      "**Python for ML**: `import numpy as np`, `import pandas as pd`, `from sklearn.model_selection import train_test_split`. Split data 80/20 or 70/30 for training and testing.",
      "**Overfitting vs Underfitting**: Overfit = model remembers training data, fails on new data (solution: dropout, regularization, more data). Underfit = model too simple (solution: more features, complex model).",
    ]
  },
  interview: {
    keywords: ['interview', 'placement', 'hr', 'technical interview', 'resume', 'job', 'prepare', 'preparation', 'tips', 'career'],
    responses: [
      "**Technical Interview Prep**: 1) DSA on LeetCode (Easy→Medium), 2) CS Fundamentals (OS, DBMS, Networks), 3) 1-2 good projects on GitHub, 4) System Design basics. Consistency is key!",
      "**HR Interview Tips**: Tell me about yourself (30 sec intro: education + skills + goal), Why this company? (research beforehand!), Strengths & weaknesses (be genuine), Where do you see yourself in 5 years?",
      "**Common Technical Questions**: OOP concepts (encapsulation, inheritance, polymorphism, abstraction), REST API design, Git commands, Database normalization, Basic problem-solving.",
      "**Project Discussion Tips**: Explain problem → solution → tech stack → challenges → learnings. Have 2-3 solid projects you can discuss deeply. Star method for behavioral questions!",
      "**Resume Tips**: Clean 1-page format, quantify achievements ('Built REST API handling 1000+ requests/day'), relevant skills, GitHub link, no GPA < 7.0. Projects section is crucial!",
    ]
  },
  exam: {
    keywords: ['exam', 'study', 'revision', 'marks', 'grade', 'semester', 'notes', 'syllabus', 'previous year', 'questions'],
    responses: [
      "**Exam Strategy**: 1) Cover entire syllabus (at least once), 2) Solve previous year questions, 3) Practice diagrams for OS/Network topics, 4) Important formulas for DBMS normalization, 5) Code examples for algorithms.",
      "**Last Week Revision**: Focus on most-asked topics. For theory subjects: definitions + examples. For coding: dry run algorithms on paper. Read headings and summaries of chapters.",
      "**Smart Study Tips**: Pomodoro technique (25 min study + 5 min break), teach concepts to yourself (Feynman technique), make mind maps for complex topics, use flashcards for definitions.",
      "**Common Exam Mistakes**: Not reading questions carefully, skipping sections entirely, poor time management. Attempt easy questions first, write clearly, show your work for partial marks.",
    ]
  },
};

const getAIResponse = (message) => {
  const lowerMsg = message.toLowerCase();
  
  // Check each knowledge domain
  for (const [domain, data] of Object.entries(knowledgeBase)) {
    if (data.keywords.some(kw => lowerMsg.includes(kw))) {
      const responses = data.responses;
      // Return a relevant response — pick based on specific keywords
      return responses[Math.floor(Math.random() * responses.length)];
    }
  }

  // Greeting responses
  if (['hello', 'hi', 'hey', 'namaste', 'good morning', 'good evening'].some(g => lowerMsg.includes(g))) {
    return "👋 Hello! I'm your **LearnAI Assistant**. I can help you with:\n- 📚 BCA subjects (OS, DBMS, Networks)\n- 💻 Web Development & MERN Stack\n- 🧠 Data Structures & Algorithms\n- 🤖 AI/ML concepts\n- 🎯 Interview & exam preparation\n\nWhat would you like to learn today?";
  }

  // Help response
  if (lowerMsg.includes('help') || lowerMsg.includes('what can you do')) {
    return "I can help you with:\n\n1. **📚 BCA Subjects** — OS, DBMS, Networks, Maths\n2. **💻 Web Development** — HTML to MERN Stack\n3. **🧠 DSA** — All data structures & algorithms\n4. **🤖 AI/ML** — Machine learning concepts\n5. **🎯 Interview Prep** — Technical + HR\n6. **📝 Exam Prep** — Study strategies & revision\n\nJust ask me anything about these topics!";
  }

  // Thank you
  if (['thank', 'thanks', 'great', 'awesome', 'helpful'].some(w => lowerMsg.includes(w))) {
    return "You're welcome! 😊 Keep learning and stay consistent. Remember: **1% better every day** adds up to 37x improvement in a year! Is there anything else you'd like to know?";
  }

  // Default
  return "That's a great question! I'm best at helping with **BCA subjects, DSA, Web Development, AI/ML, and interview/exam preparation**. \n\nCould you be more specific? For example:\n- 'Explain stacks and queues'\n- 'How do I prepare for interviews?'\n- 'What is normalization in DBMS?'\n- 'Explain React hooks'";
};

// @desc  Chat with AI
// @route POST /api/ai/chat
const chat = async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) return res.status(400).json({ message: 'Message is required' });

    const aiResponse = getAIResponse(message);

    // Save to chat history
    let chatHistory = await ChatHistory.findOne({ userId: req.user._id });
    if (!chatHistory) {
      chatHistory = new ChatHistory({ userId: req.user._id, messages: [] });
    }
    chatHistory.messages.push({ role: 'user', content: message });
    chatHistory.messages.push({ role: 'assistant', content: aiResponse });
    // Keep last 50 messages
    if (chatHistory.messages.length > 50) {
      chatHistory.messages = chatHistory.messages.slice(-50);
    }
    await chatHistory.save();

    res.json({ response: aiResponse });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc  Get chat history
// @route GET /api/ai/history
const getHistory = async (req, res) => {
  try {
    const chatHistory = await ChatHistory.findOne({ userId: req.user._id });
    res.json(chatHistory ? chatHistory.messages : []);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc  Clear chat history
// @route DELETE /api/ai/history
const clearHistory = async (req, res) => {
  try {
    await ChatHistory.findOneAndUpdate({ userId: req.user._id }, { messages: [] });
    res.json({ message: 'Chat history cleared' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { chat, getHistory, clearHistory };
