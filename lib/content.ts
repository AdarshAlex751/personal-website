export const LINKS = {
  github: "https://github.com/AdarshAlex751",
  linkedin: "https://www.linkedin.com/in/adarsh-alex/",
  resume: "https://drive.google.com/file/d/1YZCtEAKp4P1Tj6J2yfL3Kww36cEAcmwL/view?usp=sharing",
  email: "aalex@umass.edu",
};

export type SceneKey =
  | "agentTest" | "noir" | "distro" | "tuya" | "lerobot" | "myride" | "kpmg" | "town";

export type Entry = {
  slug: string;
  scene: SceneKey;
  title: string;
  org?: string;
  blurb: string;
  paragraphs: string[];
  stackLabel?: string;
  stack?: string[];
  bulletsTitle?: string;
  bullets?: string[];
  dates?: string;
  link?: { href: string; label: string };
  extraLink?: { href: string; label: string };
  note?: string;
};

export const PROJECTS: Entry[] = [
  {
    slug: "ai-agent-testing",
    scene: "agentTest",
    title: "AI Agent Testing",
    blurb: "A framework that tests whether AI agents actually work reliably.",
    paragraphs: [
      "An automated framework that tests whether AI agents work reliably. It runs an agent through test scenarios, injects failures like tool errors and timeouts, catches loops and inconsistent answers, and compares results before and after changes to spot regressions.",
    ],
    stackLabel: "STACK",
    stack: ["Python", "pytest", "LangGraph / custom agent", "Mock APIs"],
    link: {
      href: "https://github.com/work-mark/ai-agent-testing-reliability-framework-b833",
      label: "VIEW REPO",
    },
  },
  {
    slug: "princeton-files",
    scene: "noir",
    title: "The Princeton Files",
    blurb: "A forensic tool that finds where the case records contradict each other.",
    paragraphs: [
      "A forensic tool for a fictional case file. It checks every claim against the original documents, finds the places where the records disagree with each other, and hands the call back to a human.",
      "It reports facts and contradictions only. It never names a culprit.",
    ],
    stackLabel: "STACK",
    stack: ["Python", "FastAPI", "React + TypeScript", "Vite", "Tailwind CSS", "LangChain + Groq (Llama)", "PyTorch (sentence-transformers)", "scikit-learn", "NetworkX", "Matterport SDK"],
    link: { href: "https://github.com/AdarshAlex751/princeton-files", label: "VIEW REPO" },
  },
  {
    slug: "distroml",
    scene: "distro",
    title: "DistroML",
    blurb: "A framework for training big ML models across many GPUs and machines.",
    paragraphs: [
      "A distributed machine learning training framework built to speed up large deep learning jobs across many GPUs, machines and cloud environments. It focuses on scaling well, surviving failures, cutting communication costs, and letting you watch training as it runs.",
      "Still under active development: the repository holds the project structure and design foundations, and the core features are being built step by step.",
    ],
    stackLabel: "STACK",
    stack: ["Python", "C++17", "CUDA", "PyTorch", "NCCL", "Kubernetes"],
    link: { href: "https://github.com/Romaisafatima1/DistroML", label: "VIEW REPO" },
  },
  {
    slug: "tuya-ai",
    scene: "tuya",
    title: "Tuya AI: VR Avatar",
    org: "AIoT HackStorm 2026",
    blurb: "An avatar on a tiny device that copies your facial expression in real time.",
    paragraphs: [
      "A real-time emotion-tracking avatar for the Tuya T5AI embedded device. A PC watches your face, works out how you feel, and streams that over WiFi to the device, which draws a matching animated face that follows your head as it moves.",
      "Six expressions: happy, sad, angry, confused, surprised and neutral. Animation runs at a smooth 20 FPS with double-buffered rendering.",
    ],
    stackLabel: "STACK",
    stack: ["TuyaOpen SDK", "C", "Tuya T5AI", "Python", "Computer vision", "HTTP over WiFi"],
    link: { href: "https://github.com/AdarshAlex751/AIoTHackStorm", label: "VIEW REPO" },
  },
  {
    slug: "lerobot",
    scene: "lerobot",
    title: "Teleoperating a LeRobot",
    org: "HF LeRobot SO-101",
    blurb: "A leader-follower robot arm that learns a task by watching a human do it.",
    paragraphs: [
      "A milestone from the Hugging Face LeRobot SO-101 project: we brought up a leader-follower robotic hand system. I move the leader arm to teach the follower what to do. That is teleoperation.",
      "The objective is to train the follower to complete a task.",
    ],
    extraLink: {
      href: "https://drive.google.com/file/d/1kqZm1mksc6ZCj7g3_fcZqymlCA17zWvA/view?usp=sharing",
      label: "WATCH THE DEMO",
    },
    bulletsTitle: "WHAT'S NEXT",
    bullets: [
      "Collect episodes using teleoperation",
      "Train the follower robot using imitation learning",
      "Enable the follower to perform tasks independently, without real-time leader control",
    ],
  },
];

export const EXPERIENCE: Entry[] = [
  {
    slug: "myride",
    scene: "myride",
    title: "Software Engineering Intern",
    org: "MyRide",
    blurb: "A test pipeline that runs a self-driving stack with zero vehicles.",
    paragraphs: [],
    stackLabel: "STACK",
    stack: ["OpenPilot", "NVIDIA Jetson Orin", "Embedded Linux", "FFmpeg", "v4l2loopback", "VisionIPC", "CUDA"],
    bulletsTitle: "WHAT I DID",
    bullets: [
      "Built a vehicle-independent OpenPilot test pipeline on an NVIDIA Jetson Orin (embedded Linux), streaming recorded 1344×760 road footage through FFmpeg and v4l2loopback into VisionIPC so the full camera-to-model-to-UI path ran with 0 vehicles.",
      "Debugged an NV12 camera-format mismatch (correct-looking frames, wrong model inputs, no crash) using model-input dumps, synchronous CUDA debugging, and modeld logs.",
      "Traced modelV2 validity and camera state across 4 OpenPilot processes (manager, modeld, selfdrived, UI) to get model overlays into the production ONROAD UI.",
    ],
  },
  {
    slug: "kpmg",
    scene: "kpmg",
    title: "AI Fellow",
    org: "KPMG · Break Through Tech AI Studio",
    dates: "APRIL 2026 – PRESENT",
    blurb: "A research assistant that answers questions from papers, with citations.",
    paragraphs: [
      "AI papers arrive faster than teams can read them. Our team built a prototype research assistant that finds relevant papers, answers questions using passages from those papers, and shows exactly where each answer came from. The longer-term goal is to turn supported findings into useful business insight for KPMG reviewers, with a human checking the result before anyone acts on it.",
      "My focus was getting the best context out of research papers.",
    ],
    stackLabel: "STACK",
    stack: ["Python", "LangChain", "RAG + reranking", "Ollama (qwen2.5:7b)", "Gemini (optional)", "arXiv"],
    bulletsTitle: "HOW WE JUDGED IT",
    bullets: [
      "Retrieval relevance: did it find the right passages?",
      "Answer accuracy and completeness",
      "Whether every citation and quote can be traced back to a source",
    ],
    link: {
      href: "https://github.com/Break-Through-Tech/KPMG-1C-ai-research-intelligence-agent-for-business-insight-translation",
      label: "VIEW REPO",
    },
  },
];
