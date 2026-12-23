# Build Orbeez — AI-Powered Learning Dashboard

Act as a senior full-stack engineer, UI/UX designer, and software architect. Build a production-quality web application called **Orbeez**, an AI-powered personal learning management platform.

The application should help users organize courses, track learning progress, generate learning objectives, create AI-powered quizzes, practice coding, review concepts through spaced repetition, and monitor skill development.

The result should be a polished, responsive, functional web dashboard — not just a landing page or static prototype.

---

# 1. Technology Stack

Use the following technologies:

### Frontend
- React
- TypeScript
- Vite
- Tailwind CSS
- shadcn/ui
- Lucide React icons
- Recharts for analytics and visualizations
- React Router for navigation
- TanStack Query for server state
- React Hook Form + Zod for forms and validation

### Backend
Use Supabase as the primary backend:
- Supabase Authentication
- PostgreSQL database
- Supabase Storage for uploaded learning materials
- Supabase Edge Functions for secure server-side AI operations
- Row Level Security (RLS) for all user-owned data

### AI Integration
Create a provider-independent AI service architecture that can support:
- OpenAI
- Anthropic Claude
- Google Gemini

AI API keys must never be exposed in frontend code. All AI requests must go through Supabase Edge Functions or another secure server-side layer.

Keep AI provider configuration flexible so I can configure API keys later.

---

# 2. Branding and Design System

Application name: **Orbeez**

Design direction: Premium, minimal, modern productivity SaaS.

Use a **Matcha and Cream** color palette throughout the application.

### Color palette

Matcha:
- Primary Matcha: `#879B72`
- Dark Matcha: `#6F845D`
- Deep Matcha: `#526747`
- Soft Matcha: `#E4EBD9`
- Pale Matcha: `#F0F3E9`

Cream:
- Primary Cream: `#F8F5EC`
- Warm Cream: `#F2EDE0`
- Dark Cream: `#E9E2D2`

Supporting colors:
- Primary Text: `#30382D`
- Secondary Text: `#74786C`
- Muted Text: `#A2A497`
- Subtle Accent: `#B6A477`
- Warning: `#D6A76A`
- Error: `#C87870`

### UI guidelines

- Use cream as the primary page background.
- Use matcha green for primary buttons, active navigation, and important actions.
- Use soft matcha for cards, badges, and highlighted sections.
- Use rounded cards with subtle borders and soft shadows.
- Maintain generous whitespace.
- Use clean typography with clear visual hierarchy.
- Keep the interface calm, focused, and easy to navigate.
- Avoid excessive gradients, excessive animations, and overly saturated colors.
- Use consistent spacing, border radii, and component styles.
- Include responsive layouts for desktop, tablet, and mobile.
- Support light mode initially, with architecture that allows dark mode later.

The overall visual quality should feel comparable to modern products like Linear, Notion, and Readwise, while retaining the unique matcha-and-cream identity.

---

# 3. Application Layout

Build a responsive dashboard with a collapsible sidebar.

### Sidebar navigation

Organize the application into these sections:

**Overview**
- Dashboard

**Learning**
- My Courses
- Learning Paths
- Learning Objectives
- AI Quiz Generator
- Spaced Repetition
- Coding Challenges

**Development**
- My Skills
- AI Learning Assistant
- Analytics

**System**
- Settings

The sidebar should:
- Display the Orbeez logo and application name.
- Highlight the active navigation item.
- Support collapsing and expanding.
- Use Lucide icons.
- Work properly on mobile through a drawer or slide-out navigation.

### Top navigation

Include:
- Search
- Notification icon
- Learning streak indicator
- User profile avatar
- User dropdown menu

---

# 4. Core Features and Modules

## A. Dashboard

Create a personalized learning overview.

Display summary cards for:
- Active Courses
- Completed Courses
- Total Learning Hours
- Current Learning Streak
- Skills in Progress
- Review Items Due

Include these dashboard sections:

**Continue Learning**
- Display recently accessed courses.
- Show course progress.
- Include a Continue Learning button.

**Daily Learning Objectives**
- Display objectives scheduled for the day.
- Allow users to mark objectives as completed.
- Show daily completion progress.

**Learning Activity**
- Weekly learning activity chart.
- Display hours spent learning.
- Display completed objectives.

**Skill Overview**
- Show current skills and proficiency levels.
- Display progress indicators.

**Upcoming Reviews**
- Show concepts due for spaced repetition.
- Provide a Start Review button.

