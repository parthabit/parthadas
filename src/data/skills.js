// ==============================================================
// SKILLS DATA
// Only technologies listed here are shown on the site.
// Add/remove a line to add/remove a skill — no component edits.
// "level" is optional (0-100) and only used for the progress bar;
// omit it to just show the skill as a plain tag.
// ==============================================================

export const skillCategories = [
  {
    id: "programming",
    label: "Programming",
    eyebrow: "01",
    skills: [
      { name: "Python", category: "Programming", description: "Building practical tools and data-driven applications.", icon: "python" },
      { name: "Java", category: "Programming", description: "Creating reliable object-oriented software.", icon: "java" },
      { name: "C", category: "Programming", description: "Writing efficient low-level and systems code.", icon: "c" },
      { name: "JavaScript", category: "Programming", description: "Adding interactive and dynamic product experiences.", icon: "javascript" },
    ],
  },
  {
    id: "web",
    label: "Web Development",
    eyebrow: "02",
    skills: [
      { name: "HTML", category: "Web Development", description: "Structuring accessible, semantic web experiences.", icon: "html5" },
      { name: "CSS", category: "Web Development", description: "Crafting responsive and polished interfaces.", icon: "css3" },
      { name: "JavaScript", category: "Web Development", description: "Adding interactive and dynamic product experiences.", icon: "javascript" },
      { name: "React", category: "Web Development", description: "Building component-based modern interfaces.", icon: "react" },
      { name: "Node.js", category: "Web Development", description: "Developing scalable server-side applications.", icon: "nodejs" },
    ],
  },
  {
    id: "ai-ml",
    label: "AI / ML",
    eyebrow: "03",
    skills: [
      { name: "Python", category: "AI / ML", description: "Building practical tools and data-driven applications.", icon: "python" },
      { name: "Machine Learning", cardLabel: "ML", category: "AI / ML", description: "Turning data into intelligent predictions.", icon: null },
      { name: "AI Application Development", cardLabel: "AI Apps", category: "AI / ML", description: "Shipping useful AI-powered product features.", icon: null },
    ],
  },
  {
    id: "tools",
    label: "Tools",
    eyebrow: "04",
    skills: [
      { name: "Git", category: "Tools", description: "Tracking and collaborating on code changes.", icon: "git" },
      { name: "GitHub", category: "Tools", description: "Shipping and reviewing work collaboratively.", icon: "github" },
      { name: "VS Code", category: "Tools", description: "Building and debugging in a focused workflow.", icon: "vscode" },
      { name: "Figma", category: "Tools", description: "Prototyping clear and consistent interfaces.", icon: "figma" },
      { name: "Vercel", category: "Tools", description: "Deploying fast, reliable web experiences.", icon: "vercel" },
    ],
  },
];

export const uniqueSkills = Array.from(
  skillCategories.flatMap((category) =>
    category.skills.map((skill) => ({
      ...skill,
      category: skill.category || category.label,
    })),
  ).reduce((skills, skill) => {
    if (!skills.has(skill.name)) skills.set(skill.name, skill);
    return skills;
  }, new Map()).values(),
);

export default skillCategories;
