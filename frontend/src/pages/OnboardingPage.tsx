import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '@/context/AuthContext';
import { profileApi } from '@/services/api';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { SkillChip } from '@/components/onboarding/SkillChip';
import { StepIndicator } from '@/components/onboarding/StepIndicator';

const STEP_LABELS = ['Personal Info', 'Your Skills', 'Interests', 'Career Goal'];

const SKILL_GROUPS = [
  {
    category: 'programming',
    label: 'Programming Languages',
    items: ['Python', 'JavaScript', 'TypeScript', 'Java', 'C++', 'C#', 'Go', 'SQL', 'Dart'],
  },
  {
    category: 'frameworks',
    label: 'Frameworks & Libraries',
    items: ['React', 'Node.js', 'FastAPI', 'Django', 'Express', 'Next.js', 'TensorFlow', 'PyTorch', 'Pandas'],
  },
  {
    category: 'tools',
    label: 'Tools & Cloud',
    items: ['Git', 'Docker', 'Kubernetes', 'AWS', 'Linux', 'PostgreSQL', 'MongoDB', 'REST APIs', 'HTML', 'CSS'],
  },
];

const INTEREST_OPTIONS = [
  { id: 'AI and Machine Learning', icon: '🤖', desc: 'Build intelligent systems and train ML models' },
  { id: 'Web Development', icon: '🌐', desc: 'Create full-stack web applications' },
  { id: 'Data Science', icon: '📊', desc: 'Analyze data and extract insights' },
  { id: 'Cybersecurity', icon: '🔒', desc: 'Protect systems and investigate threats' },
  { id: 'Cloud Computing', icon: '☁️', desc: 'Build and deploy scalable cloud infrastructure' },
  { id: 'Mobile Development', icon: '📱', desc: 'Create iOS and Android applications' },
  { id: 'Software Engineering', icon: '⚙️', desc: 'Design robust backend and distributed systems' },
];

const CAREER_ROLES = [
  'Full Stack Developer',
  'Python Backend Developer',
  'AI / ML Engineer',
  'Data Scientist',
  'Data Analyst',
  'Cloud Engineer',
  'Cybersecurity Analyst',
  'Mobile App Developer',
];