**Recommended Next Steps**
- Recommend courses, objectives, and reviews based on the user's learning activity.

All dashboard metrics must come from actual database records. Do not hardcode fake statistics.

For development, provide realistic seed data that can be clearly distinguished from real user data.

## B. Course Management

Build a complete course management system.

Users should be able to:
- Create a course.
- Edit course details.
- Delete a course.
- Archive a course.
- Track course progress.
- Mark courses as active, completed, or paused.

Course properties:
- Course title
- Description
- Provider
- Instructor
- Course URL
- Category
- Difficulty level
- Estimated duration
- Actual time spent
- Start date
- Target completion date
- Status
- Thumbnail or cover image

Each course should have its own detailed page.

Inside a course page, include:
- Course overview
- Curriculum or modules
- Lessons
- Progress tracking
- Personal notes
- Learning resources
- Related learning objectives
- Related quizzes

Allow users to manually add modules and lessons.

Allow users to paste course descriptions or curriculum text to help AI generate structured course modules.

Support uploading learning materials through Supabase Storage.

Do not implement unofficial scraping of paid learning platforms. Users should provide their own course information, text, files, or authorized links.

## C. AI Learning Objectives Generator

Create an AI-powered feature that converts learning materials into structured learning objectives.

Users can provide:
- Course descriptions
- Curriculum text
- Lesson notes
- Uploaded PDF or text files
- Specific topics they want to study

The AI should generate:
- Learning objectives
- Prerequisites
- Expected learning outcomes
- Difficulty levels
- Related concepts
- Practical exercises
- Assessment criteria

Example:

Input:
"Learn Docker and containerization."

Generated objectives:
1. Understand containerization concepts.
2. Explain the difference between containers and virtual machines.
3. Create and manage Docker images.
4. Build Dockerfiles for real-world applications.
5. Configure Docker networking and volumes.
6. Use Docker Compose to manage multi-container applications.

Allow users to:
- Edit generated objectives.
- Approve objectives.
- Mark objectives as completed.
- Assign priority levels.
- Set target completion dates.
- Link objectives to courses.
- Track objective completion.

Include an objective detail page with notes and progress history.

## D. AI Quiz Generator

Build an AI-powered quiz generation system.

Users should be able to generate quizzes based on:
- Courses
- Lessons
- Learning objectives
- Uploaded documents
- Personal notes
- Custom topics

Support the following question types:
- Multiple choice
- True or false
- Short answer
- Scenario-based questions
- Technical questions

Quiz configuration:
- Quiz title
- Topic
- Difficulty level
- Number of questions
- Question types
- Time limit (optional)

Quiz experience:
- Clean, distraction-free interface.
- One question at a time.
- Question navigation.
- Answer selection or text input.
- Progress indicator.
- Submit quiz functionality.

After submission, display:
- Final score
- Correct and incorrect answers
- Explanations for each answer
- Areas that need improvement
- Recommended topics to review

Save quiz attempts and scores in Supabase.

Allow users to revisit previous quiz attempts and track their performance over time.

## E. Spaced Repetition System

Implement a spaced repetition learning module.

Users should be able to create flashcards manually or generate them using AI.

Each flashcard should contain:
- Front: Question or concept
- Back: Answer or explanation
- Related course
- Related learning objective
- Difficulty
- Tags

Implement a spaced repetition scheduling algorithm such as SM-2 initially.

The review experience should:
1. Display the flashcard question.
2. Allow the user to reveal the answer.
3. Ask the user to rate their recall:
   - Again
   - Hard
   - Good
   - Easy
4. Update the next review date based on the rating.

Display:
- Cards due today
- Upcoming reviews
- Total cards
- Review streak
- Retention statistics

Keep the scheduling logic modular so it can be replaced with FSRS in the future.

## F. Coding Challenges

Create a coding practice module for technical learning.

Users should be able to:
- Create coding challenges.
- Browse challenges.
- Track completed challenges.
- Save solutions.
- Add personal notes.

Challenge properties:
- Title
- Description
- Programming language
- Difficulty
- Topic
- Starter code
- Expected solution or test cases
- Related skill
- Related learning objective

Include categories such as:
- JavaScript
- Python
- Java
- SQL
- Linux
- Bash
- Docker
- Kubernetes
- Terraform
- DevOps
- Cloud Computing

For the initial implementation, prioritize challenge management and a code editor experience.

