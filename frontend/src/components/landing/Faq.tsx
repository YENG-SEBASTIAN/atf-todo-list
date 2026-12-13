import { ChevronDown } from 'lucide-react';

import SectionHeading from './SectionHeading';

const QUESTIONS = [
  {
    question: 'Is ATF TaskFlow free?',
    answer: 'Yes. Create an account and start adding lists and tasks straight away.',
  },
  {
    question: 'Can I use it on my phone?',
    answer:
      'Yes. The interface adapts to any screen size, and because your lists are stored on the server they’re the same on every device you sign in from.',
  },
  {
    question: 'Who can see my lists?',
    answer:
      'Only you. Every request is checked on the server, so other users can never view, change or delete your lists or tasks.',
  },
  {
    question: 'Do I lose my tasks if I close the browser?',
    answer:
      'No. Changes are saved to the database, and you stay signed in until you log out or your session expires.',
  },
  {
    question: 'What happens when I delete a list?',
    answer: 'We ask you to confirm first. Deleting a list permanently removes it along with all of its tasks.',
  },
];

export default function Faq() {
  return (
    <section id="faq" aria-labelledby="faq-heading" className="scroll-mt-20 bg-surface py-24">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <SectionHeading id="faq-heading" eyebrow="FAQ" title="Questions, answered" />

        <div className="mt-12 flex flex-col gap-3">
          {QUESTIONS.map(({ question, answer }) => (
            <details
              key={question}
              className="group rounded-2xl border border-line bg-canvas px-6 py-5 transition open:border-teal/40 open:bg-surface open:shadow-card"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-navy [&::-webkit-details-marker]:hidden">
                {question}
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-navy-soft text-navy transition group-open:rotate-180 group-open:bg-teal group-open:text-navy">
                  <ChevronDown className="size-4" aria-hidden="true" />
                </span>
              </summary>
              <p className="mt-3 text-[15px] leading-relaxed text-muted">{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
