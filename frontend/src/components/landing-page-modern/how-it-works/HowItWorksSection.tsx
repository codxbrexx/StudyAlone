import { LogIn, Settings, Play, TrendingUp } from 'lucide-react';
import { Band, BandHeading } from '../Band';

const steps = [
  {
    icon: LogIn,
    title: 'Sign up, or try it as a guest',
    description: 'Create an account with Google or email. Guest mode lets you look around first.',
  },
  {
    icon: Settings,
    title: 'Set up your space',
    description:
      'Choose your timer intervals, a background scene and the sounds you like to study with.',
  },
  {
    icon: Play,
    title: 'Start a focus session',
    description: 'Work alone, or join a room where everyone shares the same timer.',
  },
  {
    icon: TrendingUp,
    title: 'See how it went',
    description: 'Write a short reflection, then check your streak, heatmap and best hours.',
  },
];

export const HowItWorksSection = () => (
  <Band tone="mint" id="how-it-works">
    <BandHeading
      kicker="How it works"
      title="From sign-up to focused, in four steps"
      description="You set things up once. After that, opening StudyAlone and pressing start is enough."
    />
    <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {steps.map((step, index) => {
        const Icon = step.icon;
        return (
          <li key={step.title} className="flex flex-col rounded-3xl bg-white p-6">
            <div className="flex items-center justify-between mb-8 lg:mb-14">
              <span className="font-mono text-sm font-semibold text-indigo-600">0{index + 1}</span>
              <Icon className="w-5 h-5 stroke-[1.75] text-indigo-600" aria-hidden="true" />
            </div>
            <h3 className="font-serif text-xl font-bold text-[#191918] mb-2">{step.title}</h3>
            <p className="text-sm text-slate-600 leading-relaxed">{step.description}</p>
          </li>
        );
      })}
    </ol>
  </Band>
);
