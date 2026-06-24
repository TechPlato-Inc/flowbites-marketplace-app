import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { fileURLToPath } from 'url';
import path from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

import { Job } from '../modules/careers/job.model.js';
import { User } from '../modules/users/user.model.js';

const openPositions = [
  {
    title: 'Senior Frontend Engineer',
    department: 'Engineering',
    location: 'Remote',
    type: 'Full-time',
    description: 'Build the marketplace experience. React, TypeScript, Tailwind CSS. Help us create the best template shopping experience.',
    requirements: ['5+ years frontend development experience', 'Expert in React and TypeScript', 'Strong CSS/Tailwind skills', 'Experience with Next.js App Router', 'Understanding of web performance optimization'],
    responsibilities: ['Build and maintain marketplace UI components', 'Implement responsive designs from Figma specs', 'Optimize frontend performance and Core Web Vitals', 'Code review and mentoring junior engineers', 'Collaborate with design and product teams'],
    salaryRange: '$120,000 - $160,000',
  },
  {
    title: 'Backend Engineer',
    department: 'Engineering',
    location: 'Remote',
    type: 'Full-time',
    description: 'Scale our Node.js/Express APIs, optimize MongoDB queries, and build the infrastructure that powers Flowbites.',
    requirements: ['4+ years backend development with Node.js', 'Strong MongoDB/Mongoose experience', 'Experience with RESTful API design', 'Understanding of authentication and security', 'Familiarity with cloud services (AWS/GCP)'],
    responsibilities: ['Design and build scalable API endpoints', 'Optimize database queries and indexes', 'Implement payment and checkout flows', 'Maintain security best practices', 'Write integration and unit tests'],
    salaryRange: '$110,000 - $150,000',
  },
  {
    title: 'Product Designer',
    department: 'Design',
    location: 'Remote',
    type: 'Full-time',
    description: 'Design intuitive marketplace experiences for template creators and buyers. Figma, user research, and prototyping.',
    requirements: ['3+ years product design experience', 'Expert in Figma and prototyping tools', 'Strong portfolio of web/SaaS products', 'Experience with design systems', 'User research and testing skills'],
    responsibilities: ['Design new features end-to-end', 'Maintain and evolve the Flowbites design system', 'Conduct user research and usability testing', 'Create wireframes, prototypes, and high-fidelity mockups', 'Collaborate closely with engineering'],
    salaryRange: '$100,000 - $140,000',
  },
  {
    title: 'Template Quality Reviewer',
    department: 'Marketplace',
    location: 'Remote',
    type: 'Part-time',
    description: 'Review submitted templates for quality, performance, and design standards. Deep knowledge of Webflow, Framer, or Wix required.',
    requirements: ['2+ years experience with Webflow, Framer, or Wix', 'Strong eye for design and UX', 'Understanding of web standards and accessibility', 'Attention to detail', 'Good written communication skills'],
    responsibilities: ['Review template submissions for quality standards', 'Provide constructive feedback to creators', 'Test templates across browsers and devices', 'Flag policy violations', 'Help improve review guidelines'],
    salaryRange: '$40 - $60/hour',
  },
  {
    title: 'Creator Community Manager',
    department: 'Community',
    location: 'Remote',
    type: 'Full-time',
    description: 'Build and nurture our creator community. Run events, create resources, and help creators succeed on Flowbites.',
    requirements: ['3+ years community management experience', 'Excellent communication and writing skills', 'Experience with no-code/design communities', 'Event planning and organization skills', 'Data-driven mindset'],
    responsibilities: ['Manage and grow the Flowbites creator community', 'Organize virtual events and workshops', 'Create educational content and resources', 'Onboard new creators and provide support', 'Gather and relay community feedback to product team'],
    salaryRange: '$80,000 - $110,000',
  },
  {
    title: 'Growth Marketing Manager',
    department: 'Marketing',
    location: 'Remote',
    type: 'Full-time',
    description: 'Drive marketplace growth through SEO, content marketing, paid acquisition, and creator partnerships.',
    requirements: ['4+ years growth/digital marketing experience', 'Strong SEO and content strategy skills', 'Experience with paid acquisition (Google, Meta)', 'Data analysis and A/B testing proficiency', 'Marketplace or SaaS marketing experience preferred'],
    responsibilities: ['Develop and execute growth strategies', 'Manage SEO and organic content programs', 'Run paid acquisition campaigns', 'Build creator partnership programs', 'Track KPIs and report on growth metrics'],
    salaryRange: '$100,000 - $140,000',
  },
  {
    title: 'Customer Support Specialist',
    department: 'Support',
    location: 'Remote',
    type: 'Full-time',
    description: 'Help buyers and creators with template delivery, payments, and account issues. Be the voice of Flowbites.',
    requirements: ['2+ years customer support experience', 'Excellent written English', 'Experience with support tools (Zendesk, Intercom)', 'Technical aptitude — comfortable with web technologies', 'Patient and empathetic communication style'],
    responsibilities: ['Respond to customer inquiries via email and chat', 'Troubleshoot template delivery and payment issues', 'Escalate technical issues to engineering', 'Create and update help center articles', 'Identify patterns and suggest product improvements'],
    salaryRange: '$50,000 - $70,000',
  },
  {
    title: 'DevOps Engineer',
    department: 'Engineering',
    location: 'Remote',
    type: 'Full-time',
    description: 'Manage our cloud infrastructure, CI/CD pipelines, and monitoring. Ensure Flowbites stays fast and reliable.',
    requirements: ['3+ years DevOps/SRE experience', 'Strong Docker and Kubernetes skills', 'Experience with AWS or GCP', 'CI/CD pipeline management (GitHub Actions)', 'Monitoring and observability tools (Grafana, Datadog)'],
    responsibilities: ['Manage cloud infrastructure and deployments', 'Build and maintain CI/CD pipelines', 'Implement monitoring, alerting, and incident response', 'Optimize application performance and costs', 'Ensure security and compliance standards'],
    salaryRange: '$120,000 - $160,000',
  },
];

async function seedCareers() {
  try {
    console.log('💼 Starting careers seed...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    const admin = await User.findOne({ role: 'admin' });
    if (!admin) {
      console.error('❌ No admin user found. Run the main seed script first.');
      process.exit(1);
    }
    console.log(`👤 Using admin: ${admin.name}`);

    const deleted = await Job.deleteMany({});
    console.log(`🗑️  Cleared ${deleted.deletedCount} existing jobs`);

    const jobs = openPositions.map((pos) => ({
      ...pos,
      status: 'open',
      postedBy: admin._id,
    }));

    await Job.insertMany(jobs);
    console.log(`✅ Inserted ${jobs.length} job postings`);
    console.log('\n🎉 Careers seed complete!');

    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err);
    process.exit(1);
  }
}

seedCareers();
