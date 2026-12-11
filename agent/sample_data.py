from schemas import Experience, ResumeProfile

JOB_DESCRIPTION = """
Full Stack Developer at Acme Corp.
Required: JavaScript, React, REST APIs, Kubernetes.
Nice to have: Docker, AWS, Rust.
"""

RESUME = ResumeProfile(
    name="Jane Doe",
    skills=["Node.js", "MongoDB", "LangGraph", "REST APIs", "Git", "Docker", "AWS"],
    experience=[
        Experience(
            title="Frontend Developer",
            company="Tech Solutions",
            duration="Jan 2020 - July 2022",
            highlights=[
                "Developed and maintained web applications using React and Node.js",
                "Implemented REST APIs and integrated with MongoDB databases",
            ],
        ),
        Experience(
            title="Backend Engineer",
            company="Innovative Apps",
            duration="Aug 2022 - Sept 2024",
            highlights=[
                "Designed and implemented scalable backend systems using Node.js and MongoDB",
                "Led a team of junior developers and conducted code reviews",
            ],
        ),
    ],
    projects=["E-commerce Platform", "Real-time Chat Application"],
    education=["BSc Computer Science, University of Technology (2016 - 2020)"],
)