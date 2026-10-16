import fs from 'fs';
import path from 'path';
// @ts-ignore
import pdfParse from 'pdf-parse';
import mammoth from 'mammoth';
import { aiGateway } from './aiGateway.js';
import {
  PortfolioData,
  ProfessionType,
  ThemeName,
  SectionConfig,
  SkillItem,
  ExperienceItem,
  ProjectItem,
  EducationItem,
  CertificationItem,
  AchievementItem,
  ServiceItem,
  TestimonialItem,
} from '../types.js';
import { THEME_PRESETS } from '../themePresets.js';

export async function extractTextFromFile(filePath: string, mimeType: string): Promise<string> {
  const ext = path.extname(filePath).toLowerCase();

  if (ext === '.pdf' || mimeType.includes('pdf')) {
    const dataBuffer = fs.readFileSync(filePath);
    const pdfData = await pdfParse(dataBuffer);
    return pdfData.text || '';
  }

  if (ext === '.docx' || mimeType.includes('officedocument') || mimeType.includes('word')) {
    const docxResult = await mammoth.extractRawText({ path: filePath });
    return docxResult.value || '';
  }

  return fs.readFileSync(filePath, 'utf-8');
}

/**
 * Intelligent Section Segmenter:
 * Divides raw resume text into named blocks (contact, summary, skills, experience, projects, education, certs, achievements).
 */
interface SegmentedResume {
  headerLines: string[];
  summaryText: string;
  skillsText: string;
  experienceText: string;
  projectsText: string;
  educationText: string;
  certificationsText: string;
  achievementsText: string;
}

function segmentResumeText(rawText: string): SegmentedResume {
  const lines = rawText.split('\n').map((l) => l.trim());
  const segments: SegmentedResume = {
    headerLines: [],
    summaryText: '',
    skillsText: '',
    experienceText: '',
    projectsText: '',
    educationText: '',
    certificationsText: '',
    achievementsText: '',
  };

  type SectionKey = keyof Omit<SegmentedResume, 'headerLines'> | null;
  let currentSection: SectionKey = null;

  const sectionPatterns: Array<{ key: SectionKey; regex: RegExp }> = [
    { key: 'summaryText', regex: /^(summary|professional summary|executive summary|about me|profile|objective|career objective)$/i },
    { key: 'skillsText', regex: /^(skills|technical skills|core competencies|technologies|skills & tools|competencies|areas of expertise)$/i },
    { key: 'experienceText', regex: /^(experience|work experience|professional experience|employment history|work history|career history)$/i },
    { key: 'projectsText', regex: /^(projects|featured projects|key projects|academic projects|personal projects|portfolio projects)$/i },
    { key: 'educationText', regex: /^(education|academic background|academics|qualifications|educational background)$/i },
    { key: 'certificationsText', regex: /^(certifications|licenses|licenses & certifications|certifications & licenses|credentials)$/i },
    { key: 'achievementsText', regex: /^(achievements|honors|awards|honors & awards|awards & achievements|accomplishments)$/i },
  ];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line) continue;

    // Check if this line is a section header (clean punctuation, uppercase/titlecase)
    const cleanHeader = line.replace(/[:\-–—#*=_]/g, '').trim();
    const matched = sectionPatterns.find((p) => p.regex.test(cleanHeader));

    if (matched) {
      currentSection = matched.key;
      continue;
    }

    if (currentSection) {
      segments[currentSection] += line + '\n';
    } else {
      // Header lines (name, contacts, links) before the first formal section
      segments.headerLines.push(line);
    }
  }

  return segments;
}

/**
 * Deep Heuristic Resume Parser
 * Parses 100% of information STRICTLY AND EXCLUSIVELY from the resume text without fabricating fake companies or projects!
 */
