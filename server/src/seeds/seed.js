import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { env } from '../config/env.js';
import { Admin } from '../models/Admin.js';
import { Profile } from '../models/Profile.js';
import { Skill } from '../models/Skill.js';
import { Project } from '../models/Project.js';
import { Experience } from '../models/Experience.js';
import { Education } from '../models/Education.js';
import { Certification } from '../models/Certification.js';
import { Achievement } from '../models/Achievement.js';
import { Publication } from '../models/Publication.js';
import { PlatformAccount } from '../models/PlatformAccount.js';
import { Activity } from '../models/Activity.js';
import { AnimationSetting, Page, SiteSetting, ThemeSetting } from '../models/Settings.js';

async function seed() {
  await connectDB();

  // 1. Initial Admin (only if none exists; uses env vars)
  const adminEmail = process.env.ADMIN_EMAIL || (env.NODE_ENV !== 'production' ? 'admin@govindmukhiya.dev' : '');
  const adminPass = process.env.ADMIN_PASSWORD || (env.NODE_ENV !== 'production' ? 'ChangeMeNow!2026' : '');
  if (adminEmail && adminPass) {
    const exists = await Admin.findOne({ email: adminEmail.toLowerCase() });
    if (!exists) {
      await Admin.create({
        name: process.env.ADMIN_NAME || 'M Govind Mukhiya',
        email: adminEmail.toLowerCase(),
        passwordHash: await bcrypt.hash(adminPass, 12),
        role: 'owner'
      });
      console.log(`Seeded admin account: ${adminEmail}`);
    }
  }

  // 2. Profile
  await Profile.findOneAndUpdate(
    {},
    {
      name: 'M Govind Mukhiya',
      primaryTitle: 'Full-Stack Developer | AI & Automation Enthusiast',
      alternativeTitles: [
        'Software Developer',
        'MERN Stack Developer',
        'Frontend Developer',
        'Backend Developer',
        'AI & ML Developer',
        'Agentic AI Developer',
        'Software Testing Enthusiast'
      ],
      location: 'Hyderabad, Telangana, India',
      graduation: 'B.Tech CSE (AI & ML), 2026',
      summary:
        'I am a Computer Science and Engineering graduate specializing in Artificial Intelligence and Machine Learning. I build full-stack web applications, AI-powered tools and automation solutions using JavaScript, React.js, Node.js, MongoDB and Python. My experience in Android beta testing with OPPO and OnePlus has strengthened my understanding of software quality, debugging and user experience.',
      aboutStory:
        'Starting from a Diploma in Computer Engineering and progressing into B.Tech CSE (AI & ML) in Hyderabad, my focus has been shipping full-stack web applications, practical AI/LLM tools, and reliable software. Testing pre-release Android builds for OPPO and OnePlus gave me a sharp eye for edge cases, performance bottlenecks, and user experience.',
      philosophy:
        'Write clean, maintainable code, validate at every trust boundary, and build tools that solve concrete problems without unnecessary complexity.',
      careerGoals:
        'Seeking full-time Software Developer, Full-Stack Developer, or AI/Automation Engineering roles where I can contribute to production web systems and intelligent workflows.',
      learningNow: ['Agentic AI Workflows', 'System Design & Caching', 'Playwright E2E Testing', 'WebGL & Creative UI'],
      interests: ['Open Source', 'Mobile OS Testing', 'AI Tooling', 'Technical Writing'],
      availabilityStatus: 'Open to Full-Time & Internship Opportunities',
      availableForHire: true,
      email: 'govindmukhiya23@gmail.com',
      socialLinks: {
        github: 'https://github.com/govindmukhiya23',
        linkedin: 'https://www.linkedin.com/in/govind-mukhiya/',
        leetcode: 'https://leetcode.com/u/govind2304/',
        twitter: '',
        website: ''
      }
    },
    { upsert: true }
  );

  // 3. Skills (evidence-based labels, no fake percentages)
  const skills = [
    // Programming Languages
    { name: 'JavaScript (ES6+)', category: 'Programming Languages', evidenceLevel: 'Project Experience', relatedProjects: ['ai-editorial-workspace', 'campus360'], featured: true },
    { name: 'Python', category: 'Programming Languages', evidenceLevel: 'Project Experience', relatedProjects: ['ai-research-agent', 'face-mask-detection', 'event-recommendation-system'], featured: true },
    { name: 'Java', category: 'Programming Languages', evidenceLevel: 'Familiar' },
    { name: 'SQL', category: 'Programming Languages', evidenceLevel: 'Project Experience', relatedProjects: ['civicvoice'] },
    { name: 'Dart', category: 'Programming Languages', evidenceLevel: 'Project Experience', relatedProjects: ['civicvoice'] },
    // Frontend Development
    { name: 'React.js', category: 'Frontend Development', evidenceLevel: 'Project Experience', relatedProjects: ['ai-editorial-workspace', 'campus360'], featured: true },
    { name: 'HTML5', category: 'Frontend Development', evidenceLevel: 'Project Experience' },
    { name: 'CSS3', category: 'Frontend Development', evidenceLevel: 'Project Experience' },
    { name: 'Tailwind CSS', category: 'Frontend Development', evidenceLevel: 'Project Experience', relatedProjects: ['ai-editorial-workspace', 'campus360'], featured: true },
    { name: 'Redux', category: 'Frontend Development', evidenceLevel: 'Project Experience', relatedProjects: ['campus360'] },
    { name: 'React Router', category: 'Frontend Development', evidenceLevel: 'Project Experience', relatedProjects: ['campus360'] },
    // Backend Development
    { name: 'Node.js', category: 'Backend Development', evidenceLevel: 'Project Experience', relatedProjects: ['ai-editorial-workspace', 'campus360'], featured: true },
    { name: 'Express.js', category: 'Backend Development', evidenceLevel: 'Project Experience', relatedProjects: ['ai-editorial-workspace', 'campus360'], featured: true },
    { name: 'REST APIs', category: 'Backend Development', evidenceLevel: 'Project Experience', relatedProjects: ['ai-editorial-workspace', 'campus360'] },
    { name: 'JWT Authentication', category: 'Backend Development', evidenceLevel: 'Project Experience', relatedProjects: ['campus360'] },
    { name: 'Role-Based Access Control', category: 'Backend Development', evidenceLevel: 'Project Experience', relatedProjects: ['campus360'] },
    { name: 'Mongoose', category: 'Backend Development', evidenceLevel: 'Project Experience', relatedProjects: ['ai-editorial-workspace', 'campus360'] },
    { name: 'Object-Oriented Programming', category: 'Backend Development', evidenceLevel: 'Project Experience' },
    // Databases
    { name: 'MongoDB', category: 'Databases', evidenceLevel: 'Project Experience', relatedProjects: ['ai-editorial-workspace', 'campus360'], featured: true },
    { name: 'MongoDB Atlas', category: 'Databases', evidenceLevel: 'Project Experience', relatedProjects: ['ai-editorial-workspace'] },
    { name: 'PostgreSQL', category: 'Databases', evidenceLevel: 'Project Experience', relatedProjects: ['civicvoice'] },
    { name: 'MySQL', category: 'Databases', evidenceLevel: 'Familiar' },
    { name: 'Supabase', category: 'Databases', evidenceLevel: 'Project Experience', relatedProjects: ['civicvoice'] },
    // AI & Machine Learning
    { name: 'Machine Learning', category: 'AI & Machine Learning', evidenceLevel: 'Project Experience', relatedProjects: ['face-mask-detection', 'event-recommendation-system'], featured: true },
    { name: 'Deep Learning', category: 'AI & Machine Learning', evidenceLevel: 'Project Experience', relatedProjects: ['face-mask-detection'] },
    { name: 'Generative AI', category: 'AI & Machine Learning', evidenceLevel: 'Project Experience', relatedProjects: ['ai-editorial-workspace', 'ai-research-agent'] },
    { name: 'Agentic AI', category: 'AI & Machine Learning', evidenceLevel: 'Project Experience', relatedProjects: ['ai-research-agent'], featured: true },
    { name: 'Large Language Models', category: 'AI & Machine Learning', evidenceLevel: 'Project Experience', relatedProjects: ['ai-editorial-workspace', 'ai-research-agent'] },
    { name: 'Prompt Engineering', category: 'AI & Machine Learning', evidenceLevel: 'Project Experience', relatedProjects: ['ai-editorial-workspace'] },
    { name: 'Google Gemini API', category: 'AI & Machine Learning', evidenceLevel: 'Project Experience', relatedProjects: ['ai-editorial-workspace'] },
    { name: 'Anthropic Claude API', category: 'AI & Machine Learning', evidenceLevel: 'Project Experience', relatedProjects: ['ai-research-agent'] },
    { name: 'LangChain', category: 'AI & Machine Learning', evidenceLevel: 'Project Experience', relatedProjects: ['ai-research-agent'] },
    { name: 'Pydantic', category: 'AI & Machine Learning', evidenceLevel: 'Project Experience', relatedProjects: ['ai-research-agent'] },
    { name: 'TensorFlow & Keras', category: 'AI & Machine Learning', evidenceLevel: 'Project Experience', relatedProjects: ['face-mask-detection'] },
    { name: 'OpenCV', category: 'AI & Machine Learning', evidenceLevel: 'Project Experience', relatedProjects: ['face-mask-detection'] },
    { name: 'scikit-learn', category: 'AI & Machine Learning', evidenceLevel: 'Project Experience', relatedProjects: ['face-mask-detection', 'event-recommendation-system'] },
    { name: 'NumPy', category: 'AI & Machine Learning', evidenceLevel: 'Project Experience' },
    { name: 'Natural Language Processing (TF-IDF)', category: 'AI & Machine Learning', evidenceLevel: 'Project Experience', relatedProjects: ['event-recommendation-system'] },
    // Mobile Development
    { name: 'Flutter', category: 'Mobile Development', evidenceLevel: 'Project Experience', relatedProjects: ['civicvoice'] },
    { name: 'Supabase Integration', category: 'Mobile Development', evidenceLevel: 'Project Experience', relatedProjects: ['civicvoice'] },
    // Software Testing
    { name: 'Functional & Performance Testing', category: 'Software Testing', evidenceLevel: 'Project Experience' },
    { name: 'Android Beta Testing', category: 'Software Testing', evidenceLevel: 'Project Experience', featured: true },
    { name: 'Defect Reporting & Bug Reproduction', category: 'Software Testing', evidenceLevel: 'Project Experience' },
    { name: 'API & Backend Testing', category: 'Software Testing', evidenceLevel: 'Project Experience', relatedProjects: ['ai-editorial-workspace'] },
    { name: 'Technical Documentation', category: 'Software Testing', evidenceLevel: 'Project Experience' },
    // Developer Tools
    { name: 'Git & GitHub', category: 'Developer Tools', evidenceLevel: 'Project Experience', featured: true },
    { name: 'Postman', category: 'Developer Tools', evidenceLevel: 'Project Experience' },
    { name: 'VS Code', category: 'Developer Tools', evidenceLevel: 'Project Experience' },
    { name: 'Vercel', category: 'Developer Tools', evidenceLevel: 'Project Experience' },
    { name: 'AWS Foundational Concepts', category: 'Developer Tools', evidenceLevel: 'Familiar' },
    { name: 'Salesforce Apex', category: 'Developer Tools', evidenceLevel: 'Familiar' },
    // Soft Skills
    { name: 'Debugging & Root-Cause Analysis', category: 'Soft Skills', evidenceLevel: 'Project Experience' },
    { name: 'Clear Technical Communication', category: 'Soft Skills', evidenceLevel: 'Project Experience' },
    { name: 'Cross-Team Bug Reporting', category: 'Soft Skills', evidenceLevel: 'Project Experience' },
    { name: 'Rapid Prototyping', category: 'Soft Skills', evidenceLevel: 'Project Experience' }
  ];

  for (let i = 0; i < skills.length; i++) {
    const s = skills[i];
    await Skill.findOneAndUpdate(
      { name: s.name, category: s.category },
      { ...s, order: i, publicationStatus: 'published' },
      { upsert: true }
    );
  }

  // 4. Initial 6 Verified Projects
  const projects = [
    {
      title: 'AI Editorial Workspace',
      slug: 'ai-editorial-workspace',
      tagline: 'Converts article URLs into structured research briefs and newsletter drafts with source-grounded AI.',
      category: 'Full-Stack',
      status: 'Deployed',
      featured: true,
      order: 1,
      techStack: ['React 19', 'Tailwind CSS', 'Node.js', 'Express.js', 'MongoDB Atlas', 'Google Gemini API'],
      overview:
        'A deployed full-stack AI application that extracts article content from URLs and transforms them into structured research briefs and newsletter drafts while separating facts, analysis, and speculation.',
      problemStatement:
        'Writers and researchers spend significant time reading long articles, extracting verifiable facts, and drafting structured newsletters without hallucinating claims.',
      proposedSolution:
        'Built an end-to-end editorial workspace with URL extraction, SSRF protection, Gemini-powered structured synthesis, diff-style accept/reject editing, and Markdown export.',
      myContribution:
        'Designed and implemented the React 19 frontend, 20 REST API endpoints in Express.js, MongoDB Atlas persistence, security middleware, and automated backend tests.',
      keyFeatures: [
        'Research Assistant & Writing Assistant',
        'Newsletter Workspace with live word counter',
        'Separation of facts, analysis, and speculation',
        'Accept and reject writing changes with side-by-side version comparison',
        'Markdown export',
        '20 REST API endpoints with automated backend testing'
      ],
      testingApproach: 'Automated backend endpoint and validation tests.',
      securityFeatures: ['SSRF protection for article extraction', 'Express Rate Limiting', 'Helmet security headers', 'Strict CORS configuration'],
      githubUrl: 'https://github.com/govindmukhiya23',
      publicationStatus: 'published'
    },
    {
      title: 'Campus360',
      slug: 'campus360',
      tagline: 'Role-based College Management System with dedicated Admin, Faculty, and Student portals.',
      category: 'Full-Stack',
      status: 'Completed',
      featured: true,
      order: 2,
      techStack: ['React.js', 'Redux', 'Tailwind CSS', 'Node.js', 'Express.js', 'MongoDB', 'Mongoose', 'JWT'],
      overview:
        'A comprehensive college management platform featuring 25+ React screens across Admin, Faculty, and Student dashboards.',
      problemStatement:
        'Academic institutions often rely on fragmented spreadsheets and manual notices for attendance, marks, timetables, and study materials.',
      proposedSolution:
        'Engineered a unified MERN stack application with role-based access control, secure authentication, file uploads, and email password recovery.',
      myContribution:
        'Architected the Redux state management, 25+ React UI screens, Express REST APIs, Mongoose schemas, and JWT/RBAC middleware.',
      keyFeatures: [
        'Admin, Faculty, and Student dashboards (25+ React screens)',
        'Attendance management & exam marks tracking',
        'Student feedback, study materials, timetables & notices',
        'File uploads & email password reset'
      ],
      securityFeatures: ['JWT authentication', 'bcrypt password hashing', 'Role-Based Access Control (RBAC)'],
      githubUrl: 'https://github.com/govindmukhiya23',
      publicationStatus: 'published'
    },
    {
      title: 'AI Research Agent',
      slug: 'ai-research-agent',
      tagline: 'Autonomous research agent with dynamic tool selection, structured Pydantic outputs, and citations.',
      category: 'AI & ML',
      status: 'Completed',
      featured: true,
      order: 3,
      techStack: ['Python', 'Anthropic Claude', 'LangChain', 'Pydantic'],
      overview:
        'An agentic AI research assistant built with LangChain and Anthropic Claude that dynamically selects tools to gather, verify, and save structured research.',
      problemStatement:
        'Standard LLM chats lack reliable tool orchestration, source citations, and schema-validated outputs.',
      proposedSolution:
        'Implemented a LangChain agent backed by Claude with web search, Wikipedia lookup, and file-saving tools, enforcing strict Pydantic output schemas.',
      myContribution:
        'Built the tool-calling pipeline, Pydantic response models, source reference tracking, and tool usage logging.',
      keyFeatures: [
        'Dynamic tool selection (web search, Wikipedia lookup, file saving)',
        'Structured schema-validated output via Pydantic',
        'Source references and tool usage tracking'
      ],
      githubUrl: 'https://github.com/govindmukhiya23',
      publicationStatus: 'published'
    },
    {
      title: 'Face Mask Detection System',
      slug: 'face-mask-detection',
      tagline: 'Real-time CPU-friendly webcam mask classifier using MobileNetV2 transfer learning.',
      category: 'AI & ML',
      status: 'Completed',
      featured: false,
      order: 4,
      techStack: ['Python', 'TensorFlow', 'Keras', 'OpenCV', 'MobileNetV2', 'scikit-learn'],
      overview:
        'Real-time computer vision system that detects faces via OpenCV and classifies mask vs. no-mask with confidence scores using MobileNetV2 transfer learning.',
      problemStatement:
        'Heavy CNN models cannot run real-time webcam inference smoothly on standard CPU hardware.',
      proposedSolution:
        'Fine-tuned lightweight MobileNetV2 with data augmentation on a 7,000+ image dataset for fast CPU inference.',
      keyFeatures: [
        'Transfer learning with MobileNetV2',
        'Real-time webcam detection with confidence scores',
        'Data augmentation on 7,000+ image dataset',
        'CPU-based real-time predictions'
      ],
      githubUrl: 'https://github.com/govindmukhiya23',
      publicationStatus: 'published'
    },
    {
      title: 'CivicVoice',
      slug: 'civicvoice',
      tagline: 'Mobile civic issue reporting app with citizen & admin accounts and real-time updates.',
      category: 'Mobile',
      status: 'Completed',
      featured: false,
      order: 5,
      techStack: ['Flutter', 'Dart', 'Supabase', 'PostgreSQL'],
      overview:
        'A cross-platform Flutter mobile application enabling citizens to report local civic issues and track resolution status in real time.',
      keyFeatures: [
        'Citizen and administrator accounts',
        'Civic issue reporting and status tracking',
        'Supabase authentication & PostgreSQL database',
        'Real-time issue updates'
      ],
      githubUrl: 'https://github.com/govindmukhiya23',
      publicationStatus: 'published'
    },
    {
      title: 'Event Recommendation System',
      slug: 'event-recommendation-system',
      tagline: 'Content-based event recommender using TF-IDF vectorization and cosine similarity.',
      category: 'AI & ML',
      status: 'Completed',
      featured: false,
      order: 6,
      techStack: ['Python', 'scikit-learn', 'NLP', 'TF-IDF'],
      overview:
        'An NLP-based recommendation engine that ranks events based on user interests, location, price, and minimum similarity thresholds.',
      keyFeatures: [
        'Interest-based recommendations with TF-IDF similarity scoring',
        'Ranked events with location and price filters',
        'Configurable minimum similarity threshold',
        'Interactive recommendation interface'
      ],
      githubUrl: 'https://github.com/govindmukhiya23',
      publicationStatus: 'published'
    }
  ];

  for (const p of projects) {
    await Project.findOneAndUpdate({ slug: p.slug }, p, { upsert: true });
  }

  // 5. Experience
  const experiences = [
    {
      organization: 'OPPO & OnePlus',
      role: 'External Beta Tester',
      employmentType: 'External Beta Tester',
      startDate: 'May 2024',
      endDate: 'September 2025',
      location: 'Hyderabad, India',
      workMode: 'Remote',
      description:
        'External Android beta testing assignment evaluating pre-release software builds on real devices for functional quality, thermal behavior, and UI/UX polish.',
      responsibilities: [
        'Tested pre-release Android software on real devices',
        'Performed functional and performance testing',
        'Identified UI/UX issues across system apps and interactions',
        'Tested feature behavior, device heating, and lag under real workloads',
        'Reproduced software defects and created step-by-step bug reports',
        'Provided supporting screenshots and logs to development teams'
      ],
      technologies: ['Android', 'Functional Testing', 'Performance Testing', 'Bug Reporting'],
      order: 1,
      publicationStatus: 'published'
    },
    {
      organization: 'Salesforce',
      role: 'Salesforce Developer Virtual Internship',
      employmentType: 'Virtual Internship',
      startDate: 'May 2025',
      endDate: 'July 2025',
      location: 'Remote',
      workMode: 'Remote',
      description: 'Completed virtual internship modules focused on Salesforce platform development, Apex, and Agentic workflows.',
      highlights: ['Agentblazer Champion', 'Apex Specialist Superbadge', 'Salesforce development learning'],
      technologies: ['Salesforce Apex', 'Lightning Platform', 'Agentforce'],
      order: 2,
      publicationStatus: 'published'
    }
  ];

  for (const exp of experiences) {
    await Experience.findOneAndUpdate({ organization: exp.organization, role: exp.role }, exp, { upsert: true });
  }

  // 6. Education
  const educations = [
    {
      level: 'B.Tech',
      institution: 'Vidya Jyothi Institute of Technology, Hyderabad',
      degree: 'Bachelor of Technology in Computer Science & Engineering (AI & ML)',
      duration: '2023–2026',
      startYear: '2023',
      endYear: '2026',
      cgpa: '7.47',
      location: 'Hyderabad, Telangana',
      order: 1,
      publicationStatus: 'published'
    },
    {
      level: 'Diploma',
      institution: 'Bandari Srinivas Institute of Technology',
      degree: 'Diploma in Computer Engineering',
      duration: '2020–2023',
      startYear: '2020',
      endYear: '2023',
      cgpa: '7.0',
      location: 'Hyderabad, Telangana',
      order: 2,
      publicationStatus: 'published'
    },
    {
      level: 'SSC',
      institution: 'Government High School, Film Nagar, Hyderabad',
      degree: 'Secondary School Certificate (SSC)',
      duration: '2020',
      endYear: '2020',
      cgpa: '9.0',
      location: 'Hyderabad, Telangana',
      order: 3,
      publicationStatus: 'published'
    }
  ];

  for (const edu of educations) {
    await Education.findOneAndUpdate({ level: edu.level, institution: edu.institution }, edu, { upsert: true });
  }

  // 7. Certifications
  const certifications = [
    { title: 'Salesforce Agentblazer Champion', issuer: 'Salesforce', category: 'Cloud & CRM', skills: ['Salesforce', 'Agentic AI'], featured: true, order: 1, publicationStatus: 'published' },
    { title: 'Salesforce Apex Specialist Superbadge', issuer: 'Salesforce', category: 'Cloud & CRM', skills: ['Salesforce Apex', 'Backend Logic'], featured: true, order: 2, publicationStatus: 'published' },
    { title: 'AWS Solutions Architecture – Foundational Cloud Concepts', issuer: 'Amazon Web Services', category: 'Cloud & Infrastructure', skills: ['AWS', 'Cloud Architecture'], featured: true, order: 3, publicationStatus: 'published' },
    { title: 'ServiceNow Virtual Internship – ATF Essentials and Agentic AI', issuer: 'ServiceNow', category: 'Automation & Testing', skills: ['Automated Test Framework', 'Agentic AI'], order: 4, publicationStatus: 'published' },
    { title: 'Infosys Foundation AI Certificate – Grade B', issuer: 'Infosys', category: 'AI & ML', skills: ['Artificial Intelligence', 'Machine Learning'], order: 5, publicationStatus: 'published' },
    { title: 'Cisco Data Analytics Essentials', issuer: 'Cisco', category: 'Data & Analytics', skills: ['Data Analytics', 'SQL'], order: 6, publicationStatus: 'published' }
  ];

  for (const cert of certifications) {
    await Certification.findOneAndUpdate({ title: cert.title, issuer: cert.issuer }, cert, { upsert: true });
  }

  // 8. Achievements
  const achievements = [
    {
      title: 'Research Paper Presentation at IEEE ICCCNT 2025',
      recordType: 'Achievement',
      issuer: 'IEEE ICCCNT 2025, IIT Indore',
      date: '2025',
      description: 'Presented research paper on hydroponic systems at IEEE ICCCNT 2025 hosted at IIT Indore.',
      featured: true,
      order: 1,
      publicationStatus: 'published'
    },
    {
      title: 'Salesforce Agentblazer Champion',
      recordType: 'Badge',
      issuer: 'Salesforce Trailhead',
      date: '2025',
      description: 'Earned Agentblazer Champion recognition during Salesforce Developer Virtual Internship.',
      featured: true,
      order: 2,
      publicationStatus: 'published'
    },
    {
      title: 'Apex Specialist Superbadge',
      recordType: 'Badge',
      issuer: 'Salesforce Trailhead',
      date: '2025',
      description: 'Completed hands-on Apex Specialist Superbadge challenges.',
      featured: true,
      order: 3,
      publicationStatus: 'published'
    }
  ];

  for (const ach of achievements) {
    await Achievement.findOneAndUpdate({ title: ach.title }, ach, { upsert: true });
  }

  // 9. Research Publications
  await Publication.findOneAndUpdate(
    { conference: 'IEEE ICCCNT 2025' },
    {
      title: 'Hydroponic Systems Research Paper (IEEE ICCCNT 2025)',
      abstract:
        'Research paper on automated/intelligent hydroponic systems presented at IEEE ICCCNT 2025, IIT Indore. (Full abstract, co-author list, and DOI can be updated from the Admin Panel once finalized in proceedings.)',
      authors: ['M Govind Mukhiya'],
      conference: 'IEEE ICCCNT 2025',
      venue: 'IIT Indore, India',
      publicationDate: '2025',
      presentationDetails: 'Presented at IEEE International Conference on Computing, Communication and Networking Technologies (ICCCNT 2025), IIT Indore.',
      technologies: ['IoT', 'Automation', 'Hydroponics'],
      status: 'Presented',
      order: 1,
      publicationStatus: 'published'
    },
    { upsert: true }
  );

  // 10. Platform Accounts
  const platforms = [
    {
      provider: 'github',
      displayName: 'GitHub',
      username: 'govindmukhiya23',
      profileUrl: 'https://github.com/govindmukhiya23',
      connectionMode: 'official_api',
      publicationMode: 'automatic',
      syncIntervalMinutes: 60,
      capabilities: { profile: true, projects: true, certifications: false, statistics: true, webhooks: true },
      healthStatus: 'healthy'
    },
    {
      provider: 'leetcode',
      displayName: 'LeetCode',
      username: 'govind2304',
      profileUrl: 'https://leetcode.com/u/govind2304/',
      connectionMode: 'unofficial_public',
      publicationMode: 'automatic',
      syncIntervalMinutes: 360,
      capabilities: { profile: true, projects: false, certifications: false, statistics: true, webhooks: false },
      healthStatus: 'healthy'
    },
    {
      provider: 'linkedin',
      displayName: 'LinkedIn',
      username: 'govind-mukhiya',
      profileUrl: 'https://www.linkedin.com/in/govind-mukhiya/',
      connectionMode: 'manual_import',
      publicationMode: 'approval_required',
      syncIntervalMinutes: 1440,
      capabilities: { profile: false, projects: false, certifications: false, statistics: false, webhooks: false },
      healthStatus: 'unconfigured'
    },
    { provider: 'codeforces', displayName: 'Codeforces', connectionMode: 'official_api', publicationMode: 'automatic', syncIntervalMinutes: 1440 },
    { provider: 'hackerrank', displayName: 'HackerRank', connectionMode: 'link_only', publicationMode: 'manual_only' },
    { provider: 'codechef', displayName: 'CodeChef', connectionMode: 'link_only', publicationMode: 'manual_only' },
    { provider: 'geeksforgeeks', displayName: 'GeeksforGeeks', connectionMode: 'link_only', publicationMode: 'manual_only' },
    { provider: 'nxtwave', displayName: 'NxtWave', connectionMode: 'manual_import', publicationMode: 'manual_only' },
    { provider: 'trailhead', displayName: 'Salesforce Trailhead', connectionMode: 'link_only', publicationMode: 'manual_only' },
    { provider: 'credly', displayName: 'Credly', connectionMode: 'link_only', publicationMode: 'manual_only' },
    { provider: 'cisco', displayName: 'Cisco Networking Academy', connectionMode: 'link_only', publicationMode: 'manual_only' },
    { provider: 'devto', displayName: 'Dev.to', connectionMode: 'link_only', publicationMode: 'manual_only' },
    { provider: 'medium', displayName: 'Medium', connectionMode: 'link_only', publicationMode: 'manual_only' },
    { provider: 'kaggle', displayName: 'Kaggle', connectionMode: 'link_only', publicationMode: 'manual_only' },
    { provider: 'youtube', displayName: 'YouTube', connectionMode: 'link_only', publicationMode: 'manual_only' }
  ];

  for (const p of platforms) {
    await PlatformAccount.findOneAndUpdate({ provider: p.provider }, p, { upsert: true });
  }

  // 11. Settings & Pages
  await ThemeSetting.findOneAndUpdate(
    {},
    {
      defaultTheme: 'dark',
      primaryAccent: '#6366f1',
      secondaryAccent: '#22d3ee',
      typographyPreset: 'Space Grotesk + Inter',
      navbarStyle: 'split-glass'
    },
    { upsert: true }
  );

  await AnimationSetting.findOneAndUpdate(
    {},
    {
      globalEnabled: true,
      mobileReduced: true,
      speedMultiplier: 1,
      particleDensity: 1,
      presets: {
        swarmCursor: true,
        galaxyBackground: true,
        halftonePortrait: true,
        logoLoop: true,
        imageTrail: true,
        flexCarousel: true,
        circularGallery: true,
        orbitImages: true,
        gridMotion: true,
        magicBento: true,
        pillNav: true,
        curvedInput: true,
        vaporType: true,
        cipherReveal: true,
        shatterType: true,
        blurHighlight: true,
        speedingText: true,
        ribbonType: true,
        textReveal3D: true
      }
    },
    { upsert: true }
  );

  await SiteSetting.findOneAndUpdate(
    {},
    {
      siteName: 'M Govind Mukhiya',
      tagline: 'Full-Stack Developer | AI & Automation Enthusiast',
      logoText: 'GM',
      footerText: 'M Govind Mukhiya — Full-Stack Developer & AI Enthusiast. Built with React, Node.js, and MongoDB.',
      analyticsEnabled: true,
      linkedinPosts: [
        {
          image: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=640&q=80&auto=format&fit=crop',
          title: 'AI Editorial Workspace — Shipping SSRF-Safe Gemini Research Briefs',
          description: 'Built a 20-endpoint Express + React 19 workspace separating facts, analysis, and speculation.',
          link: 'https://www.linkedin.com/in/govind-mukhiya/',
          tag: 'Full-Stack AI'
        },
        {
          image: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=640&q=80&auto=format&fit=crop',
          title: 'IEEE ICCCNT 2025 at IIT Indore',
          description: 'Presented our hydroponic systems research paper at IIT Indore.',
          link: 'https://www.linkedin.com/in/govind-mukhiya/',
          tag: 'Research'
        },
        {
          image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=640&q=80&auto=format&fit=crop',
          title: 'Android Beta Testing Learnings (OPPO & OnePlus)',
          description: '16 months of testing pre-release builds taught me how to reproduce subtle thermal and UI defects.',
          link: 'https://www.linkedin.com/in/govind-mukhiya/',
          tag: 'Quality Engineering'
        },
        {
          image: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=640&q=80&auto=format&fit=crop',
          title: 'Salesforce Agentblazer & Apex Superbadge',
          description: 'Completed virtual internship modules on Apex and Agentic workflows.',
          link: 'https://www.linkedin.com/in/govind-mukhiya/',
          tag: 'Cloud & CRM'
        }
      ]
    },
    { upsert: true }
  );

  const pageDefs = [
    { slug: 'home', title: 'Home' },
    { slug: 'about', title: 'About Me' },
    { slug: 'skills', title: 'Technical Skills' },
    { slug: 'projects', title: 'Projects' },
    { slug: 'experience', title: 'Experience' },
    { slug: 'education', title: 'Education' },
    { slug: 'achievements', title: 'Achievements' },
    { slug: 'certifications', title: 'Certifications' },
    { slug: 'coding', title: 'Coding Dashboard' },
    { slug: 'activity', title: 'Latest Activity' },
    { slug: 'research', title: 'Research & Publications' },
    { slug: 'resume', title: 'Resume' },
    { slug: 'contact', title: 'Contact' }
  ];
  for (const pg of pageDefs) {
    await Page.findOneAndUpdate({ slug: pg.slug }, pg, { upsert: true });
  }

  // 12. Initial verified activity entry
  await Activity.updateOne(
    { sourceProvider: 'manual', externalId: 'seed-portfolio-v2', activityType: 'portfolio_update' },
    {
      $setOnInsert: {
        title: 'Launched Intelligent Developer Portfolio V2.0',
        description: 'Initialized portfolio with verified projects, experience, certifications, and automated sync.',
        occurredAt: new Date(),
        isPublic: true
      }
    },
    { upsert: true }
  );

  console.log('Database seed complete.');
  await mongoose.disconnect();
}

seed().catch(err => {
  console.error('Seed failed:', err);
  process.exit(1);
});
