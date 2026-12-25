import type { Both } from '../cv/types.ts';
import type { SectionKind } from './index.ts';

export const levels: Both[] = [['اللغة الأم', 'Native'], ['ممتاز', 'Fluent'], ['جيد جداً', 'Very good'], ['جيد', 'Good'], ['مبتدئ', 'Basic']];
export const skillLevels: Both[] = [['خبير', 'Expert'], ['متقدم', 'Advanced'], ['متوسط', 'Intermediate'], ['مبتدئ', 'Beginner']];

const list = <K extends string>(all: (SectionKind & { key: K })[]) => all;      // so that TypeScript knows every key

export const kinds = list([
  { key: 'about', name: ['نبذة مهنية', 'Profile'], form: 'text' },
  { key: 'work', name: ['الخبرة العملية', 'Work experience'], add: ['إضافة وظيفة', 'Add a job'], first: ['المسمى الوظيفي', 'Job title'], second: ['جهة العمل', 'Employer'], city: true, dates: 2, details: 'bullets' },
  { key: 'education', name: ['التعليم', 'Education'], add: ['إضافة شهادة', 'Add a degree'], first: ['الشهادة أو التخصص', 'Degree or subject'], second: ['الجامعة أو المدرسة', 'University or school'], city: true, dates: 2, details: 'plain' },
  { key: 'skills', name: ['المهارات', 'Skills'], form: 'list', add: ['إضافة مهارة', 'Add a skill'], first: ['المهارة', 'Skill'], levels: skillLevels, side: true },
  { key: 'languages', name: ['اللغات', 'Languages'], form: 'list', add: ['إضافة لغة', 'Add a language'], first: ['اللغة', 'Language'], levels, levelsOn: true, side: true },
  { key: 'certificates', name: ['الشهادات والتراخيص', 'Certificates and licences'], add: ['إضافة شهادة أو ترخيص', 'Add a certificate or licence'], first: ['اسم الشهادة أو الترخيص', 'Certificate or licence'], second: ['جهة الإصدار', 'Issued by'], dates: 1, link: true, details: 'plain' },
  { key: 'projects', name: ['المشاريع', 'Projects'], add: ['إضافة مشروع', 'Add a project'], first: ['اسم المشروع', 'Project name'], second: ['الدور في المشروع', 'Your role'], dates: 2, link: true, details: 'bullets' },
  { key: 'courses', name: ['الدورات', 'Courses'], add: ['إضافة دورة', 'Add a course'], first: ['اسم الدورة', 'Course name'], second: ['الجهة', 'Given by'], dates: 1, details: 'bullets' },
  { key: 'publications', name: ['الأبحاث والمنشورات', 'Publications'], add: ['إضافة بحث', 'Add a publication'], first: ['العنوان', 'Title'], second: ['جهة النشر', 'Published in'], dates: 1, link: true, details: 'plain' },
  { key: 'volunteering', name: ['العمل التطوعي', 'Volunteering'], add: ['إضافة عمل تطوعي', 'Add volunteer work'], first: ['الدور', 'Role'], second: ['الجهة', 'Organisation'], city: true, dates: 2, details: 'bullets' },
  { key: 'awards', name: ['الجوائز', 'Awards'], add: ['إضافة جائزة', 'Add an award'], first: ['اسم الجائزة', 'Award'], second: ['الجهة', 'Given by'], dates: 1, details: 'plain' },
  { key: 'memberships', name: ['العضويات', 'Memberships'], add: ['إضافة عضوية', 'Add a membership'], first: ['الجهة', 'Organisation'], second: ['الدور', 'Role'], dates: 2 },
  { key: 'references', name: ['المراجع', 'References'], add: ['إضافة شخص', 'Add a person'], first: ['الاسم', 'Name'], second: ['الوظيفة وجهة العمل', 'Job and employer'], contact: true },
  { key: 'interests', name: ['الاهتمامات', 'Interests'], form: 'list', add: ['إضافة اهتمام', 'Add an interest'], first: ['الاهتمام', 'Interest'], side: true },
  { key: 'own', name: ['قسم آخر', 'Another section'], add: ['إضافة بند', 'Add an item'], first: ['العنوان', 'Title'], second: ['السطر الثاني', 'Second line'], city: true, dates: 2, link: true, details: 'bullets' }
]);

export const months: Both<string[]> = [
  ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
  ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
];