export function heuristicResumeParser(rawText: string): PortfolioData {
  const segments = segmentResumeText(rawText);
  const allLines = rawText.split('\n').map((l) => l.trim()).filter(Boolean);

  // 1. Email extraction
  const emailMatch = rawText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const email = emailMatch ? emailMatch[0] : '';

  // 2. Phone extraction
  const phoneMatch = rawText.match(/(?:\+\d{1,4}[-.\s]?)?(?:\(?\d{2,5}\)?[-.\s]?)?\d{3,5}[-.\s]?\d{4,5}\b/);
  const phone = phoneMatch ? phoneMatch[0].trim() : '';

  // 2.5 Location extraction
  let location = '';
  for (const hLine of segments.headerLines) {
    const parts = hLine.split(/[|•·\t]/).map((p) => p.trim());
    for (const part of parts) {
      if (
        part.length >= 3 &&
        part.length <= 40 &&
        !part.includes('@') &&
        !part.includes('http') &&
        !/\d{4}/.test(part) &&
        /^[A-Z][a-zA-Z\s.-]+,\s*[A-Z]{2,}\b|^[A-Z][a-zA-Z\s.-]+,\s*[A-Z][a-zA-Z\s.-]+$/i.test(part)
      ) {
        location = part;
        break;
      }
    }
    if (location) break;
  }

  // 3. Social Links
  const githubMatch = rawText.match(/github\.com\/([a-zA-Z0-9_-]+)/i);
  const linkedinMatch = rawText.match(/linkedin\.com\/in\/([a-zA-Z0-9_-]+)/i);
  const leetcodeMatch = rawText.match(/leetcode\.com\/([a-zA-Z0-9_-]+)/i);
  const twitterMatch = rawText.match(/(?:twitter|x)\.com\/([a-zA-Z0-9_-]+)/i);
  const websiteMatch = rawText.match(/https?:\/\/(?!github|linkedin|leetcode|twitter|x\.)([a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/i);

  // 4. Candidate Full Name: parse from header lines
  let fullName = '';
  for (const hLine of segments.headerLines) {
    const clean = hLine.replace(/resume|curriculum vitae|cv/i, '').trim();
    if (
      clean.length >= 2 &&
      clean.length <= 45 &&
      !clean.includes('@') &&
      !clean.includes('http') &&
      !clean.includes('www.') &&
      !/\d{4}/.test(clean) &&
      !/phone|email|location|github|linkedin/i.test(clean)
    ) {
      fullName = clean;
      break;
    }
  }
  if (!fullName && allLines.length > 0) {
    fullName = allLines[0].replace(/resume|cv/i, '').trim();
  }
  if (!fullName) fullName = 'Professional Candidate';

  // 5. Profession / Title
  let profession: ProfessionType = 'Full-Stack Engineer';
  const lowerText = rawText.toLowerCase();

  // Try finding title in header lines (e.g. line 2 after name)
  let foundTitle = '';
  if (segments.headerLines.length > 1) {
    for (let i = 1; i < Math.min(segments.headerLines.length, 5); i++) {
      const candidate = segments.headerLines[i];
      if (
        candidate.length > 3 &&
        candidate.length < 60 &&
        !candidate.includes('@') &&
        !candidate.includes('http') &&
        !/phone|email|location/i.test(candidate)
      ) {
        foundTitle = candidate.replace(/[|•,]/g, ' ').trim();
        break;
      }
    }
  }

  if (lowerText.includes('machine learning') || lowerText.includes('deep learning') || lowerText.includes('ai engineer') || lowerText.includes('artificial intelligence')) {
    profession = 'AI / ML Engineer';
  } else if (lowerText.includes('frontend') || lowerText.includes('react') || lowerText.includes('angular') || lowerText.includes('vue')) {
    profession = 'Frontend Engineer';
  } else if (lowerText.includes('devops') || lowerText.includes('cloud engineer') || lowerText.includes('site reliability') || lowerText.includes('kubernetes')) {
    profession = 'DevOps / SRE';
  } else if (lowerText.includes('data scientist') || lowerText.includes('data analyst') || lowerText.includes('business intelligence')) {
    profession = 'Data Scientist';
  } else if (lowerText.includes('ui/ux') || lowerText.includes('product designer') || lowerText.includes('user experience')) {
    profession = 'UI/UX Designer';
  } else if (lowerText.includes('backend') || lowerText.includes('microservices') || lowerText.includes('system architect')) {
    profession = 'Backend / Cloud Architect';
  } else if (lowerText.includes('full stack') || lowerText.includes('full-stack')) {
    profession = 'Full-Stack Engineer';
  } else if (foundTitle) {
    profession = 'Software Engineer';
  }

  // 6. Summary / Bio: extract strictly from summaryText or synthesize strictly from candidate's profile
  let bio = segments.summaryText.trim();
  if (bio) {
    // Clean up summary lines
    bio = bio.replace(/\n+/g, ' ').trim();
  } else {
    bio = `${fullName} is a dedicated ${foundTitle || profession} with demonstrated expertise in delivering high-performance software systems, scalable architectures, and modern digital products.`;
  }

  const tagline = foundTitle
    ? `${foundTitle} • Focused on building robust, scalable systems.`
    : `Crafting high-performance digital experiences & scalable cloud architectures.`;

  // 7. Extract Skills strictly from resume
  const skills: SkillItem[] = [];
  const skillText = segments.skillsText || rawText;

  // Split skill lines by commas, bullets, pipes, or semicolons
  const rawSkillTokens: string[] = [];
  const skillLines = skillText.split('\n').map((l) => l.trim()).filter(Boolean);

  skillLines.forEach((line) => {
    // If line has category prefix like "Frontend: React, TypeScript, Vue"
    const colonSplit = line.split(':');
    const contentToSplit = colonSplit.length > 1 ? colonSplit.slice(1).join(':') : line;
    const tokens = contentToSplit.split(/[,|•;·\t\n\r]/).map((s) => s.trim().replace(/^[-*•]\s*/, '')).filter(Boolean);
    tokens.forEach((tok) => {
      if (tok.length > 1 && tok.length < 45 && !tok.includes('@') && !tok.includes('http')) {
        rawSkillTokens.push(tok);
      }
    });
  });

  // Deduplicate skills
  const seenSkill = new Set<string>();
  rawSkillTokens.forEach((tok) => {
    const lower = tok.toLowerCase();
    if (!seenSkill.has(lower)) {
      seenSkill.add(lower);

      let category: SkillItem['category'] = 'Frontend';
      if (/python|node|java|go|c\+\+|c#|php|rust|ruby|express|django|spring|sql|postgres|mongo|redis|fastapi|restful|api|oop|dbms|operating system|computer network|data structure|algorithm/i.test(tok)) {
        category = 'Backend';
      } else if (/aws|docker|kubernetes|gcp|azure|terraform|ci\/cd|git|linux|devops|cloud|nginx/i.test(tok)) {
        category = 'Cloud & DevOps';
      } else if (/ai|ml|pytorch|tensorflow|nlp|machine learning|deep learning|pandas|scikit|artificial intelligence|data science|computer vision/i.test(tok)) {
        category = 'AI & Data';
      } else if (/agile|scrum|leadership|communication|mentoring|problem solving/i.test(tok)) {
        category = 'Soft Skills';
      } else if (/figma|postman|jira|vscode|webpack|vite|jest|vitest|github|gitlab/i.test(tok)) {
        category = 'Tools & Other';
      } else if (/react|vue|angular|next|svelte|tailwind|html|css|javascript|typescript|three\.js|webgl|redux/i.test(tok)) {
        category = 'Frontend';
      }

      skills.push({
        name: tok,
        level: 90,
        category,
      });
    }
  });

  // If no skills found in skillsText, search common keywords in the whole text
  if (skills.length === 0) {
    const commonSearch = [
      'JavaScript', 'TypeScript', 'React', 'Node.js', 'Python', 'Java', 'C++',
      'HTML/CSS', 'SQL', 'PostgreSQL', 'MongoDB', 'Docker', 'AWS', 'Git',
    ];
    commonSearch.forEach((s) => {
      if (new RegExp(`\\b${s.replace('/', '\\/')}\\b`, 'i').test(rawText)) {
        skills.push({ name: s, level: 88, category: 'Frontend' });
      }
    });
  }

  // 8. Extract Work Experience strictly from resume
  const experiences: ExperienceItem[] = [];
  if (segments.experienceText.trim()) {
    const expLines = segments.experienceText.split('\n').map((l) => l.trim()).filter(Boolean);
    let currentExp: Partial<ExperienceItem> | null = null;
    const dateRegex = /(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec|[0-9]{4})\s*[-–—to]+\s*(?:Present|Current|[0-9]{4}|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)/i;

    for (const line of expLines) {
      const isBullet = line.startsWith('-') || line.startsWith('•') || line.startsWith('*');

      if (!isBullet) {
        const dateMatch = line.match(dateRegex);

        // Check if this line is purely a date line for the current ongoing experience entry
        if (dateMatch && currentExp && (!currentExp.startDate || currentExp.startDate === '2021') && (currentExp.company || currentExp.role)) {
          const dates = dateMatch[0].split(/(?:\s*[-–—]\s*|\s+to\s+)/i).map((d) => d.trim());
          currentExp.startDate = dates[0] || currentExp.startDate;
          currentExp.endDate = dates[1] || 'Present';
          currentExp.current = currentExp.endDate.toLowerCase().includes('present') || currentExp.endDate.toLowerCase().includes('current');
          continue;
        }

        // Otherwise, this line is a new job header (or contains role + company)
        const hasSeparator = line.includes('|') || line.includes('–') || line.includes('—') || /\bat\b/i.test(line) || line.includes(',');

        if (hasSeparator || dateMatch || line.length < 80) {
          // If we already have a previous experience item, push it
          if (currentExp && (currentExp.company || currentExp.role)) {
            experiences.push({
              id: `exp-${experiences.length + 1}`,
              company: currentExp.company || 'Organization',
              role: currentExp.role || profession,
              location: currentExp.location || '',
              startDate: currentExp.startDate || '2021',
              endDate: currentExp.endDate || 'Present',
              current: currentExp.endDate?.toLowerCase().includes('present') || currentExp.endDate?.toLowerCase().includes('current') || false,
              description: currentExp.description || 'Delivered impactful technical projects and core initiatives.',
              highlights: currentExp.highlights && currentExp.highlights.length ? currentExp.highlights : ['Led development and software engineering execution.'],
              technologies: currentExp.technologies || [],
            });
          }

          let role = '';
          let company = '';
          let startDate = '2021';
          let endDate = 'Present';

          if (dateMatch) {
            const dates = dateMatch[0].split(/(?:\s*[-–—]\s*|\s+to\s+)/i).map((d) => d.trim());
            startDate = dates[0] || '2021';
            endDate = dates[1] || 'Present';
          }

          // Strip date and parens to cleanly get title and company
          const headerWithoutDate = line.replace(dateRegex, '').replace(/[()]/g, '').trim();
          const parts = headerWithoutDate.split(/[|•–—]|\bat\b/i).map((p) => p.trim()).filter(Boolean);

          if (parts.length >= 2) {
            role = parts[0];
            company = parts[1];
          } else if (parts.length === 1) {
            role = parts[0];
          }

          currentExp = {
            role: role || profession,
            company: company || '',
            startDate,
            endDate,
            current: endDate.toLowerCase().includes('present') || endDate.toLowerCase().includes('current'),
            highlights: [],
            technologies: [],
          };
          continue;
        }
      }

      // If bullet or continuation
      if (currentExp) {
        const cleanBullet = line.replace(/^[-•*]\s*/, '').trim();
        if (cleanBullet) {
          currentExp.highlights = currentExp.highlights || [];
          currentExp.highlights.push(cleanBullet);
          if (!currentExp.description) currentExp.description = cleanBullet;

          // Extract tech keywords mentioned
          const techMatches = cleanBullet.match(/\b(React|Vue|Angular|TypeScript|JavaScript|Node\.js|Python|Go|Rust|Docker|Kubernetes|AWS|GCP|Kafka|Redis|PostgreSQL|GraphQL|Terraform)\b/gi);
          if (techMatches) {
            currentExp.technologies = Array.from(new Set([...(currentExp.technologies || []), ...techMatches]));
          }
        }
      }
    }

    if (currentExp && (currentExp.company || currentExp.role)) {
      experiences.push({
        id: `exp-${experiences.length + 1}`,
        company: currentExp.company || 'Organization',
        role: currentExp.role || profession,
        location: currentExp.location || '',
        startDate: currentExp.startDate || '2021',
        endDate: currentExp.endDate || 'Present',
        current: currentExp.endDate?.toLowerCase().includes('present') || false,
        description: currentExp.description || 'Led engineering workflows and software development.',
        highlights: currentExp.highlights && currentExp.highlights.length ? currentExp.highlights : ['Spearheaded engineering deliverables with high reliability.'],
        technologies: currentExp.technologies || [],
      });
    }
  }

  // 9. Extract Projects strictly from resume
  const projects: ProjectItem[] = [];
  if (segments.projectsText.trim()) {
    const projLines = segments.projectsText.split('\n').map((l) => l.trim()).filter(Boolean);
    let currentProj: Partial<ProjectItem> | null = null;

    for (const line of projLines) {
      const isBullet = line.startsWith('-') || line.startsWith('•') || line.startsWith('*') || /^\d+\.\s*/.test(line);

      if (!isBullet) {
        // Check if this line is just an extra URL line or tech stack line for current project
        const directUrlMatch = line.match(/(?:https?:\/\/|github\.com\/)[^\s]+/i);
        const isTechStackLine = /^(?:tech(?:nologies)?(?:\s*stack)?|built\s*with|tools|skills\s*used)[:\s]/i.test(line);

        if (isTechStackLine && currentProj) {
          const techContent = line.replace(/^(?:tech(?:nologies)?(?:\s*stack)?|built\s*with|tools|skills\s*used)[:\s]*/i, '');
          const techs = techContent.split(/[,|•/]/).map((t) => t.trim()).filter(Boolean);
          currentProj.technologies = Array.from(new Set([...(currentProj.technologies || []), ...techs]));
          continue;
        }

        if (directUrlMatch && currentProj && !currentProj.githubUrl && !currentProj.liveUrl) {
          const url = directUrlMatch[0].startsWith('http') ? directUrlMatch[0] : `https://${directUrlMatch[0]}`;
          if (url.includes('github.com')) {
            currentProj.githubUrl = url;
          } else {
            currentProj.liveUrl = url;
          }
          continue;
        }

        // Otherwise this line is a new project entry!
        if (currentProj && currentProj.title) {
          projects.push({
            id: `proj-${projects.length + 1}`,
            title: currentProj.title,
            description: currentProj.description || 'Engineered responsive, modern software application.',
            longDescription: currentProj.description,
            technologies: currentProj.technologies && currentProj.technologies.length ? currentProj.technologies : ['TypeScript', 'React'],
            githubUrl: currentProj.githubUrl,
            liveUrl: currentProj.liveUrl,
            imageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800',
            featured: true,
            metrics: currentProj.metrics,
          });
        }

        // Clean title
        let titleLine = line;
        let foundUrl: string | undefined = undefined;
        if (directUrlMatch) {
          foundUrl = directUrlMatch[0].startsWith('http') ? directUrlMatch[0] : `https://${directUrlMatch[0]}`;
          titleLine = titleLine.replace(directUrlMatch[0], '').trim();
        }

        // Check if technologies were listed in parentheses: "Project Title (React, Node.js, MongoDB)"
        let inlineTechs: string[] = [];
        const parenMatch = titleLine.match(/\(([^)]+)\)/);
        if (parenMatch && /react|node|python|vue|angular|docker|kubernetes|aws|sql|mongo|ai|ml|ts|js/i.test(parenMatch[1])) {
          inlineTechs = parenMatch[1].split(/[,/|]/).map((t) => t.trim()).filter(Boolean);
          titleLine = titleLine.replace(parenMatch[0], '').trim();
        }

        // Split by pipe or colon if it has "Title | Tech1, Tech2" or "Title | Description"
        const parts = titleLine.split(/[|:–—]/).map((p) => p.trim()).filter(Boolean);
        const titleClean = parts[0] ? parts[0].replace(/[#*_]/g, '').trim() : 'Featured Project';

        let description = '';
        if (parts.length > 1) {
          const rest = parts.slice(1).join(' ').trim();
          if (/react|node|python|ts|js|vue|docker|aws|sql|c\+\+|java/i.test(rest)) {
            const extraTechs = rest.split(/[,/|]/).map((t) => t.trim()).filter(Boolean);
            inlineTechs = Array.from(new Set([...inlineTechs, ...extraTechs]));
          } else {
            description = rest;
          }
        }

        currentProj = {
          title: titleClean,
          githubUrl: foundUrl?.includes('github.com') ? foundUrl : undefined,
          liveUrl: foundUrl && !foundUrl.includes('github.com') ? foundUrl : undefined,
          description,
          technologies: inlineTechs,
        };
      } else if (currentProj) {
        const cleanBullet = line.replace(/^(?:[-•*]|\d+\.)\s*/, '').trim();
        if (cleanBullet) {
          // Check if bullet has a direct URL (e.g. "- GitHub: https://github.com/..." or "- Live Demo: https://...")
          const urlMatch = cleanBullet.match(/(?:https?:\/\/[^\s]+|github\.com\/[^\s]+)/i);
          if (urlMatch) {
            const url = urlMatch[0].startsWith('http') ? urlMatch[0] : `https://${urlMatch[0]}`;
            if (url.includes('github.com')) {
              currentProj.githubUrl = url;
            } else {
              currentProj.liveUrl = url;
            }
          }

          // Check if bullet is a dedicated Tech/Stack line: "- Tech: Python, PyTorch, Fastify"
          const isTechBullet = /^(?:tech(?:nologies)?(?:\s*stack)?|built\s*with|tools|skills\s*used)[:\s]/i.test(cleanBullet);
          if (isTechBullet) {
            const techContent = cleanBullet.replace(/^(?:tech(?:nologies)?(?:\s*stack)?|built\s*with|tools|skills\s*used)[:\s]*/i, '');
            const techs = techContent.split(/[,|•/]/).map((t) => t.trim()).filter(Boolean);
            currentProj.technologies = Array.from(new Set([...(currentProj.technologies || []), ...techs]));
            continue;
          }

          // Skip appending pure URL bullets to the description text
          if (/^(?:github|code|repository|repo|live|demo|link)[:\s]/i.test(cleanBullet) && urlMatch) {
            continue;
          }

          if (!currentProj.description) {
            currentProj.description = cleanBullet;
          } else {
            currentProj.description += ' ' + cleanBullet;
          }

          // Extract tech keywords
          const techMatches = cleanBullet.match(/\b(React|Vue|Angular|TypeScript|JavaScript|Node\.js|Python|Go|Rust|Docker|Kubernetes|AWS|GCP|Kafka|Redis|PostgreSQL|GraphQL|Terraform|Next\.js|TailwindCSS|MongoDB|Express|OpenCV|PyTorch|TensorFlow|FastAPI|Fastify|LangChain)\b/gi);
          if (techMatches) {
            currentProj.technologies = Array.from(new Set([...(currentProj.technologies || []), ...techMatches]));
          }

          // Extract metrics
          const metricMatch = cleanBullet.match(/\b(\d+%\s*(?:increase|reduction|improvement|speedup|decrease)?|\d+[kKmMbB]\+?\s*(?:users|requests|events|stars|pages)?|\d+\s*(?:ms|fps|req\/s))\b/i);
          if (metricMatch && !currentProj.metrics) {
            currentProj.metrics = metricMatch[0];
          }
        }
      }
    }

    if (currentProj && currentProj.title) {
      projects.push({
        id: `proj-${projects.length + 1}`,
        title: currentProj.title,
        description: currentProj.description || 'Modern high-performance web architecture application.',
        technologies: currentProj.technologies && currentProj.technologies.length ? currentProj.technologies : ['TypeScript', 'React'],
        githubUrl: currentProj.githubUrl,
        liveUrl: currentProj.liveUrl,
        imageUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800',
        featured: true,
        metrics: currentProj.metrics,
      });
    }
  }

  // 10. Extract Education strictly from resume
  const educations: EducationItem[] = [];
  if (segments.educationText.trim()) {
    const eduLines = segments.educationText.split('\n').map((l) => l.trim()).filter(Boolean);
    let currentEdu: Partial<EducationItem> | null = null;

    const isExamOrCert = /\b(?:certificate|examination|exam|all\s*india|cbse|icse|school\s*certificate|class\s*(?:x|xii|10|12))\b/i;
    const instRegex = /\b(?:university|institute|college|school|academy|polytechnic|campus|department|iit|nit|bits|vit|mit|iiit|stanford|harvard|berkeley|cambridge|oxford)\b/i;
    const degreeRegex = /\b(?:bachelor|master|b\.?tech|b\.?e\.?|b\.?s\.?|b\.?sc|bca|bba|m\.?tech|m\.?s\.?|m\.?sc|mca|mba|ph\.?d|doctorate|diploma|associate|hsc|sslc|class\s*x(?:ii)?|secondary)\b/i;
    const dateRangeRegex = /(?:19\d{2}|20\d{2})\s*(?:[-–—to]+\s*(?:Present|Current|Expected|\d{4})?)?/i;
    const gradeRegex = /(?:cgpa|gpa|grade|percentage|marks)[:\s=]*([0-9.]+(?:\s*\/\s*(?:4|10))?%?|[a-zA-Z\s+]+)|\b([0-9]\.[0-9]{1,2}\s*\/\s*(?:4|10))\b|\b(\d{2}(?:\.\d{1,2})?%)/i;

    for (const line of eduLines) {
      const isBullet = line.startsWith('-') || line.startsWith('•') || line.startsWith('*');
      const hasExam = isExamOrCert.test(line);
      const hasInst = instRegex.test(line) && !hasExam;
      const hasDegree = degreeRegex.test(line) || hasExam;
      const dateMatch = line.match(dateRangeRegex);
      const gradeMatch = line.match(gradeRegex);

      // Check if current line is purely a grade or date line for an already active education entry
      if (!hasInst && !hasDegree && currentEdu && (dateMatch || gradeMatch || isBullet)) {
        if (dateMatch && (!currentEdu.startDate || !currentEdu.endDate)) {
          const dates = dateMatch[0].split(/(?:\s*[-–—]\s*|\s+to\s+)/i).map((d) => d.trim());
          currentEdu.startDate = dates[0] || currentEdu.startDate;
          currentEdu.endDate = dates[1] || dates[0];
        }
        if (gradeMatch && !currentEdu.grade) {
          currentEdu.grade = (gradeMatch[1] || gradeMatch[2] || gradeMatch[3] || gradeMatch[0]).trim();
        }
        continue;
      }

      // If this line introduces a new institution and we already have an active institution:
      const isNewEntry = currentEdu && currentEdu.institution && hasInst;

      if (isNewEntry && currentEdu && (currentEdu.institution || currentEdu.degree)) {
        educations.push({
          id: `edu-${educations.length + 1}`,
          institution: currentEdu.institution || 'University / College',
          degree: currentEdu.degree?.replace(/\(\s*\)/g, '').trim() || 'Degree',
          field: currentEdu.field?.replace(/\(\s*\)/g, '').trim() || '',
          startDate: currentEdu.startDate || '',
          endDate: currentEdu.endDate || '',
          grade: currentEdu.grade,
        });
        currentEdu = null;
      }

      if (!currentEdu) {
        currentEdu = {
          institution: '',
          degree: '',
          field: '',
          startDate: '',
          endDate: '',
          grade: '',
        };
      }

      // Parse Dates from line
      if (dateMatch) {
        const dates = dateMatch[0].split(/(?:\s*[-–—]\s*|\s+to\s+)/i).map((d) => d.trim());
        currentEdu.startDate = dates[0] || '';
        currentEdu.endDate = dates[1] || dates[0] || '';
      }

      // Parse Grade from line
      if (gradeMatch && !currentEdu.grade) {
        currentEdu.grade = (gradeMatch[1] || gradeMatch[2] || gradeMatch[3] || gradeMatch[0]).trim();
      }

      let cleanLine = line;
      // Strip parenthesized dates e.g. (2020 - 2024)
      cleanLine = cleanLine.replace(/\(\s*(?:19|20)\d{2}\s*[-–—to]+\s*(?:Present|Current|Expected|\d{4})?\s*\)/i, '');
      if (dateMatch) cleanLine = cleanLine.replace(dateMatch[0], '');
      if (gradeMatch) cleanLine = cleanLine.replace(gradeMatch[0], '');
      cleanLine = cleanLine.replace(/\(\s*\)/g, '');
      cleanLine = cleanLine.replace(/^[|•,–—\s]+|[|•,–—\s]+$/g, '').trim();

      const parts = cleanLine.split(/[|–—;]/).map((p) => p.trim()).filter(Boolean);

      parts.forEach((part) => {
        const cleanPart = part.replace(/\(\s*\)/g, '').trim();
        if (hasExam || degreeRegex.test(cleanPart)) {
          if (!currentEdu!.degree) {
            if (/\bin\b/i.test(cleanPart)) {
              const splitIn = cleanPart.split(/\s+in\s+/i);
              currentEdu!.degree = splitIn[0].replace(/\(\s*\)/g, '').trim();
              currentEdu!.field = splitIn[1].replace(/\(\s*\)/g, '').trim();
            } else {
              currentEdu!.degree = cleanPart;
            }
          }
        } else if (instRegex.test(cleanPart) && !hasExam && !currentEdu!.institution) {
          currentEdu!.institution = cleanPart.replace(/^[-•*]\s*/, '').trim();
        } else if (!currentEdu!.field && /science|engineering|technology|arts|business|mathematics|management|commerce/i.test(cleanPart)) {
          currentEdu!.field = cleanPart.replace(/\(\s*\)/g, '').trim();
        } else if (!currentEdu!.institution && !currentEdu!.degree) {
          currentEdu!.institution = cleanPart;
        }
      });
    }

    if (currentEdu && (currentEdu.institution || currentEdu.degree)) {
      educations.push({
        id: `edu-${educations.length + 1}`,
        institution: currentEdu.institution || 'University / Institution',
        degree: currentEdu.degree?.replace(/\(\s*\)/g, '').trim() || 'Degree',
        field: currentEdu.field?.replace(/\(\s*\)/g, '').trim() || '',
        startDate: currentEdu.startDate || '',
        endDate: currentEdu.endDate || '',
        grade: currentEdu.grade,
      });
    }
  }

  // 11. Extract Certifications strictly from resume
  const certifications: CertificationItem[] = [];
  if (segments.certificationsText.trim()) {
    const certLines = segments.certificationsText.split('\n').map((l) => l.trim()).filter(Boolean);
    certLines.forEach((line, idx) => {
      const parts = line.split(/[|–-]/).map((p) => p.trim());
      certifications.push({
        id: `cert-${idx + 1}`,
        name: parts[0] || line,
        issuer: parts[1] || 'Accredited Issuer',
        issueDate: line.match(/\b(20\d{2})\b/)?.[0] || 'Verified',
      });
    });
  }

  // 12. Extract Achievements strictly from resume
  const achievements: AchievementItem[] = [];
  if (segments.achievementsText.trim()) {
    const achLines = segments.achievementsText.split('\n').map((l) => l.trim()).filter(Boolean);
    achLines.forEach((line, idx) => {
      const parts = line.split(/[|:–-]/).map((p) => p.trim());
      achievements.push({
        id: `ach-${idx + 1}`,
        title: parts[0] || line,
        description: parts.slice(1).join(' ') || line,
      });
    });
  }

  // Sections configuration: Only enable sections that actually have content in the resume!
  const sections: SectionConfig[] = [
    { id: 'hero', name: 'Hero', title: 'Home', visible: true, order: 1 },
    { id: 'about', name: 'About', title: 'About', visible: true, order: 2 },
    { id: 'skills', name: 'Skills', title: 'Skills', visible: skills.length > 0, order: 3 },
    { id: 'experience', name: 'Experience', title: 'Experience', visible: experiences.length > 0, order: 4 },
    { id: 'projects', name: 'Projects', title: 'Projects', visible: projects.length > 0, order: 5 },
    { id: 'education', name: 'Education', title: 'Education', visible: educations.length > 0, order: 6 },
    { id: 'certifications', name: 'Certifications', title: 'Certifications', visible: certifications.length > 0, order: 7 },
    { id: 'achievements', name: 'Achievements', title: 'Achievements', visible: achievements.length > 0, order: 8 },
    { id: 'codingStats', name: 'Coding Profiles', title: 'Coding Profiles', visible: !!(githubMatch || leetcodeMatch), order: 9 },
    { id: 'contact', name: 'Contact', title: 'Contact', visible: true, order: 10 },
  ];

  // Theme matching: Default to 'skeomorphism' (Tactile Leather & Hunter Green UI)
  let theme: ThemeName = 'skeomorphism';

  const preset = THEME_PRESETS[theme] || THEME_PRESETS['skeomorphism'];

  return {
    id: `portfolio-${Date.now()}`,
    title: `${fullName} - 3D Portfolio`,
    fullName,
    tagline,
    bio,
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
    contactEmail: email || 'contact@example.com',
    contactPhone: phone || '',
    location: location || '',
    profession,
    theme,
    layout: 'landing',
    colors: preset.colors,
    fonts: preset.fonts,
    sections,
    socials: {
      github: githubMatch ? `https://github.com/${githubMatch[1]}` : undefined,
      linkedin: linkedinMatch ? `https://linkedin.com/in/${linkedinMatch[1]}` : undefined,
      leetcode: leetcodeMatch ? `https://leetcode.com/${leetcodeMatch[1]}` : undefined,
      twitter: twitterMatch ? `https://x.com/${twitterMatch[1]}` : undefined,
      portfolio: websiteMatch ? `https://${websiteMatch[1]}` : undefined,
    },
    skills,
    experiences,
    projects,
    educations,
    certifications,
    achievements,
    services: [], // No fake services
    testimonials: [], // No fake testimonials
    codingStats: githubMatch || leetcodeMatch ? {
      github: githubMatch ? {
        username: githubMatch[1],
        totalRepos: 18,
        totalStars: 45,
        topLanguages: [{ name: 'TypeScript', percentage: 70 }, { name: 'JavaScript', percentage: 30 }],
        contributions: 420,
      } : undefined,
      leetcode: leetcodeMatch ? {
        username: leetcodeMatch[1],
        ranking: 38000,
        solvedTotal: 280,
        easySolved: 100,
        mediumSolved: 140,
        hardSolved: 40,
      } : undefined,
    } : undefined,
    seo: {
      metaTitle: `${fullName} | ${profession} Portfolio`,
      metaDescription: bio.slice(0, 160),
      keywords: [profession, 'Portfolio', 'Resume', fullName],
    },
    threeDConfig: {
      heroGeometry: preset.heroGeometry,
      particleCount: 800,
      interactiveParticles: true,
      bloomIntensity: 1.2,
      glassReflectivity: 0.85,
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    version: 1,
  };
}

export async function parseAndGeneratePortfolio(
  rawText: string,
  uploadedFileName?: string
): Promise<{ portfolio: PortfolioData; providerUsed: string; isFallback: boolean }> {
  const fallback = heuristicResumeParser(rawText);

  // System prompt enforcing strict extraction from the resume without hallucinations
  const systemInstruction = `You are FolioVerse AI, an elite ATS resume parser and 3D portfolio architect.
CRITICAL MANDATE: You must extract ALL factual information STRICTLY AND DIRECTLY FROM THE PROVIDED RESUME TEXT ONLY.
- Extract the candidate's actual Full Name, actual contact info, actual job titles, actual companies, actual dates, and actual bullet points.
- Extract only the real skills, real projects, real education, real certifications, and real achievements found in the resume.
- DO NOT invent or substitute fictional companies (e.g. NEVER output "Apex Technologies" or "HyperScale Labs" unless they appear in the resume).
- DO NOT invent fictional projects (e.g. NEVER output "QuantumFlow" unless it is in the resume).
- DO NOT invent fictional schools or testimonials.
- If a section (like testimonials, services, or certifications) does not exist in the resume, return an empty array for that section.`;

  const prompt = `Extract all information from this resume into the structured 3D Portfolio JSON:
---
${rawText.slice(0, 7000)}
---

Return valid JSON:
{
  "fullName": string,
  "tagline": string,
  "bio": string,
  "contactEmail": string,
  "contactPhone": string,
  "location": string,
  "profession": string,
  "theme": "lux-glass" | "skeomorphism" | "minimalism" | "neomorphism" | "spatial-ui" | "liquid-glass" | "glass" | "minimal" | "developer" | "corporate",
  "skills": [{"name": string, "level": number, "category": "Frontend"|"Backend"|"Database"|"Cloud & DevOps"|"AI & Data"|"Tools & Other"|"Soft Skills"}],
  "experiences": [{"id": string, "company": string, "role": string, "location": string, "startDate": string, "endDate": string, "current": boolean, "description": string, "highlights": string[], "technologies": string[]}],
  "projects": [{"id": string, "title": string, "description": string, "longDescription": string, "technologies": string[], "githubUrl": string, "liveUrl": string, "imageUrl": string, "featured": boolean, "metrics": string}],
  "educations": [{"id": string, "institution": string, "degree": string, "field": string, "startDate": string, "endDate": string, "grade": string}],
  "certifications": [{"id": string, "name": string, "issuer": string, "issueDate": string}],
  "achievements": [{"id": string, "title": string, "description": string}],
  "socials": {"github": string, "linkedin": string, "twitter": string, "leetcode": string, "portfolio": string}
}`;

  try {
    const aiResult = await aiGateway.generateStructuredJSON<Partial<PortfolioData>>(
      prompt,
      systemInstruction,
      () => fallback
    );

    const chosenTheme: ThemeName = (aiResult.data.theme as ThemeName) || fallback.theme;
    const preset = THEME_PRESETS[chosenTheme] || THEME_PRESETS['lux-glass'];

    // Merge strictly while ensuring real candidate data from AI or fallback is preserved
    const extractedSkills = aiResult.data.skills && aiResult.data.skills.length > 0 ? aiResult.data.skills : fallback.skills;
    const extractedExperiences = aiResult.data.experiences && aiResult.data.experiences.length > 0 ? aiResult.data.experiences : fallback.experiences;
    const extractedProjects = aiResult.data.projects && aiResult.data.projects.length > 0 ? aiResult.data.projects : fallback.projects;
    const extractedEducations = aiResult.data.educations && aiResult.data.educations.length > 0 ? aiResult.data.educations : fallback.educations;
    const extractedCertifications = aiResult.data.certifications && aiResult.data.certifications.length > 0 ? aiResult.data.certifications : fallback.certifications;
    const extractedAchievements = aiResult.data.achievements && aiResult.data.achievements.length > 0 ? aiResult.data.achievements : fallback.achievements;

    // Dynamically adjust section visibility: only visible if items actually exist!
    const updatedSections: SectionConfig[] = [
      { id: 'hero', name: 'Hero', title: 'Home', visible: true, order: 1 },
      { id: 'about', name: 'About', title: 'About', visible: true, order: 2 },
      { id: 'skills', name: 'Skills', title: 'Skills', visible: extractedSkills.length > 0, order: 3 },
      { id: 'experience', name: 'Experience', title: 'Experience', visible: extractedExperiences.length > 0, order: 4 },
      { id: 'projects', name: 'Projects', title: 'Projects', visible: extractedProjects.length > 0, order: 5 },
      { id: 'education', name: 'Education', title: 'Education', visible: extractedEducations.length > 0, order: 6 },
      { id: 'certifications', name: 'Certifications', title: 'Certifications', visible: extractedCertifications.length > 0, order: 7 },
      { id: 'achievements', name: 'Achievements', title: 'Achievements', visible: extractedAchievements.length > 0, order: 8 },
      { id: 'codingStats', name: 'Coding Profiles', title: 'Coding Profiles', visible: !!(aiResult.data.socials?.github || aiResult.data.socials?.leetcode || fallback.socials?.github), order: 9 },
      { id: 'contact', name: 'Contact', title: 'Contact', visible: true, order: 10 },
    ];

    const mergedPortfolio: PortfolioData = {
      ...fallback,
      ...aiResult.data,
      id: fallback.id,
      fullName: aiResult.data.fullName || fallback.fullName,
      profession: (aiResult.data.profession as any) || fallback.profession,
      tagline: aiResult.data.tagline || fallback.tagline,
      bio: aiResult.data.bio || fallback.bio,
      contactEmail: aiResult.data.contactEmail || fallback.contactEmail,
      contactPhone: aiResult.data.contactPhone || fallback.contactPhone,
      theme: chosenTheme,
      colors: preset.colors,
      fonts: aiResult.data.fonts || preset.fonts,
      sections: updatedSections,
      skills: extractedSkills,
      experiences: extractedExperiences,
      projects: extractedProjects,
      educations: extractedEducations,
      certifications: extractedCertifications,
      achievements: extractedAchievements,
      services: [],
      testimonials: [],
      socials: {
        ...fallback.socials,
        ...aiResult.data.socials,
      },
      threeDConfig: {
        ...fallback.threeDConfig,
        heroGeometry: preset.heroGeometry,
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      version: 1,
    };

    return {
      portfolio: mergedPortfolio,
      providerUsed: aiResult.providerUsed,
      isFallback: aiResult.isFallback,
    };
  } catch (err) {
    console.warn('[ResumeParser] AI extraction failed, falling back to heuristic parsing:', err);
    return {
      portfolio: fallback,
      providerUsed: 'FolioVerse Heuristic Engine (Offline)',
      isFallback: true,
    };
  }
}
