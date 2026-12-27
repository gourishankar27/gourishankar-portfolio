# Route inventory

| URL | Contract |
| --- | --- |
| / | G Shankar identity, portrait, three highlights and professional links. Retains #featured-projects-title and #resume-pathways-title. |
| /about | #bio, #engineering-journey, #ai-engineering, #robotics, #research, #engineering-philosophy, #resume, #contact. ?resume=ai or ?resume=robotics before #resume. Missing or invalid values select AI. |
| /education-skills | Two degree records and nine skill groups. Eight links open project #demo anchors. |
| /experience | Three role IDs from src/data/experience.ts, technologies and related work. |
| /projects | Search q, exact original category values and Robotics, AI and Research group labels. Comma-separated and repeated tags use OR. featured accepts 1, true and yes. tech selects a technology. Direct reloads render the filtered HTML. |
| /projects/[id] | Eight canonical IDs listed in PROJECT_DEMONSTRATIONS.md. Preserves every original section ID including #results, #navigation and #controllability. Adds #demo and #case-study. |
| /achievements | Two competitions, IEEE recognition, technical certifications. |
| /publications | Conference abstract, BibTeX, current research, project reports and approved articles. |
| /articles/[slug] | Only reviewed public articles. Empty approved snapshot at handoff. |
| /feed.xml, /sitemap.xml, /robots.txt | Static discovery endpoints. No invented project publication dates or query variants. |
| /api/og?title=Projects | Dynamic 1200 × 630 PNG, supports subtitle. |
| /resume.pdf, /resume_oold.pdf | Permanent 308 to /about#resume. |
| /contact | Temporary 307 to /about#contact. |
| /resumes/Gourishankar_Bansode_AI_Resume.pdf, /resumes/Gourishankar_Bansode_Robotics_Resume.pdf | Existing download filenames and byte identity. The alternate Gourishankar_Resume_AI_ML.pdf and Gourishankar_Resume_Robotics.pdf files are preserved. |
| /projects/[id]/final-report.pdf | Existing star, drone, goalie and forecasting reports. Star and goalie also retain presentation-slides.pdf. |

Unknown projects and unpublished articles return 404. Keep the apex canonical in src/lib/seo.ts until the production host choice is reviewed. The user-facing www address and DNS were left untouched.