export default function OnboardingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  const [fullName, setFullName] = useState(user?.full_name || '');
  const [educationLevel, setEducationLevel] = useState('Undergraduate');
  const [degree, setDegree] = useState('B.Tech');
  const [branch, setBranch] = useState('Computer Science');
  const [academicYear, setAcademicYear] = useState('3rd Year');

  const [selectedSkills, setSelectedSkills] = useState<
    Record<string, { category: string; proficiency: 'beginner' | 'intermediate' | 'advanced' | 'expert' }>
  >({
    Python: { category: 'programming', proficiency: 'intermediate' },
    HTML: { category: 'tools', proficiency: 'intermediate' },
    CSS: { category: 'tools', proficiency: 'intermediate' },
    JavaScript: { category: 'programming', proficiency: 'beginner' },
  });
  const [activeSkillForLevel, setActiveSkillForLevel] = useState<string>('JavaScript');

  const [interests, setInterests] = useState<string[]>(['Web Development', 'AI and Machine Learning']);

  const [targetCareer, setTargetCareer] = useState('Full Stack Developer');
  const [targetIndustry, setTargetIndustry] = useState('Technology');
  const [experienceLevel, setExperienceLevel] = useState('fresher');
  const [studyHours, setStudyHours] = useState(12);
  const [careerGoal, setCareerGoal] = useState('');

  const toggleSkill = (name: string, category: string) => {
    setSelectedSkills((prev) => {
      const next = { ...prev };
      if (next[name]) {
        delete next[name];
      } else {
        next[name] = { category, proficiency: 'beginner' };
        setActiveSkillForLevel(name);
      }
      return next;
    });
  };

  const setSkillLevel = (level: 'beginner' | 'intermediate' | 'advanced' | 'expert') => {
    if (!activeSkillForLevel || !selectedSkills[activeSkillForLevel]) return;
    setSelectedSkills((prev) => ({
      ...prev,
      [activeSkillForLevel]: { ...prev[activeSkillForLevel], proficiency: level },
    }));
  };

  const toggleInterest = (id: string) => {
    setInterests((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleComplete = async () => {
    setSubmitting(true);
    try {
      const skillsPayload = Object.entries(selectedSkills).map(([name, info]) => ({
        name,
        category: info.category,
        proficiency_level: info.proficiency,
        years_experience: info.proficiency === 'beginner' ? 0.5 : 1.5,
      }));

      await profileApi.submitOnboarding({
        education_level: educationLevel,
        degree,
        branch,
        academic_year: academicYear,
        experience_level: experienceLevel,
        target_career: targetCareer,
        target_industry: targetIndustry,
        skills: skillsPayload,
        interests,
        career_goal: careerGoal || `Study ${studyHours} hrs/week towards ${targetCareer}`,
      } as any);

      toast.success('Profile saved! Welcome to your personalized dashboard.');
      navigate('/dashboard', { replace: true });
    } catch {
      toast.error('Could not save profile. Redirecting to dashboard...');
      navigate('/dashboard');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream py-10 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-6">
          <span className="text-3xl">🧭</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-navy mt-2">
            Personalize Your CareerCompass
          </h1>
          <p className="text-sm text-text-secondary mt-1">
            Step {step} of {STEP_LABELS.length}
          </p>
        </div>

        <StepIndicator currentStep={step} steps={STEP_LABELS} />

        <div className="bg-white rounded-3xl shadow-card border border-gray-100 p-6 sm:p-8">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-5"
              >
                <div>
                  <h2 className="text-xl font-bold text-navy">Tell us about yourself</h2>
                  <p className="text-sm text-text-secondary">
                    This helps Career Mentor AI tailor recommendations to your academic stage.
                  </p>
                </div>

                <Input
                  label="Full Name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                />

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-navy mb-1.5">Education Level</label>
                    <select
                      value={educationLevel}
                      onChange={(e) => setEducationLevel(e.target.value)}
                      className="input-field"
                    >
                      <option>High School</option>
                      <option>Undergraduate</option>
                      <option>Graduate</option>
                      <option>Postgraduate</option>
                      <option>Working Professional</option>
                      <option>Self-taught</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-navy mb-1.5">Academic Year</label>
                    <select
                      value={academicYear}
                      onChange={(e) => setAcademicYear(e.target.value)}
                      className="input-field"
                    >
                      <option>1st Year</option>
                      <option>2nd Year</option>
                      <option>3rd Year</option>
                      <option>4th Year</option>
                      <option>Graduated</option>
                      <option>Working</option>
                    </select>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <Input
                    label="Degree"
                    value={degree}
                    onChange={(e) => setDegree(e.target.value)}
                    placeholder="e.g., B.Tech / B.Sc"
                  />
                  <Input
                    label="Branch / Major"
                    value={branch}
                    onChange={(e) => setBranch(e.target.value)}
                    placeholder="e.g., Computer Science"
                  />
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-bold text-navy">What do you already know?</h2>
                    <p className="text-sm text-text-secondary">
                      Select your current skills and set your proficiency level.
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-orange-100 text-orange-700 text-xs font-bold">
                    {Object.keys(selectedSkills).length} selected
                  </span>
                </div>

                {SKILL_GROUPS.map((group) => (
                  <div key={group.category}>
                    <h3 className="text-sm font-semibold text-navy mb-2.5">{group.label}</h3>
                    <div className="flex flex-wrap gap-2">
                      {group.items.map((item) => (
                        <SkillChip
                          key={item}
                          name={item}
                          selected={!!selectedSkills[item]}
                          proficiency={selectedSkills[item]?.proficiency}
                          onToggle={() => toggleSkill(item, group.category)}
                        />
                      ))}
                    </div>
                  </div>
                ))}

                {activeSkillForLevel && selectedSkills[activeSkillForLevel] && (
                  <div className="bg-cream rounded-2xl p-4 border border-orange-200">
                    <p className="text-sm font-semibold text-navy mb-2">
                      Set proficiency for <span className="text-orange-600">{activeSkillForLevel}</span>:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {(['beginner', 'intermediate', 'advanced', 'expert'] as const).map((lvl) => (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => setSkillLevel(lvl)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors ${
                            selectedSkills[activeSkillForLevel].proficiency === lvl
                              ? 'bg-navy text-white'
                              : 'bg-white text-navy border border-gray-200 hover:border-orange-400'
                          }`}
                        >
                          {lvl}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-5"
              >
                <div>
                  <h2 className="text-xl font-bold text-navy">What excites you in tech?</h2>
                  <p className="text-sm text-text-secondary">Select one or more areas of interest.</p>
                </div>

                <div className="grid sm:grid-cols-2 gap-3.5">
                  {INTEREST_OPTIONS.map((item) => {
                    const active = interests.includes(item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => toggleInterest(item.id)}
                        className={`text-left p-4 rounded-2xl border-2 transition-all ${
                          active
                            ? 'border-orange-500 bg-orange-50/70 shadow-sm'
                            : 'border-gray-100 bg-white hover:border-orange-200'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-2xl">{item.icon}</span>
                          {active && <CheckCircle2 size={18} className="text-orange-500" />}
                        </div>
                        <h3 className="font-bold text-navy text-sm">{item.id}</h3>
                        <p className="text-xs text-text-secondary mt-0.5">{item.desc}</p>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {step === 4 && (
              <motion.div
                key="step4"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-5"
              >
                <div>
                  <h2 className="text-xl font-bold text-navy">What&apos;s your dream career?</h2>
                  <p className="text-sm text-text-secondary">
                    Choose your target role and weekly study commitment.
                  </p>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-navy mb-1.5">Desired Job Role</label>
                    <select
                      value={targetCareer}
                      onChange={(e) => setTargetCareer(e.target.value)}
                      className="input-field"
                    >
                      {CAREER_ROLES.map((role) => (
                        <option key={role} value={role}>
                          {role}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-navy mb-1.5">Target Industry</label>
                    <select
                      value={targetIndustry}
                      onChange={(e) => setTargetIndustry(e.target.value)}
                      className="input-field"
                    >
                      <option>Technology</option>
                      <option>Finance</option>
                      <option>Healthcare</option>
                      <option>E-commerce</option>
                      <option>Startup</option>
                      <option>Consulting</option>
                    </select>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-navy mb-1.5">Experience Level</label>
                    <select
                      value={experienceLevel}
                      onChange={(e) => setExperienceLevel(e.target.value)}
                      className="input-field"
                    >
                      <option value="fresher">Complete Beginner / Fresher</option>
                      <option value="1-2years">1–2 Years</option>
                      <option value="3-5years">3–5 Years</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-navy mb-1.5">
                      Weekly Study Hours: <span className="text-orange-500 font-bold">{studyHours} hrs/week</span>
                    </label>
                    <input
                      type="range"
                      min={2}
                      max={40}
                      value={studyHours}
                      onChange={(e) => setStudyHours(Number(e.target.value))}
                      className="w-full accent-orange-500 mt-2"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-navy mb-1.5">
                    Career Goal Notes (Optional)
                  </label>
                  <textarea
                    rows={3}
                    value={careerGoal}
                    onChange={(e) => setCareerGoal(e.target.value)}
                    placeholder="e.g., Become job-ready for a Full Stack internship in 6 months..."
                    className="input-field"
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-100">
            <Button
              type="button"
              variant="ghost"
              disabled={step === 1}
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              leftIcon={<ArrowLeft size={16} />}
            >
              Back
            </Button>

            {step < 4 ? (
              <Button
                type="button"
                onClick={() => setStep((s) => Math.min(4, s + 1))}
                rightIcon={<ArrowRight size={16} />}
              >
                Continue
              </Button>
            ) : (
              <Button
                type="button"
                loading={submitting}
                onClick={handleComplete}
                rightIcon={<CheckCircle2 size={16} />}
              >
                Complete Setup
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
