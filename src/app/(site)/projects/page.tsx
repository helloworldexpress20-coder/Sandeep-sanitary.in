import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Camera, MapPin, ShieldCheck } from "lucide-react";
import { Reveal } from "@/components/reveal";
import { SectionHeading } from "@/components/section-heading";
import { getProjects } from "@/lib/db";

export const metadata = {
  title: "Our Customer Projects",
  description: "Explore genuine Sandeep Sanitary customer bathroom, plumbing, painting and home improvement projects when published with permission."
};

export default async function ProjectsPage() {
  const projects = await getProjects();
  return (
    <>
      <section className="bg-navy py-24 text-white">
        <div className="grid-lines absolute inset-0 opacity-40" />
        <div className="page-container relative">
          <SectionHeading eyebrow="Our customer projects" title="Real homes. Real work. Real stories." description="Completed installations and customer projects appear here only after the owner uploads genuine photographs and receives permission to publish." light />
        </div>
      </section>
      <section className="bg-[#f5f8f8] py-20">
        <div className="page-container">
          {projects.length ? (
            <div className="grid gap-6 md:grid-cols-2">
              {projects.map((project) => (
                <article key={project.id} className="surface-card overflow-hidden">
                  <div className="image-frame m-3 aspect-[16/10]"><Image src={project.imageUrl} alt={project.title} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" /></div>
                  <div className="p-6">
                    <p className="text-xs font-extrabold uppercase tracking-[0.15em] text-teal">{project.category}</p>
                    <h2 className="mt-2 font-display text-2xl font-bold text-navy">{project.title}</h2>
                    {project.location ? <p className="mt-2 flex items-center gap-2 text-sm text-slate-500"><MapPin className="h-3.5 w-3.5" /> {project.location}</p> : null}
                    <p className="mt-4 text-sm leading-7 text-slate-600">{project.description}</p>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
              <Reveal>
                <div className="relative min-h-[560px] overflow-hidden rounded-[2rem] bg-navy p-9 text-white">
                  <div className="grid-lines absolute inset-0 opacity-45" />
                  <div className="absolute -right-20 top-10 h-80 w-80 rounded-full border border-teal-bright/20" />
                  <Camera className="relative h-13 w-13 text-teal-bright" />
                  <p className="relative mt-20 text-xs font-extrabold uppercase tracking-[0.18em] text-teal-bright">Authenticity first</p>
                  <h2 className="display-title relative mt-5 text-5xl">No invented projects. No borrowed photographs.</h2>
                  <p className="relative mt-6 max-w-xl text-base leading-8 text-white/65">This section is ready for genuine customer bathrooms, wash basin installations, toilet installations, shower fittings, plumbing work, painting and home-improvement projects.</p>
                </div>
              </Reveal>
              <Reveal delay={0.1}>
                <div className="surface-card p-8">
                  <p className="eyebrow">Project publishing standard</p>
                  <h2 className="mt-4 font-display text-3xl font-bold text-navy">Every published story must be supportable.</h2>
                  <div className="mt-7 space-y-4">
                    {["Original project photographs", "Customer permission before publication", "Accurate products used", "Approved location details", "Before/after images where available", "No unverified installation claims"].map((item) => (
                      <div key={item} className="flex items-start gap-3 rounded-2xl bg-slate-50 p-4 text-sm font-bold text-navy"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal" /> {item}</div>
                    ))}
                  </div>
                  <Link href="/contact" className="button-primary mt-7 w-full">Discuss a project <ArrowRight className="h-4 w-4" /></Link>
                </div>
              </Reveal>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