Do not execute arbitrary user-submitted code directly on the application server. If code execution is added later, use a properly isolated sandbox service.

## G. My Skills

Build a skill tracking system.

Users should be able to create and manage technical and non-technical skills.

Example skills:
- Linux
- Docker
- Kubernetes
- AWS
- Azure
- Terraform
- Ansible
- CI/CD
- Python
- JavaScript
- Networking
- System Design
- AI Engineering
- Prompt Engineering

Each skill should include:
- Skill name
- Category
- Current proficiency
- Target proficiency
- Description
- Related courses
- Related learning objectives
- Last practiced date

Use a proficiency scale:
1. Beginner
2. Basic
3. Intermediate
4. Advanced
5. Expert

Display skill progress using progress bars, charts, and skill cards.

Allow users to update proficiency manually.

AI may suggest proficiency changes based on completed objectives and quiz performance, but must not silently modify a user's proficiency.

## H. AI Learning Assistant

Build an AI assistant specifically designed to help users learn.

Give the assistant multiple modes:

**Tutor Mode**
- Explain difficult concepts.
- Provide examples.
- Break down complex topics into simpler explanations.

**Examiner Mode**
- Ask questions about a selected topic.
- Test the user's understanding.
- Provide feedback.

**Code Reviewer Mode**
- Review user-submitted code.
- Identify bugs and potential improvements.
- Explain better approaches.

**Learning Mentor Mode**
- Recommend what to study next.
- Identify knowledge gaps.
- Suggest learning paths.

**Project Coach Mode**
- Help users build practical projects.
- Break projects into milestones.
- Recommend tools and technologies.
- Track project progress.

The assistant should support context selection:
- Entire learning profile
- Specific course
- Specific lesson
- Specific objective
- Specific skill

Store conversation history in Supabase.

Make the AI assistant interface feel like a modern chat application.

Include suggested prompts and conversation starters.

AI responses must be generated securely through Supabase Edge Functions.

## I. Learning Paths

Allow users to organize multiple courses and objectives into structured learning paths.

Example:

**DevOps Engineer Learning Path**
1. Linux Fundamentals
2. Networking Fundamentals
3. Git and Version Control
4. Docker
5. Kubernetes
6. CI/CD Pipelines
7. Terraform
8. Cloud Infrastructure
9. Monitoring and Observability
10. DevSecOps

Each learning path should include:
- Name
- Description
- Target completion date
- Associated skills
- Ordered learning milestones
- Associated courses
- Completion percentage

Users should be able to reorder milestones and mark them complete.

## J. Analytics

Create a learning analytics dashboard.

Display:
- Total learning hours
- Weekly and monthly learning activity
- Course completion rate
- Quiz performance
- Objective completion rate
- Skill proficiency progression
- Spaced repetition retention
- Learning streak history

Use Recharts for visualizations.

Allow users to filter analytics by:
- Last 7 days
- Last 30 days
- Last 90 days
- All time

Analytics must use real user data and handle empty states gracefully.

## K. Settings

Create a settings page with:

**Profile**
- Full name
- Email
- Avatar

**Preferences**
- Daily learning goal
- Preferred study duration
- Time zone
- Notification preferences

**AI Configuration**
- Selected AI provider
- Model preference
- AI behavior preferences

Never expose API keys in frontend-visible settings. AI provider credentials must be stored securely on the server side.

**Account**
- Sign out
- Account management

---

# 5. Supabase Database Architecture

Design a normalized PostgreSQL schema.

Create SQL migration files for the following tables:

- profiles
- courses
- course_modules
- lessons
- learning_objectives
- learning_paths
- learning_path_milestones
- skills
- user_skills
- quizzes
- quiz_questions
- quiz_attempts
- quiz_answers
- flashcards
- flashcard_reviews
- coding_challenges
- coding_submissions
- ai_conversations
- ai_messages
- learning_sessions
- user_preferences
- notifications

Use UUID primary keys.

Include:
- created_at
- updated_at
- user_id where appropriate
- Foreign key relationships
- Indexes for frequently queried columns
- Appropriate constraints
- Cascading behavior where appropriate

Use Supabase Auth as the identity provider.

Create Row Level Security policies to ensure users can only access their own records.

Never rely on frontend filtering alone for data isolation.

Create database functions or triggers where useful, such as automatically creating a profile after signup and updating timestamps.

Include appropriate database indexes and avoid unnecessary duplication.

---

