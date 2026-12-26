// ==============================================================
// EDUCATION / EXPERIENCE / CERTIFICATIONS / ACHIEVEMENTS
// These power the timeline components. Each array is empty (or
// minimally filled) by default — add real entries only.
// The Timeline component automatically hides a track if its
// array is empty, so you never see fake/blank entries.
// ==============================================================


export const education = [
  {
    id: "btech-cse",
    title: "B.Tech in Computer Science & Engineering",
    place: "RCC Institute of Information Technology",
    period: "2023 — 2027",
    description:
      "Final-year B.Tech CSE student focused on Full-Stack Development, AI/ML, Data Structures & Algorithms, and Cloud Computing.",
  },
];

export const experience = [
  {
    id: "codealpha-full-stack-intern",
    title: "Full Stack Development Intern",
    place: "CodeAlpha",
    period: "Oct 20, 2026 — Nov 20, 2026",
    description:
      "Built Tidepool, a full-stack social media platform using Django, SQLite, and JavaScript, with registration and login, profiles, image posts, likes, comments, follow/unfollow, a Following feed, search, notifications, and instant updates through fetch() endpoints. Secured the platform with CSRF protection, server-side ownership checks, and validated image uploads (type, size, and content), and added 14 automated tests plus Docker and Render/Railway deployment configs. Built Haat Store, a full-stack e-commerce platform.",
  },
  {
    id: "collegedunia-web-dev",
    title: "Web Development Intern",
    place: "Collegedunia",
    period: "Oct 2025 — Jan 2026",
    description:
      "Worked on a live web development project, contributing to responsive frontend development using HTML and CSS. Collaborated with the team to improve website layout, usability, and gained practical exposure to real-world development workflows.",
  },
];

// Leave empty to hide the Internship section
export const internships = [];

// Add real certifications here
export const certifications = [];

// Add real achievements here
export const achievements = [];

export default {
  education,
  experience,
  internships,
  certifications,
  achievements,
};