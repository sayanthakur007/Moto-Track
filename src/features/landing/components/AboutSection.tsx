import { Reveal } from "./Reveal";

const AUDIENCES = [
  { name: "Daily commuters", text: "See what the ride to work costs each month, and what you pay per kilometre." },
  { name: "Students", text: "Keep fuel and repair costs in view when the budget is tight." },
  { name: "Delivery partners", text: "Log frequent fill-ups, tolls and fines, and catch oil changes by odometer reading." },
  { name: "Multi-vehicle owners", text: "Switch between bikes, scooters and cars, or look at them all together." },
];

const STEPS = [
  { title: "Add your vehicle", text: "Enter the brand, model, registration number and current odometer reading." },
  { title: "Log as you go", text: "Record fill-ups, services and expenses when they happen." },
  { title: "Check your dashboard", text: "See mileage, cost per km and monthly spend, plus what is due next." },
];

export function AboutSection() {
  return (
    <section id="about" aria-labelledby="about-heading" className="scroll-mt-16 border-y bg-card">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
          <Reveal>
            <h2 id="about-heading" className="max-w-[20ch] text-balance text-3xl font-bold tracking-tight sm:text-4xl">Vehicle records go missing. MotoTrack keeps them together.</h2>
            <div className="mt-6 max-w-[58ch] space-y-4 text-pretty leading-relaxed text-muted-foreground">
              <p>
                Fuel slips fade, service bills end up in a drawer, and the PUC date passes without anyone noticing. Without records it is hard to tell whether mileage is dropping, what a kilometre really costs, or when the next oil change is due.
              </p>
              <p>MotoTrack puts those records in one account and does the arithmetic, so you can check instead of guess.</p>
            </div>
          </Reveal>

          <Reveal delay={80}>
            <h3 className="text-xl font-semibold">Who it is for</h3>
            <dl className="mt-5 grid gap-x-10 sm:grid-cols-2">
              {AUDIENCES.map(({ name, text }) => (
                <div key={name} className="border-t py-5">
                  <dt className="font-semibold">{name}</dt>
                  <dd className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{text}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>

        <div id="how-it-works" className="mt-16 scroll-mt-24 lg:mt-24">
          <Reveal>
            <h3 className="text-xl font-semibold">How it works</h3>
            <ol className="mt-8 md:grid md:grid-cols-3 md:gap-10">
              {STEPS.map(({ title, text }, index) => (
                <li key={title} className="relative flex gap-5 pb-10 last:pb-0 md:block md:pb-0">
                  {index < STEPS.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-2 left-5 top-12 border-l-2 border-dashed border-primary/50 md:-right-8 md:bottom-auto md:left-14 md:top-5 md:border-l-0 md:border-t-2"
                    />
                  )}
                  <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary font-bold text-primary-foreground">
                    {index + 1}
                  </span>
                  <div className="md:mt-5">
                    <h4 className="font-semibold">{title}</h4>
                    <p className="mt-1.5 max-w-[40ch] text-pretty text-sm leading-relaxed text-muted-foreground">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