# 6. Authentication

Implement Supabase Authentication.

Include:
- Sign up
- Sign in
- Sign out
- Forgot password
- Reset password
- Protected routes
- Session persistence

Build polished authentication pages consistent with the Orbeez design system.

Users who are not authenticated should not be able to access protected dashboard routes.

---

# 7. User Experience Requirements

The application must feel like a complete SaaS product.

Implement:
- Loading skeletons
- Empty states
- Error states
- Success notifications
- Confirmation dialogs for destructive actions
- Form validation
- Responsive layouts
- Accessible buttons and inputs
- Consistent navigation
- Search and filtering where appropriate
- Pagination where appropriate

Avoid:
- Placeholder buttons that do nothing.
- Fake charts and hardcoded dashboard metrics.
- Repeated generic cards.
- Excessive modals.
- Unnecessary animations.
- UI elements that look interactive but have no functionality.

Every implemented feature should have a working interaction and appropriate database integration.

If an external API or credential is unavailable, provide a clear setup requirement and a graceful unavailable state rather than pretending the feature works.

---

# 8. Code Architecture

Use a clean, modular project structure.

Suggested structure:

```text
src/
├── components/
│   ├── ui/
│   ├── layout/
│   ├── dashboard/
│   ├── courses/
│   ├── objectives/
│   ├── quizzes/
│   ├── flashcards/
│   ├── skills/
│   └── shared/
├── pages/
├── hooks/
├── services/
│   ├── supabase/
│   ├── ai/
│   └── analytics/
├── integrations/
├── contexts/
├── types/
├── schemas/
├── utils/
├── routes/
└── App.tsx

supabase/
├── migrations/
├── functions/
│   └── ai-assistant/
└── seed.sql
```

Use reusable components and maintain separation of concerns.

Use TypeScript types for database entities and application models.

Keep Supabase queries inside service or data-access modules rather than scattering database logic throughout UI components.

Use environment variables for configuration.

Create a `.env.example` file containing the required environment variable names, without real credentials.

---

# 9. Development Phases

Do not attempt to implement every feature superficially in one pass.

Build the application in phases while maintaining a working application at every stage.

**Phase 1 — Foundation**
- Project setup
- Design system
- Responsive layout
- Sidebar and top navigation
- Supabase integration
- Authentication
- Database migrations
- RLS policies

**Phase 2 — Core Learning Management**
- Dashboard
- Course management
- Course modules and lessons
- Learning objectives
- Skills tracking
- Learning paths

**Phase 3 — AI Features**
- AI service abstraction
- Secure Edge Function integration
- AI learning objectives generator
- AI quiz generator
- AI learning assistant

**Phase 4 — Learning Practice**
- Flashcards
- Spaced repetition algorithm
- Coding challenges
- Learning sessions

**Phase 5 — Analytics and Polish**
- Analytics dashboard
- Notifications
- Search and filtering
- Responsive refinements
- Error handling
- Performance improvements
- Testing

Prioritize a functional MVP before expanding advanced features.

---

# 10. Instructions for Codex

Before writing code:

1. Inspect the existing repository and understand its current structure.
2. Check whether an application already exists.
3. Preserve useful existing code and configurations.
4. Identify missing dependencies and required setup.
5. Create a concise implementation plan.

Then implement the application.

Important instructions:

- Do not just generate a design or static mockup.
- Build actual functional React pages and reusable components.
- Integrate Supabase for authentication and persistent data.
- Create the SQL migrations and RLS policies.
- Make sure navigation and forms work.
- Implement real CRUD operations.
- Implement proper loading, error, and empty states.
- Do not hardcode production data.
- Do not expose secrets or AI API keys.
- Keep the application easy to maintain and extend.
- Do not leave critical functionality as TODO comments.
- If Supabase credentials are unavailable, complete the integration code and provide clear setup instructions.
- Use sensible defaults rather than repeatedly asking me questions.

After implementation:

1. Run the TypeScript checks.
2. Run linting if configured.
3. Run the production build.
4. Fix any errors you encounter.
5. Provide a summary of implemented features.
6. Explain how to configure Supabase.
7. Explain how to configure AI providers.
8. Provide the commands to run the application locally.

**Final goal:** Deliver a polished, functional, responsive AI-powered learning dashboard called **Orbeez**, using React and Supabase, with a consistent matcha-and-cream visual identity. The architecture should be clean enough to support future features without requiring a major rewrite.